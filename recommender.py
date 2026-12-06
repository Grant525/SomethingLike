import numpy as np
from scipy.sparse import csr_matrix
from sklearn.decomposition import TruncatedSVD
from sqlalchemy import select, text, update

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


# to exclude animes in the same franchise from recomendations 
FRANCHISE = text("""
    WITH RECURSIVE edges AS (
        SELECT a.id AS src, (rel->>'id')::int AS dst
        FROM anime a,
            jsonb_array_elements(
                CASE WHEN jsonb_typeof(a.relations) = 'array' THEN a.relations ELSE '[]'::jsonb END
            ) AS rel
        WHERE rel->>'type' = 'ANIME'
            AND rel->>'relation' IN (
                'SEQUEL', 'PREQUEL', 'PARENT', 'SIDE_STORY', 'SPIN_OFF',
                'ALTERNATIVE', 'SUMMARY', 'COMPILATION', 'CONTAINS'
            )
    ),
    links AS (
        SELECT src, dst FROM edges
        UNION
        SELECT dst, src FROM edges
    ),
    franchise(id) AS (
        SELECT CAST(:anime_id AS int)
        UNION
        SELECT l.dst FROM franchise f JOIN links l ON l.src = f.id
    )
    SELECT id FROM franchise
""")


# ids of anime_id and all its sequels, prequels, movies, spin-offs, etc.
def franchise_ids(session, anime_id: int) -> set[int]:
    return set(session.scalars(FRANCHISE, {"anime_id": anime_id}))


# content based rec
# most shared tags in common, min 3 shared tags
# weight score by .85 if not same format or country, by .7 if neither
# skips anime from the same franchise
def tag_similarity(anime_id: int, min_shared: int = 3) -> dict[int, float]:
    with SessionLocal() as session:
        target = session.get(Anime, anime_id)
        if target is None:
            return {}
        exclude = franchise_ids(session, anime_id)
        rows = session.execute(
            TAG_SIMILARITY,
            {
                "anime_id": anime_id,
                "min_shared": min_shared,
                "country": target.country_of_origin,
                "format": target.format,
            },
        ).mappings()
        return {row["id"]: row["similarity"] for row in rows if row["id"] not in exclude}


# collaborative rec
# anime x anime matrix where cell [A][B] is how strongly users recommended B from A's page,
# compressed with TruncatedSVD so each anime becomes a vector
def build_recommendation_embeddings(n_components: int = 64) -> tuple[list[int], np.ndarray]:
    with SessionLocal() as session:
        rows = session.execute(select(Anime.id, Anime.recommendations).order_by(Anime.id)).all()

    ids = [anime_id for anime_id, _ in rows]
    index = {anime_id: i for i, anime_id in enumerate(ids)}   

    row_idx, col_idx, weights = [], [], []
    for anime_id, recs in rows:
        if not isinstance(recs, list):
            continue
        for rec in recs:
            rating = rec.get("rating") or 0
            if rec["id"] in index and rating > 0:
                row_idx.append(index[anime_id])
                col_idx.append(index[rec["id"]])
                weights.append(np.log1p(rating))

    n = len(ids)
    matrix = csr_matrix((weights, (row_idx, col_idx)), shape=(n, n))
    matrix = matrix.maximum(matrix.T)

    embeddings = TruncatedSVD(n_components=n_components, random_state=0).fit_transform(matrix)

    # scale every vector to length 1 so a dot product is the cosine similarity
    norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
    embeddings = np.divide(embeddings, norms, out=np.zeros_like(embeddings), where=norms > 0)
    return ids, embeddings


def save_recommendation_embeddings() -> None:
    ids, embeddings = build_recommendation_embeddings()
    rows = [
        {"id": anime_id, "recommendation_embedding": vector.tolist() if vector.any() else None}
        for anime_id, vector in zip(ids, embeddings)
    ]
    with SessionLocal() as session:
        session.execute(update(Anime), rows)
        session.commit()


# cosine similarity between anime_id's stored embedding and every other anime's, best first.
def recommendation_similarity(anime_id: int) -> dict[int, float]:
    with SessionLocal() as session:
        rows = session.execute(
            select(Anime.id, Anime.recommendation_embedding)
            .where(Anime.recommendation_embedding.is_not(None))
        ).all()
        exclude = franchise_ids(session, anime_id) 

    ids = [anime_id for anime_id, _ in rows]
    if anime_id not in ids:
        return {}
    # stored vectors are already length 1, so a dot product is the cosine similarity
    embeddings = np.array([vector for _, vector in rows])
    target = embeddings[ids.index(anime_id)]

    scores = embeddings @ target
    order = np.argsort(-scores)
    return {ids[i]: float(scores[i]) for i in order if ids[i] not in exclude}

