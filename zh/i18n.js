/* ===========================================================================
 * Super Rarity Orbs —— 简体中文汉化层（运行时覆盖，不改动游戏逻辑）
 * 1) 正则规则先处理带数字的动态句子；2) 词条表（整词边界、最长优先）补全静态文案。
 * 语言切换：设置面板「语言 / Language」，切到 English 时本层完全不运行。
 * =========================================================================== */
(function () {
    "use strict";

    var STORE_KEY = "sro_lang";
    var lang = "zh";
    try { lang = localStorage.getItem(STORE_KEY) || "zh"; } catch (e) { lang = "zh"; }
    window.SRO_LANG = lang;

    window.setGameLanguage = function (value) {
        var next = value === "en" ? "en" : "zh";
        try { localStorage.setItem(STORE_KEY, next); } catch (e) { }
        location.reload();
    };

    var selectEl = document.getElementById("languageSelect");
    if (selectEl) selectEl.value = lang;

    if (lang !== "zh") return;   // 英文模式：等于原版

    var DICT = window.SRO_DICT || {};
    var RULES = (window.SRO_RULES || []).slice();
    var POST = (window.SRO_RULES_POST || []).slice();

    // 词条去掉首尾空格后建表（避免带空格的短词抢先命中）
    var pairs = [];
    Object.keys(DICT).forEach(function (k) {
        var key = k.trim();
        if (!key) return;
        if (DICT[k] === undefined || DICT[k] === key) return;
        pairs.push([key, DICT[k]]);
    });
    pairs.sort(function (a, b) { return b[0].length - a[0].length; });
    var MAP = new Map(pairs);

    function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
    var parts = pairs.map(function (p) {
        var k = p[0];
        return (/^[A-Za-z]/.test(k) ? "(?<![A-Za-z])" : "") + esc(k) + (/[A-Za-z]$/.test(k) ? "(?![A-Za-z])" : "");
    });
    var RE = parts.length ? new RegExp(parts.join("|"), "g") : null;

    var cache = new Map();

    function translate(raw) {
        if (!raw || !/[A-Za-z]/.test(raw)) return null;
        var text = raw.replace(/\s+/g, " ").trim();
        if (!/[A-Za-z]/.test(text)) return null;
        var cached = cache.get(text);
        if (cached !== undefined) return cached === text ? null : cached;

        var out = text;
        for (var i = 0; i < RULES.length; i++) {
            var re = RULES[i][0];
            re.lastIndex = 0;
            if (re.test(text)) { out = text.replace(re, RULES[i][1]); break; }
        }
        if (RE) {
            RE.lastIndex = 0;
            out = out.replace(RE, function (m) {
                var v = MAP.get(m);
                return v === undefined ? m : v;
            });
        }
        out = out.replace(/\s+/g, " ").replace(/\s+([，。、；：）」！？])/g, "$1").trim();
        // 收尾规则：编号前缀、时间单位等（词条替换之后再跑，避免打断整句匹配）
        for (var k = 0; k < POST.length; k++) {
            POST[k][0].lastIndex = 0;
            out = out.replace(POST[k][0], POST[k][1]);
        }
        if (cache.size > 5000) cache.clear();
        cache.set(text, out);
        return out === text ? null : out;
    }
    window.SRO_ZH = {
        t: translate,
        // 给源码侧（如 canvas 文本）用：没有译文时原样返回
        c: function (s) { var t = translate(String(s)); return t === null ? String(s) : t; },
        lang: lang
    };

    var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CANVAS: 1, CODE: 1, PRE: 1 };
    var ATTRS = ["title", "placeholder", "aria-label", "alt"];

    function isSkipped(el) {
        if (!el) return true;
        if (SKIP_TAGS[el.tagName]) return true;
        if (el.classList && el.classList.contains("no-i18n")) return true;
        return false;
    }

    function doText(node) {
        if (!node || !node.parentElement) return;
        if (isSkipped(node.parentElement)) return;
        var out = translate(node.nodeValue);
        if (out !== null) node.nodeValue = out;
    }

    function doAttrs(el) {
        if (!el || !el.getAttribute) return;
        for (var i = 0; i < ATTRS.length; i++) {
            var v = el.getAttribute(ATTRS[i]);
            if (!v) continue;
            var out = translate(v);
            if (out !== null) el.setAttribute(ATTRS[i], out);
        }
    }

    function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { doText(root); return; }
        if (root.nodeType !== 1) return;
        if (isSkipped(root)) return;
        doAttrs(root);
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
        var n = walker.nextNode();
        while (n) {
            if (n.nodeType === 3) doText(n);
            else if (n.nodeType === 1 && !isSkipped(n)) doAttrs(n);
            n = walker.nextNode();
        }
    }

    window.SRO_ZH.sweep = function (root) { walk(root || document.body); };

    var pending = false, queue = [];
    function flush() {
        pending = false;
        var list = queue; queue = [];
        for (var i = 0; i < list.length; i++) {
            var m = list[i];
            try {
                if (m.type === "characterData") doText(m.target);
                else if (m.type === "childList") {
                    for (var j = 0; j < m.addedNodes.length; j++) {
                        var n = m.addedNodes[j];
                        if (n.nodeType === 3) doText(n);
                        else if (n.nodeType === 1) walk(n);
                    }
                } else if (m.type === "attributes") doAttrs(m.target);
            } catch (e) { }
        }
    }

    function start() {
        document.documentElement.lang = "zh-CN";
        var titleZh = translate(document.title);
        if (titleZh !== null) document.title = titleZh;
        var body = document.body;
        if (!body) { setTimeout(start, 20); return; }
        walk(body);
        var obs = new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) queue.push(muts[i]);
            if (!pending) { pending = true; queueMicrotask(flush); }
        });
        obs.observe(body, {
            subtree: true, childList: true, characterData: true,
            attributes: true, attributeFilter: ATTRS
        });
        [300, 1200, 3000].forEach(function (t) { setTimeout(function () { walk(body); }, t); });
    }

    var _confirm = window.confirm, _alert = window.alert;
    window.confirm = function (msg) { var t = translate(String(msg)); return _confirm.call(window, t === null ? msg : t); };
    window.alert = function (msg) { var t = translate(String(msg)); return _alert.call(window, t === null ? msg : t); };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
