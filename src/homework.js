// src/homework.js

import {
    GM_xmlhttpRequest,
    addCacheBuster,
    formatDeadline,
    KHC,
    getLatestHwEnable,
    getRecentTasksEnable,
    CUR_VER
} from './common.js';

let _myClassCache = null;
let _latestHomeworkCache = null;
let _firstClassCache = null;
let latestHwApplied = false;

export function clearHomeworkCaches() {
    _myClassCache = null;
    _latestHomeworkCache = null;
    _firstClassCache = null;
    _recentListCache = null;
    latestHwApplied = false;
    localStorage.removeItem(KHC);
    localStorage.removeItem('na-latest-hw-cache');
    localStorage.removeItem('na-recent-list-cache');
}

export function resetLatestHwFlag() {
    latestHwApplied = false;
}

export function getHomeworkDeadlineFromDetail(id) {
    return new Promise(resolve => {
        GM_xmlhttpRequest({
            method: 'GET',
            url: addCacheBuster(`https://marsoj.cn/homework/${id}`),
            headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
            anonymous: false,
            onload: res => {
                try {
                    const text = res.responseText || '';
                    if (/<input[^>]*type=["']?password/i.test(text)) return resolve({ deadline: '', submitted: '', accepted: '', total: '' });
                    const doc = new DOMParser().parseFromString(text, 'text/html');
                    let deadline = '';
                    const times = doc.querySelectorAll('.hw-times .time:not(.relative)');
                    if (times.length >= 2) deadline = times[1].textContent.trim();
                    else {
                        const personal = doc.querySelector('.hw-personal-times .time:not(.relative)');
                        if (personal) deadline = personal.textContent.trim();
                        else {
                            const scripts = [...doc.querySelectorAll('script:not([src])')].map(s => s.textContent).join('\n');
                            const m = scripts.match(/"penaltySince"\s*:\s*"([^"]+)"/);
                            if (m) {
                                const d = new Date(m[1]);
                                if (!isNaN(d)) {
                                    const p = n => String(n).padStart(2, '0');
                                    deadline = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
                                }
                            }
                        }
                    }
                    let submitted = '', accepted = '', total = '';
                    const progressDivs = doc.querySelectorAll('.au-progress > div');
                    if (progressDivs.length >= 1) { const s = progressDivs[0].querySelector('strong'); if (s) submitted = s.textContent.trim(); }
                    if (progressDivs.length >= 2) { const s = progressDivs[1].querySelector('strong'); if (s) accepted = s.textContent.trim(); }
                    for (let i = 0; i < progressDivs.length; i++) {
                        const txt = progressDivs[i].textContent;
                        const m = txt.match(/\/\s*(\d+)/);
                        if (m) { total = m[1]; break; }
                    }
                    if (!total) {
                        const hp = doc.querySelector('.hp-progress');
                        if (hp) total = hp.getAttribute('aria-valuemax') || '';
                    }
                    resolve({ deadline, submitted, accepted, total });
                } catch { resolve({ deadline: '', submitted: '', accepted: '', total: '' }); }
            },
            onerror: () => resolve({ deadline: '', submitted: '', accepted: '', total: '' })
        });
    });
}

export function getMyClassCid() {
    if (_myClassCache) return Promise.resolve(_myClassCache);
    const cached = localStorage.getItem(KHC);
    if (cached) { _myClassCache = cached; return Promise.resolve(cached); }
    return new Promise(resolve => {
        GM_xmlhttpRequest({
            method: 'GET',
            url: addCacheBuster('https://marsoj.cn/homework?tab=classes'),
            headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
            anonymous: false,
            onload: res => {
                try {
                    const doc = new DOMParser().parseFromString(res.responseText, 'text/html');
                    if (/<input[^>]*type=["']?password/i.test(res.responseText)) return resolve(null);
                    const links = [...doc.querySelectorAll('a[href*="cid="]')];
                    for (const a of links) {
                        const m = a.getAttribute('href').match(/[?&]cid=([0-9a-f]{24})/);
                        if (m) { _myClassCache = m[1]; localStorage.setItem(KHC, m[1]); return resolve(m[1]); }
                    }
                    resolve(null);
                } catch { resolve(null); }
            },
            onerror: () => resolve(null)
        });
    });
}

export function getLatestHomeworkInfo() {
    if (_latestHomeworkCache) return Promise.resolve(_latestHomeworkCache);
    const cached = localStorage.getItem('na-latest-hw-cache');
    if (cached) {
        try {
            const info = JSON.parse(cached);
            _latestHomeworkCache = info;
            return Promise.resolve(info);
        } catch {}
    }
    return getMyClassCid().then(cid => {
        if (!cid) return null;
        const url = `https://marsoj.cn/homework?tab=class&mode=personal&cid=${cid}&time=all&progress=all&sort=recent&scope=linked&page=1&pageSize=20`;
        return new Promise(resolve => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: addCacheBuster(url),
                headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
                anonymous: false,
                onload: async res => {
                    const text = res.responseText || '';
                    if (/<input[^>]*type=["']?password/i.test(text)) return resolve(null);
                    try {
                        const doc = new DOMParser().parseFromString(text, 'text/html');
                        const links = [...doc.querySelectorAll('a[href^="/homework/"]')]
                            .filter(a => /\/homework\/[0-9a-f]{24}/.test(a.getAttribute('href'))
                                && !a.classList.contains('nav__item') && !a.closest('nav, header'));
                        if (links.length === 0) return resolve(null);
                        const m = links[0].getAttribute('href').match(/\/homework\/([0-9a-f]{24})/);
                        if (!m) return resolve(null);
                        const id = m[1];
                        const title = links[0].textContent.trim().slice(0, 40) || '最新作业';
                        const detail = await getHomeworkDeadlineFromDetail(id);
                        const deadline = formatDeadline(detail.deadline);
                        const progress = { submitted: detail.submitted, accepted: detail.accepted, total: detail.total };
                        const info = { id, title, deadline, progress };
                        _latestHomeworkCache = info;
                        localStorage.setItem('na-latest-hw-cache', JSON.stringify(info));
                        resolve(info);
                    } catch { resolve(null); }
                },
                onerror: () => resolve(null)
            });
        });
    });
}

let _recentListCache = null;

export function getRecentHomeworkList(limit = 3) {
    if (_recentListCache) return Promise.resolve(_recentListCache.slice(0, limit));
    const cached = localStorage.getItem('na-recent-list-cache');
    if (cached) {
        try {
            const list = JSON.parse(cached);
            _recentListCache = list;
            return Promise.resolve(list.slice(0, limit));
        } catch {}
    }
    return getMyClassCid().then(cid => {
        if (!cid) return [];
        const url = `https://marsoj.cn/homework?tab=class&mode=personal&cid=${cid}&time=all&progress=all&sort=recent&scope=linked&page=1&pageSize=20`;
        return new Promise(resolve => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: addCacheBuster(url),
                headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
                anonymous: false,
                onload: async res => {
                    const text = res.responseText || '';
                    if (/<input[^>]*type=["']?password/i.test(text)) return resolve([]);
                    try {
                        const doc = new DOMParser().parseFromString(text, 'text/html');
                        const links = [...doc.querySelectorAll('a[href^="/homework/"]')]
                            .filter(a => /\/homework\/[0-9a-f]{24}/.test(a.getAttribute('href'))
                                && !a.classList.contains('nav__item') && !a.closest('nav, header'));
                        const seen = new Set(), ids = [];
                        for (const a of links) {
                            const m = a.getAttribute('href').match(/\/homework\/([0-9a-f]{24})/);
                            if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push({ id: m[1], title: a.textContent.trim().slice(0, 40) }); }
                        }
                        const list = await Promise.all(ids.slice(0, limit).map(async item => {
                            const detail = await getHomeworkDeadlineFromDetail(item.id);
                            return { id: item.id, title: item.title, deadline: formatDeadline(detail.deadline) };
                        }));
                        _recentListCache = list;
                        localStorage.setItem('na-recent-list-cache', JSON.stringify(list));
                        resolve(list.slice(0, limit));
                    } catch { resolve([]); }
                },
                onerror: () => resolve([])
            });
        });
    });
}

export function getFirstClassId() {
    if (_firstClassCache) return Promise.resolve(_firstClassCache);
    const pick = (doc) => {
        const links = doc.querySelectorAll('a[href*="cid="]');
        for (const a of links) { const m = a.href.match(/[?&]cid=([0-9a-f]{24})/); if (m) return m[1]; }
        return null;
    };
    const now = pick(document);
    if (now) { _firstClassCache = now; return Promise.resolve(now); }
    return new Promise(resolve => {
        try {
            GM_xmlhttpRequest({
                method: 'GET',
                url: addCacheBuster('https://marsoj.cn/homework?tab=classes'),
                headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
                anonymous: false,
                onload: res => {
                    try {
                        const doc = new DOMParser().parseFromString(res.responseText, 'text/html');
                        if (/登录|login/i.test(doc.title || '')) return resolve(null);
                        const r = pick(doc);
                        if (r) _firstClassCache = r;
                        resolve(r);
                    } catch { resolve(null); }
                },
                onerror: () => resolve(null)
            });
        } catch { resolve(null); }
    });
}

export function applyLatestHomework() {
    if (latestHwApplied) return;
    if (!getLatestHwEnable()) return;
    getLatestHomeworkInfo().then(info => {
        if (!info) return;
        const focusRow = document.querySelector('.hp-focus-row');
        if (focusRow) {
            let changed = false;
            const links = focusRow.querySelectorAll('a[href^="/homework/"]');
            links.forEach(a => { if (!a.getAttribute('href').includes('/homework/' + info.id)) { a.setAttribute('href', '/homework/' + info.id); changed = true; } });
            const titleLink = focusRow.querySelector('h2 a');
            if (titleLink && titleLink.textContent !== info.title) { titleLink.textContent = info.title; changed = true; }
            const deadlineSpan = focusRow.querySelector('.hp-deadline');
            if (deadlineSpan && info.deadline && deadlineSpan.textContent !== info.deadline) {
                deadlineSpan.textContent = info.deadline;
                changed = true;
            }
            if (info.progress) {
                const metaSpans = focusRow.querySelectorAll('.hp-meta span');
                if (metaSpans.length >= 2) {
                    if (info.progress.submitted && !metaSpans[0].textContent.includes(info.progress.submitted)) {
                        metaSpans[0].textContent = `已提交 ${info.progress.submitted} 题`;
                        changed = true;
                    }
                    if (info.progress.accepted && !metaSpans[1].textContent.includes(info.progress.accepted)) {
                        metaSpans[1].textContent = `已通过 ${info.progress.accepted} 题`;
                        changed = true;
                    }
                }
                if (info.progress.accepted && info.progress.total) {
                    const progressBar = focusRow.querySelector('.hp-progress');
                    if (progressBar) {
                        const total = parseInt(info.progress.total) || 0;
                        const accepted = parseInt(info.progress.accepted) || 0;
                        progressBar.setAttribute('aria-valuenow', accepted);
                        progressBar.setAttribute('aria-valuemax', total);
                        const percentage = total > 0 ? Math.floor(accepted / total * 100) : 0;
                        const span = progressBar.querySelector('span');
                        if (span) {
                            span.style.width = percentage + '%';
                            changed = true;
                        }
                    }
                }
            }
            if (changed) latestHwApplied = true;
        }
        latestHwApplied = true;
    }).catch(() => {});
}

export function replaceBulletin() {
    const bulletinPanel = document.querySelector('section.hp-panel[aria-labelledby="hp-bulletin-title"]');
    if (!bulletinPanel) return;
    if (bulletinPanel.querySelector('[data-na-bulletin="1"]')) return;
    const emptyDiv = bulletinPanel.querySelector('.hp-empty.hp-bulletin-empty');
    if (!emptyDiv) return;

    const newDiv = document.createElement('div');
    newDiv.className = 'hp-bulletin-content';
    newDiv.setAttribute('data-na-bulletin', '1');
    newDiv.style.cssText = 'padding:12px 0;font-size:14px;color:#333;line-height:1.8';
    newDiv.innerHTML = `
        <ul style="margin:0;">
            <li><strong>Na MarsOJ v${CUR_VER} 已发布 🎉</strong><br>新增快捷侧边栏（悬停展开、分类切换、关闭再打开保持状态），左侧箭头一键呼出。</li>
            <li><strong>题目切换优化</strong><br>题目页的 A/B/C 快捷按钮现在显示题目名字（如「A 上帝与集合的正确用法」），一行一个，超出截断。</li>
            <li><strong>更新机制</strong><br>页面刷新时静默检测新版，发现更新后在「设置 → 更新」中一键升级；也可手动检查，多线路探测取最新版本。</li>
            <li><strong>反馈与源码</strong><br>有问题或建议？前往 <a href="https://github.com/sandi-321/na-marsoj" target="_blank" style="color:#1677ff">GitHub 仓库</a> 提交 Issue 或参与改进。</li>
        </ul>
    `;
    emptyDiv.replaceWith(newDiv);
}

let recentTaskApplied = false;

export function resetRecentTaskFlag() {
    recentTaskApplied = false;
}

export function applyRecentTasks() {
    if (recentTaskApplied) return;
    if (!getRecentTasksEnable()) return;
    getRecentHomeworkList(3).then(list => {
        const rows = document.querySelectorAll('section.hp-panel .hp-task-row');
        if (!rows.length || list.length < 2) return;
        const targets = [list[1], list[2]];
        rows.forEach((row, i) => {
            const hw = targets[i];
            if (!hw) return;
            const body = row.querySelector('.hp-row-body');
            if (!body) return;
            const titleA = body.querySelector('h3 a');
            if (titleA) {
                if (titleA.textContent !== hw.title) titleA.textContent = hw.title;
                if (!titleA.getAttribute('href').includes('/homework/' + hw.id))
                    titleA.setAttribute('href', '/homework/' + hw.id);
            }
            const metas = body.querySelectorAll('.hp-meta span');
            if (metas[1] && hw.deadline && metas[1].textContent !== hw.deadline)
                metas[1].textContent = hw.deadline;
            const btn = row.querySelector('.hp-button');
            if (btn && !btn.getAttribute('href').includes('/homework/' + hw.id))
                btn.setAttribute('href', '/homework/' + hw.id);
        });
        recentTaskApplied = true;
    }).catch(() => {});
}