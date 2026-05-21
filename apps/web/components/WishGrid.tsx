"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listWishes } from "@/lib/api";
import type { Wish, WishListResponse } from "@/lib/types";
import { WishCard } from "./WishCard";
import { EmptyState } from "./EmptyState";

interface Props {
  initial: WishListResponse | null;
  initialError?: { code: string; message: string } | null;
  category: string;
  sort: string;
  q?: string;
}

export function WishGrid({ initial, initialError, category, sort, q }: Props) {
  const initialItems = initial?.items ?? [];
  const [items, setItems] = useState<Wish[]>(initialItems);
  const [page, setPage] = useState<number>(initial?.page ?? 1);
  const [hasMore, setHasMore] = useState<boolean>(initial?.has_more ?? false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(
    initialError ?? null,
  );

  const filterKey = useMemo(() => `${category}|${sort}|${q ?? ""}`, [category, sort, q]);
  const prevKeyRef = useRef(filterKey);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prevKeyRef.current === filterKey) return;
    prevKeyRef.current = filterKey;
    setItems(initial?.items ?? []);
    setPage(initial?.page ?? 1);
    setHasMore(initial?.has_more ?? false);
    setError(initialError ?? null);
  }, [filterKey, initial, initialError]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    // R-08: brief reflow suppression on appending DOM (spec §7).
    if (gridRef.current) {
      gridRef.current.style.transition = "none";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (gridRef.current) gridRef.current.style.transition = "";
        });
      });
    }

    const next = page + 1;
    const res = await listWishes({ category, sort, page: next, q });
    setLoading(false);
    if (res.error || !res.data) {
      setError(res.error);
      return;
    }
    setError(null);
    setItems((prev) => [...prev, ...res.data!.items]);
    setPage(next);
    setHasMore(res.data!.has_more);
  }, [loading, hasMore, page, category, sort, q]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            void loadMore();
          }
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore]);

  if (error && items.length === 0) {
    return (
      <EmptyState
        variant="error"
        description={`后端服务可能正在重启（${error.code}）。请稍后再试。`}
        action={
          <button
            type="button"
            onClick={() => {
              setError(null);
              void loadMore();
            }}
            className="rounded-xl bg-mint-500 px-4 py-2 text-sm font-medium text-white shadow-card transition hover:bg-mint-700"
          >
            重试
          </button>
        }
      />
    );
  }

  if (!loading && items.length === 0) {
    return <EmptyState variant="empty" />;
  }

  return (
    <div className="space-y-6">
      <div
        ref={gridRef}
        className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4"
      >
        {items.map((w) => (
          <div key={w.id} className="animate-fade-in">
            <WishCard wish={w} />
          </div>
        ))}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="py-6 text-center text-xs text-ink-500">
          {loading ? "加载中…" : "向下滑动加载更多"}
        </div>
      ) : items.length > 0 ? (
        <p className="py-6 text-center text-xs text-ink-500">已经看到岛的尽头啦</p>
      ) : null}
    </div>
  );
}
