# Taobao Mobile to Desktop

![CI](https://github.com/elsenchai/taobao-mobile-to-desktop/actions/workflows/lint.yml/badge.svg)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
![Version](https://img.shields.io/badge/version-3.3-orange.svg)
[![Greasy Fork](https://img.shields.io/greasyfork/dt/613369?label=Greasy%20Fork%20Installs&color=670000)](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop)

A lightweight, self-updating Tampermonkey userscript that automatically redirects mobile Taobao & Tmall item links (`m.taobao.com`, `m.intl.taobao.com`, `world.taobao.com`, etc.) to their desktop counterparts—with SKU preservation, cross-origin loop kick-out, SPA navigation support, and a built-in pause toggle for logged-out browsing.

---

### Install

- **[Install from Greasy Fork](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop)** *(Recommended)*
- **[Install directly from GitHub](https://raw.githubusercontent.com/elsenchai/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js)**

*(Requires [Tampermonkey](https://www.tampermonkey.net/) or a compatible userscript manager. Updates automatically when new versions are released.)*

### Features

- **Tmall-Aware Routing & SKU Preservation:** Automatically sends Taobao items to `item.taobao.com` and Tmall items to `detail.tmall.com`, keeping any numeric `skuId` intact.
- **Multi-Way ID Parsing:** Extracts item IDs from query parameters (`id`, `itemId`, `item_id`, `num_iid`), hash fragments (`#/detail?id=...`), and URL paths (`/item/123456.htm`) without letting tracking parameters spoof an ID.
- **Cross-Origin Loop Kick-Out:** Uses Tampermonkey storage (`GM_getValue` / `GM_setValue`) to track redirects across domains. If the same item bounces 2+ times within 15 seconds, the script automatically kicks out to a 60-second cooldown so Taobao can't trap your tab in an infinite loop.
- **Shunt Page Fix:** Redirects bare `mos.m.taobao.com/itaobao/aitbh5` shunt pages cleanly back to desktop `www.taobao.com` (also protected by the loop guard).
- **SPA-Aware & Hardened Exclusions:** Uses the native Navigation API (with `history.pushState`, `replaceState`, `popstate`, and `hashchange` fallbacks) and enforces in-code path exclusions (`login`, `cart`, `order`, `pay`, `cashier`, `app/im`, `logout`, `sec`) so SPA navigations never bypass `@exclude` rules.
- **0-Account Mode Toggle:** Pause or resume redirects anytime directly from the Tampermonkey popup menu (`⏸️ Pause Redirects (0-Account Mode)`).

### Privacy & Security

- **Zero external dependencies:** No `@require` scripts, CDNs, or remote code.
- **Zero tracking:** No `fetch`, `GM_xmlhttpRequest`, analytics, or telemetry.
- **Minimal permissions:** Only requests `GM_getValue`, `GM_setValue`, and `GM_registerMenuCommand` for the pause toggle and cross-origin loop guard.
- **Safe execution:** Strict-mode IIFE with no `eval`, `innerHTML`, or `unsafeWindow` access.

### Known Limitation

Desktop Taobao (`item.taobao.com` / `detail.tmall.com`) enforces a server-side login wall for unauthenticated sessions. If you are browsing without an account, use the **Pause Redirects (0-Account Mode)** option in your Tampermonkey menu.

---

<details>
<summary><strong>简体中文说明 (Simplified-Chinese)</strong></summary>

<br>

一个轻量级、支持自动更新的 Tampermonkey 油猴脚本，用于将淘宝与天猫的移动端商品链接（`m.taobao.com`、`m.intl.taobao.com`、`world.taobao.com` 等）自动重定向至桌面端页面。支持保留 SKU、跨域防死循环熔断、SPA 页面跳转监听，以及适合未登录浏览的暂停开关。

#### 安装

- **[点击此处从 Greasy Fork 安装](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop)** *（推荐）*
- **[点击此处从 GitHub 直接安装](https://raw.githubusercontent.com/elsenchai/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js)**

*（需要安装 [Tampermonkey](https://www.tampermonkey.net/) 或其他兼容的脚本管理器，支持自动更新。）*

#### 主要功能

- **天猫/淘宝自动区分与 SKU 保留：** 淘宝商品跳转至 `item.taobao.com`，天猫商品跳转至 `detail.tmall.com`，并保留数字 `skuId`。
- **多方式 ID 提取：** 支持从查询参数（`id`、`itemId`、`item_id`、`num_iid`）、Hash 路由（`#/detail?id=...`）及路径（`/item/123456.htm`）中解析商品 ID，避免跟踪参数误判。
- **跨域防死循环熔断：** 通过 `GM_getValue` / `GM_setValue` 跨域名记录跳转状态。若同一商品在 15 秒内重复跳转 2 次及以上，脚本将自动熔断并冷却 60 秒，防止页面无限来回刷新。
- **分流页修复：** 自动将 `mos.m.taobao.com/itaobao/aitbh5` 分流页重定向回桌面端 `www.taobao.com`（同样受防循环保护）。
- **支持单页应用 (SPA) 与路径保护：** 优先使用原生 Navigation API（降级兼容 `history.pushState`、`replaceState`、`popstate` 及 `hashchange`），并在代码内强制排除 `login`、`cart`、`order`、`pay`、`cashier`、`app/im` 等敏感路径。
- **免登录暂停开关：** 可直接在 Tampermonkey 菜单栏一键暂停/恢复跳转（`⏸️ Pause Redirects (0-Account Mode)`）。

#### 隐私与安全

- **零外部依赖：** 不使用 `@require` 或任何第三方 CDN。
- **零数据追踪：** 不包含任何网络请求、统计代码或遥测逻辑。
- **最小权限原则：** 仅申请菜单开关和跨域防循环保护所需的 `GM_getValue`、`GM_setValue` 和 `GM_registerMenuCommand`。
- **安全隔离：** 运行于严格模式 IIFE 中，不使用 `eval`、`innerHTML` 或 `unsafeWindow`。

#### 已知限制

桌面端淘宝/天猫商品页对未登录用户会强制跳转登录页。未登录浏览时，请在 Tampermonkey 菜单中开启暂停模式。

</details>

---

### License

[GPL v3](LICENSE)
