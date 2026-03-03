import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import database
from app.routers import recommend, system

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Connecting to database ...")
    await database.connect()
    logger.info("Database connected.")

    from app.model_store import model_store
    try:
        await model_store.train()
    except Exception as exc:
        logger.warning("Initial model training failed (will retry on first request): %s", exc)

    yield

    logger.info("Disconnecting from database ...")
    await database.disconnect()
    logger.info("Database disconnected.")

app = FastAPI(
    title="Netflix Clone - Recommendation Service",
    description=(
        "Python FastAPI microservice that provides personalised, "
        "content-based, and trending recommendations backed by the "
        "same PostgreSQL database as the .NET backend."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(system.router)
app.include_router(recommend.router)
