import requests
import time
from datetime import date

from sqlalchemy.dialects.postgresql import insert

from database import SessionLocal
from models import Anime

ANILIST_URL = "https://graphql.anilist.co"
PER_PAGE = 25   

PAGE_QUERY = """
query ($page: Int, $perPage: Int, $start: FuzzyDateInt, $end: FuzzyDateInt) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      currentPage
      hasNextPage
    }
    media(type: ANIME, isAdult: false, sort: ID, startDate_greater: $start, startDate_lesser: $end) {
      id
      idMal
      title {
        romaji
        english
        native
      }
      synonyms
      description(asHtml: false)
      format
      status
      source
      countryOfOrigin
      season
      seasonYear
      startDate { year month day }
      endDate { year month day }
      episodes
      duration
      coverImage {
        extraLarge
        large
        color
      }
      bannerImage
      averageScore
      meanScore
      popularity
      favourites
      genres
      studios(isMain: true) {
        nodes { name }
      }
      tags {
        name
        rank
        category
        isMediaSpoiler
      }
      relations {
        edges {
          relationType
          node { id type format }
        }
      }
      recommendations(sort: RATING_DESC, perPage: 10) {
        nodes {
          rating
          mediaRecommendation { id }
        }
      }
      siteUrl
      updatedAt
    }
  }
}
"""

def to_anime_row(item):
    cover = item["coverImage"] or {}
    start = item["startDate"] or {}
    end = item["endDate"] or {}

    return {
        "id": item["id"],
        "id_mal": item["idMal"],
        "title_romaji": item["title"]["romaji"],
        "title_english": item["title"]["english"],
        "title_native": item["title"]["native"],
        "synonyms": item["synonyms"],
        "description": item["description"],
        "format": item["format"],
        "status": item["status"],
        "source": item["source"],
        "country_of_origin": item["countryOfOrigin"],
        "season": item["season"],
        "season_year": item["seasonYear"],
        "start_year": start.get("year"),
        "start_month": start.get("month"),
        "start_day": start.get("day"),
        "end_year": end.get("year"),
        "end_month": end.get("month"),
        "end_day": end.get("day"),
        "episodes": item["episodes"],
        "duration": item["duration"],
        "cover_url": cover.get("large"),
        "cover_url_extra_large": cover.get("extraLarge"),
        "cover_color": cover.get("color"),
        "banner_url": item["bannerImage"],
        "average_score": item["averageScore"],
        "mean_score": item["meanScore"],
        "popularity": item["popularity"],
        "favourites": item["favourites"],
        "genres": item["genres"],
        "studios": [studio["name"] for studio in item["studios"]["nodes"]],
        "tags": [
            {
                "name": tag["name"],
                "rank": tag["rank"],
                "category": tag["category"],
                "is_spoiler": tag["isMediaSpoiler"],
            }
            for tag in (item["tags"] or [])
        ],
        "relations": [
            {
                "id": edge["node"]["id"],
                "type": edge["node"]["type"],
                "format": edge["node"]["format"],
                "relation": edge["relationType"],
            }
            for edge in item["relations"]["edges"]
        ],
        "recommendations": [
            {
                "id": node["mediaRecommendation"]["id"],
                "rating": node["rating"],
            }
            for node in item["recommendations"]["nodes"]
            if node["mediaRecommendation"]
        ],
        "site_url": item["siteUrl"],
        "anilist_updated_at": item["updatedAt"],
    }

def upsert_to_database(rows):
    stmt = insert(Anime).values(rows)
    stmt = stmt.on_conflict_do_update(
        index_elements=[Anime.id],
        set_={column: getattr(stmt.excluded, column) for column in rows[0] if column != "id"},
    )

    with SessionLocal() as session:
        session.execute(stmt)
        session.commit()

def hit_rate_limit(response):
    wait = int(response.headers.get("Retry-After", 60))
    print(f"Rate limited, waiting {wait} seconds")
    time.sleep(wait)

for year in range(1917, date.today().year + 4):
    start = year * 10000 - 1    
    end = (year + 1) * 10000    

    page = 1
    while True:
        response = requests.post(
            ANILIST_URL,
            json={"qduery": PAGE_QUERY, "variables": {"page": page, "perPage": PER_PAGE, "start": start, "end": end}},
            timeout=30,
        )

        if response.status_code == 429:
            hit_rate_limit(response)
            continue

        if response.status_code != 200:
            print(response.text)

        response.raise_for_status()
        data = response.json()
        media = data["data"]["Page"]["media"]

        if media:
            rows = [to_anime_row(anime) for anime in media]
            upsert_to_database(rows)

        page += 1
        time.sleep(2.1)
        if data["data"]["Page"]["pageInfo"]["hasNextPage"] == False:
            break

        if page > 100:
            print(f"WARNING: stopped {year} at page 100; some anime may be missing")
            break

    print(f"Finished {year}")

print("Import finished")