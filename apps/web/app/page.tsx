import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { CategoryChips } from "@/components/CategoryChips";
import { WishGrid } from "@/components/WishGrid";
import { EmptyState } from "@/components/EmptyState";
import { listWishes } from "@/lib/api";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams?: { category?: string; sort?: string };
}

export default async function HomePage({ searchParams }: PageProps) {
  const category = searchParams?.category ?? "all";
  const sort = searchParams?.sort ?? "hot";

  const res = await listWishes({ category, sort, page: 1 });

  return (
    <div className="space-y-10">
      <Hero />

      <section className="space-y-5">
        <header className="space-y-1">
          <h2 className="font-display text-2xl text-ink-900">最近的许愿</h2>
          <p className="text-sm text-ink-500">
            浏览社区里被许出的愿望，给一颗赞，或者认领一个去构建。
          </p>
        </header>

        <Suspense fallback={null}>
          <CategoryChips />
        </Suspense>

        <WishGrid
          initial={res.data}
          initialError={res.error}
          category={category}
          sort={sort}
        />

        {res.error && !res.data ? (
          <div className="pt-4">
            <EmptyState
              variant="error"
              description={`无法连接到许愿岛后端（${res.error.code}）。请检查 uvicorn 是否在运行。`}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
