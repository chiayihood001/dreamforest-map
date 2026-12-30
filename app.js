(() => {
"use strict";
const CFG = window.MAP_CONFIG;
const SPOTS = CFG.spots;
const TOTAL = SPOTS.length;
const $ = id => document.getElementById(id);

/* 進度、解鎖代碼、雲端都在 progress.js */
const Progress = window.Progress;

/* ========== 外部連結 ========== */
const LINKS = {
  line: CFG.lineId && "https://line.me/R/oaMessage/" + encodeURIComponent(CFG.lineId),
  story: CFG.storyUrl,
};
const MISSING = { line: "LINE 帳號尚未設定", story: "破關故事網址尚未設定" };
document.querySelectorAll("[data-go]").forEach(a => {
  const kind = a.dataset.go;
  if (LINKS[kind]) a.href = LINKS[kind];
  else {
    a.setAttribute("role", "button");
    a.tabIndex = 0;
    a.addEventListener("click", () => toast(MISSING[kind]));
    a.addEventListener("keydown", e => { if (e.key === "Enter") a.click(); });
  }
});

/* ========== 產生站點與按鈕 ========== */
document.querySelectorAll(".total").forEach(el => { el.textContent = TOTAL; });
$("done-title").textContent = CFG.text.doneTitle;
$("done-story").textContent = CFG.text.storyButton;

const RAYS = Array.from({ length: 14 }, (_, i) => {
  const a = i / 14 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  return `<line x1="${230 + c * 170}" y1="${130 + s * 72}" x2="${230 + c * 215}" y2="${130 + s * 112}"/>`;
}).join("");

SPOTS.forEach(s => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "spot";
  el.id = "spot-" + s.id;
  Object.assign(el.style, { left: s.label.left + "%", top: s.label.top + "%", width: s.label.w + "%", height: s.label.h + "%" });
  el.innerHTML = `<img class="glow" src="assets/glow-${s.id}.webp" alt="" draggable="false"><span class="dim"></span><svg class="rays" viewBox="0 0 460 260" aria-hidden="true">${RAYS}</svg>`;
  el.addEventListener("click", () => { if (!moved) openSpot(s); });
  $("spots").append(el);

  const chip = document.createElement("button");
  chip.type = "button";
  chip.id = "chip-" + s.id;
  chip.textContent = s.id;
  chip.addEventListener("click", () => openSpot(s));
  $("chips").append(chip);

  const p = document.createElement("button");
  p.type = "button";
  p.className = "btn";
  p.textContent = s.id;
  p.addEventListener("click", () => { closeAll(); arrive(s); });
  $("preview-spots").append(p);
});

function render() {
  const now = Progress.lit;
  SPOTS.forEach(s => {
    const lit = now.has(s.id);
    const label = `第 ${s.id} 關 ${s.name}，${s.place}，${lit ? "已點亮" : "還沒點亮"}`;
    for (const el of [$("spot-" + s.id), $("chip-" + s.id)]) {
      el.classList.toggle("lit", lit);
      if (!lit) el.classList.remove("fresh");
      el.setAttribute("aria-label", label);
    }
  });
  $("count").textContent = now.size;
  $("ring").style.strokeDasharray = `${now.size / TOTAL * 100} 100`;
  $("foot-done").hidden = !Progress.complete;
  $("foot-line").hidden = Progress.complete;
}

/* ========== 卡片與視窗 ========== */
let run = 0;                       // 每次新動作加一，讓舊的動畫流程自動停下
const wait = ms => new Promise(r => setTimeout(r, ms));

function closeAll() {
  run++;
  document.querySelectorAll(".veil").forEach(v => { v.hidden = true; });
}
document.querySelectorAll(".veil").forEach(v => v.addEventListener("click", e => {
  if (e.target === v || e.target.closest("[data-close]")) closeAll();
}));
addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });

function openSpot(s, isNew = false) {
  closeAll();
  const lit = Progress.lit.has(s.id);
  const sheet = $("sheet");
  sheet.classList.toggle("is-lit", lit);
  sheet.classList.toggle("is-new", isNew);
  $("sheet-state").textContent = isNew ? "解鎖成功！" : lit ? "已點亮" : "還沒點亮";
  $("sheet-title").textContent = `${s.id}　${s.name}`;
  $("sheet-place").textContent = `地點：${s.place}`;
  $("sheet-note").textContent = !lit ? CFG.text.lockedHint
    : isNew ? `還有 ${TOTAL - Progress.lit.size} 站等你點亮` : "";
  $("sheet-line").hidden = !lit;
  sheet.hidden = false;
  focusOn(s, sheet.firstElementChild.offsetHeight);
}

/* 代碼錯誤：不亮燈，也不動原本的進度 */
function openBadLink() {
  closeAll();
  const sheet = $("sheet");
  sheet.classList.remove("is-lit", "is-new");
  $("sheet-state").textContent = "沒有解鎖";
  $("sheet-title").textContent = CFG.text.badLinkTitle;
  $("sheet-place").textContent = "";
  $("sheet-note").textContent = CFG.text.badLinkNote;
  $("sheet-line").hidden = false;
  sheet.hidden = false;
}

function openDone() {
  closeAll();
  Progress.markDoneSeen();
  $("done").hidden = false;
}
$("foot-done").addEventListener("click", openDone);

/* 玩家破關後從 LINE 連進來 */
async function arrive(s, isNew = Progress.add(s.id)) {
  const me = ++run;
  if (!isNew) {                       // 已點亮過：不重播、不重算
    if (Progress.complete && !Progress.doneSeen) celebrate(me); else openSpot(s);
    return;
  }
  // 進度這時已經存好，以下只是動畫，中途關掉也不會少
  fit(true);
  await wait(500); if (me !== run) return render();
  focusOn(s);
  await wait(800); if (me !== run) return render();
  $("spot-" + s.id).classList.add("fresh");
  render();
  await wait(1900); if (me !== run) return;
  if (Progress.complete && !Progress.doneSeen) celebrate(me);
  else openSpot(s, true);
}
/* 第一次集滿才會自動跳，之後用下方按鈕開 */
async function celebrate(me = ++run) {
  fit(true);
  await wait(1200); if (me !== run) return;
  openDone();
}

let toastTimer;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}

/* ========== 地圖縮放與拖曳（手勢邏輯沿用藝術聯盟網站） ========== */
const wrap = $("wrap"), stage = $("stage"), map = $("map");
const MAP_W = 1400, MAP_H = MAP_W * 2351 / 2000, MAX = 1.8;
let scale = 1, min = 0.2, tx = 0, ty = 0, moved = false;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function apply(glide = false) {
  stage.classList.toggle("glide", glide);
  stage.style.transform = `translate(${tx}px,${ty}px) scale(${scale})`;
  $("overview").hidden = scale < min * 1.15;
}
function constrain(bottom = 0) {
  const W = wrap.clientWidth, H = wrap.clientHeight - bottom, w = MAP_W * scale, h = MAP_H * scale;
  tx = w <= W ? (W - w) / 2 : clamp(tx, W - w, 0);
  ty = h <= H ? (H - h) / 2 : clamp(ty, H - h, 0);
}
function fit(glide = false) {
  stopGlide();
  min = Math.min(wrap.clientWidth / MAP_W, wrap.clientHeight / MAP_H);
  scale = min;
  constrain();
  apply(glide);
}
function focusOn(s, sheetHeight = 0) {
  stopGlide();
  const bottom = Math.max(0, sheetHeight - document.querySelector("footer").offsetHeight);
  const W = wrap.clientWidth, H = wrap.clientHeight - bottom;
  scale = clamp(W / 560, min * 1.8, 1.1);
  tx = W / 2 - (s.label.left + s.label.w / 2) / 100 * MAP_W * scale;
  ty = H * .56 - (s.label.top + s.label.h / 2) / 100 * MAP_H * scale;
  constrain(bottom);
  apply(true);
}
function zoomAt(next, x, y, glide = false) {
  next = clamp(next, min, MAX);
  tx = x - (x - tx) / scale * next;
  ty = y - (y - ty) / scale * next;
  scale = next;
  constrain();
  apply(glide);
}

let glideRAF = 0;
function stopGlide() { cancelAnimationFrame(glideRAF); }
function throwMap(vx, vy) {
  let last = performance.now();
  const step = now => {
    const dt = Math.min(32, now - last), f = Math.pow(.0025, dt / 1000);
    last = now; tx += vx * dt; ty += vy * dt; vx *= f; vy *= f;
    constrain(); apply();
    if (Math.hypot(vx, vy) > .02) glideRAF = requestAnimationFrame(step);
  };
  glideRAF = requestAnimationFrame(step);
}

let start = null, pinch = 0, trail = [], lastTap = null;
const local = p => { const r = wrap.getBoundingClientRect(); return { x: p.clientX - r.left, y: p.clientY - r.top }; };
function dragStart(p) { start = { x: p.clientX - tx, y: p.clientY - ty, px: p.clientX, py: p.clientY }; trail = []; }
function dragMove(p) {
  if (!moved && Math.hypot(p.clientX - start.px, p.clientY - start.py) < 7) return;
  moved = true;
  tx = p.clientX - start.x; ty = p.clientY - start.y;
  constrain(); apply();
  const now = performance.now();
  trail.push({ x: p.clientX, y: p.clientY, t: now });
  while (trail.length > 2 && now - trail[0].t > 80) trail.shift();
}
function dragEnd() {
  const a = trail[0], b = trail[trail.length - 1];
  if (moved && a && b.t > a.t && performance.now() - b.t < 60) throwMap((b.x - a.x) / (b.t - a.t), (b.y - a.y) / (b.t - a.t));
  start = null;
}
const span = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
const toggleZoom = p => zoomAt(scale < min * 1.5 ? min * 2.6 : min, p.x, p.y, true);

wrap.addEventListener("touchstart", e => {
  stopGlide();
  if (e.touches.length === 1) { moved = false; pinch = 0; dragStart(e.touches[0]); }
  else { moved = true; start = null; pinch = span(e.touches); }
}, { passive: true });
wrap.addEventListener("touchmove", e => {
  e.preventDefault();
  if (e.touches.length > 1) {
    const d = span(e.touches), a = local(e.touches[0]), b = local(e.touches[1]);
    if (pinch) zoomAt(scale * d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
    pinch = d;
  } else if (start) dragMove(e.touches[0]);
}, { passive: false });
wrap.addEventListener("touchend", e => {
  if (e.touches.length === 1) { pinch = 0; dragStart(e.touches[0]); return; }
  if (e.touches.length) return;
  if (start) dragEnd();
  if (moved || e.target.closest("button")) { lastTap = null; return; }
  const p = local(e.changedTouches[0]), now = Date.now();
  if (lastTap && now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) { toggleZoom(p); lastTap = null; }
  else lastTap = { ...p, t: now };
}, { passive: true });
wrap.addEventListener("touchcancel", () => { start = null; pinch = 0; }, { passive: true });

let touched = false;
addEventListener("touchstart", () => { touched = true; }, { passive: true, once: true });
wrap.addEventListener("mousedown", e => { if (touched) return; stopGlide(); moved = false; dragStart(e); });
addEventListener("mousemove", e => { if (!touched && start) dragMove(e); });
addEventListener("mouseup", () => { if (!touched && start) dragEnd(); });
wrap.addEventListener("dblclick", e => { if (!touched && !e.target.closest("button")) toggleZoom(local(e)); });
wrap.addEventListener("wheel", e => {
  e.preventDefault(); stopGlide();
  const p = local(e);
  zoomAt(scale * (1 - e.deltaY * .0015), p.x, p.y);
}, { passive: false });
$("overview").addEventListener("click", () => fit(true));

let size = "";
addEventListener("resize", () => {
  const now = wrap.clientWidth + "x" + wrap.clientHeight;
  if (now !== size) { size = now; fit(); }
});

/* ========== 測試模式（要有保密代碼才會出現） ========== */
function enableTestMode() {
  $("preview-open").hidden = false;
  $("preview-open").addEventListener("click", () => { closeAll(); $("preview").hidden = false; });
  $("preview-missing").textContent = [
    ...Object.keys(MISSING).filter(k => !LINKS[k]).map(k => MISSING[k]),
    ...(CFG.firebase.projectId ? [] : ["雲端備份尚未設定"]),
  ].join("、");
  const actions = {
    reset() { Progress.clear(); },
    eight() { Progress.clear(); SPOTS.slice(0, -1).forEach(s => Progress.add(s.id)); },
    done() { SPOTS.forEach(s => Progress.add(s.id)); },
  };
  document.querySelectorAll("[data-preview]").forEach(b => b.addEventListener("click", () => {
    closeAll();
    actions[b.dataset.preview]();
    render(); fit(true);
    if (b.dataset.preview === "done") openDone();
  }));
}

/* ========== 開始 ========== */
const mapReady = new Promise(done => {
  const ok = () => { $("loading").hidden = true; done(); };
  if (map.complete && map.naturalWidth) return ok();
  map.addEventListener("load", ok);
  map.addEventListener("error", () => { $("loading").textContent = "地圖沒有載入成功，請重新整理"; done(); });
});

async function boot() {
  render();
  fit();
  Progress.onChange(render);

  const q = new URLSearchParams(location.search), code = q.get("k"), test = q.get("t");
  // 把代碼從網址列拿掉：重新整理不會重播，轉傳網頁也不會帶到代碼
  if (code !== null || test !== null) {
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* 不影響解鎖 */ }
  }
  if (CFG.openTestMode || (test && await Progress.isTestCode(test))) enableTestMode();

  if (code !== null) {
    const spot = await Progress.spotForCode(code);
    const isNew = spot && Progress.add(spot.id);      // 先存進度，再等地圖和播動畫
    await Promise.race([mapReady, wait(6000)]);
    if (spot) arrive(spot, isNew); else openBadLink();
  } else if (Progress.complete && !Progress.doneSeen) {
    await mapReady;
    celebrate();                      // 上次點亮最後一站後，還沒看到完成畫面就關掉了
  }
  Progress.startSync();
}
boot();
})();
