# BlinkAway Cleaner 官网

BlinkAway Cleaner 的静态官网。首页是产品宣传图，图上的下载徽章是可点击热区。隐私政策和服务条款直接使用项目里的两份 HTML，不依赖 JavaScript。

| 项目 | 值 |
| --- | --- |
| 产品名 | BlinkAway Cleaner |
| 版权 | ©2026 BlinkAway Cleaner |
| 联系邮箱 | Winston34alia@icloud.com |
| 隐私政策 | `/privacy/` |
| 服务条款 | `/termsOfService.html` |
| 域名 | `example.com`，上线前要换成真实域名 |
| App Store | `https://apps.apple.com/app/id0000000000`（上线前替换占位 ID） |

宣传图标题是 Smart Cleanup: Free Up Space in Minutes。站点名称、页脚和法律页面使用 BlinkAway Cleaner。

## 本地

需要 Node.js 22.12 或更新版本，以及 pnpm 12。

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm preview
```

`pnpm dev` 可预览首页。开发服务器会直接渲染 `/privacy/` 和 `/termsOfService.html`。

## 上线前

`src/site.js` 里的 `domain` 还是 `example.com`。换成正式域名后，构建会把它写进 canonical。

`store` 目前是占位地址 `https://apps.apple.com/app/id0000000000`。上线前在 `src/site.js` 替换为真实的 App Store ID。

有了正式域名之后，再在 `public/_redirects` 里补上 `www` 到根域名的跳转。

## 素材

- `public/images/blinkaway-cleaner.webp`：页面使用的图。
- `src/assets/originals/blinkaway-cleaner.png`：页面使用的原始宣传图。
- 徽章坐标按 1920×2555 的原图测量。`x` 是左边缘，`y` 是垂直中心。
- `privacy-en.html`：隐私政策原文。构建时渲染为 `/privacy/`。
- `termsOfService.html`：服务条款原文。构建时渲染为 `/termsOfService.html`。

## Cloudflare Pages

| 设置 | 值 |
| --- | --- |
| 构建命令 | `pnpm build` |
| 输出目录 | `dist` |
| Node.js | `22.12.0`（`.node-version`） |
