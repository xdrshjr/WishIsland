"""Tests for /api/v1/wishes/{id}/claim."""

import re

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


async def test_claim_returns_201_with_claim_id(client: AsyncClient) -> None:
    list_res = await client.get("/api/v1/wishes", params={"page_size": 1})
    wish_id = list_res.json()["items"][0]["id"]

    res = await client.post(
        f"/api/v1/wishes/{wish_id}/claim",
        json={"type": "ai", "note": "测试"},
    )
    assert res.status_code == 201
    body = res.json()
    assert re.match(r"^clm_[0-9a-f]{8}$", body["claim_id"])
    assert body["status"] == "queued"


async def test_claim_on_unknown_wish_returns_404(client: AsyncClient) -> None:
    res = await client.post(
        "/api/v1/wishes/wsh_nope/claim",
        json={"type": "ai"},
    )
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "WISH_NOT_FOUND"
