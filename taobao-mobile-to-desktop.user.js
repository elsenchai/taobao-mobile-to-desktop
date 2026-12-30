// ==UserScript==
// @name         Taobao Mobile to Desktop
// @namespace    https://github.com/elsenchai/taobao-mobile-to-desktop
// @version      3.2
// @description  Redirect mobile Taobao/Tmall item links to desktop with SKU preservation, 0-account pause toggle, SPA navigation support, cross-origin loop kick-out, and shunt fix. Zero tracking, zero external dependencies.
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

    // Loop protection tuning
    const WINDOW_MS = 15_000;       // Window to count repeated redirects for the same item
    const MAX_ATTEMPTS = 2;         // Kick out if redirected >= 2 times within WINDOW_MS
    const KICKOUT_MS = 60_000;      // Stay hands-off for 60s after detecting a loop

    // In-code exclusions (protects against SPA navigation bypassing @exclude)
    const BLOCKED_PATH_RE = /\/(login|cart|order|pay|cashier|app\/im|logout|sec)\b/i;

    function log(...args) {
        if (DEBUG) {
            console.log('%c[TB-Desktop]', 'color:#ff5000;font-weight:bold', ...args);
        }
    }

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

        // Match strictly against pathname so tracking params/hashes never spoof an item ID
        const pathMatch = url.pathname.match(/\/(?:item|detail)\/(\d+)(?:\.htm|\/|$)/i);
        return pathMatch ? pathMatch[1] : null;
    }

    /**
     * Cross-origin loop guard using GM storage.
     * Detects ping-pong loops (mobile -> desktop -> login -> mobile) and auto kicks out.
     */
    function canRedirect(itemId) {
        const now = Date.now();
        let state = null;

        try {
            state = GM_getValue(GUARD_KEY, null);
            if (typeof state === 'string') {
                state = JSON.parse(state);
            }
        } catch (_) {
            state = null;
        }

        if (state && state.id === itemId) {
            // Currently kicked out due to an earlier loop
            if (state.kickedUntil && now < state.kickedUntil) {
                const remaining = Math.ceil((state.kickedUntil - now) / 1000);
                log(`Loop kick-out active for item ${itemId} (${remaining}s remaining)`);
                return false;
            }

            // Still inside the rapid-repeat detection window
            if (now - state.time < WINDOW_MS) {
                const nextCount = (state.count || 1) + 1;

                if (nextCount >= MAX_ATTEMPTS) {
                    // Trip the circuit breaker and kick out
                    GM_setValue(GUARD_KEY, {
                        id: itemId,
                        time: now,
                        count: nextCount,
                        kickedUntil: now + KICKOUT_MS,
                    });
                    log(`Loop detected for item ${itemId}! Kicking out for ${KICKOUT_MS / 1000}s`);
                    return false;
                }

                GM_setValue(GUARD_KEY, {
                    id: itemId,
                    time: now,
                    count: nextCount,
                    kickedUntil: 0,
                });
                return true;
            }
        }

        // First seen (or previous window expired): record attempt #1
        try {
            GM_setValue(GUARD_KEY, {
                id: itemId,
                time: now,
                count: 1,
                kickedUntil: 0,
            });
            return true;
        } catch (_) {
            // Fail safely if GM storage somehow throws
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

        // Never touch login, cart, order, payment, or IM routes (even via SPA nav)
        if (BLOCKED_PATH_RE.test(url.pathname)) {
            log('Blocked path skipped:', url.pathname);
            return;
        }

        // 0. Redirect bare uland -> mos.m.taobao.com/itaobao/aitbh5 shunt back to desktop Taobao
        if (url.hostname === 'mos.m.taobao.com' && url.pathname.startsWith('/itaobao/aitbh5')) {
            if (!canRedirect('__aitbh5_home__')) return;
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

        // 3. Preserve Tmall vs Taobao destination
        const targetHost = url.hostname.includes('tmall')
            ? 'https://detail.tmall.com/item.htm'
            : 'https://item.taobao.com/item.htm';

        const destination = skuId
            ? `${targetHost}?id=${itemId}&skuId=${skuId}`
            : `${targetHost}?id=${itemId}`;

        // 4. Bail out if already on the exact target URL
        if (url.href === destination) {
            log('Already on clean desktop URL');
            return;
        }

        // 5. Guard against cross-origin redirect loops (auto kick-out)
        if (!canRedirect(itemId)) return;

        log('Redirecting to', destination);
        window.location.replace(destination);
    }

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
