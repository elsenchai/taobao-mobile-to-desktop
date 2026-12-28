// ==UserScript==
// @name         Taobao Mobile to Desktop
// @namespace    https://github.com/elsenchai/taobao-mobile-to-desktop
// @version      3.1
// @description  Redirect mobile Taobao/Tmall item links to desktop with SKU preservation, 0-account pause toggle, SPA navigation support, loop protection, and shunt fix. Zero tracking, zero external dependencies.
// @license      MIT
// @homepageURL  https://github.com/elsenchai/taobao-mobile-to-desktop
// @supportURL   https://github.com/elsenchai/taobao-mobile-to-desktop/issues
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
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
    'use strict';

    const DEBUG = false;
    const PAUSED_KEY = 'tb_desktop_paused';
    const GUARD_KEY = 'tb_desktop_redirect_guard';
    const COOLDOWN_MS = 10_000;

    function log(...args) {
        if (DEBUG) {
            console.log('%c[TB-Desktop]', 'color:#ff5000;font-weight:bold', ...args);
        }
    }

    // Tampermonkey popup menu toggle (great for 0-account browsing)
    function isPaused() {
        return GM_getValue(PAUSED_KEY, false);
    }

    function registerMenu() {
        const paused = isPaused();
        const label = paused
            ? '▶️ Resume Desktop Redirects (Currently Paused)'
            : '⏸️ Pause Redirects (0-Account Mode)';

        GM_registerMenuCommand(label, () => {
            GM_setValue(PAUSED_KEY, !paused);
            window.location.reload();
        });
    }

    function getNumericParam(url, keys) {
        for (const key of keys) {
            const val = url.searchParams.get(key);
            if (val && /^\d+$/.test(val)) return val;
        }

        if (url.hash) {
            const hashQueryIndex = url.hash.indexOf('?');
            if (hashQueryIndex !== -1) {
                const hashParams = new URLSearchParams(url.hash.slice(hashQueryIndex + 1));
                for (const key of keys) {
                    const val = hashParams.get(key);
                    if (val && /^\d+$/.test(val)) return val;
                }
            }
        }

        return null;
    }

    function extractItemId(url) {
        const fromParams = getNumericParam(url, ['id', 'itemId', 'item_id', 'num_iid']);
        if (fromParams) return fromParams;

        // Path-based formats (e.g. /item/123456.htm or /detail/123456)
        const pathMatch = url.href.match(/\/(?:item|detail)\/(\d+)(?:\.htm|\/|$|\?)/i);
        return pathMatch ? pathMatch[1] : null;
    }

    function canRedirect(itemId) {
        try {
            const last = JSON.parse(sessionStorage.getItem(GUARD_KEY) || 'null');
            if (last && last.id === itemId && Date.now() - last.time < COOLDOWN_MS) {
                log(`Loop guard blocked repeat redirect for item ${itemId}`);
                return false;
            }
            sessionStorage.setItem(GUARD_KEY, JSON.stringify({ id: itemId, time: Date.now() }));
            return true;
        } catch (_) {
            // Fail safely if sessionStorage is unavailable
            return false;
        }
    }

    function handleNavigation() {
        if (isPaused()) {
            log('Paused (0-Account Mode) — skipping redirect');
            return;
        }

        let url;
        try {
            url = new URL(window.location.href);
        } catch (_) {
            return;
        }

        // 0. Redirect bare uland -> mos.m.taobao.com/itaobao/aitbh5 shunt back to desktop Taobao
        if (url.hostname === 'mos.m.taobao.com' && url.pathname.startsWith('/itaobao/aitbh5')) {
            log('Redirecting mos.m.taobao.com aitbh5 shunt to desktop home');
            window.location.replace('https://www.taobao.com/');
            return;
        }

        // 1. Only run on likely product/detail URLs
        const looksLikeItemPage =
            /\/(detail|item)/i.test(url.pathname) ||
            url.searchParams.has('id') ||
            url.searchParams.has('itemId') ||
            /[?#&](id|itemId)=\d+/i.test(url.hash);

        if (!looksLikeItemPage) return;

        // 2. Extract item ID (and optional numeric skuId)
        const itemId = extractItemId(url);
        if (!itemId) return;

        const skuId = getNumericParam(url, ['skuId', 'sku_id']);

        // 3. Guard against redirect loops
        if (!canRedirect(itemId)) return;

        // 4. Preserve Tmall vs Taobao destination
        const targetHost = url.hostname.includes('tmall')
            ? 'https://detail.tmall.com/item.htm'
            : 'https://item.taobao.com/item.htm';

        const destination = skuId
            ? `${targetHost}?id=${itemId}&skuId=${skuId}`
            : `${targetHost}?id=${itemId}`;

        log('Redirecting to', destination);
        window.location.replace(destination);
    }

    // Prefer native Navigation API; fall back to History API hooks
    function hookSpaNavigation() {
        if (window.navigation) {
            window.navigation.addEventListener('currententrychange', () => {
                queueMicrotask(handleNavigation);
            });
            return;
        }

        const origPushState = history.pushState;
        const origReplaceState = history.replaceState;

        history.pushState = function (...args) {
            const result = origPushState.apply(this, args);
            handleNavigation();
            return result;
        };

        history.replaceState = function (...args) {
            const result = origReplaceState.apply(this, args);
            handleNavigation();
            return result;
        };

        window.addEventListener('popstate', handleNavigation);
        window.addEventListener('hashchange', handleNavigation);
    }

    registerMenu();
    handleNavigation();
    hookSpaNavigation();
})();
