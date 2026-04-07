// ==UserScript==
// @name         iNaturalist Map Circle Selector
// @name:zh-CN   iNaturalist 圆形区域选择器
// @namespace    https://github.com/nicou/inaturalist-map-circle-selector
// @version      1.5.0
// @description  Select circular search areas on iNaturalist by entering coordinates and radius
// @description:zh-CN  在 iNaturalist 上通过输入坐标和半径，精确控制圆形搜索区域
// @match        https://www.inaturalist.org/observations*
// @match        https://inaturalist.org/observations*
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @run-at       document-idle
// @license      MIT
// ==/UserScript==

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /*  i18n                                                               */
  /* ------------------------------------------------------------------ */
  const STRINGS = {
    zh: {
      title: "🎯 圆形区域选择器",
      lat: "纬度 (Latitude)",
      lng: "经度 (Longitude)",
      latPh: "44.3332",
      lngPh: "128.4869",
      readUrl: "📍 从URL读取坐标",
      paste: "📋 从剪贴板粘贴",
      radius: "半径 (km)",
      radiusPh: "500",
      cancel: "取消",
      go: "🚀 跳转到圆形区域",
      hint: "用法：先在 iNaturalist 地图上拖到目标位置 → 点「从URL读取坐标」<br>快捷键: Ctrl+Shift+C",
      fabTitle: "圆形区域选择器 (Ctrl+Shift+C)",
      // status messages
      readOk: (lat, lng) => `✅ 已读取圆心: ${lat}, ${lng}`,
      readOkR: (lat, lng, r) => `✅ 已读取圆心: ${lat}, ${lng}, 半径 ${r}km`,
      readBbox: (lat, lng) => `✅ 从边界框计算中心: ${lat}, ${lng}`,
      readHash: (lat, lng) => `✅ 从 hash 读取: ${lat}, ${lng}`,
      readNone: "⚠️ URL 中未找到坐标，请先拖动地图",
      pasteOk: (lat, lng) => `✅ 从剪贴板: ${lat}, ${lng}`,
      // alerts
      alertEmpty: "请输入有效的纬度、经度和半径！",
      alertLat: "纬度范围: -90 ~ 90",
      alertLng: "经度范围: -180 ~ 180",
      alertRadius: "半径必须大于 0",
      alertPaste: "剪贴板内容无法解析为坐标。\n支持格式: 44.33, 128.48 或 lat=44.33&lng=128.48",
      alertClipboard: "无法读取剪贴板，请检查浏览器权限。",
      menuCmd: "🎯 打开圆形区域选择器",
    },
    en: {
      title: "🎯 Circle Selector",
      lat: "Latitude",
      lng: "Longitude",
      latPh: "44.3332",
      lngPh: "128.4869",
      readUrl: "📍 Read from URL",
      paste: "📋 Paste from clipboard",
      radius: "Radius (km)",
      radiusPh: "500",
      cancel: "Cancel",
      go: "🚀 Go to circle area",
      hint: "Pan the map to your target → click 'Read from URL'<br>Shortcut: Ctrl+Shift+C",
      fabTitle: "Circle Selector (Ctrl+Shift+C)",
      // status messages
      readOk: (lat, lng) => `✅ Center: ${lat}, ${lng}`,
      readOkR: (lat, lng, r) => `✅ Center: ${lat}, ${lng}, radius ${r} km`,
      readBbox: (lat, lng) => `✅ Center from bbox: ${lat}, ${lng}`,
      readHash: (lat, lng) => `✅ From hash: ${lat}, ${lng}`,
      readNone: "⚠️ No coordinates in URL — drag the map first",
      pasteOk: (lat, lng) => `✅ From clipboard: ${lat}, ${lng}`,
      // alerts
      alertEmpty: "Please enter valid latitude, longitude, and radius!",
      alertLat: "Latitude range: -90 to 90",
      alertLng: "Longitude range: -180 to 180",
      alertRadius: "Radius must be greater than 0",
      alertPaste: "Cannot parse coordinates from clipboard.\nSupported: 44.33, 128.48 or lat=44.33&lng=128.48",
      alertClipboard: "Cannot read clipboard. Check browser permissions.",
      menuCmd: "🎯 Open Circle Selector",
    },
  };

  // Detect language: localStorage > navigator.language > default zh
  let lang = localStorage.getItem("ics-lang");
  if (!lang) {
    lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  }
  const t = (key) => STRINGS[lang][key];

  function toggleLang() {
    lang = lang === "zh" ? "en" : "zh";
    localStorage.setItem("ics-lang", lang);
    rebuildPanel();
  }

  /* ------------------------------------------------------------------ */
  /*  Styles                                                             */
  /* ------------------------------------------------------------------ */
  GM_addStyle(`
    #ics-panel {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      z-index: 99999; background: #fff; border-radius: 14px;
      box-shadow: 0 8px 40px rgba(0,0,0,.25); padding: 28px 32px 22px;
      width: 400px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #333; display: none;
    }
    #ics-panel.open { display: block; animation: ics-in .2s ease-out; }
    @keyframes ics-in { from { opacity:0; transform:translate(-50%,-48%); } to { opacity:1; transform:translate(-50%,-50%); } }
    #ics-panel h2 { margin: 0 0 18px; font-size: 17px; font-weight: 700; text-align: center; color: #1a9640; }
    #ics-panel label { display: block; font-size: 13px; font-weight: 600; margin: 10px 0 4px; color: #555; }
    #ics-panel input[type=text], #ics-panel input[type=number] {
      width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1.5px solid #ccc;
      border-radius: 6px; font-size: 14px; transition: border-color .15s;
    }
    #ics-panel input:focus { border-color: #1a9640; outline: none; box-shadow: 0 0 0 2px rgba(26,150,64,.15); }
    .ics-row { display: flex; gap: 10px; }
    .ics-row > div { flex: 1; }
    .ics-actions { display: flex; gap: 8px; margin-top: 18px; }
    .ics-actions button {
      flex: 1; padding: 9px 0; border: none; border-radius: 8px; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: background .15s, transform .1s;
    }
    .ics-actions button:active { transform: scale(.97); }
    #ics-go { background: #1a9640; color: #fff; }
    #ics-go:hover { background: #15803a; }
    #ics-cancel { background: #e8e8e8; color: #555; }
    #ics-cancel:hover { background: #ddd; }
    .ics-btn-sm {
      font-size: 12px; padding: 6px 10px; border-radius: 6px; cursor: pointer;
      border: 1px solid #ddd; background: #fafafa; color: #555; transition: all .15s;
    }
    .ics-btn-sm:hover { background: #e8f5e9; border-color: #1a9640; color: #1a9640; }
    .ics-hint { font-size: 11px; color: #999; margin-top: 12px; text-align: center; line-height: 1.5; }
    .ics-coords-display { font-size: 12px; color: #1a9640; margin-top: 4px; min-height: 16px; }
    .ics-note { font-size: 11px; color: #e67e22; margin-top: 2px; min-height: 16px; }

    #ics-fab {
      position: fixed; bottom: 24px; right: 24px; z-index: 99998;
      width: 48px; height: 48px; border-radius: 50%; border: none;
      background: #1a9640; color: #fff; font-size: 22px; cursor: pointer;
      box-shadow: 0 3px 12px rgba(26,150,64,.35); transition: transform .15s, box-shadow .15s;
      display: flex; align-items: center; justify-content: center;
    }
    #ics-fab:hover { transform: scale(1.1); box-shadow: 0 4px 18px rgba(26,150,64,.45); }

    .ics-presets { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
    .ics-preset {
      padding: 4px 10px; border: 1px solid #ddd; border-radius: 14px; font-size: 11px;
      cursor: pointer; background: #fafafa; color: #666; transition: all .15s;
    }
    .ics-preset:hover { background: #e8f5e9; border-color: #1a9640; color: #1a9640; }

    #ics-lang-btn {
      position: absolute; top: 10px; right: 14px; font-size: 13px;
      background: none; border: 1px solid #ddd; border-radius: 4px;
      padding: 2px 6px; cursor: pointer; color: #888; transition: all .15s;
    }
    #ics-lang-btn:hover { border-color: #1a9640; color: #1a9640; }
  `);

  /* ------------------------------------------------------------------ */
  /*  DOM — FAB (always visible)                                         */
  /* ------------------------------------------------------------------ */
  const fab = document.createElement("button");
  fab.id = "ics-fab";
  fab.textContent = "🎯";
  document.body.appendChild(fab);

  /* ------------------------------------------------------------------ */
  /*  Build / rebuild panel (called on init + lang toggle)               */
  /* ------------------------------------------------------------------ */
  let panel = null;

  function rebuildPanel() {
    if (panel) panel.remove();

    fab.title = t("fabTitle");

    panel = document.createElement("div");
    panel.id = "ics-panel";
    panel.innerHTML = `
      <button id="ics-lang-btn">${lang === "zh" ? "EN" : "中文"}</button>
      <h2>${t("title")}</h2>
      <div class="ics-row">
        <div>
          <label>${t("lat")}</label>
          <input type="text" id="ics-lat" placeholder="${t("latPh")}">
        </div>
        <div>
          <label>${t("lng")}</label>
          <input type="text" id="ics-lng" placeholder="${t("lngPh")}">
        </div>
      </div>
      <div style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap;">
        <button class="ics-btn-sm" id="ics-read-url">${t("readUrl")}</button>
        <button class="ics-btn-sm" id="ics-from-clipboard">${t("paste")}</button>
      </div>
      <div class="ics-coords-display" id="ics-coords-display"></div>
      <label>${t("radius")}</label>
      <input type="number" id="ics-radius" placeholder="${t("radiusPh")}" min="1" max="10000" step="1">
      <div class="ics-presets">
        <span class="ics-preset" data-r="50">50km</span>
        <span class="ics-preset" data-r="100">100km</span>
        <span class="ics-preset" data-r="250">250km</span>
        <span class="ics-preset" data-r="500">500km</span>
        <span class="ics-preset" data-r="1000">1000km</span>
        <span class="ics-preset" data-r="2000">2000km</span>
      </div>
      <div class="ics-actions">
        <button id="ics-cancel">${t("cancel")}</button>
        <button id="ics-go">${t("go")}</button>
      </div>
      <div class="ics-hint">${t("hint")}</div>
    `;
    document.body.appendChild(panel);

    // Re-bind events
    bindEvents();

    // If panel was open, keep it open
    if (wasOpen) panel.classList.add("open");
  }

  let wasOpen = false;

  /* ------------------------------------------------------------------ */
  /*  Helpers                                                            */
  /* ------------------------------------------------------------------ */
  const $ = (s) => panel.querySelector(s);
  const params = () => new URLSearchParams(window.location.search);

  function fillFromURL() {
    const p = params();
    if (p.get("lat")) $("#ics-lat").value = p.get("lat");
    if (p.get("lng")) $("#ics-lng").value = p.get("lng");
    if (p.get("radius")) $("#ics-radius").value = parseFloat(p.get("radius")).toFixed(0);
    if (!p.get("lat") || !p.get("lng")) {
      const hash = window.location.hash;
      const hashMatch = hash.match(/#map=\d+\/(-?\d+\.?\d*)\/(-?\d+\.?\d*)/);
      if (hashMatch) {
        if (!p.get("lat")) $("#ics-lat").value = parseFloat(hashMatch[1]).toFixed(6);
        if (!p.get("lng")) $("#ics-lng").value = parseFloat(hashMatch[2]).toFixed(6);
      }
    }
  }

  function openPanel() {
    wasOpen = true;
    fillFromURL();
    panel.classList.add("open");
  }

  function closePanel() {
    wasOpen = false;
    panel.classList.remove("open");
  }

  /* ------------------------------------------------------------------ */
  /*  Navigate — build circle search URL                                 */
  /* ------------------------------------------------------------------ */
  function go() {
    const lat = parseFloat($("#ics-lat").value);
    const lng = parseFloat($("#ics-lng").value);
    const radius = parseFloat($("#ics-radius").value);

    if (isNaN(lat) || isNaN(lng) || isNaN(radius)) { alert(t("alertEmpty")); return; }
    if (lat < -90 || lat > 90) { alert(t("alertLat")); return; }
    if (lng < -180 || lng > 180) { alert(t("alertLng")); return; }
    if (radius <= 0) { alert(t("alertRadius")); return; }

    const p = params();
    p.set("lat", lat);
    p.set("lng", lng);
    p.set("radius", radius);
    p.delete("nelat"); p.delete("nelng");
    p.delete("swlat"); p.delete("swlng");
    p.delete("place_id");
    if (!p.has("subview")) p.set("subview", "map");

    window.location.search = p.toString();
  }

  /* ------------------------------------------------------------------ */
  /*  Read coordinates + radius from URL                                 */
  /* ------------------------------------------------------------------ */
  function readFromURL() {
    const p = params();
    const lat = p.get("lat");
    const lng = p.get("lng");
    const radius = p.get("radius");
    if (lat && lng) {
      $("#ics-lat").value = lat;
      $("#ics-lng").value = lng;
      if (radius) {
        $("#ics-radius").value = parseFloat(radius).toFixed(0);
        $("#ics-coords-display").textContent = t("readOkR")(lat, lng, radius);
      } else {
        $("#ics-coords-display").textContent = t("readOk")(lat, lng);
      }
      return;
    }
    const nelat = p.get("nelat"), swlat = p.get("swlat");
    const nelng = p.get("nelng"), swlng = p.get("swlng");
    if (nelat && swlat && nelng && swlng) {
      const cLat = ((parseFloat(nelat) + parseFloat(swlat)) / 2).toFixed(6);
      const cLng = ((parseFloat(nelng) + parseFloat(swlng)) / 2).toFixed(6);
      $("#ics-lat").value = cLat;
      $("#ics-lng").value = cLng;
      $("#ics-coords-display").textContent = t("readBbox")(cLat, cLng);
      return;
    }
    const hash = window.location.hash;
    const hashMatch = hash.match(/#map=\d+\/(-?\d+\.?\d*)\/(-?\d+\.?\d*)/);
    if (hashMatch) {
      $("#ics-lat").value = parseFloat(hashMatch[1]).toFixed(6);
      $("#ics-lng").value = parseFloat(hashMatch[2]).toFixed(6);
      $("#ics-coords-display").textContent = t("readHash")(hashMatch[1], hashMatch[2]);
      return;
    }
    $("#ics-coords-display").textContent = t("readNone");
  }

  /* ------------------------------------------------------------------ */
  /*  Paste from clipboard                                               */
  /* ------------------------------------------------------------------ */
  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      const m1 = text.match(/(-?\d+\.?\d*)\s*[,;\s]\s*(-?\d+\.?\d*)/);
      const m2 = text.match(/lat[=:]?\s*(-?\d+\.?\d*).*?l(?:ng|on)[=:]?\s*(-?\d+\.?\d*)/i);
      const m = m1 || m2;
      if (m) {
        const lat = parseFloat(m[1]);
        const lng = parseFloat(m[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          $("#ics-lat").value = lat.toFixed(6);
          $("#ics-lng").value = lng.toFixed(6);
          $("#ics-coords-display").textContent = t("pasteOk")(lat.toFixed(5), lng.toFixed(5));
          return;
        }
      }
      alert(t("alertPaste"));
    } catch {
      alert(t("alertClipboard"));
    }
  }

  /* ------------------------------------------------------------------ */
  /*  URL watcher                                                        */
  /* ------------------------------------------------------------------ */
  let lastSearch = window.location.search;
  function watchURL() {
    if (window.location.search !== lastSearch) {
      lastSearch = window.location.search;
      if (panel && panel.classList.contains("open")) fillFromURL();
    }
    requestAnimationFrame(watchURL);
  }
  watchURL();

  /* ------------------------------------------------------------------ */
  /*  Events                                                             */
  /* ------------------------------------------------------------------ */
  function bindEvents() {
    // Presets
    panel.querySelectorAll(".ics-preset").forEach((el) => {
      el.addEventListener("click", () => { $("#ics-radius").value = el.dataset.r; });
    });

    // Buttons
    fab.addEventListener("click", openPanel);
    panel.querySelector("#ics-cancel").addEventListener("click", closePanel);
    panel.querySelector("#ics-go").addEventListener("click", go);
    panel.querySelector("#ics-read-url").addEventListener("click", readFromURL);
    panel.querySelector("#ics-from-clipboard").addEventListener("click", pasteFromClipboard);
    panel.querySelector("#ics-lang-btn").addEventListener("click", toggleLang);

    // Keyboard
    panel.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") go();
        if (e.key === "Escape") closePanel();
      });
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel && panel.classList.contains("open")) closePanel();
    if (e.ctrlKey && e.shiftKey && e.key === "C") {
      e.preventDefault();
      panel && panel.classList.contains("open") ? closePanel() : openPanel();
    }
  });

  /* ------------------------------------------------------------------ */
  /*  Init                                                               */
  /* ------------------------------------------------------------------ */
  rebuildPanel();

  if (typeof GM_registerMenuCommand === "function") {
    GM_registerMenuCommand(t("menuCmd"), openPanel);
  }

  console.log("[iNat Circle Selector] v1.5.0 loaded ✅ lang=" + lang);
})();
