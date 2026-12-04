// src/common.js

// ======== localStorage 键名 ========
export const KT = 'na_t';
export const KH = 'na_h';
export const KR = 'na_rc';
export const KREDIRECT = 'na_redirect_enable';
export const KP_EN = 'na_partial_enable';
export const KF_EN = 'na_fail_enable';
export const KLHE = 'na_latest_hw_enable';
export const KLRT = 'na-recent-tasks-enable';
export const KHC = 'na_my_class_cid';
export const K_UPDATE_INFO = 'na_update_info';
export const K_AUTO_CHECK = 'na_last_auto_check';

// ======== 版本与更新源 ========
export const CUR_VER = '2.9.64';
export const UPDATE_SOURCES = [
    'https://fastly.jsdelivr.net/gh/sandi-321/na-marsoj@main/dist/na-marsoj.user.js',
    'https://cdn.jsdelivr.net/gh/sandi-321/na-marsoj@main/dist/na-marsoj.user.js',
    'https://raw.githubusercontent.com/sandi-321/na-marsoj/main/dist/na-marsoj.user.js'
];

// ======== 地址常量 ========
export const U1 = 'https://marsoj.cn/homework';
export const U2 = U1 + '?tab=classes';
export const OPTS = [
    { v: U1, t: '默认 (/homework)' },
    { v: U2, t: '班级列表 (/homework?tab=classes)' },
    { v: 'na_first_class', t: '我的首个班级' }
];

// ======== GM_ 函数 fallback（在 main.js 启动时调用一次）========
export function initGM() {
    if (typeof GM_addStyle === 'undefined') {
        window.GM_addStyle = function (css) {
            const s = document.createElement('style');
            s.textContent = css;
            (document.head || document.documentElement).appendChild(s);
            return s;
        };
    }
    if (typeof GM_xmlhttpRequest === 'undefined') {
        window.GM_xmlhttpRequest = function (opts) {
            const headers = { ...(opts.headers || {}), 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' };
            fetch(opts.url, {
                method: opts.method || 'GET',
                credentials: 'same-origin',
                headers: headers,
                cache: 'no-store'
            }).then(async r => {
                const text = await r.text();
                if (opts.onload) opts.onload({ status: r.status, responseText: text });
            }).catch(() => { if (opts.onerror) opts.onerror(); });
        };
    }
}

// ======== 工具函数 ========
export function addCacheBuster(url) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}_na=${Date.now()}`;
}

export function cmpVer(a, b) {
    const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const x = pa[i] || 0, y = pb[i] || 0;
        if (x > y) return 1;
        if (x < y) return -1;
    }
    return 0;
}

export function el(t, p = {}, ...c) {
    const n = Object.assign(document.createElement(t), p);
    n.append(...c);
    return n;
}

export function formatDeadline(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr.replace(/-/g, '/'));
    if (isNaN(d.getTime())) return dateStr;
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())} 截止`;
}

// ======== localStorage 读取函数 ========
export function getT() {
    return localStorage.getItem(KT) !== null ? +localStorage.getItem(KT) : 3000;
}

export function getH() {
    const v = localStorage.getItem(KH);
    return ([U1, U2, 'na_first_class'].includes(v)) ? v : U1;
}

export function getRC() {
    try { return JSON.parse(localStorage.getItem(KR) || '{}'); } catch { return {}; }
}

export function getRedirectEnable() {
    return localStorage.getItem(KREDIRECT) !== 'false';
}

export function getPartialEnable() {
    return localStorage.getItem(KP_EN) !== 'false';
}

export function getFailEnable() {
    return localStorage.getItem(KF_EN) !== 'false';
}

export function getLatestHwEnable() {
    return localStorage.getItem(KLHE) !== 'false';
}

export function getRecentTasksEnable() {
    return localStorage.getItem(KLRT) !== 'false';
}

// ======== 颜色样式 ========
export function applyColorStyle() {
    let style = document.getElementById('na-color-style');
    let css = '';
    if (getPartialEnable()) css += `.au-state[data-partial="1"] { color: #d46b08 !important; background: #fff7e6 !important; }\n`;
    if (getFailEnable()) css += `.au-state[data-fail="1"] { color: #cf1322 !important; background: #fff1f0 !important; }\n`;
    if (css) {
        if (!style) { style = document.createElement('style'); style.id = 'na-color-style'; document.head.appendChild(style); }
        style.textContent = css;
    } else { if (style) style.remove(); }
}

// ======== toast 提示 ========
export function toast(msg, ms = getT()) {
    const tc = document.getElementById('na-tc') || document.body.appendChild(el('div', { id: 'na-tc' }));
    const b = el('button', { className: 'na-cl', textContent: '×' });

    let contentEl;
    if (typeof msg === 'object' && msg !== null && msg.title !== undefined) {
        const wrapper = el('div', { style: 'display:flex;align-items:center;gap:8px;flex:1;min-width:0;' });
        if (msg.avatar) {
            wrapper.append(el('img', { src: msg.avatar, style: 'width:32px;height:32px;border-radius:50%;flex-shrink:0;' }));
        }
        const textWrapper = el('div', { style: 'display:flex;flex-direction:column;gap:3px;flex:1;min-width:0;' });
        textWrapper.append(el('div', { textContent: msg.title, style: 'font-weight:600;font-size:14px;line-height:1.2;word-break:break-all;' }));
        if (msg.body) {
            textWrapper.append(el('div', { textContent: msg.body, style: 'font-size:12px;color:#aaa;line-height:1.4;white-space:pre-wrap;word-break:break-all;' }));
        }
        wrapper.append(textWrapper);
        contentEl = wrapper;
    } else {
        contentEl = el('span', { textContent: msg });
    }
    
    const t = el('div', { className: 'na-ts' }, contentEl, b);
    tc.append(t); void t.offsetHeight; requestAnimationFrame(() => t.classList.add('show'));
    let tm, cl = false, end = () => { if (!cl) { cl = true; clearTimeout(tm); t.classList.remove('show'); setTimeout(() => t.remove(), 250); } };
    const run = () => { if (ms > 0 && !cl) { clearTimeout(tm); tm = setTimeout(end, ms); } };
    b.onclick = end; t.onmouseenter = () => clearTimeout(tm); t.onmouseleave = run; run();
    return end;
}

export const GM_xmlhttpRequest = (opts) => window.GM_xmlhttpRequest(opts);