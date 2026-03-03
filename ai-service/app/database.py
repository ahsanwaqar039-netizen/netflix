from databases import Database
from sqlalchemy import (
    Column,
    DateTime,
    Integer,
    MetaData,
    String,
    Table,
    Boolean,
    BigInteger,
    create_engine,
)
from sqlalchemy.dialects.postgresql import UUID
from app.config import settings

database = Database(settings.DATABASE_URL)
metadata = MetaData()

contents_table = Table(
    "Contents",
    metadata,
    Column("Id", UUID(as_uuid=True), primary_key=True),
    Column("Title", String),
    Column("Description", String),
    Column("Genre", String),
    Column("Type", Integer),
    Column("ReleaseYear", Integer),
    Column("ThumbnailUrl", String),
    Column("VideoUrl", String),
    Column("Duration", String, nullable=True),
    Column("WatchCount", BigInteger),
    Column("CreatedAt", DateTime(timezone=True)),
)

watch_progresses_table = Table(
    "WatchProgresses",
    metadata,
    Column("Id", UUID(as_uuid=True), primary_key=True),
    Column("ProfileId", UUID(as_uuid=True)),
    Column("ContentId", UUID(as_uuid=True)),
    Column("TimeInSeconds", Integer),
    Column("IsCompleted", Boolean),
    Column("LastUpdated", DateTime(timezone=True)),
)

ratings_table = Table(
    "Ratings",
    metadata,
    Column("Id", UUID(as_uuid=True), primary_key=True),
    Column("ProfileId", UUID(as_uuid=True)),
    Column("ContentId", UUID(as_uuid=True)),
    Column("Score", Integer),
    Column("CreatedAt", DateTime(timezone=True)),
)
