/* 進度與解鎖。畫面（app.js）只透過 window.Progress 使用，
   日後要改用 LINE 帳號辨識玩家，只需要換掉這個檔案裡的「雲端」區塊。 */
(() => {
"use strict";
const CFG = window.MAP_CONFIG;
const IDS = CFG.spots.map(s => s.id);
const KEY = "dreamforest.progress.v1";       // 和藝術聯盟網站不同名，避免互相影響

/* ---------- 手機裡的紀錄 ---------- */
let memory = null;                           // 手機不給存時，至少這次開啟期間有效
function read() {
  let d = memory;
  try { d = JSON.parse(localStorage.getItem(KEY)) || d; } catch (e) { /* 用 memory */ }
  d = d && typeof d === "object" ? d : {};
  return {
    lit: IDS.filter(id => Array.isArray(d.lit) && d.lit.includes(id)),
    doneSeen: d.doneSeen === true,           // 完成視窗是否已自動跳過
    wipe: d.wipe === true,                   // 測試重置後，雲端也要清掉
  };
}
function write(d) {
  memory = d;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* 只留在 memory */ }
}

const listeners = [];
const changed = () => listeners.forEach(f => f());

const Progress = {
  get lit() { return new Set(read().lit); },
  get complete() { return read().lit.length === IDS.length; },
  /** 點亮一站，回傳是不是第一次 */
  add(id) {
    const d = read();
    if (!IDS.includes(id) || d.lit.includes(id)) return false;
    d.lit.push(id);
    write(d);
    sync();
    return true;
  },
  get doneSeen() { return read().doneSeen; },
  markDoneSeen() { write({ ...read(), doneSeen: true }); },
  /** 只給測試模式用 */
  clear() { write({ lit: [], doneSeen: false, wipe: true }); sync(); },
  onChange(f) { listeners.push(f); },
};
addEventListener("storage", e => { if (e.key === KEY) changed(); });

/* ---------- 解鎖代碼：只比對 SHA-256，公開的程式裡看不到原始代碼 ---------- */
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
}
Progress.spotForCode = async code => {
  const hash = await sha256(code.trim());
  return CFG.spots.find(s => s.codeHash === hash) || null;
};
Progress.isTestCode = async code => (await sha256(code.trim())) === CFG.testHash;

/* ---------- 雲端（Firebase 匿名登入＋Firestore）----------
   只在背景執行，失敗不影響亮燈。每次都是「加入」，不會整份覆蓋。 */
const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
let cloud = null, running = false, again = false, retry = 0;

async function connect() {
  const [app, auth, store] = await Promise.all(
    ["app", "auth", "firestore-lite"].map(n => import(`${SDK}firebase-${n}.js`)));
  const fb = app.getApps()[0] || app.initializeApp(CFG.firebase);
  const a = auth.getAuth(fb), db = store.getFirestore(fb);
  await a.authStateReady();
  const user = a.currentUser || (await auth.signInAnonymously(a)).user;
  return { store, ref: store.doc(db, "visitors", user.uid) };
}

async function syncOnce() {
  cloud = cloud || await connect();
  const { store, ref } = cloud;
  if (read().wipe) {
    await store.setDoc(ref, { lit: [], updatedAt: store.serverTimestamp() });
    write({ ...read(), wipe: false });
  }
  const snap = await store.getDoc(ref);       // 讀取失敗會直接中斷，不會當成零進度
  const remote = snap.exists() && Array.isArray(snap.data().lit) ? snap.data().lit : [];
  const now = read();
  if (now.wipe) { again = true; return; }     // 讀取途中又被重置
  const missing = now.lit.filter(id => !remote.includes(id));
  const extra = IDS.filter(id => remote.includes(id) && !now.lit.includes(id));
  if (extra.length) { write({ ...now, lit: now.lit.concat(extra) }); changed(); }
  if (missing.length) {
    await store.setDoc(ref, { lit: store.arrayUnion(...missing), updatedAt: store.serverTimestamp() }, { merge: true });
  }
}

async function sync() {
  if (!CFG.firebase || !CFG.firebase.projectId) return;
  if (running) { again = true; return; }
  running = true;
  try {
    do { again = false; await syncOnce(); } while (again);
    retry = 0;
  } catch (e) {
    console.warn("雲端同步稍後再試：", e && (e.code || e.message));
    if (retry < 4) setTimeout(sync, 5000 * 3 ** retry++);   // 5、15、45、135 秒後
  }
  running = false;
}
addEventListener("online", () => { retry = 0; sync(); });
Progress.startSync = sync;

window.Progress = Progress;
})();
