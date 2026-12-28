# Taobao Mobile → Desktop Redirector

Lightweight Tampermonkey userscript that automatically redirects mobile Taobao & Tmall product links to their full desktop versions—without breaking web chat, login, or cart pages.

## Features
- **Zero-delay redirects** (`@run-at document-start`)
- **4-way fallback ID parsing** (query params, hash fragments, path regex)
- **Built-in redirect-loop guard** via `sessionStorage`
- **Tmall-aware** (routes `world.tmall.com` to `detail.tmall.com`)
- **Safe exclusions** for WangWang chat (`/app/im/*`), login, cart, and order pages
- **Auto-updates** directly from GitHub

## Installation
1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. **[Click here to install the script]([https://raw.githubusercontent.com/<YOUR_USERNAME>/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js](https://greasyfork.org/en/scripts/613369-taobao-mobile-to-desktop))**
3. Click **Install** when Tampermonkey prompts you.
