// ==UserScript==
// @name         Na MarsOJ
// @namespace    http://tampermonkey.net/
// @version      2.9.65
// @author       sandi_123
// @match        *://marsoj.cn/*
// @description  这是一个非常强大的MarsOJ优化脚本。
// @icon         https://marsoj.cn/favicon-96x96.png?mars-fb0dce8a3a
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @connect      ://googleapis.com
// @connect      marsoj.cn
// @connect      cdn.jsdelivr.net
// @connect      fastly.jsdelivr.net
// @connect      raw.githubusercontent.com
// @license      MIT
// ==/UserScript==

(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/common.js
  function initGM() {
    if (typeof GM_addStyle === "undefined") {
      window.GM_addStyle = function(css) {
        const s = document.createElement("style");
        s.textContent = css;
        (document.head || document.documentElement).appendChild(s);
        return s;
      };
    }
    if (typeof GM_xmlhttpRequest2 === "undefined") {
      window.GM_xmlhttpRequest = function(opts) {
        const headers = __spreadProps(__spreadValues({}, opts.headers || {}), { "Cache-Control": "no-cache", "Pragma": "no-cache" });
        fetch(opts.url, {
          method: opts.method || "GET",
          credentials: "same-origin",
          headers,
          cache: "no-store"
        }).then(async (r) => {
          const text = await r.text();
          if (opts.onload) opts.onload({ status: r.status, responseText: text });
        }).catch(() => {
          if (opts.onerror) opts.onerror();
        });
      };
    }
  }
  function addCacheBuster(url) {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}_na=${Date.now()}`;
  }
  function cmpVer(a, b) {
    const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const x = pa[i] || 0, y = pb[i] || 0;
      if (x > y) return 1;
      if (x < y) return -1;
    }
    return 0;
  }
  function el(t, p = {}, ...c) {
    const n = Object.assign(document.createElement(t), p);
    n.append(...c);
    return n;
  }
  function formatDeadline(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr.replace(/-/g, "/"));
    if (isNaN(d.getTime())) return dateStr;
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())} \u622A\u6B62`;
  }
  function getT() {
    return localStorage.getItem(KT) !== null ? +localStorage.getItem(KT) : 3e3;
  }
  function getH() {
    const v = localStorage.getItem(KH);
    return [U1, U2, "na_first_class"].includes(v) ? v : U1;
  }
  function getRC() {
    try {
      return JSON.parse(localStorage.getItem(KR) || "{}");
    } catch (e) {
      return {};
    }
  }
  function getRedirectEnable() {
    return localStorage.getItem(KREDIRECT) !== "false";
  }
  function getPartialEnable() {
    return localStorage.getItem(KP_EN) !== "false";
  }
  function getFailEnable() {
    return localStorage.getItem(KF_EN) !== "false";
  }
  function getLatestHwEnable() {
    return localStorage.getItem(KLHE) !== "false";
  }
  function getRecentTasksEnable() {
    return localStorage.getItem(KLRT) !== "false";
  }
  function applyColorStyle() {
    let style = document.getElementById("na-color-style");
    let css = "";
    if (getPartialEnable()) css += `.au-state[data-partial="1"] { color: #d46b08 !important; background: #fff7e6 !important; }
`;
    if (getFailEnable()) css += `.au-state[data-fail="1"] { color: #cf1322 !important; background: #fff1f0 !important; }
`;
    if (css) {
      if (!style) {
        style = document.createElement("style");
        style.id = "na-color-style";
        document.head.appendChild(style);
      }
      style.textContent = css;
    } else {
      if (style) style.remove();
    }
  }
  function toast(msg, ms = getT()) {
    const tc = document.getElementById("na-tc") || document.body.appendChild(el("div", { id: "na-tc" }));
    const b = el("button", { className: "na-cl", textContent: "\xD7" });
    let contentEl;
    if (typeof msg === "object" && msg !== null && msg.title !== void 0) {
      const wrapper = el("div", { style: "display:flex;align-items:center;gap:8px;flex:1;min-width:0;" });
      if (msg.avatar) {
        wrapper.append(el("img", { src: msg.avatar, style: "width:32px;height:32px;border-radius:50%;flex-shrink:0;" }));
      }
      const textWrapper = el("div", { style: "display:flex;flex-direction:column;gap:3px;flex:1;min-width:0;" });
      textWrapper.append(el("div", { textContent: msg.title, style: "font-weight:600;font-size:14px;line-height:1.2;word-break:break-all;" }));
      if (msg.body) {
        textWrapper.append(el("div", { textContent: msg.body, style: "font-size:12px;color:#aaa;line-height:1.4;white-space:pre-wrap;word-break:break-all;" }));
      }
      wrapper.append(textWrapper);
      contentEl = wrapper;
    } else {
      contentEl = el("span", { textContent: msg });
    }
    const t = el("div", { className: "na-ts" }, contentEl, b);
    tc.append(t);
    void t.offsetHeight;
    requestAnimationFrame(() => t.classList.add("show"));
    let tm, cl = false, end = () => {
      if (!cl) {
        cl = true;
        clearTimeout(tm);
        t.classList.remove("show");
        setTimeout(() => t.remove(), 250);
      }
    };
    const run = () => {
      if (ms > 0 && !cl) {
        clearTimeout(tm);
        tm = setTimeout(end, ms);
      }
    };
    b.onclick = end;
    t.onmouseenter = () => clearTimeout(tm);
    t.onmouseleave = run;
    run();
    return end;
  }
  var KT, KH, KR, KREDIRECT, KP_EN, KF_EN, KLHE, KLRT, KHC, K_UPDATE_INFO, K_AUTO_CHECK, CUR_VER, UPDATE_SOURCES, U1, U2, OPTS, GM_xmlhttpRequest2;
  var init_common = __esm({
    "src/common.js"() {
      KT = "na_t";
      KH = "na_h";
      KR = "na_rc";
      KREDIRECT = "na_redirect_enable";
      KP_EN = "na_partial_enable";
      KF_EN = "na_fail_enable";
      KLHE = "na_latest_hw_enable";
      KLRT = "na-recent-tasks-enable";
      KHC = "na_my_class_cid";
      K_UPDATE_INFO = "na_update_info";
      K_AUTO_CHECK = "na_last_auto_check";
      CUR_VER = "2.9.65";
      UPDATE_SOURCES = [
        "https://fastly.jsdelivr.net/gh/sandi-321/na-marsoj@main/dist/na-marsoj.user.js",
        "https://cdn.jsdelivr.net/gh/sandi-321/na-marsoj@main/dist/na-marsoj.user.js",
        "https://raw.githubusercontent.com/sandi-321/na-marsoj/main/dist/na-marsoj.user.js"
      ];
      U1 = "https://marsoj.cn/homework";
      U2 = U1 + "?tab=classes";
      OPTS = [
        { v: U1, t: "\u9ED8\u8BA4 (/homework)" },
        { v: U2, t: "\u73ED\u7EA7\u5217\u8868 (/homework?tab=classes)" },
        { v: "na_first_class", t: "\u6211\u7684\u9996\u4E2A\u73ED\u7EA7" }
      ];
      GM_xmlhttpRequest2 = (opts) => window.GM_xmlhttpRequest(opts);
    }
  });

  // src/update.js
  function getUpdateInfo() {
    try {
      return JSON.parse(localStorage.getItem(K_UPDATE_INFO));
    } catch (e) {
      return null;
    }
  }
  function setUpdateInfo(info) {
    if (info && info.version) localStorage.setItem(K_UPDATE_INFO, JSON.stringify(info));
    else localStorage.removeItem(K_UPDATE_INFO);
  }
  function fetchVersionFromSource(url) {
    return new Promise((resolve) => {
      GM_xmlhttpRequest2({
        method: "GET",
        url: addCacheBuster(url),
        headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
        anonymous: true,
        timeout: 8e3,
        onload: (res) => {
          if (res.status === 200 && /==UserScript==/.test(res.responseText || "")) {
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
  function fetchRemoteVersion() {
    return Promise.all(UPDATE_SOURCES.map((url) => fetchVersionFromSource(url))).then((results) => {
      let best = null;
      results.forEach((r) => {
        if (r && r.version) {
          if (!best || cmpVer(r.version, best.version) > 0) best = r;
        }
      });
      return best;
    });
  }
  function autoCheckUpdate() {
    const last = parseInt(localStorage.getItem(K_AUTO_CHECK) || "0");
    if (Date.now() - last < 30 * 60 * 1e3) return;
    localStorage.setItem(K_AUTO_CHECK, Date.now());
    fetchRemoteVersion().then((r) => {
      if (r && cmpVer(r.version, CUR_VER) > 0) setUpdateInfo({ version: r.version, url: r.url });
      else setUpdateInfo(null);
      const container = document.querySelector(".na-update-container");
      if (container) renderUpdateSection(container);
    });
  }
  function renderUpdateSection(container) {
    container.innerHTML = "";
    const info = getUpdateInfo();
    const lblCurVer = el("label", { textContent: `\u5F53\u524D\u7248\u672C\uFF1Av${CUR_VER}`, style: { color: "#666", fontSize: "12px" } });
    const btnCheck = el("button", { className: "na-wb", textContent: "\u68C0\u67E5\u66F4\u65B0" });
    btnCheck.onclick = () => {
      btnCheck.disabled = true;
      const closeProbe = toast("\u6B63\u5728\u63A2\u6D4B\u53EF\u7528\u7EBF\u8DEF\u2026", 0);
      fetchRemoteVersion().then((r) => {
        closeProbe();
        btnCheck.disabled = false;
        if (!r) {
          toast("\u6240\u6709\u7EBF\u8DEF\u5747\u4E0D\u53EF\u8FBE\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC");
          return;
        }
        const c = cmpVer(r.version, CUR_VER);
        if (c <= 0) {
          toast(`\u5DF2\u662F\u6700\u65B0 v${CUR_VER}`);
          setUpdateInfo(null);
        } else {
          toast(`\u53D1\u73B0\u65B0\u7248 v${r.version}`);
          setUpdateInfo({ version: r.version, url: r.url });
        }
        renderUpdateSection(container);
      });
    };
    const wrapper = el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, lblCurVer, btnCheck);
    if (info && info.version) {
      const btnDo = el("button", {
        className: "na-wb na-wp",
        textContent: `\u66F4\u65B0\u5230 v${info.version}`,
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
  var init_update = __esm({
    "src/update.js"() {
      init_common();
    }
  });

  // src/homework.js
  function clearHomeworkCaches() {
    _myClassCache = null;
    _latestHomeworkCache = null;
    _firstClassCache = null;
    _recentListCache = null;
    latestHwApplied = false;
    localStorage.removeItem(KHC);
    localStorage.removeItem("na-latest-hw-cache");
    localStorage.removeItem("na-recent-list-cache");
  }
  function resetLatestHwFlag() {
    latestHwApplied = false;
  }
  function getHomeworkDeadlineFromDetail(id) {
    return new Promise((resolve) => {
      GM_xmlhttpRequest2({
        method: "GET",
        url: addCacheBuster(`https://marsoj.cn/homework/${id}`),
        headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
        anonymous: false,
        onload: (res) => {
          try {
            const text = res.responseText || "";
            if (/<input[^>]*type=["']?password/i.test(text)) return resolve({ deadline: "", submitted: "", accepted: "", total: "" });
            const doc = new DOMParser().parseFromString(text, "text/html");
            let deadline = "";
            const times = doc.querySelectorAll(".hw-times .time:not(.relative)");
            if (times.length >= 2) deadline = times[1].textContent.trim();
            else {
              const personal = doc.querySelector(".hw-personal-times .time:not(.relative)");
              if (personal) deadline = personal.textContent.trim();
              else {
                const scripts = [...doc.querySelectorAll("script:not([src])")].map((s) => s.textContent).join("\n");
                const m = scripts.match(/"penaltySince"\s*:\s*"([^"]+)"/);
                if (m) {
                  const d = new Date(m[1]);
                  if (!isNaN(d)) {
                    const p = (n) => String(n).padStart(2, "0");
                    deadline = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
                  }
                }
              }
            }
            let submitted = "", accepted = "", total = "";
            const progressDivs = doc.querySelectorAll(".au-progress > div");
            if (progressDivs.length >= 1) {
              const s = progressDivs[0].querySelector("strong");
              if (s) submitted = s.textContent.trim();
            }
            if (progressDivs.length >= 2) {
              const s = progressDivs[1].querySelector("strong");
              if (s) accepted = s.textContent.trim();
            }
            for (let i = 0; i < progressDivs.length; i++) {
              const txt = progressDivs[i].textContent;
              const m = txt.match(/\/\s*(\d+)/);
              if (m) {
                total = m[1];
                break;
              }
            }
            if (!total) {
              const hp = doc.querySelector(".hp-progress");
              if (hp) total = hp.getAttribute("aria-valuemax") || "";
            }
            resolve({ deadline, submitted, accepted, total });
          } catch (e) {
            resolve({ deadline: "", submitted: "", accepted: "", total: "" });
          }
        },
        onerror: () => resolve({ deadline: "", submitted: "", accepted: "", total: "" })
      });
    });
  }
  function getMyClassCid() {
    if (_myClassCache) return Promise.resolve(_myClassCache);
    const cached = localStorage.getItem(KHC);
    if (cached) {
      _myClassCache = cached;
      return Promise.resolve(cached);
    }
    return new Promise((resolve) => {
      GM_xmlhttpRequest2({
        method: "GET",
        url: addCacheBuster("https://marsoj.cn/homework?tab=classes"),
        headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
        anonymous: false,
        onload: (res) => {
          try {
            const doc = new DOMParser().parseFromString(res.responseText, "text/html");
            if (/<input[^>]*type=["']?password/i.test(res.responseText)) return resolve(null);
            const links = [...doc.querySelectorAll('a[href*="cid="]')];
            for (const a of links) {
              const m = a.getAttribute("href").match(/[?&]cid=([0-9a-f]{24})/);
              if (m) {
                _myClassCache = m[1];
                localStorage.setItem(KHC, m[1]);
                return resolve(m[1]);
              }
            }
            resolve(null);
          } catch (e) {
            resolve(null);
          }
        },
        onerror: () => resolve(null)
      });
    });
  }
  function getLatestHomeworkInfo() {
    if (_latestHomeworkCache) return Promise.resolve(_latestHomeworkCache);
    const cached = localStorage.getItem("na-latest-hw-cache");
    if (cached) {
      try {
        const info = JSON.parse(cached);
        _latestHomeworkCache = info;
        return Promise.resolve(info);
      } catch (e) {
      }
    }
    return getMyClassCid().then((cid) => {
      if (!cid) return null;
      const url = `https://marsoj.cn/homework?tab=class&mode=personal&cid=${cid}&time=all&progress=all&sort=recent&scope=linked&page=1&pageSize=20`;
      return new Promise((resolve) => {
        GM_xmlhttpRequest2({
          method: "GET",
          url: addCacheBuster(url),
          headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
          anonymous: false,
          onload: async (res) => {
            const text = res.responseText || "";
            if (/<input[^>]*type=["']?password/i.test(text)) return resolve(null);
            try {
              const doc = new DOMParser().parseFromString(text, "text/html");
              const links = [...doc.querySelectorAll('a[href^="/homework/"]')].filter((a) => /\/homework\/[0-9a-f]{24}/.test(a.getAttribute("href")) && !a.classList.contains("nav__item") && !a.closest("nav, header"));
              if (links.length === 0) return resolve(null);
              const m = links[0].getAttribute("href").match(/\/homework\/([0-9a-f]{24})/);
              if (!m) return resolve(null);
              const id = m[1];
              const title = links[0].textContent.trim().slice(0, 40) || "\u6700\u65B0\u4F5C\u4E1A";
              const detail = await getHomeworkDeadlineFromDetail(id);
              const deadline = formatDeadline(detail.deadline);
              const progress = { submitted: detail.submitted, accepted: detail.accepted, total: detail.total };
              const info = { id, title, deadline, progress };
              _latestHomeworkCache = info;
              localStorage.setItem("na-latest-hw-cache", JSON.stringify(info));
              resolve(info);
            } catch (e) {
              resolve(null);
            }
          },
          onerror: () => resolve(null)
        });
      });
    });
  }
  function getRecentHomeworkList(limit = 3) {
    if (_recentListCache) return Promise.resolve(_recentListCache.slice(0, limit));
    const cached = localStorage.getItem("na-recent-list-cache");
    if (cached) {
      try {
        const list = JSON.parse(cached);
        _recentListCache = list;
        return Promise.resolve(list.slice(0, limit));
      } catch (e) {
      }
    }
    return getMyClassCid().then((cid) => {
      if (!cid) return [];
      const url = `https://marsoj.cn/homework?tab=class&mode=personal&cid=${cid}&time=all&progress=all&sort=recent&scope=linked&page=1&pageSize=20`;
      return new Promise((resolve) => {
        GM_xmlhttpRequest2({
          method: "GET",
          url: addCacheBuster(url),
          headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
          anonymous: false,
          onload: async (res) => {
            const text = res.responseText || "";
            if (/<input[^>]*type=["']?password/i.test(text)) return resolve([]);
            try {
              const doc = new DOMParser().parseFromString(text, "text/html");
              const links = [...doc.querySelectorAll('a[href^="/homework/"]')].filter((a) => /\/homework\/[0-9a-f]{24}/.test(a.getAttribute("href")) && !a.classList.contains("nav__item") && !a.closest("nav, header"));
              const seen = /* @__PURE__ */ new Set(), ids = [];
              for (const a of links) {
                const m = a.getAttribute("href").match(/\/homework\/([0-9a-f]{24})/);
                if (m && !seen.has(m[1])) {
                  seen.add(m[1]);
                  ids.push({ id: m[1], title: a.textContent.trim().slice(0, 40) });
                }
              }
              const list = await Promise.all(ids.slice(0, limit).map(async (item) => {
                const detail = await getHomeworkDeadlineFromDetail(item.id);
                return { id: item.id, title: item.title, deadline: formatDeadline(detail.deadline) };
              }));
              _recentListCache = list;
              localStorage.setItem("na-recent-list-cache", JSON.stringify(list));
              resolve(list.slice(0, limit));
            } catch (e) {
              resolve([]);
            }
          },
          onerror: () => resolve([])
        });
      });
    });
  }
  function getFirstClassId() {
    if (_firstClassCache) return Promise.resolve(_firstClassCache);
    const pick = (doc) => {
      const links = doc.querySelectorAll('a[href*="cid="]');
      for (const a of links) {
        const m = a.href.match(/[?&]cid=([0-9a-f]{24})/);
        if (m) return m[1];
      }
      return null;
    };
    const now = pick(document);
    if (now) {
      _firstClassCache = now;
      return Promise.resolve(now);
    }
    return new Promise((resolve) => {
      try {
        GM_xmlhttpRequest2({
          method: "GET",
          url: addCacheBuster("https://marsoj.cn/homework?tab=classes"),
          headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" },
          anonymous: false,
          onload: (res) => {
            try {
              const doc = new DOMParser().parseFromString(res.responseText, "text/html");
              if (/登录|login/i.test(doc.title || "")) return resolve(null);
              const r = pick(doc);
              if (r) _firstClassCache = r;
              resolve(r);
            } catch (e) {
              resolve(null);
            }
          },
          onerror: () => resolve(null)
        });
      } catch (e) {
        resolve(null);
      }
    });
  }
  function applyLatestHomework() {
    if (latestHwApplied) return;
    if (!getLatestHwEnable()) return;
    getLatestHomeworkInfo().then((info) => {
      if (!info) return;
      const focusRow = document.querySelector(".hp-focus-row");
      if (focusRow) {
        let changed = false;
        const links = focusRow.querySelectorAll('a[href^="/homework/"]');
        links.forEach((a) => {
          if (!a.getAttribute("href").includes("/homework/" + info.id)) {
            a.setAttribute("href", "/homework/" + info.id);
            changed = true;
          }
        });
        const titleLink = focusRow.querySelector("h2 a");
        if (titleLink && titleLink.textContent !== info.title) {
          titleLink.textContent = info.title;
          changed = true;
        }
        const deadlineSpan = focusRow.querySelector(".hp-deadline");
        if (deadlineSpan && info.deadline && deadlineSpan.textContent !== info.deadline) {
          deadlineSpan.textContent = info.deadline;
          changed = true;
        }
        if (info.progress) {
          const metaSpans = focusRow.querySelectorAll(".hp-meta span");
          if (metaSpans.length >= 2) {
            if (info.progress.submitted && !metaSpans[0].textContent.includes(info.progress.submitted)) {
              metaSpans[0].textContent = `\u5DF2\u63D0\u4EA4 ${info.progress.submitted} \u9898`;
              changed = true;
            }
            if (info.progress.accepted && !metaSpans[1].textContent.includes(info.progress.accepted)) {
              metaSpans[1].textContent = `\u5DF2\u901A\u8FC7 ${info.progress.accepted} \u9898`;
              changed = true;
            }
          }
          if (info.progress.accepted && info.progress.total) {
            const progressBar = focusRow.querySelector(".hp-progress");
            if (progressBar) {
              const total = parseInt(info.progress.total) || 0;
              const accepted = parseInt(info.progress.accepted) || 0;
              progressBar.setAttribute("aria-valuenow", accepted);
              progressBar.setAttribute("aria-valuemax", total);
              const percentage = total > 0 ? Math.floor(accepted / total * 100) : 0;
              const span = progressBar.querySelector("span");
              if (span) {
                span.style.width = percentage + "%";
                changed = true;
              }
            }
          }
        }
        if (changed) latestHwApplied = true;
      }
      latestHwApplied = true;
    }).catch(() => {
    });
  }
  function replaceBulletin() {
    const bulletinPanel = document.querySelector('section.hp-panel[aria-labelledby="hp-bulletin-title"]');
    if (!bulletinPanel) return;
    if (bulletinPanel.querySelector('[data-na-bulletin="1"]')) return;
    const emptyDiv = bulletinPanel.querySelector(".hp-empty.hp-bulletin-empty");
    if (!emptyDiv) return;
    const newDiv = document.createElement("div");
    newDiv.className = "hp-bulletin-content";
    newDiv.setAttribute("data-na-bulletin", "1");
    newDiv.style.cssText = "padding:12px 0;font-size:14px;color:#333;line-height:1.8";
    newDiv.innerHTML = `
        <ul style="margin:0;">
            <li><strong>Na MarsOJ v${CUR_VER} \u5DF2\u53D1\u5E03 \u{1F389}</strong><br>\u65B0\u589E\u5FEB\u6377\u4FA7\u8FB9\u680F\uFF08\u60AC\u505C\u5C55\u5F00\u3001\u5206\u7C7B\u5207\u6362\u3001\u5173\u95ED\u518D\u6253\u5F00\u4FDD\u6301\u72B6\u6001\uFF09\uFF0C\u5DE6\u4FA7\u7BAD\u5934\u4E00\u952E\u547C\u51FA\u3002</li>
            <li><strong>\u9898\u76EE\u5207\u6362\u4F18\u5316</strong><br>\u9898\u76EE\u9875\u7684 A/B/C \u5FEB\u6377\u6309\u94AE\u73B0\u5728\u663E\u793A\u9898\u76EE\u540D\u5B57\uFF08\u5982\u300CA \u4E0A\u5E1D\u4E0E\u96C6\u5408\u7684\u6B63\u786E\u7528\u6CD5\u300D\uFF09\uFF0C\u4E00\u884C\u4E00\u4E2A\uFF0C\u8D85\u51FA\u622A\u65AD\u3002</li>
            <li><strong>\u66F4\u65B0\u673A\u5236</strong><br>\u9875\u9762\u5237\u65B0\u65F6\u9759\u9ED8\u68C0\u6D4B\u65B0\u7248\uFF0C\u53D1\u73B0\u66F4\u65B0\u540E\u5728\u300C\u8BBE\u7F6E \u2192 \u66F4\u65B0\u300D\u4E2D\u4E00\u952E\u5347\u7EA7\uFF1B\u4E5F\u53EF\u624B\u52A8\u68C0\u67E5\uFF0C\u591A\u7EBF\u8DEF\u63A2\u6D4B\u53D6\u6700\u65B0\u7248\u672C\u3002</li>
            <li><strong>\u53CD\u9988\u4E0E\u6E90\u7801</strong><br>\u6709\u95EE\u9898\u6216\u5EFA\u8BAE\uFF1F\u524D\u5F80 <a href="https://github.com/sandi-321/na-marsoj" target="_blank" style="color:#1677ff">GitHub \u4ED3\u5E93</a> \u63D0\u4EA4 Issue \u6216\u53C2\u4E0E\u6539\u8FDB\u3002</li>
        </ul>
    `;
    emptyDiv.replaceWith(newDiv);
  }
  function resetRecentTaskFlag() {
    recentTaskApplied = false;
  }
  function applyRecentTasks() {
    if (recentTaskApplied) return;
    if (!getRecentTasksEnable()) return;
    getRecentHomeworkList(3).then((list) => {
      const rows = document.querySelectorAll("section.hp-panel .hp-task-row");
      if (!rows.length || list.length < 2) return;
      const targets = [list[1], list[2]];
      rows.forEach((row, i) => {
        const hw = targets[i];
        if (!hw) return;
        const body = row.querySelector(".hp-row-body");
        if (!body) return;
        const titleA = body.querySelector("h3 a");
        if (titleA) {
          if (titleA.textContent !== hw.title) titleA.textContent = hw.title;
          if (!titleA.getAttribute("href").includes("/homework/" + hw.id))
            titleA.setAttribute("href", "/homework/" + hw.id);
        }
        const metas = body.querySelectorAll(".hp-meta span");
        if (metas[1] && hw.deadline && metas[1].textContent !== hw.deadline)
          metas[1].textContent = hw.deadline;
        const btn = row.querySelector(".hp-button");
        if (btn && !btn.getAttribute("href").includes("/homework/" + hw.id))
          btn.setAttribute("href", "/homework/" + hw.id);
      });
      recentTaskApplied = true;
    }).catch(() => {
    });
  }
  var _myClassCache, _latestHomeworkCache, _firstClassCache, latestHwApplied, _recentListCache, recentTaskApplied;
  var init_homework = __esm({
    "src/homework.js"() {
      init_common();
      _myClassCache = null;
      _latestHomeworkCache = null;
      _firstClassCache = null;
      latestHwApplied = false;
      _recentListCache = null;
      recentTaskApplied = false;
    }
  });

  // src/main.js
  var require_main = __commonJS({
    "src/main.js"() {
      init_common();
      init_update();
      init_homework();
      initGM();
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
      var q = [];
      var busy = false;
      function markStatus(elem) {
        if (elem.classList.contains("au-accepted")) return;
        const txt = elem.textContent.trim();
        if (/部分/.test(txt) || /[1-9]/.test(txt) && !/未通过\s*0/.test(txt)) elem.dataset.partial = "1";
        else elem.dataset.fail = "1";
      }
      function toA(sp, id) {
        const a = el("a", { className: sp.className, title: sp.title, href: "/record/" + id, textContent: sp.textContent });
        a.dataset.na = "1";
        if (sp.dataset.partial) a.dataset.partial = "1";
        if (sp.dataset.fail) a.dataset.fail = "1";
        sp.replaceWith(a);
      }
      function toSpan(a) {
        const sp = el("span", { className: a.className, title: a.title, textContent: a.textContent });
        sp.dataset.na = "1";
        if (a.dataset.partial) sp.dataset.partial = "1";
        if (a.dataset.fail) sp.dataset.fail = "1";
        a.replaceWith(sp);
      }
      async function runQ() {
        if (busy || !q.length) return;
        busy = true;
        const { sp, pid, tid, uid, key, ok } = q.shift();
        try {
          const qry = async (p) => (await (await fetch("/record?" + new URLSearchParams(p), {
            headers: { Accept: "application/json", "Cache-Control": "no-cache" },
            cache: "no-store"
          })).json()).rdocs || [];
          let list = tid ? await qry({ pid, uidOrName: uid, tid }) : [];
          if (!list.length) list = await qry({ pid, uidOrName: uid });
          const best = list.sort((a, b) => (b.score || 0) - (a.score || 0)).at(0);
          if (best == null ? void 0 : best._id) {
            const c = getRC();
            c[key] = { id: best._id, ok: ok || best.status === 1, ts: Date.now() };
            localStorage.setItem(KR, JSON.stringify(c));
            if (sp.isConnected) toA(sp, best._id);
          }
        } catch (e) {
        }
        setTimeout(() => {
          busy = false;
          runQ();
        }, 150);
      }
      function settings() {
        if (document.getElementById("na-md")) return;
        let sel = getH();
        const cb = el("button", { className: "na-cl", textContent: "\xD7" });
        const inp = el("input", { className: "na-in", type: "number", min: "0", step: "0.5", value: getT() / 1e3 });
        const tt = el("span", { textContent: (OPTS.find((o) => o.v === sel) || OPTS.at(0)).t });
        const dt = el("div", { className: "na-dt" }, tt, el("span", { textContent: "\u25BE" }));
        const dm = el("div", { className: "na-dm" });
        OPTS.forEach((o) => {
          const item = el("div", { className: "na-di" + (o.v === sel ? " active" : "") });
          item.textContent = o.t;
          item.setAttribute("data-val", o.v);
          item.onclick = (e) => {
            e.stopPropagation();
            sel = o.v;
            tt.textContent = o.t;
            dm.querySelectorAll(".na-di").forEach((x) => x.classList.remove("active"));
            item.classList.add("active");
            dm.style.display = "none";
            dd.classList.remove("open");
          };
          dm.append(item);
        });
        const dd = el("div", { className: "na-dd" }, dt);
        dt.onclick = (e) => {
          e.stopPropagation();
          const rect = dt.getBoundingClientRect();
          dm.style.top = rect.bottom + "px";
          dm.style.left = rect.left + "px";
          dm.style.display = dm.style.display === "block" ? "none" : "block";
          dd.classList.toggle("open", dm.style.display === "block");
        };
        document.body.appendChild(dm);
        dm.addEventListener("wheel", (e) => {
          e.stopPropagation();
          if (dm.scrollHeight <= dm.clientHeight) e.preventDefault();
        }, { passive: false });
        const closeDmOnClick = (e) => {
          if (!dm.contains(e.target) && e.target !== dt) {
            dm.style.display = "none";
            dd.classList.remove("open");
          }
        };
        document.addEventListener("click", closeDmOnClick);
        const pMs = () => {
          const s = parseFloat(inp.value);
          return isNaN(s) || s < 0 ? 3e3 : Math.round(s * 1e3);
        };
        const chkRedirect = el("input", { type: "checkbox", checked: getRedirectEnable() });
        const chkPartial = el("input", { type: "checkbox", checked: getPartialEnable() });
        const chkFail = el("input", { type: "checkbox", checked: getFailEnable() });
        const chkLatestHw = el("input", { type: "checkbox", checked: getLatestHwEnable() });
        const chkRecentTasks = el("input", { type: "checkbox", checked: getRecentTasksEnable() });
        const rowTime = el("div", { className: "na-rw" });
        rowTime.append(el("label", { textContent: "\u63D0\u793A\u6846\u81EA\u52A8\u5173\u95ED\u65F6\u95F4 (0 \u4E3A\u4E0D\u81EA\u52A8\u5173\u95ED)" }), el("div", { className: "na-ig" }, inp, el("span", { textContent: "\u79D2" })));
        const rowAddr = el("div", { className: "na-rw" });
        rowAddr.append(el("label", { textContent: "\u201C\u5B66\u4E60\u201D\u6309\u94AE\u5B9A\u5411\u5730\u5740" }), dd);
        const lblLatestHw = el("label", { style: "display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555;margin-top:8px" });
        lblLatestHw.append(chkLatestHw, el("span", { textContent: "\u9996\u9875\u5F85\u5B8C\u6210\u4F5C\u4E1A\u4F18\u5316" }));
        const rowLatestHw = el("div", { className: "na-rw" });
        rowLatestHw.append(lblLatestHw);
        const lblRecentTasks = el("label", { style: "display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555;margin-top:8px" });
        lblRecentTasks.append(chkRecentTasks, el("span", { textContent: "\u9996\u9875\u8FD1\u671F\u4EFB\u52A1\u4F18\u5316" }));
        const rowRecentTasks = el("div", { className: "na-rw" });
        rowRecentTasks.append(lblRecentTasks);
        const secBasic = el("div", { className: "na-cat-section active" });
        secBasic.append(rowTime, rowAddr, rowLatestHw, rowRecentTasks);
        const lblRedirect = el("label", { style: "display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555" });
        lblRedirect.append(chkRedirect, el("span", { textContent: "\u542F\u7528\u4F5C\u4E1A\u72B6\u6001\u91CD\u5B9A\u5411\uFF08\u70B9\u51FB\u8DF3\u8F6C\u5230\u63D0\u4EA4\u8BB0\u5F55\uFF09" }));
        const rowRedirect = el("div", { className: "na-rw" });
        rowRedirect.append(lblRedirect);
        const lblPartial = el("label", { style: "display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555" });
        lblPartial.append(chkPartial, el("span", { textContent: "\u542F\u7528\u90E8\u5206\u5F97\u5206\u989C\u8272\u4F18\u5316" }));
        const rowPartial = el("div", { className: "na-rw" });
        rowPartial.append(lblPartial);
        const lblFail = el("label", { style: "display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#555" });
        lblFail.append(chkFail, el("span", { textContent: "\u542F\u7528\u672A\u901A\u8FC7\u989C\u8272\u4F18\u5316" }));
        const rowFail = el("div", { className: "na-rw" });
        rowFail.append(lblFail);
        const secStatus = el("div", { className: "na-cat-section" });
        secStatus.append(rowRedirect, rowPartial, rowFail);
        const btnClear = el("button", { className: "na-wb", textContent: "\u6E05\u7A7A\u7F13\u5B58" });
        btnClear.onclick = () => {
          clearHomeworkCaches();
          localStorage.removeItem(KR);
          toast("\u7F13\u5B58\u5DF2\u6E05\u7A7A");
        };
        const btnDefault = el("button", { className: "na-wb", textContent: "\u8BBE\u4E3A\u9ED8\u8BA4\u503C" });
        btnDefault.onclick = () => {
          inp.value = 3;
          sel = U1;
          tt.textContent = OPTS[0].t;
          dm.querySelectorAll(".na-di").forEach((x) => x.classList.remove("active"));
          dm.querySelector(".na-di").classList.add("active");
          chkRedirect.checked = true;
          chkPartial.checked = true;
          chkFail.checked = true;
          chkLatestHw.checked = true;
          chkRecentTasks.checked = true;
          localStorage.setItem(KT, 3e3);
          localStorage.setItem(KH, U1);
          localStorage.setItem(KREDIRECT, "true");
          localStorage.setItem(KP_EN, "true");
          localStorage.setItem(KF_EN, "true");
          localStorage.setItem(KLHE, "true");
          localStorage.setItem(KLRT, "true");
          localStorage.removeItem(KHC);
          applyColorStyle();
          resetLatestHwFlag();
          resetRecentTaskFlag();
          init();
          toast("\u5DF2\u6062\u590D\u9ED8\u8BA4\u503C");
        };
        const rowData = el("div", { className: "na-rw" });
        rowData.append(el("label", { textContent: "\u7F13\u5B58\u4E0E\u91CD\u7F6E", style: "color:#999;font-size:12px" }), el("div", { style: "display:flex;gap:8px" }, btnClear, btnDefault));
        const secData = el("div", { className: "na-cat-section" });
        secData.append(rowData);
        const updateContainer = el("div", { className: "na-update-container" });
        const rowUpdate = el("div", { className: "na-rw" });
        rowUpdate.append(
          el("label", { textContent: "\u811A\u672C\u66F4\u65B0", style: { color: "#999", fontSize: "12px" } }),
          updateContainer
        );
        const secUpdate = el("div", { className: "na-cat-section" });
        secUpdate.append(rowUpdate);
        renderUpdateSection(updateContainer);
        const sectionMap = { basic: secBasic, status: secStatus, data: secData, update: secUpdate };
        const contentArea = el("div", { className: "na-content" }, secBasic, secStatus, secData, secUpdate);
        const catsArea = el("div", { className: "na-cats" });
        const catDefs = [{ id: "basic", name: "\u57FA\u672C" }, { id: "status", name: "\u72B6\u6001" }, { id: "data", name: "\u6570\u636E" }, { id: "update", name: "\u66F4\u65B0" }];
        catDefs.forEach((cd) => {
          const btn = el("div", { className: "na-cat-btn" + (cd.id === "basic" ? " active" : ""), textContent: cd.name });
          btn.onclick = () => {
            catsArea.querySelectorAll(".na-cat-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            Object.values(sectionMap).forEach((s) => s.classList.remove("active"));
            sectionMap[cd.id].classList.add("active");
          };
          catsArea.append(btn);
        });
        const btnCancel = el("button", { className: "na-wb", textContent: "\u53D6\u6D88" });
        const btnSave = el("button", { className: "na-wb na-wp", textContent: "\u4FDD\u5B58" });
        const md = el("div", { id: "na-md" }, el("div", { className: "na-bx" }, el("div", { className: "na-hd" }, el("span", { textContent: "Na MarsOJ \u8BBE\u7F6E" }), cb), el("div", { className: "na-layout" }, catsArea, contentArea), el("div", { className: "na-ac" }, btnCancel, btnSave)));
        md.querySelector(".na-bx").onclick = () => {
          dm.style.display = "none";
          dd.classList.remove("open");
        };
        const closeSettings = () => {
          dm.remove();
          document.removeEventListener("click", closeDmOnClick);
          md.remove();
        };
        cb.onclick = closeSettings;
        btnCancel.onclick = closeSettings;
        btnSave.onclick = () => {
          localStorage.setItem(KT, pMs());
          localStorage.setItem(KH, sel);
          localStorage.setItem(KREDIRECT, chkRedirect.checked ? "true" : "false");
          localStorage.setItem(KP_EN, chkPartial.checked ? "true" : "false");
          localStorage.setItem(KF_EN, chkFail.checked ? "true" : "false");
          localStorage.setItem(KLHE, chkLatestHw.checked ? "true" : "false");
          localStorage.setItem(KLRT, chkRecentTasks.checked ? "true" : "false");
          applyColorStyle();
          resetLatestHwFlag();
          resetRecentTaskFlag();
          init();
          closeSettings();
          toast("\u5DF2\u4FDD\u5B58");
        };
        document.body.append(md);
        getFirstClassId().then((cid) => {
          const display = cid ? `\u6211\u7684\u9996\u4E2A\u73ED\u7EA7 (/homework?tab=class&cid=XXX)` : "\u6211\u7684\u9996\u4E2A\u73ED\u7EA7 (\u65E0\u73ED\u7EA7)";
          const opt = OPTS.find((o) => o.v === "na_first_class");
          if (opt) opt.t = display;
          const item = dm.querySelector('.na-di[data-val="na_first_class"]');
          if (item) item.textContent = display;
          if (sel === "na_first_class") tt.textContent = display;
        }).catch(() => {
        });
      }
      function truncateContent(text, maxCharsPerLine = 30, maxLines = 3) {
        if (!text) return "";
        let lines = text.split("\n");
        lines = lines.map((line) => {
          if (line.length > maxCharsPerLine) {
            return line.substring(0, maxCharsPerLine) + "...";
          }
          return line;
        });
        if (lines.length > maxLines) {
          lines = lines.slice(0, maxLines);
          lines.push("...");
        }
        return lines.join("\n");
      }
      function replaceNotification(el2) {
        var _a, _b, _c, _d;
        const title = ((_b = (_a = el2.querySelector("h2")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "\u65B0\u6D88\u606F";
        const pTags = el2.querySelectorAll(".notification-content p");
        let content = "";
        if (pTags.length > 0) {
          content = Array.from(pTags).map((p) => p.textContent.trim()).filter(Boolean).join("\n");
        } else {
          const contentDiv = el2.querySelector(".notification-content");
          if (contentDiv) {
            const clone = contentDiv.cloneNode(true);
            (_c = clone.querySelector("h2")) == null ? void 0 : _c.remove();
            content = clone.innerText.trim();
          }
        }
        content = truncateContent(content, 30, 3);
        const avatar = ((_d = el2.querySelector("img.avatar")) == null ? void 0 : _d.src) || "";
        if (el2.parentNode) el2.parentNode.removeChild(el2);
        toast({ title, body: content, avatar }, 5e3);
      }
      function optimizeChatMessages() {
        if (window._naChatObserver) return;
        if (!document.getElementById("na-chat-style")) {
          const style = document.createElement("style");
          style.id = "na-chat-style";
          style.textContent = `
            .na-ts { align-items: flex-start !important; overflow: visible !important; max-height: none !important; }
        `;
          document.head.appendChild(style);
        }
        document.querySelectorAll("div.notification.avatar.title:not(.na-plugin-notification)").forEach(replaceNotification);
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.type !== "childList") return;
            mutation.addedNodes.forEach((node) => {
              if (node.nodeType !== Node.ELEMENT_NODE) return;
              if (node.matches && node.matches("div.notification.avatar.title:not(.na-plugin-notification)")) {
                replaceNotification(node);
              }
              if (node.querySelectorAll) {
                node.querySelectorAll("div.notification.avatar.title:not(.na-plugin-notification)").forEach(replaceNotification);
              }
            });
          });
        });
        observer.observe(document.body, { childList: true, subtree: true });
        window._naChatObserver = observer;
      }
      function enhanceProblemButtons() {
        const problemsDiv = document.querySelector(".pd-problems");
        if (!problemsDiv) return;
        if (problemsDiv.dataset.naEnhanced === "1") return;
        const firstBtn = problemsDiv.querySelector("a");
        if (!firstBtn) return;
        const hrefParts = firstBtn.getAttribute("href").split("?");
        if (hrefParts.length < 2) return;
        const tid = new URLSearchParams(hrefParts[1]).get("tid");
        if (!tid) return;
        problemsDiv.dataset.naEnhanced = "1";
        const listUrl = `/homework/${tid}`;
        GM_xmlhttpRequest({
          method: "GET",
          url: listUrl,
          onload: function(res) {
            if (res.status !== 200) return;
            const parser = new DOMParser();
            const doc = parser.parseFromString(res.responseText, "text/html");
            const nameMap = {};
            doc.querySelectorAll('a[href*="/p/"]').forEach((a) => {
              const href = a.getAttribute("href");
              const text = a.textContent.trim();
              if (text === "\u7EE7\u7EED\u7B54\u9898" || text === "\u5F00\u59CB\u7B54\u9898") return;
              nameMap[href.split("?")[0]] = text;
            });
            problemsDiv.querySelectorAll("a").forEach((btn) => {
              const btnHref = btn.getAttribute("href").split("?")[0];
              if (nameMap[btnHref]) {
                const letter = btn.textContent.trim().charAt(0);
                btn.textContent = `${letter} ${nameMap[btnHref]}`;
              }
            });
          }
        });
      }
      var naSidebarOpen = false;
      var sidebarHoverTimer = null;
      function toggleSidebar(forceClose) {
        const sidebar = document.getElementById("na-sidebar");
        const arrow = document.getElementById("na-sidebar-arrow");
        if (!sidebar || !arrow) return;
        naSidebarOpen = forceClose === true ? false : !naSidebarOpen;
        if (naSidebarOpen) {
          sidebar.style.left = "0";
          arrow.style.opacity = "0";
          arrow.style.pointerEvents = "none";
        } else {
          sidebar.style.left = "-320px";
          arrow.style.opacity = "1";
          arrow.style.pointerEvents = "auto";
        }
      }
      function initSidebar() {
        if (document.getElementById("na-sidebar")) return;
        const arrow = document.createElement("div");
        arrow.id = "na-sidebar-arrow";
        arrow.innerHTML = "\u203A";
        arrow.style.cssText = `
        position:fixed;left:0;top:50%;transform:translateY(-50%);
        width:12px;height:120px;background:#fff;color:#333;
        display:flex;align-items:center;justify-content:center;
        font-size:18px;font-weight:bold;cursor:pointer;
        border-radius:0 6px 6px 0;border:1px solid #ccc;border-left:none;
        z-index:9998;transition:opacity 0.15s;user-select:none;
    `;
        const sidebar = document.createElement("div");
        sidebar.id = "na-sidebar";
        sidebar.style.cssText = `
        position:fixed;left:-320px;top:0;width:320px;height:100vh;
        background:#fff;box-shadow:1px 0 3px rgba(0,0,0,0.06);
        z-index:9999;transition:left 0.2s;overflow-y:auto;padding:16px;
        font-family:sans-serif;
    `;
        sidebar.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="margin:0;font-size:20px;color:#333;font-weight:bold;">\u5FEB\u6377\u680F</h3>
            <span id="na-sidebar-close" style="cursor:pointer;font-size:28px;color:#999;line-height:1;">\xD7</span>
        </div>
        <div id="na-sidebar-tabs" style="display:flex;gap:6px;margin-bottom:12px;">
            <button class="na-cat-btn active" data-tab="homework" style="flex:1;width:auto;">\u4F5C\u4E1A</button>
            <button class="na-cat-btn" data-tab="notification" style="flex:1;width:auto;">\u901A\u77E5</button>
            <button class="na-cat-btn" data-tab="setting" style="flex:1;width:auto;">\u8BBE\u7F6E</button>
        </div>
        <div id="na-sidebar-content">
            <div data-content="homework" style="display:block;color:#999;font-size:13px;padding:12px 0;">\u6EDA\u6728\uFF0C\u4EC0\u4E48\u4E5F\u6CA1\u6709</div>
            <div data-content="notification" style="display:none;color:#999;font-size:13px;padding:12px 0;">\u6EDA\u6728\uFF0C\u4EC0\u4E48\u4E5F\u6CA1\u6709</div>
            <div data-content="setting" style="display:none;color:#999;font-size:13px;padding:12px 0;">\u6EDA\u6728\uFF0C\u4EC0\u4E48\u4E5F\u6CA1\u6709</div>
        </div>
    `;
        sidebar.querySelector("#na-sidebar-close").addEventListener("click", () => toggleSidebar(true));
        sidebar.querySelectorAll(".na-cat-btn").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            sidebar.querySelectorAll(".na-cat-btn").forEach((b) => b.classList.remove("active"));
            e.target.classList.add("active");
            const tab = e.target.getAttribute("data-tab");
            sidebar.querySelectorAll("#na-sidebar-content > div").forEach((div) => {
              div.style.display = div.getAttribute("data-content") === tab ? "block" : "none";
            });
          });
        });
        arrow.addEventListener("mouseenter", () => {
          if (!naSidebarOpen) toggleSidebar();
        });
        arrow.addEventListener("mouseleave", () => {
          sidebarHoverTimer = setTimeout(() => {
            if (naSidebarOpen) toggleSidebar(true);
          }, 250);
        });
        sidebar.addEventListener("mouseenter", () => {
          if (sidebarHoverTimer) {
            clearTimeout(sidebarHoverTimer);
            sidebarHoverTimer = null;
          }
        });
        sidebar.addEventListener("mouseleave", () => {
          sidebarHoverTimer = setTimeout(() => {
            if (naSidebarOpen) toggleSidebar(true);
          }, 250);
        });
        document.addEventListener("click", (e) => {
          if (!naSidebarOpen) return;
          if (!sidebar.contains(e.target) && !arrow.contains(e.target)) {
            toggleSidebar(true);
          }
        });
        document.body.appendChild(arrow);
        document.body.appendChild(sidebar);
      }
      function init() {
        const userLink = document.querySelector('.mp-account-link[href^="/user/"]') || document.querySelector('a[href^="/user/"]');
        const hasUser = !!userLink;
        const hw = document.querySelector('a.nav__item[href*="/homework"]') || document.querySelector('a[href*="/homework"]');
        if (hw) {
          const target = getH();
          if (target === "na_first_class") {
            getFirstClassId().then((cid) => {
              hw.setAttribute("href", cid ? `/homework?tab=class&cid=${cid}` : U1);
            });
          } else {
            hw.setAttribute("href", target);
          }
        }
        applyLatestHomework();
        applyRecentTasks();
        replaceBulletin();
        if (!document.getElementById("na-st")) {
          const domainItem = document.querySelector('li.nav__list-item[data-dropdown-target="#menu-nav-domain"]');
          const settingsLi = el(
            "li",
            { id: "na-st", className: "nav__list-item" },
            el("a", { href: "javascript:;", className: "nav__item", textContent: "Na MarsOJ \u8BBE\u7F6E", onclick: (e) => {
              e.preventDefault();
              settings();
            } })
          );
          if (domainItem) {
            domainItem.replaceWith(settingsLi);
          } else {
            const secondaryNav = document.querySelector("ol.nav__list--secondary");
            if (secondaryNav) secondaryNav.appendChild(settingsLi);
          }
        }
        document.querySelectorAll(".au-state:not([data-na])").forEach((elem) => {
          elem.dataset.na = "1";
          if (/未提交|未开始/.test(elem.textContent)) return;
          markStatus(elem);
        });
        if (hasUser && getRedirectEnable()) {
          const uid = (userLink.getAttribute("href") || "").split("/").pop();
          if (uid) {
            const c = getRC();
            document.querySelectorAll("span.au-state[data-na]").forEach((sp) => {
              var _a;
              if (/未提交|未开始/.test(sp.textContent)) return;
              const lk = (_a = sp.closest("tr")) == null ? void 0 : _a.querySelector(".au-problem-title a");
              if (!lk) return;
              const u = new URL(lk.href, location.origin), pid = u.pathname.split("/").pop(), tid = u.searchParams.get("tid") || "", key = `${uid}_${tid}_${pid}`, ok = sp.classList.contains("au-accepted"), h = c[key];
              if ((h == null ? void 0 : h.id) && (h.ok || !ok && Date.now() - h.ts < 6e5)) toA(sp, h.id);
              else q.push({ sp, pid, tid, uid, key, ok });
            });
            runQ();
          }
        } else if (!getRedirectEnable()) {
          document.querySelectorAll("a.au-state[data-na]").forEach((a) => toSpan(a));
        }
        optimizeChatMessages();
        initSidebar();
        enhanceProblemButtons();
      }
      applyColorStyle();
      setTimeout(() => toast("Na MarsOJ\u52A0\u8F7D\u6210\u529F"), 150);
      init();
      autoCheckUpdate();
      var obsTimer;
      new MutationObserver(() => {
        clearTimeout(obsTimer);
        obsTimer = setTimeout(() => {
          resetLatestHwFlag();
          resetRecentTaskFlag();
          init();
        }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }
  });
  require_main();
})();
