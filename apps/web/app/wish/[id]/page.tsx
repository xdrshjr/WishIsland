import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Heart, MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { MakerBadge } from "@/components/MakerBadge";
import { getWish } from "@/lib/api";
import {
  categoryLabel,
  formatCount,
  formatRelativeTime,
  statusLabel,
} from "@/lib/format";
import { ClaimActions } from "./claim-actions";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function WishDetailPage({ params }: Props) {
  const { data: wish, error } = await getWish(params.id);

  if (error?.code === "WISH_NOT_FOUND") {
    notFound();
  }
  if (error || !wish) {
    return (
      <div className="py-10">
        <EmptyState
          variant="error"
          description={`无法加载这条许愿（${error?.code ?? "UNKNOWN"}）。`}
        />
      </div>
    );
  }

  return (
    <article className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-ink-500 transition hover:text-mint-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> 返回岛屿首页
        </Link>

        <div className="overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-card">
          <div className="relative aspect-[16/10] w-full bg-paper-100">
            <Image
              src={wish.cover_url}
              alt={wish.title}
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
          <div className="space-y-4 px-6 py-6 sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-mint-300/60 px-2.5 py-0.5 text-mint-700">
                {categoryLabel(wish.category)}
              </span>
              <span className="rounded-full bg-paper-100 px-2.5 py-0.5 text-ink-700">
                {statusLabel(wish.status)}
              </span>
              {wish.maker ? <MakerBadge kind={wish.maker.kind} /> : null}
              <span className="text-ink-500">
                {formatRelativeTime(wish.created_at)}
              </span>
            </div>

            <h1 className="font-display text-2xl leading-snug text-ink-900 sm:text-3xl">
              {wish.title}
            </h1>

            <p className="whitespace-pre-line text-[15px] leading-7 text-ink-700">
              {wish.description}
            </p>

            {wish.tags.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {wish.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-paper-200 bg-paper-50 px-2.5 py-0.5 text-xs text-ink-700"
                  >
                    #{t}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="flex items-center justify-between border-t border-paper-200 pt-4">
              <div className="flex items-center gap-3">
                <span className="relative h-9 w-9 overflow-hidden rounded-full ring-1 ring-paper-200">
                  <Image
                    src={wish.wisher.avatar_url}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </span>
                <div className="text-sm">
                  <p className="text-ink-900">{wish.wisher.name}</p>
                  <p className="text-xs text-ink-500">愿主</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-ink-500">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-4 w-4" aria-hidden />
                  {formatCount(wish.stats.likes)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {formatCount(wish.stats.comments)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-4 w-4" aria-hidden />
                  {formatCount(wish.stats.views)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {wish.status !== "open" ? (
          <section className="rounded-2xl border border-paper-200 bg-white/70 p-5 shadow-card">
            <h2 className="font-display text-lg text-ink-900">构建进度</h2>
            <ol className="mt-3 space-y-2 text-sm text-ink-700">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-mint-500" />
                <span>愿望被发布</span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className={`mt-1 h-2 w-2 rounded-full ${
                    ["claimed", "building", "delivered"].includes(wish.status)
                      ? "bg-mint-500"
                      : "bg-paper-200"
                  }`}
                />
                <span>认领成功</span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className={`mt-1 h-2 w-2 rounded-full ${
                    ["building", "delivered"].includes(wish.status)
                      ? "bg-mint-500"
                      : "bg-paper-200"
                  }`}
                />
                <span>构建中</span>
              </li>
              <li className="flex items-start gap-2">
                <span
                  className={`mt-1 h-2 w-2 rounded-full ${
                    wish.status === "delivered" ? "bg-mint-500" : "bg-paper-200"
                  }`}
                />
                <span>交付</span>
              </li>
            </ol>
          </section>
        ) : null}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-paper-200 bg-white p-5 shadow-card">
          <h3 className="font-display text-lg text-ink-900">认领这个愿望</h3>
          <p className="mt-1 text-sm text-ink-500">
            选择一种方式来构建这个愿望。MVP 阶段只做演示。
          </p>
          <div className="mt-4">
            <ClaimActions wishId={wish.id} />
          </div>
        </div>

        {wish.maker ? (
          <div className="rounded-2xl border border-paper-200 bg-white p-5 shadow-card">
            <h3 className="font-display text-lg text-ink-900">当前 Maker</h3>
            <div className="mt-3 flex items-center gap-3">
              <span className="relative h-12 w-12 overflow-hidden rounded-full ring-1 ring-paper-200">
                <Image
                  src={wish.maker.avatar_url}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <div>
                <p className="text-sm font-medium text-ink-900">{wish.maker.name}</p>
                <p className="text-xs text-ink-500">{wish.maker.bio}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-500">
              累计交付 {wish.maker.delivered_count} 个愿望
            </p>
          </div>
        ) : null}
      </aside>
    </article>
  );
}
