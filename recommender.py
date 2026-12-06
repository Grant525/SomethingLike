import numpy as np
import pandas as pd
import sklearn
import matplotlib.pyplot as plt
import seaborn as sns
from sqlalchemy import text

from database import SessionLocal
from models import Anime


# Jaccard similarity: shared tags / (tags of A + tags of B - shared tags)
TAG_SIMILARITY = text("""
    WITH tagged AS (
        -- treat a missing tag list as an empty one
        SELECT
            id,
            popularity,
            coalesce(title_english, title_romaji) AS title,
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
        t.title,
        s.shared,
        coalesce(
            s.shared::float / nullif(
                jsonb_array_length(t.tags) + (SELECT count(*) FROM target) - s.shared,
                0
            ),
            0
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


def tag_similarity(anime_id: int) -> list[dict]:
    """Score every other anime by the proportion of tags it shares with anime_id, best first."""
    with SessionLocal() as session:
        if session.get(Anime, anime_id) is None:
            return []
        rows = session.execute(TAG_SIMILARITY, {"anime_id": anime_id}).mappings()
        return [dict(row) for row in rows]

