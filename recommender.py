from sqlalchemy import text

from database import SessionLocal
from models import Anime


# Jaccard similarity: shared tags / (tags of A + tags of B - shared tags),
# then scaled by 0.7, plus 0.15 for the same country and 0.15 for the same format
TAG_SIMILARITY = text("""
    WITH tagged AS (
        -- treat a missing tag list as an empty one
        SELECT
            id,
            popularity,
            country_of_origin,
            format,
            CASE WHEN jsonb_typeof(tags) = 'array' THEN tags ELSE '[]'::jsonb END AS tags
        FROM anime
    ),
    target AS (
        -- the tag names of the anime we're comparing against
        SELECT DISTINCT tag->>'name' AS name
        FROM tagged, jsonb_array_elements(tagged.tags) AS tag
        WHERE tagged.id = :anime_id
    )
    SELECT
        t.id,
        CASE
            -- too few shared tags to mean anything
            WHEN s.shared < :min_shared THEN 0
            ELSE coalesce(
                s.shared::float / nullif(
                    jsonb_array_length(t.tags) + (SELECT count(*) FROM target) - s.shared,
                    0
                ),
                0
            )
        END
        * (
            0.7
            + CASE WHEN t.country_of_origin = :country THEN 0.15 ELSE 0 END
            + CASE WHEN t.format = :format THEN 0.15 ELSE 0 END
        ) AS similarity
    FROM tagged t
    CROSS JOIN LATERAL (
        -- how many of this anime's tags are also on the target
        SELECT count(*) AS shared
        FROM jsonb_array_elements(t.tags) AS tag
        WHERE tag->>'name' IN (SELECT name FROM target)
    ) AS s
    WHERE t.id != :anime_id
    ORDER BY similarity DESC, t.popularity DESC NULLS LAST, t.id
""")


def tag_similarity(anime_id: int, min_shared: int = 3) -> dict[int, float]:
    with SessionLocal() as session:
        target = session.get(Anime, anime_id)
        if target is None:
            return {}
        rows = session.execute(
            TAG_SIMILARITY,
            {
                "anime_id": anime_id,
                "min_shared": min_shared,
                "country": target.country_of_origin,
                "format": target.format,
            },
        ).mappings()
        return {row["id"]: row["similarity"] for row in rows}

