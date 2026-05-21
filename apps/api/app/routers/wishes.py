"""`/api/v1/wishes*` routes."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from ..schemas import (
    Category,
    CreateWishRequest,
    Sort,
    Stats,
    Wish,
    WishListResponse,
    Wisher,
    WishStatus,
)
from ..store import _new_id, get_store

router = APIRouter(prefix="/api/v1/wishes", tags=["wishes"])


@router.get("", response_model=WishListResponse)
async def list_wishes(
    category: str = Query("all"),
    sort: Sort = Query(Sort.hot),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=30),
    q: Optional[str] = Query(None),
) -> WishListResponse:
    store = get_store()
    items, total = store.list_wishes(
        category=category, sort=sort.value, page=page, page_size=page_size, q=q
    )
    return WishListResponse(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
        has_more=page * page_size < total,
    )


@router.get("/{wish_id}", response_model=Wish)
async def get_wish(wish_id: str) -> Wish:
    wish = get_store().get_wish(wish_id)
    if wish is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "WISH_NOT_FOUND", "message": f"wish {wish_id} not found"}},
        )
    return wish


@router.post("", response_model=Wish, status_code=status.HTTP_201_CREATED)
async def create_wish(body: CreateWishRequest) -> Wish:
    store = get_store()
    wish = Wish(
        id=_new_id("wsh"),
        title=body.title,
        description=body.description,
        category=body.category,
        cover_url=body.cover_url or "/brand/cover-placeholder-1.png",
        tags=[],
        wisher=Wisher(
            id=_new_id("usr"),
            name="匿名愿主",
            avatar_url="/brand/logo-mark.png",
        ),
        created_at=datetime.now(timezone.utc),
        status=WishStatus.open,
        stats=Stats(),
        maker=None,
        claims=[],
    )
    return store.add_wish(wish)
