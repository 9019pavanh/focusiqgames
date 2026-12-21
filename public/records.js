// All-time top 10 for each game, shared by everyone. Each player keeps one best score.
// Number Rush keys (nr-…) rank the lowest time first; the others rank the highest score first.
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, collection, query, orderBy, limit, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApps()[0] || initializeApp({apiKey:"AIzaSyDeAjouutvSWLmdohU-rmnY5IBg4mI8p3w",authDomain:"focusiq-games-db.firebaseapp.com",projectId:"focusiq-games-db",storageBucket:"focusiq-games-db.firebasestorage.app",messagingSenderId:"714868804990",appId:"1:714868804990:web:316062625cd5e43f80b72f"});
const db = getFirestore(app);
const lower = key => key.startsWith("nr-");
const better = (key, a, b) => lower(key) ? a < b : a > b;
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const stops = {}, tops = {};
export const topValue = key => tops[key] ?? null;
export const myId = () => localStorage.fqId || (localStorage.fqId = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8));

// Keep `el` showing the record holder and a top-10 list for `key`. fmt turns a value into text.
export function watchRecord(key, el, fmt, title){
  stops[el.id]?.();
  el.innerHTML = "";
  const me = myId();
  stops[el.id] = onSnapshot(query(collection(db, "fqbest", key, "p"), orderBy("value", lower(key) ? "asc" : "desc"), limit(10)), qs => {
    const rows = []; qs.forEach(d => rows.push({ id: d.id, ...d.data() }));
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

