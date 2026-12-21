// All-time top 10 for each game, shared by everyone. Each player keeps one best score.
// Number Rush keys (nr-…) rank the lowest time first; the others rank the highest score first.
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, collection, query, orderBy, limit, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApps()[0] || initializeApp({apiKey:"AIzaSyDeAjouutvSWLmdohU-rmnY5IBg4mI8p3w",authDomain:"focusiq-games-db.firebaseapp.com",projectId:"focusiq-games-db",storageBucket:"focusiq-games-db.firebasestorage.app",messagingSenderId:"714868804990",appId:"1:714868804990:web:316062625cd5e43f80b72f"});
const db = getFirestore(app);
const lower = key => key.startsWith("nr-");
const better = (key, a, b) => lower(key) ? a < b : a > b;
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const stops = {}, tops = {}, all = {};

// Focus IQ: a player's score is compared with everyone who has played that game and put on the
// same scale as IQ tests (average 100, most people 85-115). It is a fun game score, not a real IQ test.
function invNorm(p){ // inverse of the normal curve (Acklam's approximation)
  const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416];
  const q=p<0.02425?Math.sqrt(-2*Math.log(p)):p>1-0.02425?Math.sqrt(-2*Math.log(1-p)):0;
  if(p<0.02425)return(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  if(p>1-0.02425)return-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  const r=p-0.5,t=r*r;return(((((a[0]*t+a[1])*t+a[2])*t+a[3])*t+a[4])*t+a[5])*r/(((((b[0]*t+b[1])*t+b[2])*t+b[3])*t+b[4])*t+1);
}
// {iq, beat (percent of players beaten), n (players compared)} or null if fewer than 2 players so far.
export function iqFor(key, value){
  const v = all[key]; if (!v || v.length < 2 || !(value > 0)) return null;
  let worse = 0, same = 0; v.forEach(x => { if (x === value) same++; else if (better(key, value, x)) worse++; });
  const n = v.length + (v.includes(value) ? 0 : 1), p = (worse + (same + (v.includes(value) ? 0 : 1)) / 2) / n;
  const iq = Math.round(100 + 15 * invNorm(Math.min(0.99, Math.max(0.01, p))));
  return { iq: Math.max(70, Math.min(145, iq)), beat: Math.round(worse / Math.max(1, n - 1) * 100), n };
}
export const iqBand = iq => iq >= 130 ? "very high" : iq >= 115 ? "above average" : iq >= 85 ? "normal" : "below average";
export const topValue = key => tops[key] ?? null;
export const myId = () => localStorage.fqId || (localStorage.fqId = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8));

// Keep `el` showing the record holder and a top-10 list for `key`. fmt turns a value into text.
export function watchRecord(key, el, fmt, title){
  stops[el.id]?.();
  el.innerHTML = "";
  const me = myId();
  stops[el.id] = onSnapshot(query(collection(db, "fqbest", key, "p"), orderBy("value", lower(key) ? "asc" : "desc"), limit(500)), qs => {
    const every = []; qs.forEach(d => every.push({ id: d.id, ...d.data() }));
    all[key] = every.map(r => r.value); const rows = every.slice(0, 10);
    tops[key] = rows.length ? rows[0].value : null;
    if (!rows.length) { el.innerHTML = "🏆 No record yet" + (title ? " for " + esc(title) : "") + ". Set the first one!"; return; }
    const top = rows[0];
    el.innerHTML = `🏆 Record${title ? " (" + esc(title) + ")" : ""}: <b>${fmt(top.value)}</b> by ${esc(top.name)} · beat it!
      <details><summary>All-time top ${rows.length}</summary><ol>${rows.map(r => `<li${r.id === me ? ' class="me"' : ""}><span>${esc(r.name)}</span><b>${fmt(r.value)}</b></li>`).join("")}</ol></details>`;
  }, () => { el.innerHTML = ""; });
}

// Save this player's best if `value` beats it. Resolves "record" (new #1), "best" (new personal best) or "".
export async function tryRecord(key, name, value){
  const topV = tops[key] ?? null;
  if (!(value > 0) || value >= 10000) return "";
  name = String(name || "Guest").trim().slice(0, 20) || "Guest";
  const ref = doc(db, "fqbest", key, "p", myId());
  try {
    const saved = await runTransaction(db, async tx => {
      const cur = (await tx.get(ref)).data();
      if (cur && !better(key, value, cur.value) && !(value === cur.value && name !== cur.name)) return false;
      tx.set(ref, { name, value, at: Date.now() });
      return true;
    });
    if (!saved) return "";
    return topV == null || better(key, value, topV) ? "record" : "best";
  } catch (e) { return ""; }
}


// Result card shown under the score when a game ends: your IQ level next to the normal human IQ.
export function iqCard(key, value){
  const q = iqFor(key, value); if (!q) return "";
  const [emo, msg] = q.iq >= 130 ? ["🤩🏆", "Genius level! Very high"] : q.iq >= 115 ? ["😎", "Sharp! Above average"] : q.iq >= 85 ? ["🙂", "Normal, like most people"] : ["💪", "Keep practising, you'll improve"];
  return `<div class="iqcard"><div class="iqemo">${emo}</div><div><div class="iqme">Your IQ level: <b>${q.iq}</b></div><div class="iqmsg">${msg}</div><div class="iqref">Intelligent human IQ: <b>100</b> average · 85–115 normal · 130+ very high</div><div class="iqfoot">Compared with ${q.n - 1} other player${q.n - 1 === 1 ? "" : "s"} of this game. A fun game score, not a real IQ test.</div></div></div>`;
}
export const IQ_CSS = ".iqcard{display:flex;gap:12px;align-items:center;text-align:left;margin:10px auto 0;max-width:420px;background:linear-gradient(135deg,#f4f0fc,#fff6d6);border:1px solid #e3d8f5;border-radius:14px;padding:12px 14px}.iqemo{font-size:40px;line-height:1}.iqme{font-size:18px}.iqme b{font-size:24px;color:#5b3fa0}.iqmsg{font-weight:700;color:#6b4e00;margin:2px 0}.iqref{font-size:13px;color:#333}.iqfoot{font-size:11px;color:#777;margin-top:3px}";
