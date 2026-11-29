// src/update.js

import {
    GM_xmlhttpRequest,
    addCacheBuster,
    cmpVer,
    CUR_VER,
    UPDATE_SOURCES,
    K_UPDATE_INFO,
    K_AUTO_CHECK,
    el,
    toast
} from './common.js';

export function getUpdateInfo() {
    try { return JSON.parse(localStorage.getItem(K_UPDATE_INFO)); } catch { return null; }
}

export function setUpdateInfo(info) {
    if (info && info.version) localStorage.setItem(K_UPDATE_INFO, JSON.stringify(info));
    else localStorage.removeItem(K_UPDATE_INFO);
}

export function fetchVersionFromSource(url) {
    return new Promise((resolve) => {
        GM_xmlhttpRequest({
            method: 'GET',
            url: addCacheBuster(url),
            headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
            anonymous: true,
            timeout: 8000,
            onload: res => {
                if (res.status === 200 && /==UserScript==/.test(res.responseText || '')) {
                    const m = res.responseText.match(/\/\/\s*@version\s+([0-9.]+)/);
                    resolve(m ? { url, version: m[1] } : null);
                } else {
                    resolve(null);
                }
            },
            onerror: () => resolve(null),
            ontimeout: () => resolve(null)
        });
    });
}

export function fetchRemoteVersion() {
    return Promise.all(UPDATE_SOURCES.map(url => fetchVersionFromSource(url))).then(results => {
        let best = null;
        results.forEach(r => {
            if (r && r.version) {
                if (!best || cmpVer(r.version, best.version) > 0) best = r;
            }
        });
        return best;
    });
}

// 静默自动检查（页面刷新时调用，不弹 toast）
export function autoCheckUpdate() {
    const last = parseInt(localStorage.getItem(K_AUTO_CHECK) || '0');
    if (Date.now() - last < 30 * 60 * 1000) return;
    localStorage.setItem(K_AUTO_CHECK, Date.now());
    fetchRemoteVersion().then(r => {
        if (r && cmpVer(r.version, CUR_VER) > 0) setUpdateInfo({ version: r.version, url: r.url });
        else setUpdateInfo(null);
        const container = document.querySelector('.na-update-container');
        if (container) renderUpdateSection(container);
    });
}

// 渲染更新分类区域（统一管理，避免多按钮）
export function renderUpdateSection(container) {
    container.innerHTML = '';
    const info = getUpdateInfo();
    const lblCurVer = el('label', { textContent: `当前版本：v${CUR_VER}`, style: { color: '#666', fontSize: '12px' } });
    const btnCheck = el('button', { className: 'na-wb', textContent: '检查更新' });
    btnCheck.onclick = () => {
        btnCheck.disabled = true;
        const closeProbe = toast('正在探测可用线路…', 0);
        fetchRemoteVersion().then(r => {
            closeProbe();
            btnCheck.disabled = false;
            if (!r) { toast('所有线路均不可达，请检查网络'); return; }
            const c = cmpVer(r.version, CUR_VER);
            if (c <= 0) {
                toast(`已是最新 v${CUR_VER}`);
                setUpdateInfo(null);
            } else {
                toast(`发现新版 v${r.version}`);
                setUpdateInfo({ version: r.version, url: r.url });
            }
            renderUpdateSection(container);
        });
    };
    const wrapper = el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, lblCurVer, btnCheck);
    if (info && info.version) {
        const btnDo = el('button', {
            className: 'na-wb na-wp',
            textContent: `更新到 v${info.version}`,
            onclick: () => {
                GM_openInTab(info.url, { active: true });
                setUpdateInfo(null);
                renderUpdateSection(container);
            }
        });
        wrapper.append(btnDo);
    }
    container.append(wrapper);
}