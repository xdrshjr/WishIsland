import { Suspense } from "react";
import { CategoryChips } from "@/components/CategoryChips";
import { WishGrid } from "@/components/WishGrid";
import { EmptyState } from "@/components/EmptyState";
import { listWishes } from "@/lib/api";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams?: { q?: string; category?: string; sort?: string };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const q = (searchParams?.q ?? "").trim();
  const category = searchParams?.category ?? "all";
  const sort = searchParams?.sort ?? "hot";

  const res = q ? await listWishes({ q, category, sort, page: 1 }) : { data: null, error: null };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs text-ink-500">搜索结果</p>
        <h1 className="font-display text-2xl text-ink-900">
          {q ? <>关于「{q}」的许愿</> : "请输入要搜索的关键词"}
        </h1>
        {res.data ? (
          <p className="text-sm text-ink-500">共找到 {res.data.total} 条结果</p>
        ) : null}
      </header>

      {q ? (
        <>
          <Suspense fallback={null}>
            <CategoryChips />
          </Suspense>
          {res.error && !res.data ? (
            <EmptyState
              variant="error"
              description={`无法连接到许愿岛后端（${res.error.code}）。`}
            />
          ) : (
            <WishGrid
              initial={res.data}
              initialError={res.error}
              category={category}
              sort={sort}
              q={q}
            />
          )}
        </>
      ) : (
        <EmptyState
          variant="empty"
          title="还没有关键词"
          description="试试在顶栏搜索框输入「OCR」「番茄钟」「猫」之类。"
        />
      )}
    </div>
  );
}
