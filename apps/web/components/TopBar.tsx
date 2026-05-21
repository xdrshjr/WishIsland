"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";

export function TopBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params?.get("q") ?? "");

  useEffect(() => {
    setQ(params?.get("q") ?? "");
  }, [params]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-paper-200 bg-paper-50/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Wish Island home">
          <span className="relative h-9 w-9 overflow-hidden rounded-2xl ring-1 ring-paper-200">
            <Image
              src="/brand/logo-mark.png"
              alt=""
              fill
              sizes="36px"
              className="object-cover"
              priority
            />
          </span>
          <span className="hidden font-brand text-2xl leading-none text-mint-700 sm:inline">
            Wish Island
          </span>
        </Link>

        <form
          onSubmit={onSubmit}
          className="ml-2 flex-1 max-w-md"
          role="search"
          aria-label="搜索许愿"
        >
          <label className="group flex items-center gap-2 rounded-xl border border-paper-200 bg-white/70 px-3 py-2 text-sm text-ink-500 transition focus-within:border-mint-500 focus-within:bg-white">
            <Search className="h-4 w-4 text-ink-500 group-focus-within:text-mint-700" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="搜一个心愿，或者一种可能"
              className="w-full bg-transparent text-ink-900 placeholder:text-ink-500 focus:outline-none"
            />
          </label>
        </form>

        <nav className="hidden items-center gap-5 text-sm text-ink-700 md:flex">
          <Link href="/" className="transition hover:text-mint-700">
            首页
          </Link>
          <Link
            href="/?sort=new"
            className="transition hover:text-mint-700"
          >
            最新
          </Link>
          <Link
            href="/"
            className="rounded-full bg-mint-500 px-4 py-1.5 font-medium text-white shadow-card transition hover:bg-mint-700"
          >
            许个愿
          </Link>
        </nav>
      </div>
    </header>
  );
}
