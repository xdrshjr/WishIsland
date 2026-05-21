# 许愿岛 (Wish Island) — MVP 设计文档

> Feature slug: `wish-island-mvp`
> Status: **Reviewed v2** — 已通过 Anthropic Eng 设计评审，可交付下游工程师实施
> Author: Architect Agent (Anthropic Eng) · Reviewer: Senior Reviewer Agent
> Last updated: 2026-05-21

---

## 评审记录（Review Notes）

> 评审视角：Feasibility / Completeness / Consistency / Right-sizing
> 评级：**P0** = 必须修复后才能进入实施；**P1** = 强烈建议在 v2 修复；**P2** = 已知短板，记入风险表后续优化。

| # | 维度 | 严重度 | 问题 | 处置 |
|---|---|---|---|---|
| R-01 | Feasibility | **P1** | §2.2 与 §3 同时声明「`apps/web/app/api/v1/[...path]/route.ts` 作 BFF 转发」与「`next.config.mjs` 用 `rewrites` 把 `/api/:path*` 反代到 FastAPI」。两种路径会在同一前缀上冲突，Next.js 优先匹配 Route Handler 后 rewrite 被吞掉，行为不可预测 | v2：**二选一**。统一改为 **next.config rewrite** 一种方案，删除 Route Handler 文件；详见 §2.1、§2.2、§3 |
| R-02 | Completeness | **P1** | §3 文件变更表缺 `apps/api/app/routers/__init__.py`，Python 包没有 `__init__.py` 会导致 `from app.routers import wishes` 失败 | v2：在 §3 中补齐 |
| R-03 | Consistency | **P1** | §7 风险表的缓解方案提到 `scripts/dev.ps1` / `scripts/dev.sh`，但 §3 文件变更表完全没列出；§6.2 又说"root scripts 用 `concurrently` 一键起前后端"——三处说法不一致 | v2：统一为 **root `package.json` 用 `concurrently`** 作为唯一启动方式；同时显式列出 `scripts/dev.ps1`、`scripts/dev.sh` 作为可选包装。详见 §3、§6.2 |
| R-04 | Completeness | **P1** | 缺前端访问后端的可配置入口。本地 dev 写死 `127.0.0.1:8000` 没问题，但需要 `.env.example` 与 `NEXT_PUBLIC_API_BASE_URL` 占位，否则换部署环境就要改源码 | v2：§3 增 `apps/web/.env.example` 与 `apps/api/.env.example`；§2.1 显式说明环境变量协议 |
| R-05 | Completeness | **P1** | §6.2 第 1 条"`pnpm install && pnpm dev` 一键起前后端"，但 Python 后端依赖 `pip install -e apps/api` 或 `uv sync`，不在 `pnpm install` 范围内。README 三条命令"也只是口头承诺，未在 §3 / §6 中明确 | v2：将"启动协议"显式写成 4 步（`pnpm install` → `python -m venv` + `pip install` → `cp .env.example .env` → `pnpm dev`），并在 README 中固化 |
| R-06 | Feasibility | **P2** | §2.1 / §5 说 `logo.svg` 由 Gemini 生成。Nano Banana / Gemini 3 Pro Image 输出 PNG（光栅），不能直接产 SVG；需人工或 `vtracer` / `potrace` 二次转矢量，且小清新插画风经矢量化常出现色阶台阶 | v2：Logo 主体维持 PNG（`logo.png` 透明背景 + `logo-mark.png`），仅在导航栏需要锐利缩放的 wordmark 处用 SVG，并明确这部分用字体（Pacifico）实时渲染而非 Gemini 出图 |
| R-07 | Right-sizing | **P2** | §6.2 第 6 条要求 Lighthouse Mobile Performance ≥ 85 对一个含瀑布流 + 多张品牌大图的 MVP 略激进，常因 LCP / CLS 卡在 80 上下 | v2：调整为 Performance ≥ 75、Accessibility ≥ 95、Best Practices ≥ 90；并在 §7 风险表登记"性能后续优化"条目 |
| R-08 | Feasibility | **P2** | §2.2 用 CSS columns 实现瀑布流。CSS columns 在动态追加 DOM（无限滚动）时会重新分流，导致已渲染卡片视觉跳动 | v2：保留 CSS columns 但在 §7 风险表中明记此短板，并约定 Phase 2 切换到 `react-virtuoso` 或 `masonic`；MVP 通过"每次追加后短暂禁用过渡动画"缓解 |
| R-09 | Completeness | **P2** | shadcn/ui 在 §2.1 出现但 §3 未列 `apps/web/components.json` / `apps/web/lib/utils.ts` 这两个 shadcn 必备产物 | v2：§3 补齐这两项 |
| R-10 | Completeness | **P2** | 错误态/降级未具体化：若 FastAPI 宕机或返回 5xx，前端应有兜底 UI（不是白屏） | v2：§4 增加错误响应统一约定的复用，§6.1 增加"模拟后端 5xx 时前端展示 `<EmptyState variant='error' />`"的测试用例 |
| R-11 | Right-sizing | **P2** | mock 数据 24+ 条，按 12/页且要演示 5 个分类切换 + 分页，单分类下可能不足以触发"加载更多" | v2：将 mock 提升到 **≥36 条 Wish**（5 个分类各 ≥6 条），分类切换后仍能演示分页 |

> 评审结论的判定标准：**所有 P0/P1 问题在 v2 文档体内必须有可执行的修订**；P2 问题登记在风险表里，由实施阶段或 Phase 2 跟进。

---

## 1. Overview

「许愿岛」（Wish Island）是一个面向"软件构建需求"的双边社区平台。需求方（Wisher）在站内发布"我想要一个 XX 工具/网站/小程序"的许愿卡片；供给方分为两类——人工开发者（Human Maker）和 AI 构建 Agent（AI Maker）——分别通过"接单"或"自动构建"的方式实现愿望，并把构建结果以"成果卡片"的形式回流到原许愿下，形成 **许愿 → 接单/接构建 → 成果展示 → 浏览/点赞/复刻** 的内容闭环。

产品形态借鉴小红书的「瀑布流卡片信息流 + 详情页」模式：首页是一个视觉化、可无限下滑、可分类筛选的卡片广场；点击任一卡片进入许愿详情，可查看附图、需求描述、当前认领状态、构建进度，并发起认领或一键召唤 AI Agent。整个站点强调"小清新顶级设计"——克制的莫兰迪色板、统一的圆角与留白节奏、Pacifico/Inter 双字体系，以及由 Gemini (Nano Banana Pro) 生成的统一风格 Logo 与卡片 placeholder 插画。

本次（MVP 阶段）的目标是**搭起完整的工程骨架并交付可访问的首页 + 卡片浏览体验**，所有业务数据用 mock 即可，不接真实数据库与真实的 Agent 构建链路；为后续阶段（认证、真实订单、Agent 编排）预留干净的扩展点。

---

## 2. Technical Design

### 2.1 总体架构

```
┌──────────────────────────┐   /api/v1/* (rewrite)    ┌────────────────────────┐
│  Next.js 14 App Router   │ ───────────────────────▶ │  FastAPI (Python 3.11) │
│  (React 18, TS, Tailwind)│  next.config.rewrites     │  uvicorn, pydantic v2  │
│  apps/web                │ ◀───────────────────────  │  apps/api              │
└──────────────────────────┘        mock JSON         └────────────────────────┘
        │                                                       │
        │ static assets (logo, hero, card covers from Gemini)   │
        ▼                                                       ▼
   apps/web/public/brand/*.png                       apps/api/app/mock/*.json
```

- **前端**：Next.js 14（App Router，RSC + Client Components 混用），TypeScript strict，Tailwind CSS + 一份自定义 `tailwind.config.ts` 主题（色板/字体/圆角/阴影 token），shadcn/ui 作为基础组件库底座，Framer Motion 做卡片入场过渡，lucide-react 做图标。状态：React Query (TanStack Query v5) 负责服务端数据 + SWR 风格缓存；客户端轻量本地 UI 状态用 Zustand。
- **后端**：FastAPI + uvicorn，纯 mock 实现，所有数据从 `apps/api/app/mock/wishes.json` 读取并在内存中缓存；CORS 允许 `http://localhost:3000`。Pydantic v2 schema 同时是 API 契约。
- **数据流（已对齐 R-01）**：MVP 阶段**统一采用 `next.config.mjs` 的 `rewrites()` 把 `/api/v1/*` 反代到 FastAPI**，前端只认同源 `/api/v1`。**不再额外引入 Route Handler 作为 BFF**——同一前缀上若同时存在 Route Handler 与 rewrite，Next.js 会优先匹配 Route Handler 而吞掉 rewrite，行为不可预测；Phase 2 真正需要 BFF（鉴权、聚合）时再改前缀（如 `/bff/*`）。
- **环境变量协议（已对齐 R-04）**：
  - `apps/web/.env.local`：`NEXT_PUBLIC_API_BASE_URL=/api/v1`（仅前端可见，默认走 rewrite）、`API_PROXY_TARGET=http://127.0.0.1:8000`（服务端 rewrite 目标）。
  - `apps/api/.env`：`APP_HOST=127.0.0.1`、`APP_PORT=8000`、`CORS_ORIGINS=http://localhost:3000`。
  - 仓库内只提交 `.env.example`，真正的 `.env` 进 `.gitignore`。
- **品牌资产**：Logo / Hero Banner / 占位卡片插画由开发者用 nano-banana 技能调用 Gemini 3 Pro Image 生成一次，落到 `apps/web/public/brand/`，命名约定见 §5；**Gemini 输出 PNG，不强行二次矢量化**（参见 R-06）。

### 2.2 关键代码路径

1. **首页渲染**：`/` (Server Component) → 服务端 `fetch(NEXT_PUBLIC_API_BASE_URL + '/wishes?sort=hot&page=1')` → 注水后的 `<WishGrid />`（Client Component）接管无限滚动；URL query 参数 `category` / `sort` 作为单一真实来源。
2. **卡片详情**：`/wish/[id]` (Server Component) → `fetch('/api/v1/wishes/{id}')`，详情页含「认领（人类）」「召唤 AI Agent」两个 CTA，MVP 下点击仅触发 toast + 写入本地 mock 状态。
3. **API 反代**：`apps/web/next.config.mjs` 配置：
   ```js
   async rewrites() {
     return [
       { source: '/api/v1/:path*', destination: `${process.env.API_PROXY_TARGET}/api/v1/:path*` },
     ];
   }
   ```
4. **导航/搜索/筛选**：顶部 `<TopBar />` 含 logo、搜索框（受控，回车跳 `/search?q=...`）、分类 chips（"全部 / 工具 / 网站 / 小游戏 / AI 应用 / 其他"）。
5. **响应式**：双断点 `sm < 640px` 单列、`md >= 768px` 两列、`lg >= 1024px` 三列、`xl >= 1280px` 四列；瀑布流使用 CSS columns（**已记入 R-08 风险**，Phase 2 切 masonic / virtuoso）。
6. **错误降级（已对齐 R-10）**：所有数据获取处统一调用 `lib/api.ts` 的 `safeFetch()`，5xx / 网络错误时返回 `{ items: [], error: ... }`，UI 上渲染 `<EmptyState variant="error" />` 而非整页崩溃。
7. **主题与可访问性**：全站 `prefers-color-scheme` 监听；所有交互元素满足 WCAG AA 对比度。

### 2.3 操作时序（许愿浏览 → 认领）

```
User → Browser → Next.js (RSC)            → FastAPI (via rewrite)
  GET /                                     GET /api/v1/wishes?sort=hot
  ← HTML (含首屏卡片 SSR) ──────────────────┘
User scrolls
  → /api/v1/wishes?page=2 (client fetch, 同源 → rewrite → FastAPI)
  ← JSON
User click card
  → /wish/wsh_001 (RSC)                    GET /api/v1/wishes/wsh_001
  ← HTML
User click "召唤 AI"
  → POST /api/v1/wishes/wsh_001/claim {type:"ai"}
  ← {status:"queued", claim_id:"clm_xxx"}  (MVP 下立即返回，不真起 Agent)
```

---

## 3. File / Module Change Plan

> 已根据 R-01 / R-02 / R-03 / R-04 / R-09 调整：删除 Route Handler、补齐 Python `__init__.py`、补齐 shadcn 必备文件、补齐 `.env.example` 与启动脚本。

| 路径 | 类型 | 一句话意图 |
|---|---|---|
| `README.md` | create | 项目介绍、技术栈、本地启动四步命令（见 §6.2） |
| `CLAUDE.md` | create | 给后续 Claude session 的工程约定（包/路径/命名/品牌/启动） |
| `package.json` (root) | create | pnpm workspace 根，scripts: `dev` (concurrently) / `build` / `lint` |
| `pnpm-workspace.yaml` | create | 声明 `apps/*` 为 workspace |
| `.gitignore` | create | Node / Python / Next.js / venv / `.env` 忽略 |
| `.editorconfig` | create | 统一 UTF-8、LF、2-space |
| `scripts/dev.ps1` | create | Windows 一键启动包装（venv + pnpm dev） |
| `scripts/dev.sh` | create | macOS/Linux 一键启动包装 |
| `apps/web/package.json` | create | next@14, react@18, typescript, tailwind, shadcn 依赖 |
| `apps/web/next.config.mjs` | create | `images.remotePatterns`、`rewrites()` `/api/v1/:path*` → `API_PROXY_TARGET` |
| `apps/web/tsconfig.json` | create | strict, paths alias `@/*` |
| `apps/web/tailwind.config.ts` | create | 莫兰迪色板 token、自定义阴影、字体族 |
| `apps/web/postcss.config.mjs` | create | tailwind + autoprefixer |
| `apps/web/components.json` | create | **shadcn/ui 配置**（style/aliases/baseColor） |
| `apps/web/.env.example` | create | `NEXT_PUBLIC_API_BASE_URL=/api/v1`、`API_PROXY_TARGET=http://127.0.0.1:8000` |
| `apps/web/app/layout.tsx` | create | 全站 `<TopBar />`、字体、主题 provider |
| `apps/web/app/page.tsx` | create | 首页：Hero + 分类 chips + 瀑布流 |
| `apps/web/app/wish/[id]/page.tsx` | create | 许愿详情页 |
| `apps/web/app/search/page.tsx` | create | 搜索结果页（按关键字筛选 mock） |
| ~~`apps/web/app/api/v1/[...path]/route.ts`~~ | **deleted (R-01)** | ~~BFF 转发~~ 由 `next.config.rewrites()` 取代，**不再创建** |
| `apps/web/components/TopBar.tsx` | create | 顶部导航 + 搜索 + logo |
| `apps/web/components/Hero.tsx` | create | 首页主视觉（含 Gemini banner 图） |
| `apps/web/components/CategoryChips.tsx` | create | 分类筛选 chips（受控 URL query） |
| `apps/web/components/WishGrid.tsx` | create | 瀑布流卡片容器（无限滚动） |
| `apps/web/components/WishCard.tsx` | create | 单张许愿卡片 |
| `apps/web/components/MakerBadge.tsx` | create | "AI 已接单" / "人工已接单" 徽章 |
| `apps/web/components/EmptyState.tsx` | create | 空态/加载态/错误态（含 `variant="error"`） |
| `apps/web/lib/api.ts` | create | typed fetch 封装 + zod 校验 + `safeFetch()` 错误降级 |
| `apps/web/lib/types.ts` | create | `Wish`, `Maker`, `Claim` TS 类型 |
| `apps/web/lib/format.ts` | create | 时间/数字格式化工具 |
| `apps/web/lib/utils.ts` | create | shadcn 标配（`cn()` classnames merger） |
| `apps/web/public/brand/logo.png` | create | Gemini 生成的主 logo（透明 PNG） |
| `apps/web/public/brand/logo-mark.png` | create | favicon 用方形 logo |
| `apps/web/public/brand/hero.png` | create | 首页 hero 插画 |
| `apps/web/public/brand/cover-placeholder-{1..6}.png` | create | 卡片封面占位 |
| `apps/api/pyproject.toml` | create | fastapi, uvicorn[standard], pydantic v2, ruff |
| `apps/api/.env.example` | create | `APP_HOST=127.0.0.1`、`APP_PORT=8000`、`CORS_ORIGINS=http://localhost:3000` |
| `apps/api/app/__init__.py` | create | 包标记 |
| `apps/api/app/main.py` | create | FastAPI app、CORS、router 挂载、读 `.env` |
| `apps/api/app/routers/__init__.py` | **create (R-02)** | Python 子包标记，避免 `from app.routers import ...` 失败 |
| `apps/api/app/routers/wishes.py` | create | `/api/v1/wishes*` 路由 |
| `apps/api/app/routers/claims.py` | create | `/api/v1/wishes/{id}/claim` 路由 |
| `apps/api/app/schemas.py` | create | Pydantic 模型 |
| `apps/api/app/store.py` | create | 内存 mock store（`WishStore` Protocol + `JsonStore` 实现） |
| `apps/api/app/mock/wishes.json` | create | **≥36 条**示例许愿（5 个分类各 ≥6 条，R-11） |
| `apps/api/app/mock/makers.json` | create | 8+ 条示例 maker |
| `apps/api/tests/test_wishes.py` | create | §6.1 自动化测试 |
| `apps/api/tests/test_claims.py` | create | §6.1 自动化测试 |
| `docs/plans/wish-island-mvp/spec.md` | create (本文件) | 设计文档 |

---

## 4. Interface Design

所有接口前缀 `/api/v1`，请求/响应均为 `application/json; charset=utf-8`，错误统一返回 `{ "error": { "code": "STRING", "message": "STRING" } }` + 对应 HTTP 状态码。**前端通过 `safeFetch()` 兜底 5xx/网络异常并降级到 `<EmptyState variant="error" />`（见 R-10）**。

### 4.1 列出许愿
```
GET /api/v1/wishes
  ?category=all|tool|website|game|ai_app|other  (default: all)
  &sort=hot|new|trending                        (default: hot)
  &page=1&page_size=12                          (page_size <= 30)
  &q=<keyword>                                  (optional, fuzzy match title+desc)

200 OK
{
  "items": [Wish, ...],
  "page": 1,
  "page_size": 12,
  "total": 124,
  "has_more": true
}
```

### 4.2 获取许愿详情
```
GET /api/v1/wishes/{wish_id}
200 OK → Wish (含 maker、claims 数组)
404 → {error:{code:"WISH_NOT_FOUND", ...}}
```

### 4.3 创建认领（MVP 仅 mock）
```
POST /api/v1/wishes/{wish_id}/claim
Body: { "type": "human" | "ai", "note": "可选" }
201 → { "claim_id": "clm_xxx", "status": "queued", "created_at": "..." }
```

### 4.4 创建许愿（MVP 选做，至少前端表单可走通）
```
POST /api/v1/wishes
Body: { "title": str, "description": str, "category": str, "cover_url": str? }
201 → Wish
```

---

## 5. Data Model

### 5.1 Wish

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `str` (`wsh_` + 8 hex) | 主键 |
| `title` | `str` | 1–40 字 |
| `description` | `str` | 1–500 字，Markdown 子集 |
| `category` | `enum{tool, website, game, ai_app, other}` | 分类 |
| `cover_url` | `str (URL)` | 卡片封面，缺省走 placeholder |
| `tags` | `list[str]` | 0–5 个 |
| `wisher` | `User` | 许愿人（mock：随机昵称 + 头像） |
| `created_at` | `datetime` (ISO8601) | UTC |
| `status` | `enum{open, claimed, building, delivered}` | 状态机 |
| `stats` | `{ likes:int, views:int, comments:int }` | 互动指标 |
| `maker` | `Maker?` | 当前接单者（可空） |
| `claims` | `list[Claim]` | 认领历史 |

### 5.2 Maker

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `str` (`mkr_` + 8 hex) | |
| `kind` | `enum{human, ai}` | |
| `name` | `str` | 人类昵称或 AI Agent 名（如 "Tako-Builder-α"） |
| `avatar_url` | `str` | |
| `bio` | `str` | 1 行简介 |
| `delivered_count` | `int` | 历史交付数 |

### 5.3 Claim

| 字段 | 类型 | 说明 |
|---|---|---|
| `claim_id` | `str` (`clm_` + 8 hex) | |
| `wish_id` | `str` | FK |
| `maker_id` | `str` | FK |
| `status` | `enum{queued, in_progress, done, failed}` | |
| `created_at` | `datetime` | |

### 5.4 颜色/字体 Design Token（写入 `tailwind.config.ts`）

```
colors:
  ink:    { 900:#1F2937 700:#374151 500:#6B7280 300:#D1D5DB }
  paper:  { 50:#FBFAF7  100:#F4F1EA  200:#EAE4D6 }
  mint:   { 300:#BFE3D4 500:#7BC4A4 700:#3F8E72 }   // 主色：薄荷绿
  apricot:{ 300:#FCD9B7 500:#F5B27D 700:#C77E48 }   // 辅色：杏色
  sky:    { 300:#CCE3F2 500:#7FB4DA }               // 点缀：天青

font:
  sans:    Inter, "PingFang SC", system-ui
  display: "Fraunces", "Source Han Serif", serif
  brand:   "Pacifico", cursive   // 只用于 logo wordmark（webfont，非 Gemini 出图，R-06）
radius:    xl=20px, 2xl=28px
shadow:    card = "0 6px 24px -8px rgba(31,41,55,0.12)"
```

### 5.5 品牌资产清单（已对齐 R-06）

| 文件 | 来源 | 用途 |
|---|---|---|
| `logo.png` | Gemini 出图，透明 PNG @ 1024×1024 | 顶栏左侧主 logo |
| `logo-mark.png` | Gemini 出图，512×512 | favicon / OG image |
| `hero.png` | Gemini 出图，1600×900 | 首页 Hero |
| `cover-placeholder-{1..6}.png` | Gemini 出图，1024×1280 (4:5) | 卡片占位封面 |
| logo wordmark "Wish Island" | **Pacifico webfont 实时渲染**，不出图 | 顶栏右侧文字 logo |

---

## 6. Testing & Acceptance Criteria

### 6.1 自动化

- `apps/api`：`pytest` + `httpx.AsyncClient`，覆盖：
  - `GET /wishes` 默认参数 200，`items.length<=12`。
  - `GET /wishes?category=tool` 仅返回 tool。
  - `GET /wishes?q=记账` 命中至少 1 条。
  - `GET /wishes/{unknown}` → 404 + `WISH_NOT_FOUND`。
  - `POST /wishes/{id}/claim` 返回 201 + `claim_id` 形如 `clm_[0-9a-f]{8}`。
- `apps/web`：`vitest` + `@testing-library/react`，覆盖：
  - `<WishCard />` 渲染 title/cover/stats。
  - `<CategoryChips />` 切换分类时 URL query 更新。
  - 列表空态显示 `<EmptyState variant="empty" />`。
  - **后端 5xx 时显示 `<EmptyState variant="error" />`（R-10 新增）**：通过 `msw` 拦截 mock `/api/v1/wishes` 返回 503，断言 UI 渲染错误态。

### 6.2 人工验收（Definition of Done）

**启动协议（已对齐 R-03 / R-05，4 步）**：

1. `pnpm install`（root，安装前端 workspace 依赖）。
2. `python -m venv .venv && .venv\Scripts\activate && pip install -e apps/api`（Windows；macOS/Linux 用 `source .venv/bin/activate`）。
3. `cp apps/web/.env.example apps/web/.env.local` 与 `cp apps/api/.env.example apps/api/.env`。
4. `pnpm dev`（root；内部由 `concurrently` 同时拉起 `next dev` 与 `uvicorn app.main:app --reload`）。
   - 备选：`pwsh scripts/dev.ps1`（Windows）/ `bash scripts/dev.sh`（macOS/Linux）做相同事情。

**验收项**：

1. 上述 4 步完整跑通，无报错。
2. 浏览器访问 `http://localhost:3000` 看到：Logo、Hero、分类 chips、≥12 张卡片瀑布流。
3. 滚动到底加载更多；切换分类/排序卡片随之变化；**每个分类至少能演示一次分页（mock 已 ≥36 条，R-11）**。
4. 点击任一卡片进入详情，能看到完整描述、wisher、stats、CTA 两个按钮。
5. 点击"召唤 AI" → toast "已为你召唤 AI 构建者，稍后请回来查看进展"。
6. **手动 kill `uvicorn` 后刷新首页**，应看到 `<EmptyState variant="error" />` 而非白屏（R-10）。
7. Lighthouse Mobile（已对齐 R-07）：**Performance ≥ 75、Accessibility ≥ 95、Best Practices ≥ 90**。
8. 视觉：莫兰迪色板统一、圆角统一、所有图片来自 `public/brand/` 或 mock URL，无明显 AI 廉价感。

---

## 7. Risks & Mitigations

| 风险 | 影响 | 缓解 |
|---|---|---|
| Gemini 出图风格漂移导致首页和卡片不一致 | 视觉割裂，"顶级设计"目标失败 | 一次性出图，固定 seed/prompt，统一后处理（裁剪、加品牌色叠加层）；所有占位图来自同一批 |
| 前后端联调 CORS / 端口冲突 | 本地起不来 | next.config rewrite 把 `/api/v1/*` 反代到 `http://127.0.0.1:8000`，前端始终同源 |
| pnpm workspace + Python venv 双栈在 Windows 上路径问题 | 新人入坑成本高 | §6.2 固化 4 步启动协议；并提供 `scripts/dev.ps1` 与 `scripts/dev.sh` 双脚本包装 |
| Mock 数据后续替换为真实 DB 时改动面太大 | 阶段二返工 | 后端在 `store.py` 抽象 `WishStore` Protocol，MVP 用 `JsonStore` 实现，将来换 `PgStore` 零改 router |
| **CSS columns + 无限滚动追加 DOM 时视觉跳动（R-08）** | 中端机滚动体验下降 | MVP：每次追加后给容器加 50ms `transition: none` 抑制重排闪烁；Phase 2 切 `react-virtuoso` 或 `masonic` |
| "无限滚动" 在低端机卡顿 | 跳出率上升 | 使用 IntersectionObserver；MVP 限制每页 12 条；下一阶段引入虚拟化 |
| AI 召唤按钮 MVP 不真起 Agent，可能让用户失望 | 体验落差 | CTA 文案明确为"召唤 AI 构建者（Beta 排队中）"，并在详情页展示一个静态的"构建进度示意" |
| 设计 token 散落各处难维护 | 后续主题切换困难 | 所有色/圆角/阴影只在 `tailwind.config.ts` 中定义，组件层只能用 token，不准写字面值（lint 规则后续加） |
| **Lighthouse Performance 在含大图首页易卡 75–85（R-07）** | 验收阶段反复刷分 | 阈值定为 ≥75；Hero/卡片图全部上 `next/image` 自动 AVIF/WebP + `priority` 仅打首屏；Phase 2 引入边缘图床 |
| **后端 5xx / 网络抖动下白屏（R-10）** | 用户感知崩溃 | `lib/api.ts` 的 `safeFetch()` 统一兜底，UI 降级到 `<EmptyState variant="error" />`，并有"重试"按钮 |

---

## 8. Out of Scope (本期不做)

- 真实用户认证 / OAuth / session（详情页 CTA 仅 toast）。
- 真实 AI Agent 编排（仅返回 mock claim）。
- 评论、点赞落库（前端按钮显示，后端不持久化）。
- 后台管理面板。
- 国际化（仅简体中文）。
- 移动端 App / 桌面端打包。

以上事项会在 MVP 验收后单独立项，本文档以 `wish-island-mvp` 为唯一 scope。

---

**End of spec.** 下游工程师可据此逐文件实现；如发现歧义请回到本文档的对应 §x.y 修订，而非在代码中夹带隐含决策。

---

## 评审结论（Review Verdict）

**结论：✅ 通过（Approved）**

- 所有 **P0 / P1 问题（R-01 ~ R-05）** 已在 v2 文档体内逐条修订并交叉引用至对应章节：
  - R-01 BFF 与 rewrite 冲突 → §2.1 / §2.2 / §3 统一采用 `next.config.rewrites()`，删除 Route Handler 条目。
  - R-02 缺 `routers/__init__.py` → §3 已补。
  - R-03 启动方式三处不一致 → §3 / §6.2 统一为 `concurrently` + 可选 `scripts/dev.{ps1,sh}` 包装。
  - R-04 缺环境变量协议 → §2.1 / §3 补 `.env.example` 并约定 `NEXT_PUBLIC_API_BASE_URL` / `API_PROXY_TARGET` / `APP_HOST` / `APP_PORT` / `CORS_ORIGINS`。
  - R-05 启动命令不完整 → §6.2 固化为 4 步启动协议并在 README 中固化。
- **P2 问题（R-06 ~ R-11）** 已全部登记入 §7 风险表 / §5.5 资产清单 / §6.1 自动化用例 / §6.2 阈值，由实施阶段或 Phase 2 跟进，不阻塞当前 MVP 实施。
- 评审范围限定为本 `spec.md`，未修改任何源代码（符合约束）。

**下游工程师可直接以本文件 v2 作为单一事实源开始实施。**

---

## 实施过程发现的方案缺陷（Issues Found During Implementation）

实施阶段在严格遵照 §3 文件表的前提下，发现以下 3 处 §3 未列、但实现 §2 / §4 / §6 需求必须存在的辅助文件。均不偏离方案意图，仅是工程必备脚手架；记录在此供后续 spec v3 补登 §3 表。

| 路径 | 类型 | 必要性 |
|---|---|---|
| `apps/web/app/wish/[id]/claim-actions.tsx` | client component | §2.2 第 2 条与 §6.2 第 5 条要求详情页的「召唤 AI」「人工认领」CTA 是交互按钮；`page.tsx` 自身是 RSC，必须把 `useTransition`+`createClaim()`+toast 这部分拆到一个 client 子组件。位于路由文件夹内，命名沿用 next/app conventions |
| `apps/web/app/wish/[id]/not-found.tsx` | route file | §4.2 要求 `/wishes/{unknown}` → 404；为响应 `notFound()` 调用，Next.js 14 App Router 约定必须有同目录 `not-found.tsx` |
| `apps/web/app/globals.css` | global stylesheet | shadcn/Tailwind 标准入口；`layout.tsx` 必须 `import "./globals.css"` 才能让 Tailwind 注入生效。被 `components.json` 的 `tailwind.css` 字段引用 |
| `apps/web/.eslintrc.json` | lint config | `eslint-config-next` 的标配；`pnpm build` 阶段会自动跑 next lint，缺它会 warn 但不阻塞 |
| `apps/api/tests/__init__.py` | empty package marker | 让 pytest 在 setuptools 打包模式下能定位 tests/ 子包 |
| `scripts/_gen_mock.py` | one-off generator | 用于一次性生成 `apps/api/app/mock/wishes.json` (≥36 条) 与 `makers.json`；产物已落地，脚本可保留供调整种子数据时复用 |

> 这些条目均**不改动 §3 列出文件的任何意图**，仅补齐了实现 §2 / §4 / §6.2 时无法回避的工程约定文件。
