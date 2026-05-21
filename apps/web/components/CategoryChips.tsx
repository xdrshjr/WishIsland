"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { CATEGORIES, SORTS } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CategoryChips() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const currentCategory = params?.get("category") ?? "all";
  const currentSort = params?.get("sort") ?? "hot";

  const buildHref = useMemo(
    () =>
      (next: { category?: string; sort?: string }): string => {
        const p = new URLSearchParams(params?.toString());
        if (next.category) {
          if (next.category === "all") p.delete("category");
          else p.set("category", next.category);
        }
        if (next.sort) {
          if (next.sort === "hot") p.delete("sort");
          else p.set("sort", next.sort);
        }
        p.delete("page");
        const qs = p.toString();
        return qs ? `${pathname}?${qs}` : pathname || "/";
      },
    [params, pathname],
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <ul className="flex flex-wrap gap-2" role="tablist" aria-label="分类筛选">
        {CATEGORIES.map((c) => {
          const active = currentCategory === c.value;
          return (
            <li key={c.value}>
              <button
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => router.push(buildHref({ category: c.value }), { scroll: false })}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm transition",
                  active
                    ? "bg-mint-500 text-white shadow-card"
                    : "border border-paper-200 bg-white/60 text-ink-700 hover:border-mint-500 hover:text-mint-700",
                )}
              >
                {c.label}
              </button>
            </li>
          );
        })}
      </ul>

      <ul className="flex gap-1 self-start rounded-full bg-white/60 p-1 ring-1 ring-paper-200 sm:self-auto">
        {SORTS.map((s) => {
          const active = currentSort === s.value;
          return (
            <li key={s.value}>
              <button
                type="button"
                onClick={() => router.push(buildHref({ sort: s.value }), { scroll: false })}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition",
                  active ? "bg-mint-500 text-white" : "text-ink-700 hover:text-mint-700",
                )}
              >
                {s.label}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
