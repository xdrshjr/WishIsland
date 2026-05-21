# Claude Code — 工程约定（Wish Island）

本文件是给后续 Claude session 的工作纪要。所有约定来自 `docs/plans/wish-island-mvp/spec.md` v2，**修改约定请先回去改 spec**，不要在代码里夹带隐含决策。

## 仓库结构

- pnpm workspace（前端） + venv/pip（后端）双栈。
- `apps/web/` — Next.js 14 App Router 前端。
- `apps/api/` — FastAPI 后端（纯 mock）。
- `apps/web/public/brand/` — Gemini 一次性出图的品牌资产。
- `docs/plans/wish-island-mvp/spec.md` — **单一事实源**。

## 路径别名

- 前端：`@/*` → `apps/web/*`（见 `apps/web/tsconfig.json`）。
- 后端：Python 包根为 `apps/api/app/`，启动方式 `uvicorn app.main:app --app-dir apps/api`。

## 命名与样式

- 组件：PascalCase（`WishCard.tsx`）。Hooks/utils：camelCase（`useWishes.ts`、`format.ts`）。
- Tailwind：**只用 `tailwind.config.ts` 中定义的 token**（mint / apricot / sky / paper / ink），不准在组件里写颜色字面值。
- 圆角：`rounded-xl` (20px) / `rounded-2xl` (28px)。阴影：`shadow-card`。
- 字体：`font-sans` (Inter)、`font-display` (Fraunces)、`font-brand` (Pacifico, 仅 logo wordmark)。

## API 契约

- 所有接口前缀 `/api/v1`；错误响应统一 `{ "error": { "code": "...", "message": "..." } }`。
- 前端**只走同源 `/api/v1/*`**，由 `next.config.rewrites()` 反代到 `API_PROXY_TARGET`（默认 `http://127.0.0.1:8000`）。
- **禁止**在 `apps/web/app/api/v1/[...path]/route.ts` 写 BFF（会与 rewrite 冲突，spec R-01）。

## 环境变量

- `apps/web/.env.local`：`NEXT_PUBLIC_API_BASE_URL=/api/v1`、`API_PROXY_TARGET=http://127.0.0.1:8000`。
- `apps/api/.env`：`APP_HOST=127.0.0.1`、`APP_PORT=8000`、`CORS_ORIGINS=http://localhost:3000`。
- 仅提交 `.env.example`。

## 启动协议（4 步）

见 `README.md`。开发期一律 `pnpm dev`（root），不要单独起前后端。

## 品牌资产

- Logo / Hero / 卡片占位封面 = Gemini 出图，**PNG 透明背景**（spec R-06，不强行二次矢量化）。
- 顶栏 wordmark "Wish Island" = Pacifico webfont 实时渲染，不出图。

## 不要做

- 不要把 mock 数据写进组件里 — 一律走 `lib/api.ts` 的 `safeFetch()`。
- 不要在卡片瀑布流里加复杂动画（Phase 2 引入虚拟化前，CSS columns + 简易动画足矣，spec R-08）。
- 不要把 `.env` / `node_modules` / `.venv` 误提交。
- 不要新增 OAuth / 真实 Agent / 评论持久化（均在 spec §8 out of scope）。
