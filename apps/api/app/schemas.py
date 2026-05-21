"""Pydantic v2 schemas — API contract for Wish Island MVP."""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# ---------- enums ----------

class Category(str, Enum):
    tool = "tool"
    website = "website"
    game = "game"
    ai_app = "ai_app"
    other = "other"


class MakerKind(str, Enum):
    human = "human"
    ai = "ai"


class WishStatus(str, Enum):
    open = "open"
    claimed = "claimed"
    building = "building"
    delivered = "delivered"


class ClaimStatus(str, Enum):
    queued = "queued"
    in_progress = "in_progress"
    done = "done"
    failed = "failed"


class Sort(str, Enum):
    hot = "hot"
    new = "new"
    trending = "trending"


# ---------- domain models ----------

class Stats(BaseModel):
    likes: int = 0
    views: int = 0
    comments: int = 0


class Wisher(BaseModel):
    id: str
    name: str
    avatar_url: str


class Maker(BaseModel):
    id: str
    kind: MakerKind
    name: str
    avatar_url: str
    bio: str = ""
    delivered_count: int = 0


class Claim(BaseModel):
    claim_id: str
    wish_id: str
    maker_id: str
    status: ClaimStatus
    created_at: datetime


class Wish(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    id: str
    title: str = Field(..., min_length=1, max_length=40)
    description: str = Field(..., min_length=1, max_length=500)
    category: Category
    cover_url: str
    tags: list[str] = []
    wisher: Wisher
    created_at: datetime
    status: WishStatus = WishStatus.open
    stats: Stats = Stats()
    maker: Optional[Maker] = None
    claims: list[Claim] = []


# ---------- request / response envelopes ----------

class WishListResponse(BaseModel):
    items: list[Wish]
    page: int
    page_size: int
    total: int
    has_more: bool


class CreateWishRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=40)
    description: str = Field(..., min_length=1, max_length=500)
    category: Category
    cover_url: Optional[str] = None


class CreateClaimRequest(BaseModel):
    type: MakerKind
    note: Optional[str] = None


class CreateClaimResponse(BaseModel):
    claim_id: str
    status: ClaimStatus
    created_at: datetime


class ErrorBody(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorBody
