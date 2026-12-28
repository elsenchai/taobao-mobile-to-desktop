# Taobao Mobile to Desktop

![CI](https://github.com/elsenchai/taobao-mobile-to-desktop/actions/workflows/workflow-lint.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-3.0-orange.svg)
[![Greasy Fork](https://img.shields.io/greasyfork/dt/613369?label=Greasy%20Fork%20Installs&color=670000)](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop)

A lightweight, self-updating Tampermonkey userscript that automatically redirects mobile Taobao & Tmall item links (`m.taobao.com`, `m.intl.taobao.com`, `world.taobao.com`, etc.) to their desktop counterparts—with loop protection, SPA navigation support, and a built-in pause toggle for logged-out browsing.

---

### Install

* **[Install from Greasy Fork](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop)** *(Recommended)*
* **[Install directly from GitHub](https://raw.githubusercontent.com/elsenchai/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js)**

*(Requires [Tampermonkey](https://www.tampermonkey.net/) or a compatible userscript manager. Updates automatically when new versions are released.)*

### Features

* **Tmall-Aware Routing:** Automatically sends Taobao items to `item.taobao.com` and Tmall items to `detail.tmall.com`.
* **Multi-Way ID Parsing:** Extracts item IDs from query parameters (`id`, `itemId`, `item_id`, `num_iid`), hash fragments (`#/detail?id=...`), and URL paths (`/item/123456.htm`).
* **Redirect-Loop Guard:** Uses a 10-second `sessionStorage` cooldown so Taobao can't trap your tab in an infinite redirect loop.
* **Shunt Page Fix:** Redirects bare `mos.m.taobao.com/itaobao/aitbh5` shunt pages cleanly back to desktop `www.taobao.com`.
* **SPA-Aware:** Hooks `history.pushState`, `replaceState`, `popstate`, and `hashchange` to catch in-page navigations without requiring a full reload.
* **0-Account Mode Toggle:** Pause or resume redirects anytime directly from the Tampermonkey popup menu (`⏸️ Pause Redirects (0-Account Mode)`).

### Privacy & Security

* **Zero external dependencies:** No `@require` scripts, CDNs, or remote code.
* **Zero tracking:** No `fetch`, `GM_xmlhttpRequest`, analytics, or telemetry.
* **Minimal permissions:** Only requests `GM_getValue`, `GM_setValue`, and `GM_registerMenuCommand` for the pause toggle.
* **Safe execution:** Strict-mode IIFE with no `eval`, `innerHTML`, or `unsafeWindow` access.

### Known Limitation

Desktop Taobao (`item.taobao.com` / `detail.tmall.com`) enforces a server-side login wall for unauthenticated sessions. If you are browsing without an account, use the **Pause Redirects (0-Account Mode)** option in your Tampermonkey menu.

---

<details>
<summary><strong>简体中文说明 (Simplified-Chinese)</strong></summary>

<br>

一个轻量级、支持自动更新的 Tampermonkey 油猴脚本，用于将淘宝与天猫的移动端商品链接（`m.taobao.com`、`m.intl.taobao.com`、`world.taobao.com` 等）自动重定向至桌面端页面。内置防死循环保护、SPA 页面跳转监听，以及适合未登录浏览的暂停开关。

#### 安装

* **[点击此处从 Greasy Fork 安装](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop)** *（推荐）*
* **[点击此处从 GitHub 直接安装](https://raw.githubusercontent.com/elsenchai/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js)**

*（需要安装 [Tampermonkey](https://www.tampermonkey.net/) 或其他兼容的脚本管理器，支持自动更新。）*

#### 主要功能

* **天猫/淘宝自动区分：** 淘宝商品跳转至 `item.taobao.com`，天猫商品跳转至 `detail.tmall.com`。
* **多方式 ID 提取：** 支持从查询参数（`id`、`itemId`、`item_id`、`num_iid`）、Hash 路由（`#/detail?id=...`）及路径（`/item/123456.htm`）中解析商品 ID。
* **防重定向死循环：** 通过 `sessionStorage` 提供 10 秒冷却保护，防止页面无限刷新。
* **分流页修复：** 自动将 `mos.m.taobao.com/itaobao/aitbh5` 分流页重定向回桌面端 `www.taobao.com`。
* **支持单页应用 (SPA)：** 监听 `history.pushState`、`replaceState`、`popstate` 及 `hashchange`，无需整页刷新即可生效。
* **免登录暂停开关：** 可直接在 Tampermonkey 菜单栏一键暂停/恢复跳转（`⏸️ Pause Redirects (0-Account Mode)`）。

#### 隐私与安全

* **零外部依赖：** 不使用 `@require` 或任何第三方 CDN。
* **零数据追踪：** 不包含任何网络请求、统计代码或遥测逻辑。
* **最小权限原则：** 仅申请菜单开关所需的 `GM_getValue`、`GM_setValue` 和 `GM_registerMenuCommand`。
* **安全隔离：** 运行于严格模式 IIFE 中，不使用 `eval`、`innerHTML` 或 `unsafeWindow`。

#### 已知限制

桌面端淘宝/天猫商品页对未登录用户会强制跳转登录页。未登录浏览时，请在 Tampermonkey 菜单中开启暂停模式。

</details>

---

### License

[MIT](LICENSE)
