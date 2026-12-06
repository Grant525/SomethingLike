import requests
import time

from sqlalchemy import func, select

from database import SessionLocal, add_to_database
from models import Anime

ANILIST_URL = "https://graphql.anilist.co"

# CHANGED: one variable ($lastId), always page 1, and id_greater on media
PAGE_QUERY = """
query ($lastId: Int) {
  Page(page: 1, perPage: 50) {
    pageInfo {
      hasNextPage
    }
    media(type: ANIME, isAdult: false, sort: ID, id_greater: $lastId) {
      id
      idMal
      title {
        romaji
        english
      }
      episodes
      coverImage {
        large
      }
    }
  }
}
"""


def to_anime_object(item):
    cover = item["coverImage"]

    return Anime(
        id=item["id"],
        id_mal=item["idMal"],
        title_romaji=item["title"]["romaji"],
        title_english=item["title"]["english"],
        episodes=item["episodes"],
        cover_url=cover["large"] if cover else None,
    )


def hit_rate_limit(response):
    wait = int(response.headers.get("Retry-After", 60))
    print(f"Rate limited, waiting {wait} seconds")
    time.sleep(wait)



with SessionLocal() as session:
    last_id = session.scalar(select(func.max(Anime.id))) or 0

print(f"Starting after ID {last_id}")

while True:
    response = requests.post(
        ANILIST_URL,
        json={"query": PAGE_QUERY, "variables": {"lastId": last_id}}, 
        timeout=30,
    )

    if response.status_code == 429:
        hit_rate_limit(response)
        continue

   
    if response.status_code != 200:
        print(f"Failed after ID {last_id}")
        print(response.text)

    response.raise_for_status()
    data = response.json()
    media = data["data"]["Page"]["media"]

    
    if not media:
        break

    anime_objects = [to_anime_object(anime) for anime in media]
    add_to_database(anime_objects)

    last_id = media[-1]["id"] 
    print(f"Saved up to ID {last_id}")

    if not data["data"]["Page"]["pageInfo"]["hasNextPage"]:
        break

    time.sleep(2.1)

print("Import finished")