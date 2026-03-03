"""
Pydantic request / response schemas.
"""
from uuid import UUID
from pydantic import BaseModel, Field

class ForYouRequest(BaseModel):
    profileId: UUID = Field(..., description="Profile UUID to generate personalised recommendations for")

class SimilarRequest(BaseModel):
    contentId: UUID = Field(..., description="Content UUID to find similar titles for")

class RecommendationItem(BaseModel):
    contentId: str = Field(..., description="Content UUID as string")
    score: float = Field(..., description="Relevance score (higher = more relevant)")

class TrendingItem(BaseModel):
    contentId: str
    watches: int

class RecommendationResponse(BaseModel):
    profileId: str
    recommendations: list[RecommendationItem]

class SimilarResponse(BaseModel):
    contentId: str
    similar: list[RecommendationItem]

class TrendingResponse(BaseModel):
    trending: list[TrendingItem]

class HealthResponse(BaseModel):
    status: str
    model_trained: bool

class TrainResponse(BaseModel):
    message: str
