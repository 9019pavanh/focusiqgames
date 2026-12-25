// Play-with-friends rooms for the 4 Focus IQ games. Uses the Focus IQ Firebase project (focusiq-games-db).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, onSnapshot, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({apiKey:"AIzaSyDeAjouutvSWLmdohU-rmnY5IBg4mI8p3w",authDomain:"focusiq-games-db.firebaseapp.com",projectId:"focusiq-games-db",storageBucket:"focusiq-games-db.firebasestorage.app",messagingSenderId:"714868804990",appId:"1:714868804990:web:316062625cd5e43f80b72f"});
const db = getFirestore(app);
import { watchRecord, tryRecord } from "/records.js";
import { iqCard, iqInfo, IQ_CSS } from "/iq.js";
document.head.insertAdjacentHTML("beforeend", `<style>${IQ_CSS}</style>`);
document.getElementById("levels-info").innerHTML = iqInfo();
import { sticker, ranks, medal } from "/stickers.js";
const RFMT = { clash: v => v + " correct", memory: v => "level " + v, odd: v => v + " found", maths: v => v + " correct", arrow: v => v + " correct", nback: v => v + " points" };
let watched = null;
const $ = id => document.getElementById(id);
const FQ = window.FQ;
const NAMES = { clash: "Colour Clash", memory: "Memory Grid", odd: "Odd One Out", maths: "Quick Maths", arrow: "Arrow Focus", nback: "Brain Back" };
const LEVELED = { clash: "c-lv", arrow: "a-lv", nback: "n-lv" }; // games with levels: in a room the host picks the level
const START = { clash: "c-start", memory: "m-start", odd: "o-start", maths: "q-start", arrow: "a-start", nback: "n-start" };
Object.values(START).forEach(id => $(id)?.addEventListener("click", () => document.querySelectorAll('[id^="iq-"]').forEach(e => e.remove())));
const UNIT = { clash: "correct", memory: "level", odd: "found", maths: "correct", arrow: "correct", nback: "points" };
const pid = localStorage.fqId || (localStorage.fqId = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8));
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function mulberry32(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

let prefill = "", code = null, R = null, players = {}, unsubs = [], played = 0, sent = 0, err = "", countdown = 0;
const current = () => ["clash", "memory", "odd", "maths", "arrow", "nback"].find(k => !$(k).classList.contains("hide"));

function draw(){
  const box = $("room"), g = current();
  if (!g) return;
  const recK = FQ.recKey(g); if (watched !== recK) { watched = recK; watchRecord(recK, $("rec-" + g), RFMT[g], FQ.recTitle(g)); }
  // In a room only the host picks the number of colours; everyone plays the host's choice.
  if (LEVELED[g]) {
    document.querySelectorAll("#" + LEVELED[g] + " button").forEach(b => { if (code && R && R.host !== pid) b.disabled = true; else if (!$(START[g]).classList.contains("hide")) b.disabled = false; });
    const def = g === "clash" ? 4 : 1;
    if (code && R && R.game === g && R.lv && R.lv !== FQ.lv(g) && R.host !== pid) FQ.setLevel(R.lv, g);
    if (code && R && R.game === g && R.host === pid && FQ.lv(g) !== (R.lv || def) && R.round === played) updateDoc(doc(db, "fqrooms", code), { lv: FQ.lv(g) }).catch(() => {});
  }
  const startBtn = $(START[g]);
  if (!code) {
    box.innerHTML = `<h3>Play with friends</h3>
      <div class="row"><input id="r-name" maxlength="20" placeholder="Your name" value="${esc(localStorage.fqName || "")}"><button class="rb" id="r-host">Host a game</button></div>
      <div class="row"><input id="r-code" inputmode="numeric" maxlength="6" placeholder="6-digit code" value="${esc(prefill)}"><button class="rb alt" id="r-join">Join</button></div>
      <div class="err">${esc(err)}</div>`;
    $("r-host").onclick = host; $("r-join").onclick = () => join($("r-code").value.trim());
    return;
  }
  if (!R) { box.innerHTML = `<h3>Room ${code}</h3><p>Connecting…</p>`; return; }
  if (g !== R.game) {
    box.innerHTML = `<h3>You are in room ${code}</h3><p>This room plays ${NAMES[R.game]}.</p>
      <div class="row"><button class="rb" id="r-open">Open ${NAMES[R.game]}</button><button class="rb alt" id="r-leave">Leave room</button></div>`;
    $("r-open").onclick = () => go(R.game); $("r-leave").onclick = leave; return;
  }
  startBtn.classList.add("hide");
  const isHost = R.host === pid;
  const list = Object.entries(players).map(([id, p]) => ({ id, ...p, done: p.round === R.round && R.round > 0 && p.score != null }));
  list.sort((a, b) => (b.done - a.done) || ((b.done ? b.score : 0) - (a.done ? a.score : 0)) || a.name.localeCompare(b.name));
  const doneL = list.filter(p => p.done), rk = ranks(doneL.map(p => p.score), (a, b) => a > b);
  doneL.forEach((p, i) => p.rank = rk[i]);
  const rows = list.map(p => `<li class="${p.id === pid ? "me" : ""}"><span>${p.rank ? medal(p.rank, doneL.length) : ""}${esc(p.name)}${p.id === R.host ? " (host)" : ""}</span><span>${
    p.done ? p.score + " " + UNIT[R.game] : R.round > 0 && p.round === R.round ? "playing…" : R.round > 0 ? "missed round" : "ready"}</span></li>`).join("");
  const allDone = R.round > 0 && list.every(p => p.done || p.round !== R.round);
  const me = doneL.find(p => p.id === pid), top = doneL[0];
  const stk = me ? sticker({ rank: me.rank, total: doneL.length, gap: top && me.rank > 1 ? (top.score - me.score) + " " + UNIT[R.game] : "", leader: top ? top.name : "", final: allDone }) : "";
  box.innerHTML = `<h3>Room <span class="code">${code}</span></h3>
    <p style="margin:4px 0">Friends join with this code${navigator.share ? "" : " or the link"}. Round ${R.round || "–"}.</p>
    <div class="row"><button class="rb alt" id="r-share">Share link</button><button class="rb alt" id="r-leave">Leave room</button></div>
    ${countdown ? `<p class="code" style="text-align:center;margin:10px 0">${countdown}</p>` : ""}
    ${stk}
    <ol>${rows}</ol>
    ${isHost ? `<div class="row"><button class="rb" id="r-go">${R.round ? (allDone ? "Start next round" : "Start a new round now") : "Start game"}</button></div>` : `<p>${R.round && !allDone ? "Waiting for everyone to finish…" : "Waiting for the host to start…"}</p>`}
    <div class="err">${esc(err)}</div>`;
  $("r-leave").onclick = leave;
  $("r-share").onclick = async () => { const url = location.origin + "/?room=" + code; try { if (navigator.share) await navigator.share({ title: "Focus IQ", text: "Join my " + NAMES[R.game] + " game, code " + code, url }); else { await navigator.clipboard.writeText(url); err = "Link copied"; draw(); } } catch (e) {} };
  if (isHost) $("r-go").onclick = async () => { try { await updateDoc(doc(db, "fqrooms", code), { status: "playing", round: R.round + 1, seed: Math.floor(Math.random() * 2147483647) }); } catch (e) { err = "Could not start. Check your internet."; draw(); } };
}
window.roomDraw = draw;

function needName(){ const n = ($("r-name")?.value || "").trim().slice(0, 20); if (!n) { err = "Type your name first."; draw(); return null; } localStorage.fqName = n; return n; }
async function host(){
  const name = needName(); if (!name) return; const g = current();
  try {
    let c; for (let k = 0; k < 6; k++) { c = String(Math.floor(100000 + Math.random() * 900000)); if (!(await getDoc(doc(db, "fqrooms", c))).exists()) break; }
    await setDoc(doc(db, "fqrooms", c), { host: pid, game: g, status: "lobby", seed: 0, round: 0, created: serverTimestamp(), ...(LEVELED[g] ? { lv: FQ.lv(g) } : {}) });
    await enter(c, name);
  } catch (e) { err = "Could not create a room. Check your internet and try again."; draw(); }
}
async function join(c, name){
  name = name || needName(); if (!name) return;
  if (!/^\d{6}$/.test(c)) { err = "The code has 6 digits."; draw(); return; }
  try {
    const s = await getDoc(doc(db, "fqrooms", c));
    if (!s.exists()) { err = "No game with that code. Check it with the host."; draw(); return; }
    await enter(c, name);
  } catch (e) { err = "Could not join. Check your internet and try again."; draw(); }
}
async function enter(c, name){
  err = ""; code = c; FQ.room = c;
  await setDoc(doc(db, "fqrooms", c, "players", pid), { name, joined: serverTimestamp(), round: 0, score: null }, { merge: true });
  history.replaceState(null, "", "/?room=" + c);
  unsubs.push(onSnapshot(doc(db, "fqrooms", c), s => {
    const first = !R; R = s.data(); if (!R) return;
    if (first) { played = R.round; sent = R.round; if (current() !== R.game) go(R.game); }
    if (R.status === "playing" && R.round > played) startRound();
    draw();
  }));
  unsubs.push(onSnapshot(collection(db, "fqrooms", c, "players"), qs => { players = {}; qs.forEach(d => players[d.id] = d.data()); draw(); }));
  draw();
}
function leave(){ unsubs.forEach(u => u()); unsubs = []; code = null; R = null; players = {}; FQ.room = null; countdown = 0; RNG = Math.random; history.replaceState(null, "", "/#" + (current() || "")); const g = current(); if (g) $(START[g]).classList.remove("hide"); draw(); }

async function startRound(){
  played = R.round; const round = R.round, seed = R.seed, game = R.game;
  if (current() !== game) go(game);
  setDoc(doc(db, "fqrooms", code, "players", pid), { round, score: null }, { merge: true }).catch(() => {});
  for (countdown = 3; countdown > 0; countdown--) { draw(); await new Promise(r => setTimeout(r, 1000)); if (!code || R.round !== round) { countdown = 0; return; } }
  draw();
  stopAll(); RNG = mulberry32(seed);
  if (LEVELED[game] && R.lv) FQ.setLevel(R.lv, game);
  $(START[game]).onclick();
  $(START[game]).classList.add("hide");
}
FQ.onEnd = (game, score, wrong = 0) => {
  checkRecord(game, score, wrong);
  if (!code || !R || game !== R.game || sent >= played) return;
  sent = played;
  $(START[game]).classList.add("hide");
  setDoc(doc(db, "fqrooms", code, "players", pid), { round: played, score: Math.max(0, Math.min(9999, score | 0)) }, { merge: true }).catch(() => { err = "Score not saved. Check your internet."; draw(); });
};

async function checkRecord(game, score, wrong){
  const res = { clash: "c-res", memory: "m-res", odd: "o-res", maths: "q-res", arrow: "a-res", nback: "n-res" }[game];
  const card = iqCard(FQ.recKey(game), score, wrong), id = "iq-" + game;
  $(id)?.remove();
  if (card) $(res).insertAdjacentHTML("afterend", `<div id="${id}">${card}</div>`);
  if (!(score > 0)) return;
  let name = localStorage.fqName || localStorage.nrName || "";
  if (!name) { name = (prompt("Your name for the all-time leaderboard:") || "").trim().slice(0, 20); if (name) localStorage.fqName = name; }
  const r = await tryRecord(FQ.recKey(game), name || "Guest", score);
  if (r) $(res).textContent += r === "record" ? " · 🏆 New all-time record!" : " · your best ever!";
}
const q = location.search.match(/[?&]room=(\d{6})/);
if (q) { prefill = q[1]; go("clash"); }
draw();
