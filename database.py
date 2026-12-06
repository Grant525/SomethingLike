from sqlalchemy import create_engine
from config import settings
from sqlalchemy.orm import sessionmaker


engine = create_engine(settings.database_url, echo=True)

SessionLocal = sessionmaker(engine)

def add_to_database(animes):
    with SessionLocal() as session:
        session.add_all(animes)
        session.commit()