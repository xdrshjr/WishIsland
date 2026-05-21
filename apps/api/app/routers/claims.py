"""`/api/v1/wishes/{id}/claim` route."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from ..schemas import CreateClaimRequest, CreateClaimResponse
from ..store import get_store

router = APIRouter(prefix="/api/v1/wishes", tags=["claims"])


@router.post(
    "/{wish_id}/claim",
    response_model=CreateClaimResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_claim(wish_id: str, body: CreateClaimRequest) -> CreateClaimResponse:
    claim = get_store().add_claim(wish_id, body.type.value, body.note)
    if claim is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "WISH_NOT_FOUND", "message": f"wish {wish_id} not found"}},
        )
    return CreateClaimResponse(
        claim_id=claim.claim_id,
        status=claim.status,
        created_at=claim.created_at,
    )
