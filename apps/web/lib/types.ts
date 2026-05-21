export type Category = "tool" | "website" | "game" | "ai_app" | "other";
export type Sort = "hot" | "new" | "trending";
export type WishStatus = "open" | "claimed" | "building" | "delivered";
export type MakerKind = "human" | "ai";
export type ClaimStatus = "queued" | "in_progress" | "done" | "failed";

export interface Wisher {
  id: string;
  name: string;
  avatar_url: string;
}

export interface Maker {
  id: string;
  kind: MakerKind;
  name: string;
  avatar_url: string;
  bio: string;
  delivered_count: number;
}

export interface Claim {
  claim_id: string;
  wish_id: string;
  maker_id: string;
  status: ClaimStatus;
  created_at: string;
}

export interface Stats {
  likes: number;
  views: number;
  comments: number;
}

export interface Wish {
  id: string;
  title: string;
  description: string;
  category: Category;
  cover_url: string;
  tags: string[];
  wisher: Wisher;
  created_at: string;
  status: WishStatus;
  stats: Stats;
  maker: Maker | null;
  claims: Claim[];
}

export interface WishListResponse {
  items: Wish[];
  page: number;
  page_size: number;
  total: number;
  has_more: boolean;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}

export const CATEGORIES: Array<{ value: Category | "all"; label: string }> = [
  { value: "all", label: "全部" },
  { value: "tool", label: "工具" },
  { value: "website", label: "网站" },
  { value: "game", label: "小游戏" },
  { value: "ai_app", label: "AI 应用" },
  { value: "other", label: "其他" },
];

export const SORTS: Array<{ value: Sort; label: string }> = [
  { value: "hot", label: "最热" },
  { value: "new", label: "最新" },
  { value: "trending", label: "上升" },
];
