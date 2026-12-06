from typing import Annotated, Literal

from fastapi import FastAPI, Query
from pydantic import BaseModel, ConfigDict
from sqlalchemy import and_, case, func, or_, select

from database import SessionLocal
from models import Anime
from recommender import recommendation_similarity, tag_similarity
import recommender

app = FastAPI()


class AnimeResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title_romaji: str
    title_english: str | None
    episodes: int | None
    cover_url: str | None


class RecommendedAnime(AnimeResult):
    cover_url_extra_large: str | None
    average_score: int | None
    format: str | None
    season_year: int | None
    genres: list[str] | None


SIMILARITY = {
    "tags": tag_similarity,                    # shared tags, format and country
    "embedding": recommendation_similarity,    # what AniList users recommend alongside it
}


@app.get('/')
def main():
    pass


def normalize(text):
    text = text.replace("‘", "'").replace("’", "'").replace("\x00", "")
    return " ".join(text.lower().split())


def normalized_column(title):
    return func.lower(func.translate(title, "‘’", "''"))


def title_matches(title, words):
    return and_(*(title.contains(word, autoescape=True) for word in words))


def title_rank(title, query, words):
    return case(
        (title == query, 0),
        (func.concat(" ", title).contains(f" {query}", autoescape=True), 1),
        (title_matches(title, words), 2),
        else_=3,
    )


@app.get('/api/anime/search', response_model=list[AnimeResult])
def search_anime(
    q: Annotated[str, Query(max_length=200)] = "",
    limit: Annotated[int, Query(ge=1, le=20)] = 8,
):
    query = normalize(q)
    if not query:
        return []
    words = query.split()

    english = normalized_column(func.coalesce(Anime.title_english, ""))
    romaji = normalized_column(Anime.title_romaji)

    statement = (
        select(Anime)
        .where(or_(title_matches(english, words), title_matches(romaji, words)))
        .order_by(
            func.least(
                title_rank(english, query, words),
                title_rank(romaji, query, words),
            ),
            # ongoing and unreleased anime have no count, so treat them as one season
            func.coalesce(Anime.episodes, 12).desc(),
            func.length(func.coalesce(Anime.title_english, Anime.title_romaji)),
            Anime.id,
        )
        .limit(limit)
    )

    with SessionLocal() as session:
        return [AnimeResult.model_validate(anime) for anime in session.scalars(statement)]


@app.get('/api/anime/{anime_id}/recommendations/{method}', response_model=list[RecommendedAnime])
def recommend_anime(
    anime_id: int,
    method: Literal["tags", "embedding"],
    limit: Annotated[int, Query(ge=1, le=50)] = 20,
):
    scores = SIMILARITY[method](anime_id)
    # scores are best first; a score of 0 means no real match
    ids = [match_id for match_id, score in scores.items() if score > 0][:limit]

    with SessionLocal() as session:
        found = {anime.id: anime for anime in session.scalars(select(Anime).where(Anime.id.in_(ids)))}
        return [RecommendedAnime.model_validate(found[match_id]) for match_id in ids if match_id in found]
