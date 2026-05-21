"""Tests for /api/v1/wishes — covers spec §6.1 cases."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


async def test_list_default(client: AsyncClient) -> None:
    res = await client.get("/api/v1/wishes")
    assert res.status_code == 200
    body = res.json()
    assert len(body["items"]) <= 12
    assert body["page"] == 1
    assert body["page_size"] == 12
    assert body["total"] >= 36


async def test_filter_by_category(client: AsyncClient) -> None:
    res = await client.get("/api/v1/wishes", params={"category": "tool", "page_size": 30})
    assert res.status_code == 200
    body = res.json()
    assert len(body["items"]) > 0
    assert all(item["category"] == "tool" for item in body["items"])


async def test_keyword_search(client: AsyncClient) -> None:
    res = await client.get("/api/v1/wishes", params={"q": "记账"})
    assert res.status_code == 200
    body = res.json()
    assert body["total"] >= 1


async def test_get_unknown_returns_404(client: AsyncClient) -> None:
    res = await client.get("/api/v1/wishes/wsh_nonexistent")
    assert res.status_code == 404
    body = res.json()
    assert body["error"]["code"] == "WISH_NOT_FOUND"
