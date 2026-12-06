from sqlalchemy import Float, String, Text
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Anime(Base):
    __tablename__ = "anime"

    # IDs
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    id_mal: Mapped[int | None] = mapped_column(index=True)   # CHANGED: index instead of unique (see note)

    # Titles
    title_romaji: Mapped[str]
    title_english: Mapped[str | None]
    title_native: Mapped[str | None]
    synonyms: Mapped[list[str] | None] = mapped_column(ARRAY(String))

    # Description
    description: Mapped[str | None] = mapped_column(Text)

    # Type and status
    format: Mapped[str | None]            # TV, MOVIE, OVA, ONA, SPECIAL, ...
    status: Mapped[str | None]            # FINISHED, RELEASING, NOT_YET_RELEASED, ...
    source: Mapped[str | None]            # ORIGINAL, MANGA, LIGHT_NOVEL, ...
    country_of_origin: Mapped[str | None] # JP, CN, KR, ...

    # Dates (stored as separate parts because AniList dates can be partial)
    season: Mapped[str | None]            # WINTER, SPRING, SUMMER, FALL
    season_year: Mapped[int | None]
    start_year: Mapped[int | None]
    start_month: Mapped[int | None]
    start_day: Mapped[int | None]
    end_year: Mapped[int | None]
    end_month: Mapped[int | None]
    end_day: Mapped[int | None]

    # Length
    episodes: Mapped[int | None]
    duration: Mapped[int | None]          # minutes per episode

    # Images
    cover_url: Mapped[str | None]
    cover_url_extra_large: Mapped[str | None]
    cover_color: Mapped[str | None]       # hex color, e.g. "#e4a15d"
    banner_url: Mapped[str | None]

    # Scores and popularity
    average_score: Mapped[int | None]
    mean_score: Mapped[int | None]
    popularity: Mapped[int | None]
    favourites: Mapped[int | None]

    # Lists used for recommendations
    genres: Mapped[list[str] | None] = mapped_column(ARRAY(String))
    studios: Mapped[list[str] | None] = mapped_column(ARRAY(String))
    tags: Mapped[list[dict] | None] = mapped_column(JSONB)
    relations: Mapped[list[dict] | None] = mapped_column(JSONB)
    recommendations: Mapped[list[dict] | None] = mapped_column(JSONB)
    # built from recommendations by recommender.save_recommendation_embeddings;
    # NULL when the anime has no usable recommendations
    recommendation_embedding: Mapped[list[float] | None] = mapped_column(ARRAY(Float))

    # Other
    site_url: Mapped[str | None]
    anilist_updated_at: Mapped[int | None]   # when AniList last changed this entry