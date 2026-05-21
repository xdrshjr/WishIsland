import { z } from "zod";
import type {
  ApiErrorBody,
  Wish,
  WishListResponse,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

/**
 * Server-side fetches go to the FastAPI directly (rewrite needs the runtime
 * Next.js server, which is not the one rendering RSCs). On the client we use
 * the same-origin path so the next.config rewrite kicks in.
 */
function resolveUrl(path: string): string {
  if (typeof window === "undefined") {
    const proxy = process.env.API_PROXY_TARGET || "http://127.0.0.1:8000";
    return `${proxy}${API_BASE}${path}`;
  }
  return `${API_BASE}${path}`;
}

const stats = z.object({
  likes: z.number(),
  views: z.number(),
  comments: z.number(),
});

const wisher = z.object({
  id: z.string(),
  name: z.string(),
  avatar_url: z.string(),
});

const maker = z.object({
  id: z.string(),
  kind: z.enum(["human", "ai"]),
  name: z.string(),
  avatar_url: z.string(),
  bio: z.string(),
  delivered_count: z.number(),
});

const claim = z.object({
  claim_id: z.string(),
  wish_id: z.string(),
  maker_id: z.string(),
  status: z.enum(["queued", "in_progress", "done", "failed"]),
  created_at: z.string(),
});

const wishSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.enum(["tool", "website", "game", "ai_app", "other"]),
  cover_url: z.string(),
  tags: z.array(z.string()),
  wisher,
  created_at: z.string(),
  status: z.enum(["open", "claimed", "building", "delivered"]),
  stats,
  maker: maker.nullable(),
  claims: z.array(claim),
});

const wishListSchema = z.object({
  items: z.array(wishSchema),
  page: z.number(),
  page_size: z.number(),
  total: z.number(),
  has_more: z.boolean(),
});

export interface SafeResult<T> {
  data: T | null;
  error: { code: string; message: string } | null;
}

async function safeFetch<T>(
  path: string,
  init: RequestInit | undefined,
  schema: z.ZodSchema<T>,
): Promise<SafeResult<T>> {
  try {
    const res = await fetch(resolveUrl(path), {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      let body: ApiErrorBody | null = null;
      try {
        body = (await res.json()) as ApiErrorBody;
      } catch {
        // ignore
      }
      return {
        data: null,
        error: body?.error ?? {
          code: `HTTP_${res.status}`,
          message: `请求失败 (${res.status})`,
        },
      };
    }

    const raw = await res.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      return {
        data: null,
        error: { code: "PARSE_ERROR", message: parsed.error.message },
      };
    }
    return { data: parsed.data, error: null };
  } catch (err) {
    return {
      data: null,
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }
}

export interface ListWishesParams {
  category?: string;
  sort?: string;
  page?: number;
  page_size?: number;
  q?: string;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    usp.append(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

export function listWishes(
  params: ListWishesParams = {},
): Promise<SafeResult<WishListResponse>> {
  const qs = buildQuery({
    category: params.category ?? "all",
    sort: params.sort ?? "hot",
    page: params.page ?? 1,
    page_size: params.page_size ?? 12,
    q: params.q,
  });
  return safeFetch(`/wishes${qs}`, undefined, wishListSchema);
}

export function getWish(id: string): Promise<SafeResult<Wish>> {
  return safeFetch(`/wishes/${encodeURIComponent(id)}`, undefined, wishSchema);
}

const createClaimSchema = z.object({
  claim_id: z.string(),
  status: z.enum(["queued", "in_progress", "done", "failed"]),
  created_at: z.string(),
});

export function createClaim(
  wishId: string,
  type: "human" | "ai",
  note?: string,
): Promise<SafeResult<z.infer<typeof createClaimSchema>>> {
  return safeFetch(
    `/wishes/${encodeURIComponent(wishId)}/claim`,
    {
      method: "POST",
      body: JSON.stringify({ type, note }),
    },
    createClaimSchema,
  );
}
