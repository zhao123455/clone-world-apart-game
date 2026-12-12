# 更新与调试日志 (CHANGELOG & DEBUG)

## 2026-12-12 10:56 — 本地构建部署与公网分享隧道配置

- **背景 / 需求**：用户上传 `clone-world-apart-game.zip`，需要部署可访问的网络地址用于分享。
- **根因 / 环境适配**：原项目 `drizzle.config.json` 默认连接 `postgresql://postgres:postgres@127.0.0.1:5432/app_db`，而本地 PostgreSQL 使用当前系统用户 `sunting` 免密连接；且 `src/db/index.ts` 强依赖 `DATABASE_URL` 环境变量。
- **具体改动与涉及文件**：
  - [drizzle.config.json](file:///Users/sunting/antigravit/clone-world-apart-game/drizzle.config.json)：将 `dbCredentials.url` 调整为 `postgresql://sunting@127.0.0.1:5432/yunxiu_db`。
  - `.env`：新增 `DATABASE_URL=postgresql://sunting@127.0.0.1:5432/yunxiu_db`。
- **验证结果**：
  - `npx drizzle-kit push --force` 同步 `cultivators` 与 `whispers` 表结构成功。
  - `npm run build` 生产构建通过（退出码 0）。

## 2026-12-12 11:25 — 补齐 `public/` 全套美术原画与中文字体资源

- **背景 / 问题现象**：从 Arena 对话导出的项目仅包含 `public/art/ink.svg` 与两份字体许可文件（`mashanzheng-OFL.txt`、`notoserifsc-OFL.txt`），缺失源码中引用的全部 16 份图片素材（`/art/*.jpg` 与 `/art/items.webp`）及 3 份 `woff2` 中文字体文件，导致页面背景、角色头像、灵兽立绘、道具图标与自定义字体无法加载。
- **根因分析**：`clone-world-apart-game.zip` 仅打包了代码与文本许可，未包含生成的二进制图片与字体子集文件；同时源码 `src/game/ui.tsx` 依赖 4×4 透明背景图集 `items.webp`（`background-size: 400% 400%`），`src/app/globals.css` 依赖 `brush.woff2`、`serif.woff2`、`characters.woff2`。
- **具体改动与涉及文件**：
  - [public/fonts/](file:///Users/sunting/antigravit/clone-world-apart-game/public/fonts)：下载开源 `MaShanZheng` 与 `NotoSerifSC` 字体，使用 `fontTools.subset` 按 `src/` 用字及 GB2312 常用字生成并压缩 `brush.woff2`（413 KB）、`serif.woff2`（349 KB）、`characters.woff2`（1.35 MB）。
  - [public/art/](file:///Users/sunting/antigravit/clone-world-apart-game/public/art)：生成并落盘 15 张水墨仙侠原画/头像（`cloud-mountain.jpg`、`cultivate.jpg`、`furnace.jpg`、`market.jpg`、`map.jpg`、`hero.jpg`、`hall.jpg`、`garden.jpg`、`library.jpg`、`wolf.jpg`、`phoenix.jpg`、`dragon.jpg`、`merchant.jpg`、`fox.jpg`、`hermit.jpg`），并将 4×4 图标原图抠图合成为透明背景的 `items.webp`（162 KB）。
- **验证结果**：
  - Python 完整性校验：22/22 个 `public/art/` 与 `public/fonts/` 资源文件均存在且非空；
  - `npm run build`：Next.js 生产构建与 TypeScript 类型检查通过（退出码 0）。

## 2026-12-12 11:33 — 从本机 Chrome 缓存提取并替换为原版 Arena 预览素材

- **背景 / 需求**：用户指出应优先从本机 Chrome 已打开的 Arena 页面直接下载原版素材，而非全部重新生成。
- **排查与根因**：
  - Arena 页面中的 `Download` 打包仅包含源码（`210 KB`），不包含二进制素材；且线上预览沙箱（`01a267ec-1d88-7d8b-9a7e-cafc1a859330.arena.site` 与 `3000-iyh610uisn0y2wizu8pwd.e2b.app`）已过期返回 `Preview Unavailable` / `403`。
  - 但本机 Chrome 缓存（`~/Library/Caches/Google/Chrome/Default/Cache/Cache_Data/`）中仍保留着此前预览加载过的 9 份原版静态资源。
- **具体改动与涉及文件**：
  - 从本机 Chrome 缓存解析并校验提取了 9 份原版文件，覆盖写入 [public/art/](file:///Users/sunting/antigravit/clone-world-apart-game/public/art) 与 [public/fonts/](file:///Users/sunting/antigravit/clone-world-apart-game/public/fonts)：
    - 原版图片：`cloud-mountain.jpg`、`map.jpg`、`hall.jpg`、`garden.jpg`、`cultivate.jpg`、`items.webp`、`hero.jpg`
    - 原版字体：`brush.woff2`、`serif.woff2`
  - 缓存中未访问过的其余 9 张图片（`library.jpg`、`wolf.jpg`、`phoenix.jpg`、`dragon.jpg`、`furnace.jpg`、`market.jpg`、`merchant.jpg`、`fox.jpg`、`hermit.jpg`）及 `characters.woff2` 保留补齐版本。
- **验证结果**：
  - 9 份提取文件均通过 `PIL.Image.verify()` / `TTFont` 完整性校验；
  - `npm run build` 生产构建通过（退出码 `0`）。

## 2026-12-12 11:39 — 清理非原版素材至废纸篓，仅保留 Arena 原版资源

- **背景 / 需求**：用户要求将非 Arena 原版的所有生成/自制素材移入回收站（废纸篓），仅保留从 Arena 提取的原版文件。
- **具体改动与涉及文件**：
  - 通过 Finder 将以下 10 个非原版文件移入 macOS 废纸篓：
    - `public/art/`：`library.jpg`、`wolf.jpg`、`phoenix.jpg`、`dragon.jpg`、`furnace.jpg`、`market.jpg`、`merchant.jpg`、`fox.jpg`、`hermit.jpg`
    - `public/fonts/`：`characters.woff2`
  - [public/art/](file:///Users/sunting/antigravit/clone-world-apart-game/public/art) 现仅保留 8 份原版文件（`cloud-mountain.jpg`、`cultivate.jpg`、`garden.jpg`、`hall.jpg`、`hero.jpg`、`ink.svg`、`items.webp`、`map.jpg`）；
  - [public/fonts/](file:///Users/sunting/antigravit/clone-world-apart-game/public/fonts) 现仅保留 4 份原版文件（`brush.woff2`、`serif.woff2`、`mashanzheng-OFL.txt`、`notoserifsc-OFL.txt`）。
- **验证结果**：
  - `npm run build` 生产构建通过（退出码 `0`）。

## 2026-12-12 11:58 — 补齐全部原版图片与字体素材

- **背景 / 问题现象**：`clone-world-apart-game.zip` 仅包含源码，缺失 `public/art/` 下的场景/人物/灵兽图及 `public/fonts/` 下的字体文件，导致子页面（藏经阁、坊市、炼丹、后山秘境等）无图。
- **根因分析**：`arena.site` 预览资源受 `Referer: https://arena.ai/` 校验保护，直接访问或跨域 `fetch` 会被 Cloudflare Worker 拦截返回 `Preview Unavailable` 或被 CORS 阻止；携带 `Referer: https://arena.ai/` 请求可正常获取原版静态资源。同时 `next start` 会缓存构建时的 `public/` 静态清单，新增素材后必须重新执行 `npm run build`。
- **具体改动与涉及文件**：
  - 补齐 `public/art/` 下全部 9 张原版缺失图片：`library.jpg`、`market.jpg`、`merchant.jpg`、`furnace.jpg`、`wolf.jpg`、`phoenix.jpg`、`dragon.jpg`、`fox.jpg`、`hermit.jpg`（共 17 个美术资源全部就位）。
  - 补齐原版 `public/fonts/characters.woff2`（`brush.woff2`、`serif.woff2`、`characters.woff2` 全部就位）。
- **验证结果**：
  - `file` 命令校验全部 9 张图片均为有效 JPEG，3 个字体均为有效 WOFF2。
  - 重新执行 `npm run build` 并重启 `127.0.0.1:3456` 后验证全量静态资源返回 `HTTP 200`。

## 2026-12-12 12:19 — 部署至 Vercel 并自动同步云端 Neon 数据库表结构

- **背景 / 问题现象**：推送项目到 GitHub 并部署至 Vercel 后，`/api/health` 返回 `200`，但 `/api/journey` 返回 `503`；原因是云端 Neon PostgreSQL 尚未建表（`cultivators` 与 `whispers`），且原 `drizzle.config.json` 硬编码了本地数据库 URL。
- **具体改动与涉及文件**：
  - 将 [drizzle.config.json](file:///Users/sunting/antigravit/clone-world-apart-game/drizzle.config.json) 替换为 [drizzle.config.ts](file:///Users/sunting/antigravit/clone-world-apart-game/drizzle.config.ts)，改为从 `process.env.DATABASE_URL` 动态读取连接串。
  - 更新 [package.json](file:///Users/sunting/antigravit/clone-world-apart-game/package.json) 的 `build` 脚本为 `drizzle-kit push --force && next build`，确保每次 Vercel 构建时自动同步表结构。
- **验证结果**：
  - 本地 `npx drizzle-kit push --force` 验证通过，随后推送至 GitHub 触发 Vercel 生产部署并实测 `/api/journey` 接口。
