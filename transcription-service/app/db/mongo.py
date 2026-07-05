from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

from app.config import MONGO_URI

_client: MongoClient | None = None
_db: Database | None = None


def connect_db() -> None:
    global _client, _db
    _client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    _client.admin.command("ping")
    _db = _client.get_default_database()


def get_jobs_collection() -> Collection:
    if _db is None:
        raise RuntimeError("MongoDB is not connected")
    return _db["transcriptjobs"]


def close_db() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
    _client = None
    _db = None
