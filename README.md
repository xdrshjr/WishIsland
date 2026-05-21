# 许愿岛 (Wish Island)

> 软件构建需求的双边社区平台 — 需求方许愿，人工或 AI Maker 接单 / 自动构建。

本仓库是 **MVP 阶段**，仅交付完整工程骨架 + 首页 + 卡片浏览体验；业务数据全部 mock，不接真实数据库 / 真实 Agent 编排链路。

## 技术栈

- **前端**：Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion + TanStack Query。
- **后端**：Python 3.11 + FastAPI + uvicorn + Pydantic v2（纯 mock，JSON 文件作存储）。
- **包管理**：pnpm workspace（前端） + venv/pip（后端）。

详细架构与设计决策见 [`docs/plans/wish-island-mvp/spec.md`](docs/plans/wish-island-mvp/spec.md)。

## 本地启动（4 步协议）

> 已对齐 spec §6.2 R-03 / R-05。

```bash
# 1. 安装前端 workspace 依赖
pnpm install

# 2. 创建 Python 虚拟环境并安装后端
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
# source .venv/bin/activate
pip install -e apps/api

# 3. 复制环境变量样例
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env

# 4. 一键启动前后端
pnpm dev
```

启动后：

- 前端：<http://localhost:3000>
- 后端：<http://127.0.0.1:8000>（前端通过 `next.config.rewrites()` 反代 `/api/v1/*` 到此端口）

### 备选启动包装

- Windows：`pwsh scripts/dev.ps1`
- macOS / Linux：`bash scripts/dev.sh`

## 目录结构

```
DreamIsland/
├── apps/
│   ├── web/          # Next.js 前端
│   └── api/          # FastAPI 后端 (mock)
├── docs/plans/       # 设计文档
├── scripts/          # 一键启动脚本
├── package.json      # workspace root + concurrently scripts
└── pnpm-workspace.yaml
```

## 后续阶段（Out of Scope）

真实用户认证、真实 AI Agent 编排、评论/点赞落库、后台管理、国际化、移动端 App — 均在 MVP 验收后单独立项。
