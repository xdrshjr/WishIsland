"""In-memory mock store.

`WishStore` is a Protocol so we can swap `JsonStore` for `PgStore` later
without changing routers (spec §7 risk row).
"""

from __future__ import annotations

import json
import secrets
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional, Protocol

from .schemas import Claim, ClaimStatus, Maker, Wish


_MOCK_DIR = Path(__file__).parent / "mock"


def _new_id(prefix: str) -> str:
    return f"{prefix}_{secrets.token_hex(4)}"


class WishStore(Protocol):
    def list_wishes(
        self,
        *,
        category: str = "all",
        sort: str = "hot",
        page: int = 1,
        page_size: int = 12,
        q: Optional[str] = None,
    ) -> tuple[list[Wish], int]:
        ...

    def get_wish(self, wish_id: str) -> Optional[Wish]:
        ...

    def add_wish(self, wish: Wish) -> Wish:
        ...

    def add_claim(self, wish_id: str, maker_kind: str, note: Optional[str]) -> Optional[Claim]:
        ...

    def get_maker(self, maker_id: str) -> Optional[Maker]:
        ...


class JsonStore:
    """Loads wishes.json / makers.json from disk into memory once."""

    def __init__(self, mock_dir: Path = _MOCK_DIR) -> None:
        self._lock = threading.Lock()
        self._wishes: dict[str, Wish] = {}
        self._makers: dict[str, Maker] = {}
        self._load(mock_dir)

    def _load(self, mock_dir: Path) -> None:
        wishes_path = mock_dir / "wishes.json"
        makers_path = mock_dir / "makers.json"
        if makers_path.exists():
            for raw in json.loads(makers_path.read_text(encoding="utf-8")):
                m = Maker.model_validate(raw)
                self._makers[m.id] = m
        if wishes_path.exists():
            for raw in json.loads(wishes_path.read_text(encoding="utf-8")):
                w = Wish.model_validate(raw)
                self._wishes[w.id] = w

    def list_wishes(
        self,
        *,
        category: str = "all",
        sort: str = "hot",
        page: int = 1,
        page_size: int = 12,
        q: Optional[str] = None,
    ) -> tuple[list[Wish], int]:
        items = list(self._wishes.values())

        if category and category != "all":
            items = [w for w in items if w.category == category]

        if q:
            needle = q.lower()
            items = [
                w for w in items
                if needle in w.title.lower() or needle in w.description.lower()
            ]

        if sort == "new":
            items.sort(key=lambda w: w.created_at, reverse=True)
        elif sort == "trending":
            items.sort(key=lambda w: w.stats.views + w.stats.comments * 3, reverse=True)
        else:  # hot (default)
            items.sort(key=lambda w: w.stats.likes, reverse=True)

        total = len(items)
        start = (page - 1) * page_size
        end = start + page_size
        return items[start:end], total

    def get_wish(self, wish_id: str) -> Optional[Wish]:
        return self._wishes.get(wish_id)

    def add_wish(self, wish: Wish) -> Wish:
        with self._lock:
            if not wish.id:
                wish = wish.model_copy(update={"id": _new_id("wsh")})
            self._wishes[wish.id] = wish
            return wish

    def add_claim(
        self, wish_id: str, maker_kind: str, note: Optional[str] = None
    ) -> Optional[Claim]:
        with self._lock:
            wish = self._wishes.get(wish_id)
            if wish is None:
                return None
            maker = next(
                (m for m in self._makers.values() if m.kind == maker_kind),
                None,
            )
            maker_id = maker.id if maker else _new_id("mkr")
            claim = Claim(
                claim_id=_new_id("clm"),
                wish_id=wish_id,
                maker_id=maker_id,
                status=ClaimStatus.queued,
                created_at=datetime.now(timezone.utc),
            )
            wish.claims.append(claim)
            return claim

    def get_maker(self, maker_id: str) -> Optional[Maker]:
        return self._makers.get(maker_id)


_default_store: Optional[JsonStore] = None


def get_store() -> JsonStore:
    global _default_store
    if _default_store is None:
        _default_store = JsonStore()
    return _default_store
