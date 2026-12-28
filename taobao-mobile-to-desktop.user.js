// ==UserScript==
// @name         Taobao Mobile to Desktop
// @namespace    https://github.com/elsenchai/taobao-mobile-to-desktop
// @version      2.2
// @description  Redirect mobile Taobao item links to desktop with fallback parsing, loop protection, and mos.m.taobao.com shunt fix
// @license      MIT
// @icon         https://img.alicdn.com/tfs/TB1yvFEXgMPMeJjy1XdXXasrXXa-192-192.png
// @match        *://*.m.taobao.com/*
// @match        *://m.intl.taobao.com/*
// @match        *://world.taobao.com/item/*
// @match        *://world.tmall.com/item/*
// @exclude      *://market.m.taobao.com/app/im/*
// @exclude      *://*.m.taobao.com/*/login*
// @exclude      *://*.m.taobao.com/*/cart*
// @exclude      *://*.m.taobao.com/*/order*
// @updateURL    https://raw.githubusercontent.com/elsenchai/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js
// @downloadURL  https://raw.githubusercontent.com/elsenchai/taobao-mobile-to-desktop/main/taobao-mobile-to-desktop.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const url = new URL(window.location.href);
    const fullHref = url.href;

    // 0. Redirect bare uland -> mos.m.taobao.com/itaobao/aitbh5 shunt page back to desktop Taobao
    if (url.hostname === 'mos.m.taobao.com' && url.pathname.startsWith('/itaobao/aitbh5')) {
        window.location.replace('https://www.taobao.com/');
        return;
    }

    // 1. Only run on likely product/detail URLs so non-product pages aren't touched
    const looksLikeItemPage =
        /\/(detail|item)/i.test(url.pathname) ||
        url.searchParams.has('id') ||
        url.searchParams.has('itemId') ||
        /[?#&](id|itemId)=\d+/i.test(url.hash);

    if (!looksLikeItemPage) return;

    // 2. Fallback ID extraction (query params -> hash params -> path regex)
    function extractItemId() {
        const paramKeys = ['id', 'itemId', 'item_id', 'num_iid'];

        // Standard query string
        for (const key of paramKeys) {
            const val = url.searchParams.get(key);
            if (val && /^\d+$/.test(val)) return val;
        }

        // Hash fragment (e.g. #/detail?id=123456)
        if (url.hash) {
            const hashQueryIndex = url.hash.indexOf('?');
            if (hashQueryIndex !== -1) {
                const hashParams = new URLSearchParams(url.hash.slice(hashQueryIndex + 1));
                for (const key of paramKeys) {
                    const val = hashParams.get(key);
                    if (val && /^\d+$/.test(val)) return val;
                }
            }
        }

        // Path-based formats (e.g. /item/123456.htm or /detail/123456)
        const pathMatch = fullHref.match(/\/(?:item|detail)\/(\d+)(?:\.htm|\/|$|\?)/i);
        if (pathMatch) return pathMatch[1];

        return null;
    }

    const itemId = extractItemId();
    if (!itemId) return;

    // 3. Redirect-loop guard (blocks repeating the same ID within 10 seconds)
    const GUARD_KEY = 'tb_desktop_redirect_guard';
    const COOLDOWN_MS = 10_000;

    try {
        const last = JSON.parse(sessionStorage.getItem(GUARD_KEY) || 'null');
        if (last && last.id === itemId && Date.now() - last.time < COOLDOWN_MS) {
            console.warn(`[Taobao Desktop] Stopped redirect loop for item ${itemId}`);
            return;
        }
        sessionStorage.setItem(GUARD_KEY, JSON.stringify({ id: itemId, time: Date.now() }));
    } catch (_) {
        // If sessionStorage is blocked, fail safely rather than risking a loop
        return;
    }

    // 4. Preserve Tmall vs Taobao destination
    const targetHost = url.hostname.includes('tmall')
        ? 'https://detail.tmall.com/item.htm'
        : 'https://item.taobao.com/item.htm';

    window.location.replace(`${targetHost}?id=${itemId}`);
})();
