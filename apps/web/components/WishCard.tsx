import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import type { Wish } from "@/lib/types";
import { categoryLabel, formatCount, statusLabel } from "@/lib/format";
import { MakerBadge } from "./MakerBadge";

export function WishCard({ wish }: { wish: Wish }) {
  return (
    <article className="mb-4 break-inside-avoid">
      <Link
        href={`/wish/${wish.id}`}
        className="group block overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-hover"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-100">
          <Image
            src={wish.cover_url}
            alt={wish.title}
            fill
            sizes="(min-width: 1280px) 280px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-medium text-ink-700 backdrop-blur">
            {categoryLabel(wish.category)}
          </span>
          {wish.maker ? (
            <span className="absolute right-3 top-3">
              <MakerBadge kind={wish.maker.kind} />
            </span>
          ) : null}
        </div>

        <div className="space-y-2 px-4 pb-4 pt-3">
          <h3 className="line-clamp-2 font-display text-[15px] leading-snug text-ink-900">
            {wish.title}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-ink-500">
            {wish.description}
          </p>

          <div className="flex items-center justify-between pt-1 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="relative h-5 w-5 overflow-hidden rounded-full ring-1 ring-paper-200">
                <Image
                  src={wish.wisher.avatar_url}
                  alt=""
                  fill
                  sizes="20px"
                  className="object-cover"
                />
              </span>
              <span className="truncate max-w-[6rem]">{wish.wisher.name}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" aria-hidden />
                {formatCount(wish.stats.likes)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                {formatCount(wish.stats.comments)}
              </span>
            </span>
          </div>

          {wish.status !== "open" && !wish.maker ? (
            <p className="text-[11px] text-ink-500">{statusLabel(wish.status)}</p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
