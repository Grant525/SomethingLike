import time

import requests
from sqlalchemy import case, func, select, update

from database import SessionLocal
from models import Anime
from recommender import save_recommendation_embeddings

ANILIST_URL = "https://graphql.anilist.co"
BATCH_SIZE = 50   # anime per request; lower to 25 if AniList complains about query complexity

# Only anime that were cut off at 10 recommendations can have more, so skip the rest.
# 9 rather than 10 because recommendations pointing to deleted anime were dropped.
# Set to 0 to refetch every anime.
MIN_STORED = 9

QUERY = """
query ($ids: [Int], $perPage: Int) {
  Page(perPage: $perPage) {
    media(id_in: $ids, type: ANIME) {
      id
      recommendations(sort: RATING_DESC, perPage: 50) {
        nodes {
          rating
          mediaRecommendation { id }
        }
      }
    }
  }
}
"""


def ids_to_refresh():
    stored = Anime.recommendations
    # anime with no stored list count as needing a refresh
    count = case(
        (func.jsonb_typeof(stored) == "array", func.jsonb_array_length(stored)),
        else_=MIN_STORED,
    )
    with SessionLocal() as session:
        return list(session.scalars(select(Anime.id).where(count >= MIN_STORED).order_by(Anime.id)))


def to_recommendations(item):
    return [
        {
            "id": node["mediaRecommendation"]["id"],
            "rating": node["rating"],
        }
        for node in item["recommendations"]["nodes"]
        if node["mediaRecommendation"]
    ]


def fetch(ids):
    while True:
        response = requests.post(
            ANILIST_URL,
            json={"query": QUERY, "variables": {"ids": ids, "perPage": len(ids)}},
            timeout=30,
        )

        if response.status_code == 429:
            wait = int(response.headers.get("Retry-After", 60))
            print(f"Rate limited, waiting {wait} seconds")
            time.sleep(wait)
            continue

        if response.status_code != 200:
            print(response.text)
        response.raise_for_status()
        return response.json()["data"]["Page"]["media"]


def save(media):
    rows = [{"id": item["id"], "recommendations": to_recommendations(item)} for item in media]
    if not rows:
        return
    with SessionLocal() as session:
        # updates only the recommendations column, matched by id
        session.execute(update(Anime), rows)
        session.commit()


ids = ids_to_refresh()
batches = [ids[i:i + BATCH_SIZE] for i in range(0, len(ids), BATCH_SIZE)]
print(f"Refreshing recommendations for {len(ids)} anime in {len(batches)} requests")

for number, batch in enumerate(batches, start=1):
    save(fetch(batch))
    print(f"Finished batch {number}/{len(batches)}")
    time.sleep(2.1)

print("Recommendations finished")

# the embeddings are built from the recommendations, so rebuild them now
save_recommendation_embeddings()
print("Recommendation embeddings saved")
