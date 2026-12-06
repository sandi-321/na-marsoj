// src/main.js

import {
    initGM,
    el,
    getT,
    getH,
    getRC,
    getRedirectEnable,
    getPartialEnable,
    getFailEnable,
    getLatestHwEnable,
    getRecentTasksEnable,
    applyColorStyle,
    toast,
    KT, KH, KR, KREDIRECT, KP_EN, KF_EN, KLHE, KLRT, KHC,
    U1, U2, OPTS
} from './common.js';
import { autoCheckUpdate, renderUpdateSection } from './update.js';
import {
    getFirstClassId,
    applyLatestHomework,
    applyRecentTasks,
    replaceBulletin,
    clearHomeworkCaches,
    resetLatestHwFlag,
    resetRecentTaskFlag
} from './homework.js';

// 初始化 GM_* fallback
initGM();

// 注入样式
GM_addStyle(`
    #na-tc{position:fixed;right:24px;bottom:24px;z-index:1000001;display:flex;flex-direction:column;gap:10px;pointer-events:none}
    .na-ts{pointer-events:auto;min-width:220px;background:#121214f5;color:#f5f5f5;border:1px solid #4a4a4a;border-radius:2px;padding:12px 16px;box-shadow:0 4px 12px #0004;display:flex;align-items:flex-start;justify-content:space-between;gap:16px;font-size:14px;opacity:0;transform:translate3d(40px,0,0);transition:.25s}
    .na-ts.show{opacity:1;transform:none}.na-ts:hover{border-color:#6e6e6e}
    .na-cl{background:none;border:none;color:#888;font-size:18px;line-height:1;cursor:pointer}.na-cl:hover{color:#fff}
    #na-md{position:fixed;inset:0;z-index:1000000;background:#0007;display:flex;align-items:center;justify-content:center}
    .na-bx{width:460px;max-height:calc(100vh - 48px);box-sizing:border-box;background:#fff;color:#222;border:1px solid #d9d9d9;border-radius:2px;padding:18px 20px;font-size:14px;display:flex;flex-direction:column;overflow:hidden;overscroll-behavior:contain}
    .na-hd{display:flex;justify-content:space-between;padding-bottom:12px;margin-bottom:16px;border-bottom:1px solid #eee;font-weight:700}
    .na-bx .na-cl:hover{color:#111}
    .na-layout{display:flex;gap:16px;height:300px;box-sizing:border-box}
    .na-cats{width:90px;flex:0 0 90px;display:flex;flex-direction:column;gap:6px;border-right:1px solid #eee;padding-right:12px;overflow-y:auto;overscroll-behavior:contain}
    .na-cat-btn{padding:6px 8px;background:#f5f5f5;border:1px solid #d9d9d9;border-radius:2px;cursor:pointer;font-size:12px;text-align:center;transition:.15s;user-select:none}
    .na-cat-btn:hover{background:#e8e8e8}.na-cat-btn.active{background:#222;color:#fff;border-color:#222}
    .na-content{flex:1;min-width:0;overflow-y:auto;overscroll-behavior:contain}
    .na-cat-section{display:none}.na-cat-section.active{display:block}
    .na-rw{margin-bottom:16px}.na-rw label{display:block;margin-bottom:8px;color:#555;font-size:13px}
    .na-ig{display:flex;align-items:center;gap:8px}.na-in{flex:1;height:34px;border:1px solid #ccc;border-radius:2px;padding:4px 10px}
    .na-dd{position:relative;user-select:none}
    .na-dt{display:flex;justify-content:space-between;align-items:center;height:34px;border:1px solid #ccc;border-radius:2px;padding:0 10px;font-size:13px;cursor:pointer}
    .na-dm{display:none;position:fixed;z-index:1000002;background:#fff;border:1px solid #d9d9d9;border-radius:2px;box-shadow:0 4px 12px #0002;padding:4px 0;min-width:200px;max-height:300px;overflow-y:auto;overscroll-behavior:contain}
    .na-di{padding:8px 12px;font-size:13px;cursor:pointer}.na-di:hover{background:#f5f5f5}.na-di.active{background:#f0f5ff;color:#1677ff;font-weight:600}
    .na-ac{display:flex;justify-content:flex-end;gap:8px;margin-top:18px;padding-top:12px;border-top:1px solid #eee}
    .na-wb{padding:6px 12px;background:#f5f5f5;border:1px solid #d9d9d9;border-radius:2px;cursor:pointer;font-size:13px;transition:.15s}
    .na-wb:hover{background:#e8e8e8}.na-wp{background:#222;color:#fff;border-color:#222}.na-wp:hover{background:#333}
    a.au-state{text-decoration:none;cursor:pointer;}
    a.au-state:hover{opacity:.85;text-decoration:underline;}
    .na-cats::-webkit-scrollbar,.na-content::-webkit-scrollbar,.na-dm::-webkit-scrollbar{width:6px}
    .na-cats::-webkit-scrollbar-thumb,.na-content::-webkit-scrollbar-thumb,.na-dm::-webkit-scrollbar-thumb{background:#ccc;border-radius:3px}
    .na-cats::-webkit-scrollbar-thumb:hover,.na-content::-webkit-scrollbar-thumb:hover,.na-dm::-webkit-scrollbar-thumb:hover{background:#aaa}
    .pd-problems{display: flex !important;flex-direction: column !important;flex-wrap: nowrap !important;gap: 8px !important;}
    .pd-problems a.pd-button{white-space: nowrap !important;overflow: hidden !important;text-overflow: ellipsis !important;width: 100% !important;text-align: left !important;justify-content: flex-start !important;}
`);

// ========== 状态重定向队列 ==========
const q = [];
let busy = false;

function markStatus(elem) {
    if (elem.classList.contains('au-accepted')) return;
    const txt = elem.textContent.trim();
    if (/部分/.test(txt) || (/[1-9]/.test(txt) && !/未通过\s*0/.test(txt))) elem.dataset.partial = '1';
    else elem.dataset.fail = '1';
}

function toA(sp, id) {
    const a = el('a', { className: sp.className, title: sp.title, href: '/record/' + id, textContent: sp.textContent });
    a.dataset.na = '1';
    if (sp.dataset.partial) a.dataset.partial = '1';
    if (sp.dataset.fail) a.dataset.fail = '1';
    sp.replaceWith(a);
}

function toSpan(a) {
    const sp = el('span', { className: a.className, title: a.title, textContent: a.textContent });
    sp.dataset.na = '1';
    if (a.dataset.partial) sp.dataset.partial = '1';
    if (a.dataset.fail) sp.dataset.fail = '1';
    a.replaceWith(sp);
}

async function runQ() {
    if (busy || !q.length) return;
    busy = true;
    const { sp, pid, tid, uid, key, ok } = q.shift();
    try {
        const qry = async p => (await (await fetch('/record?' + new URLSearchParams(p), {
            headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
            cache: 'no-store'
        })).json()).rdocs || [];
        let list = tid ? await qry({ pid, uidOrName: uid, tid }) : [];
        if (!list.length) list = await qry({ pid, uidOrName: uid });
        const best = list.sort((a, b) => (b.score || 0) - (a.score || 0)).at(0);
        if (best?._id) {
            const c = getRC();
            c[key] = { id: best._id, ok: ok || best.status === 1, ts: Date.now() };
            localStorage.setItem(KR, JSON.stringify(c));
            if (sp.isConnected) toA(sp, best._id);
        }
    } catch { }
    setTimeout(() => { busy = false; runQ(); }, 150);
}

// ========== 设置面板 ==========
function settings() {
    if (document.getElementById('na-md')) return;
    let sel = getH();
    const cb = el('button', { className: 'na-cl', textContent: '×' });
    const inp = el('input', { className: 'na-in', type: 'number', min: '0', step: '0.5', value: getT() / 1000 });
    const tt = el('span', { textContent: (OPTS.find(o => o.v === sel) || OPTS.at(0)).t });
    const dt = el('div', { className: 'na-dt' }, tt, el('span', { textContent: '▾' }));
    const dm = el('div', { className: 'na-dm' });
    OPTS.forEach(o => {
        const item = el('div', { className: 'na-di' + (o.v === sel ? ' active' : '') });
        item.textContent = o.t; item.setAttribute('data-val', o.v);
        item.onclick = (e) => { e.stopPropagation(); sel = o.v; tt.textContent = o.t; dm.querySelectorAll('.na-di').forEach(x => x.classList.remove('active')); item.classList.add('active'); dm.style.display = 'none'; dd.classList.remove('open'); };
        dm.append(item);
    });
    const dd = el('div', { className: 'na-dd' }, dt);
    dt.onclick = (e) => { e.stopPropagation(); const rect = dt.getBoundingClientRect(); dm.style.top = rect.bottom + 'px'; dm.style.left = rect.left + 'px'; dm.style.display = dm.style.display === 'block' ? 'none' : 'block'; dd.classList.toggle('open', dm.style.display === 'block'); };
    document.body.appendChild(dm);
    dm.addEventListener('wheel', (e) => { e.stopPropagation(); if (dm.scrollHeight <= dm.clientHeight) e.preventDefault(); }, { passive: false });
    const closeDmOnClick = (e) => { if (!dm.contains(e.target) && e.target !== dt) { dm.style.display = 'none'; dd.classList.remove('open'); } };
    document.addEventListener('click', closeDmOnClick);
    const pMs = () => { const s = parseFloat(inp.value); return isNaN(s) || s < 0 ? 3000 : Math.round(s * 1000); };

    const chkRedirect = el('input', { type: 'checkbox', checked: getRedirectEnable() });
    const chkPartial = el('input', { type: 'checkbox', checked: getPartialEnable() });
    const chkFail = el('input', { type: 'checkbox', checked: getFailEnable() });
    const chkLatestHw = el('input', { type: 'checkbox', checked: getLatestHwEnable() });
    const chkRecentTasks = el('input', { type: 'checkbox', checked: getRecentTasksEnable() });

    const rowTime = el('div', { className: 'na-rw' });
    rowTime.append(el('label', { textContent: '提示框自动关闭时间 (0 为不自动关闭)' }), el('div', { className: 'na-ig' }, inp, el('span', { textContent: '秒' })));
    const rowAddr = el('div', { className: 'na-rw' });
    rowAddr.append(el('label', { textContent: '“学习”按钮定向地址' }), dd);
    const lblLatestHw = el('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555;margin-top:8px' });
    lblLatestHw.append(chkLatestHw, el('span', { textContent: '首页待完成作业优化' }));
    const rowLatestHw = el('div', { className: 'na-rw' }); rowLatestHw.append(lblLatestHw);
    const lblRecentTasks = el('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555;margin-top:8px' });
    lblRecentTasks.append(chkRecentTasks, el('span', { textContent: '首页近期任务优化' }));
    const rowRecentTasks = el('div', { className: 'na-rw' }); rowRecentTasks.append(lblRecentTasks);
    const secBasic = el('div', { className: 'na-cat-section active' }); secBasic.append(rowTime, rowAddr, rowLatestHw, rowRecentTasks);

    const lblRedirect = el('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555' });
    lblRedirect.append(chkRedirect, el('span', { textContent: '启用作业状态重定向（点击跳转到提交记录）' }));
    const rowRedirect = el('div', { className: 'na-rw' }); rowRedirect.append(lblRedirect);
    const lblPartial = el('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555' });
    lblPartial.append(chkPartial, el('span', { textContent: '启用部分得分颜色优化' }));
    const rowPartial = el('div', { className: 'na-rw' }); rowPartial.append(lblPartial);
    const lblFail = el('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555' });
    lblFail.append(chkFail, el('span', { textContent: '启用未通过颜色优化' }));
    const rowFail = el('div', { className: 'na-rw' }); rowFail.append(lblFail);
    const secStatus = el('div', { className: 'na-cat-section' }); secStatus.append(rowRedirect, rowPartial, rowFail);

    const btnClear = el('button', { className: 'na-wb', textContent: '清空缓存' });
    btnClear.onclick = () => { clearHomeworkCaches(); localStorage.removeItem(KR); toast('缓存已清空'); };
    const btnDefault = el('button', { className: 'na-wb', textContent: '设为默认值' });
    btnDefault.onclick = () => {
        inp.value = 3; sel = U1; tt.textContent = OPTS[0].t; dm.querySelectorAll('.na-di').forEach(x => x.classList.remove('active')); dm.querySelector('.na-di').classList.add('active');
        chkRedirect.checked = true; chkPartial.checked = true; chkFail.checked = true; chkLatestHw.checked = true;
        chkRecentTasks.checked = true;
        localStorage.setItem(KT, 3000); localStorage.setItem(KH, U1); localStorage.setItem(KREDIRECT, 'true'); localStorage.setItem(KP_EN, 'true'); localStorage.setItem(KF_EN, 'true'); localStorage.setItem(KLHE, 'true'); localStorage.setItem(KLRT, 'true'); localStorage.removeItem(KHC);
        applyColorStyle(); resetLatestHwFlag(); resetRecentTaskFlag(); init(); toast('已恢复默认值');
    };
    const rowData = el('div', { className: 'na-rw' }); rowData.append(el('label', { textContent: '缓存与重置', style: 'color:#999;font-size:12px' }), el('div', { style: 'display:flex;gap:8px' }, btnClear, btnDefault));
    const secData = el('div', { className: 'na-cat-section' }); secData.append(rowData);

    // 更新分类
    const updateContainer = el('div', { className: 'na-update-container' });
    const rowUpdate = el('div', { className: 'na-rw' });
    rowUpdate.append(
        el('label', { textContent: '脚本更新', style: { color: '#999', fontSize: '12px' } }),
        updateContainer
    );
    const secUpdate = el('div', { className: 'na-cat-section' }); secUpdate.append(rowUpdate);
    renderUpdateSection(updateContainer);

    const sectionMap = { basic: secBasic, status: secStatus, data: secData, update: secUpdate };
    const contentArea = el('div', { className: 'na-content' }, secBasic, secStatus, secData, secUpdate);
    const catsArea = el('div', { className: 'na-cats' });
    const catDefs = [{ id: 'basic', name: '基本' }, { id: 'status', name: '状态' }, { id: 'data', name: '数据' }, { id: 'update', name: '更新' }];
    catDefs.forEach(cd => {
        const btn = el('div', { className: 'na-cat-btn' + (cd.id === 'basic' ? ' active' : ''), textContent: cd.name });
        btn.onclick = () => { catsArea.querySelectorAll('.na-cat-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); Object.values(sectionMap).forEach(s => s.classList.remove('active')); sectionMap[cd.id].classList.add('active'); };
        catsArea.append(btn);
    });

    const btnCancel = el('button', { className: 'na-wb', textContent: '取消' });
    const btnSave = el('button', { className: 'na-wb na-wp', textContent: '保存' });
    const md = el('div', { id: 'na-md' }, el('div', { className: 'na-bx' }, el('div', { className: 'na-hd' }, el('span', { textContent: 'Na MarsOJ 设置' }), cb), el('div', { className: 'na-layout' }, catsArea, contentArea), el('div', { className: 'na-ac' }, btnCancel, btnSave)));
    md.querySelector('.na-bx').onclick = () => { dm.style.display = 'none'; dd.classList.remove('open'); };
    const closeSettings = () => { dm.remove(); document.removeEventListener('click', closeDmOnClick); md.remove(); };
    cb.onclick = closeSettings; btnCancel.onclick = closeSettings;
    btnSave.onclick = () => {
        localStorage.setItem(KT, pMs()); localStorage.setItem(KH, sel); localStorage.setItem(KREDIRECT, chkRedirect.checked ? 'true' : 'false'); localStorage.setItem(KP_EN, chkPartial.checked ? 'true' : 'false'); localStorage.setItem(KF_EN, chkFail.checked ? 'true' : 'false'); localStorage.setItem(KLHE, chkLatestHw.checked ? 'true' : 'false');
        localStorage.setItem(KLRT, chkRecentTasks.checked ? 'true' : 'false');
        applyColorStyle(); resetLatestHwFlag(); resetRecentTaskFlag(); init(); closeSettings(); toast('已保存');
    };
    document.body.append(md);
    getFirstClassId().then(cid => {
        const display = cid ? `我的首个班级 (/homework?tab=class&cid=XXX)` : '我的首个班级 (无班级)';
        const opt = OPTS.find(o => o.v === 'na_first_class');
        if (opt) opt.t = display;
        const item = dm.querySelector('.na-di[data-val="na_first_class"]');
        if (item) item.textContent = display;
        if (sel === 'na_first_class') tt.textContent = display;
    }).catch(() => {});
}

// ===== 聊天消息优化：文本截断 =====
function truncateContent(text, maxCharsPerLine = 30, maxLines = 3) {
    if (!text) return '';
    let lines = text.split('\n');
    lines = lines.map(line => {
        if (line.length > maxCharsPerLine) {
            return line.substring(0, maxCharsPerLine) + '...';
        }
        return line;
    });
    if (lines.length > maxLines) {
        lines = lines.slice(0, maxLines);
        lines.push('...');
    }
    return lines.join('\n');
}

// ===== 聊天消息优化：替换原生通知 =====
function replaceNotification(el) {
    const title = el.querySelector('h2')?.textContent?.trim() || '新消息';
    const pTags = el.querySelectorAll('.notification-content p');
    let content = '';
    if (pTags.length > 0) {
        content = Array.from(pTags).map(p => p.textContent.trim()).filter(Boolean).join('\n');
    } else {
        const contentDiv = el.querySelector('.notification-content');
        if (contentDiv) {
            const clone = contentDiv.cloneNode(true);
            clone.querySelector('h2')?.remove();
            content = clone.innerText.trim();
        }
    }
    content = truncateContent(content, 30, 3);
    const avatar = el.querySelector('img.avatar')?.src || '';
    if (el.parentNode) el.parentNode.removeChild(el);
    toast({ title: title, body: content, avatar: avatar }, 5000);
}

// ===== 聊天消息优化：启动实时监控 =====
function optimizeChatMessages() {
    if (window._naChatObserver) return;

    if (!document.getElementById('na-chat-style')) {
        const style = document.createElement('style');
        style.id = 'na-chat-style';
        style.textContent = `
            .na-ts { align-items: flex-start !important; overflow: visible !important; max-height: none !important; }
        `;
        document.head.appendChild(style);
    }

    document.querySelectorAll('div.notification.avatar.title:not(.na-plugin-notification)')
        .forEach(replaceNotification);

    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            if (mutation.type !== 'childList') return;
            mutation.addedNodes.forEach(node => {
                if (node.nodeType !== Node.ELEMENT_NODE) return;
                if (node.matches && node.matches('div.notification.avatar.title:not(.na-plugin-notification)')) {
                    replaceNotification(node);
                }
                if (node.querySelectorAll) {
                    node.querySelectorAll('div.notification.avatar.title:not(.na-plugin-notification)')
                        .forEach(replaceNotification);
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
    window._naChatObserver = observer;
}

// ===== 题目切换按钮优化 =====
function enhanceProblemButtons() {
    const problemsDiv = document.querySelector('.pd-problems');
    if (!problemsDiv) return;
    
    if (problemsDiv.dataset.naEnhanced === '1') return;

    const firstBtn = problemsDiv.querySelector('a');
    if (!firstBtn) return;
    const hrefParts = firstBtn.getAttribute('href').split('?');
    if (hrefParts.length < 2) return;
    const tid = new URLSearchParams(hrefParts[1]).get('tid');
    if (!tid) return;

    problemsDiv.dataset.naEnhanced = '1';

    const listUrl = `/homework/${tid}`;
    GM_xmlhttpRequest({
        method: 'GET',
        url: listUrl,
        onload: function (res) {
            if (res.status !== 200) return;

            const parser = new DOMParser();
            const doc = parser.parseFromString(res.responseText, 'text/html');

            const nameMap = {};
            doc.querySelectorAll('a[href*="/p/"]').forEach(a => {
                const href = a.getAttribute('href');
                const text = a.textContent.trim();
                if (text === '继续答题' || text === '开始答题') return;
                nameMap[href.split('?')[0]] = text;
            });

            problemsDiv.querySelectorAll('a').forEach(btn => {
                const btnHref = btn.getAttribute('href').split('?')[0];
                if (nameMap[btnHref]) {
                    const letter = btn.textContent.trim().charAt(0);
                    btn.textContent = `${letter} ${nameMap[btnHref]}`;
                }
            });
        }
    });
}

// ===== 插件快捷侧边栏 =====
let naSidebarOpen = false;
let sidebarHoverTimer = null;

function toggleSidebar(forceClose) {
    const sidebar = document.getElementById('na-sidebar');
    const arrow = document.getElementById('na-sidebar-arrow');
    if (!sidebar || !arrow) return;
    naSidebarOpen = forceClose === true ? false : !naSidebarOpen;
    if (naSidebarOpen) {
        sidebar.style.left = '0';
        arrow.style.opacity = '0';
        arrow.style.pointerEvents = 'none';
    } else {
        sidebar.style.left = '-320px';
        arrow.style.opacity = '1';
        arrow.style.pointerEvents = 'auto';
    }
}

function initSidebar() {
    if (document.getElementById('na-sidebar')) return;

    const arrow = document.createElement('div');
    arrow.id = 'na-sidebar-arrow';
    arrow.innerHTML = '›';
    arrow.style.cssText = `
        position:fixed;left:0;top:50%;transform:translateY(-50%);
        width:12px;height:120px;background:#fff;color:#333;
        display:flex;align-items:center;justify-content:center;
        font-size:18px;font-weight:bold;cursor:pointer;
        border-radius:0 6px 6px 0;border:1px solid #ccc;border-left:none;
        z-index:9998;transition:opacity 0.15s;user-select:none;
    `;

    const sidebar = document.createElement('div');
    sidebar.id = 'na-sidebar';
    sidebar.style.cssText = `
        position:fixed;left:-320px;top:0;width:320px;height:100vh;
        background:#fff;box-shadow:1px 0 3px rgba(0,0,0,0.06);
        z-index:9999;transition:left 0.2s;overflow-y:auto;padding:16px;
        font-family:sans-serif;
    `;
    sidebar.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;font-size:20px;color:#333;font-weight:bold;">快捷栏</h3>
            <span id="na-sidebar-close" style="cursor:pointer;font-size:28px;color:#999;line-height:1;">×</span>
        </div>
        <div id="na-sidebar-tabs" style="display:flex;gap:6px;margin-bottom:12px;">
            <button class="na-cat-btn active" data-tab="homework" style="flex:1;width:auto;">作业</button>
            <button class="na-cat-btn" data-tab="notification" style="flex:1;width:auto;">通知</button>
            <button class="na-cat-btn" data-tab="setting" style="flex:1;width:auto;">设置</button>
        </div>
        <div id="na-sidebar-content">
            <div data-content="homework" style="display:block;color:#999;font-size:13px;padding:12px 0;">滚木，什么也没有</div>
            <div data-content="notification" style="display:none;color:#999;font-size:13px;padding:12px 0;">滚木，什么也没有</div>
            <div data-content="setting" style="display:none;color:#999;font-size:13px;padding:12px 0;">滚木，什么也没有</div>
        </div>
    `;

    sidebar.querySelector('#na-sidebar-close').addEventListener('click', () => toggleSidebar(true));

    sidebar.querySelectorAll('.na-cat-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            sidebar.querySelectorAll('.na-cat-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const tab = e.target.getAttribute('data-tab');
            sidebar.querySelectorAll('#na-sidebar-content > div').forEach(div => {
                div.style.display = div.getAttribute('data-content') === tab ? 'block' : 'none';
            });
        });
    });

    arrow.addEventListener('mouseenter', () => {
        if (!naSidebarOpen) toggleSidebar();
    });

    arrow.addEventListener('mouseleave', () => {
        sidebarHoverTimer = setTimeout(() => {
            if (naSidebarOpen) toggleSidebar(true);
        }, 250);
    });

    sidebar.addEventListener('mouseenter', () => {
        if (sidebarHoverTimer) { clearTimeout(sidebarHoverTimer); sidebarHoverTimer = null; }
    });

    sidebar.addEventListener('mouseleave', () => {
        sidebarHoverTimer = setTimeout(() => {
            if (naSidebarOpen) toggleSidebar(true);
        }, 250);
    });

    document.addEventListener('click', (e) => {
        if (!naSidebarOpen) return;
        if (!sidebar.contains(e.target) && !arrow.contains(e.target)) {
            toggleSidebar(true);
        }
    });

    document.body.appendChild(arrow);
    document.body.appendChild(sidebar);
}

// ========== 主初始化 ==========
function init() {
    const userLink = document.querySelector('.mp-account-link[href^="/user/"]')
        || document.querySelector('a[href^="/user/"]');
    const hasUser = !!userLink;
    const hw = document.querySelector('a.nav__item[href*="/homework"]')
        || document.querySelector('a[href*="/homework"]');
    if (hw) {
        const target = getH();
        if (target === 'na_first_class') {
            getFirstClassId().then(cid => { hw.setAttribute('href', cid ? `/homework?tab=class&cid=${cid}` : U1); });
        } else {
            hw.setAttribute('href', target);
        }
    }
    applyLatestHomework();
    applyRecentTasks();
    replaceBulletin();
    if (!document.getElementById('na-st')) {
        const domainItem = document.querySelector('li.nav__list-item[data-dropdown-target="#menu-nav-domain"]');
        const settingsLi = el('li', { id: 'na-st', className: 'nav__list-item' },
            el('a', { href: 'javascript:;', className: 'nav__item', textContent: 'Na MarsOJ 设置', onclick: e => { e.preventDefault(); settings(); } })
        );
        if (domainItem) {
            domainItem.replaceWith(settingsLi);
        } else {
            const secondaryNav = document.querySelector('ol.nav__list--secondary');
            if (secondaryNav) secondaryNav.appendChild(settingsLi);
        }
    }
    document.querySelectorAll('.au-state:not([data-na])').forEach(elem => {
        elem.dataset.na = '1';
        if (/未提交|未开始/.test(elem.textContent)) return;
        markStatus(elem);
    });

    if (hasUser && getRedirectEnable()) {
        const uid = (userLink.getAttribute('href') || '').split('/').pop();
        if (uid) {
            const c = getRC();
            document.querySelectorAll('span.au-state[data-na]').forEach(sp => {
                if (/未提交|未开始/.test(sp.textContent)) return;
                const lk = sp.closest('tr')?.querySelector('.au-problem-title a');
                if (!lk) return;
                const u = new URL(lk.href, location.origin), pid = u.pathname.split('/').pop(), tid = u.searchParams.get('tid') || '', key = `${uid}_${tid}_${pid}`, ok = sp.classList.contains('au-accepted'), h = c[key];
                if (h?.id && (h.ok || (!ok && Date.now() - h.ts < 6e5))) toA(sp, h.id);
                else q.push({ sp, pid, tid, uid, key, ok });
            });
            runQ();
        }
    } else if (!getRedirectEnable()) {
        document.querySelectorAll('a.au-state[data-na]').forEach(a => toSpan(a));
    }
    optimizeChatMessages();
    initSidebar();
    enhanceProblemButtons();
}

// ========== 入口 ==========
applyColorStyle();
setTimeout(() => toast('Na MarsOJ加载成功'), 150);
init();
autoCheckUpdate();
let obsTimer;
new MutationObserver(() => {
    clearTimeout(obsTimer);
    obsTimer = setTimeout(() => {
        resetLatestHwFlag();
        resetRecentTaskFlag();
        init();
    }, 200);
}).observe(document.body, { childList: true, subtree: true });