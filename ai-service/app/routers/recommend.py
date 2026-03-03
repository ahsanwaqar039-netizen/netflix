"""
/recommend routes
  POST /recommend/for-you
  POST /recommend/similar
  GET  /recommend/trending
"""
import logging
from uuid import UUID
from fastapi import APIRouter, BackgroundTasks, HTTPException
from sqlalchemy import select, func, text
from app.database import database, watch_progresses_table, ratings_table, contents_table
from app.model_store import model_store
from app.schemas import (
    ForYouRequest,
    SimilarRequest,
    RecommendationItem,
    RecommendationResponse,
    SimilarResponse,
    TrendingItem,
    TrendingResponse,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/recommend", tags=["Recommendations"])

@router.post("/for-you", response_model=RecommendationResponse, summary="Personalised recommendations via SVD")
async def for_you(body: ForYouRequest) -> RecommendationResponse:
    await model_store.ensure_trained()
    profile_id = str(body.profileId)

    watch_query = select(watch_progresses_table.c.ContentId).where(
        watch_progresses_table.c.ProfileId == body.profileId
    )
    watched_rows = await database.fetch_all(watch_query)
    watched_ids: set[str] = {str(r["ContentId"]) for r in watched_rows}

    svd_results = model_store.get_svd_recommendations(
        profile_id=profile_id,
        watched_ids=watched_ids,
        top_n=10,
    )

    if svd_results:
        recommendations = [
            RecommendationItem(contentId=cid, score=round(score, 6))
            for cid, score in svd_results
        ]
        return RecommendationResponse(profileId=profile_id, recommendations=recommendations)

    logger.info("Profile %s not in SVD index — using popularity fallback.", profile_id)
    pop_query = (
        select(
            contents_table.c.Id,
            contents_table.c.WatchCount,
        )
        .order_by(contents_table.c.WatchCount.desc())
        .limit(50)
    )
    pop_rows = await database.fetch_all(pop_query)

    items: list[RecommendationItem] = []
    for row in pop_rows:
        cid = str(row["Id"])
        if cid not in watched_ids:
            items.append(RecommendationItem(contentId=cid, score=float(row["WatchCount"])))
        if len(items) >= 10:
            break

    return RecommendationResponse(profileId=profile_id, recommendations=items)

@router.post("/similar", response_model=SimilarResponse, summary="Content-based similarity via TF-IDF")
async def similar(body: SimilarRequest) -> SimilarResponse:
    await model_store.ensure_trained()
    content_id = str(body.contentId)

    exists_query = select(contents_table.c.Id).where(
        contents_table.c.Id == body.contentId
    )
    row = await database.fetch_one(exists_query)
    if row is None:
        raise HTTPException(status_code=404, detail=f"Content {content_id} not found.")

    sim_results = model_store.get_similar_content(content_id=content_id, top_n=10)

    if not sim_results:
        raise HTTPException(
            status_code=503,
            detail="TF-IDF model has no data for this content yet.",
        )

    similar_items = [
        RecommendationItem(contentId=cid, score=round(score, 6))
        for cid, score in sim_results
    ]
    return SimilarResponse(contentId=content_id, similar=similar_items)

@router.get("/trending", response_model=TrendingResponse, summary="Trending content (last 7 days)")
async def trending() -> TrendingResponse:
    sql = text(
        """
        SELECT "ContentId"::text AS content_id,
               COUNT(*)          AS watches
        FROM   "WatchProgresses"
        WHERE  "LastUpdated" > NOW() - INTERVAL '7 days'
        GROUP  BY "ContentId"
        ORDER  BY watches DESC
        LIMIT  20
        """
    )
    rows = await database.fetch_all(sql)

    items = [
        TrendingItem(contentId=str(r["content_id"]), watches=int(r["watches"]))
        for r in rows
    ]
    return TrendingResponse(trending=items)
