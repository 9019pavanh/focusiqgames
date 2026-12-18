// Rank sticker shown on each player's own phone after a room round.
// A drawn person for every place: 1st lifts a trophy, 2nd silver medal, 3rd bronze medal,
// 4th thumbs up, 5th determined, 6th and below climbing, last place crying.
// rank: 1-based (ties share a rank), total: players who finished, gap: text like "2 correct" or "1.35 s",
// leader: name of number 1, final: true when everyone in the room has finished.
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

if (!document.getElementById("stk-css")) {
  const s = document.createElement("style");
  s.id = "stk-css";
  s.textContent = `.stk{margin:12px 0;padding:14px 12px;border-radius:16px;text-align:center;animation:stkpop .5s cubic-bezier(.2,1.6,.4,1)}
.stk b{display:block;font-size:22px;margin-top:4px}.stk p{margin:4px 0 0;font-size:15px}.stk small{display:block;margin-top:6px;font-size:12px;opacity:.7}
.stk.r1{background:linear-gradient(135deg,#fff3b0,#ffd65a);color:#5a3d00}.stk.r2{background:#eef1f6;color:#2c3a4f}
.stk.r3{background:#f8e2cf;color:#5b3415}.stk.r4{background:#e6f6ec;color:#155d35}.stk.r5{background:#e8f0fd;color:#1f4b8a}
.stk.r6{background:#f1ecfb;color:#4a2f8a}.stk.last{background:#fde8e8;color:#7a1f1f}
.stk .pic{display:block;margin:0 auto}.stk .bob{animation:stkbob 1.2s ease-in-out infinite}.stk .jump{animation:stkjump .9s ease-in-out infinite}
.stk .blink{animation:stkblink 1.2s linear infinite}.stk .fall{animation:stkfall 1.1s ease-in infinite}.stk .d2{animation-delay:.5s}
.stk .swing{transform-origin:80px 60px;animation:stkswing 1.4s ease-in-out infinite}.stk .up{animation:stkup 1s ease-in-out infinite}
@keyframes stkpop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes stkbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes stkjump{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes stkblink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes stkfall{0%{transform:translateY(0);opacity:1}100%{transform:translateY(14px);opacity:0}}
@keyframes stkswing{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes stkup{0%,100%{transform:translateY(4px)}50%{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.stk,.stk *{animation:none!important}}`;
  document.head.appendChild(s);
}

// --- drawing kit -------------------------------------------------------------
const SKIN = "#f2c29b", LINE = "#7a4a2a", HAIR = "#3b2a1e";
const head = (eyes, mouth, y = 90) => `
  <circle cx="80" cy="${y}" r="17" fill="${SKIN}" stroke="${LINE}" stroke-width="2"/>
  <path d="M63 ${y - 4}c2-12 30-14 34 0c-6-5-26-6-34 0z" fill="${HAIR}"/>
  ${EYES[eyes](y)}${MOUTH[mouth](y)}`;
const EYES = {
  dot: y => `<circle cx="74" cy="${y}" r="2.2" fill="#222"/><circle cx="86" cy="${y}" r="2.2" fill="#222"/>`,
  happy: y => `<path d="M71 ${y + 1}q3-4 6 0M83 ${y + 1}q3-4 6 0" fill="none" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>`,
  sad: y => `<path d="M70 ${y - 2}l7 2M90 ${y - 2}l-7 2" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>`,
  focus: y => `<path d="M70 ${y - 5}l7 2M90 ${y - 5}l-7 2" stroke="#222" stroke-width="2" stroke-linecap="round"/><circle cx="74" cy="${y}" r="2.2" fill="#222"/><circle cx="86" cy="${y}" r="2.2" fill="#222"/>`,
  up: y => `<circle cx="74" cy="${y - 2}" r="2.2" fill="#222"/><circle cx="86" cy="${y - 2}" r="2.2" fill="#222"/>`,
};
const MOUTH = {
  grin: y => `<path d="M71 ${y + 6}q9 9 18 0z" fill="#fff" stroke="#7a2a2a" stroke-width="2"/>`,
  smile: y => `<path d="M72 ${y + 7}q8 6 16 0" fill="none" stroke="#7a2a2a" stroke-width="2.5" stroke-linecap="round"/>`,
  eek: y => `<path d="M72 ${y + 8}h16" stroke="#7a2a2a" stroke-width="2.5" stroke-linecap="round"/><path d="M74 ${y + 8}v-2M78 ${y + 8}v-2M82 ${y + 8}v-2M86 ${y + 8}v-2" stroke="#7a2a2a" stroke-width="1.2"/>`,
  firm: y => `<path d="M73 ${y + 8}h14" stroke="#7a2a2a" stroke-width="2.5" stroke-linecap="round"/>`,
  oh: y => `<ellipse cx="80" cy="${y + 8}" rx="3.5" ry="4" fill="#7a2a2a"/>`,
  sad: y => `<path d="M72 ${y + 11}q8-7 16 0" fill="none" stroke="#7a2a2a" stroke-width="2.5" stroke-linecap="round"/>`,
};
const body = (shirt, y = 108) => `<path d="M58 ${y}h44l-4 38H62z" fill="${shirt}" stroke="#333" stroke-opacity=".35" stroke-width="2"/>
  <path d="M66 ${y + 38}l-3 20M94 ${y + 38}l3 20" stroke="#2c3a4f" stroke-width="9" stroke-linecap="round"/>`;
const armsDown = `<path d="M60 112L52 138M100 112L108 138" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>`;
const medalOn = (fill, edge, num) => `<g class="swing"><path d="M72 108l8 16 8-16" fill="none" stroke="#d4537e" stroke-width="4"/>
  <circle cx="80" cy="132" r="10" fill="${fill}" stroke="${edge}" stroke-width="2"/><text x="80" y="136.5" text-anchor="middle" font-size="12" font-weight="700" fill="${edge}">${num}</text></g>`;
const svg = (label, inner, cls = "bob") => `<svg class="pic ${cls}" viewBox="0 0 160 170" width="150" height="160" role="img" aria-label="${label}">${inner}</svg>`;

const PIC = {
  1: svg("Person lifting a trophy", `
    <g class="blink"><rect x="14" y="30" width="7" height="7" fill="#e24b4a" transform="rotate(20 17 33)"/><rect x="136" y="22" width="7" height="7" fill="#378add" transform="rotate(-25 139 25)"/>
    <circle cx="30" cy="70" r="4" fill="#1d9e75"/><circle cx="130" cy="66" r="4" fill="#d4537e"/><rect x="24" y="108" width="6" height="6" fill="#ef9f27"/><rect x="128" y="104" width="6" height="6" fill="#7f77dd" transform="rotate(30 131 107)"/></g>
    <path d="M62 14h36v10c0 14-8 24-18 24s-18-10-18-24z" fill="#f5c518" stroke="#8a6a00" stroke-width="2.5"/>
    <path d="M62 18c-10 0-12 14 0 16M98 18c10 0 12 14 0 16" fill="none" stroke="#8a6a00" stroke-width="2.5"/>
    <rect x="75" y="47" width="10" height="9" fill="#d9a800" stroke="#8a6a00" stroke-width="2"/><rect x="67" y="55" width="26" height="7" rx="2" fill="#8a6a00"/>
    <path d="M66 62L58 100M94 62L102 100" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
    ${body("#378add", 108)}${head("happy", "grin", 90)}`, "jump"),
  2: svg("Person wearing a silver medal", `${body("#8a8f98")}${armsDown}${head("dot", "eek")}${medalOn("#d9dde3", "#5b6472", 2)}`),
  3: svg("Person wearing a bronze medal and flexing", `${body("#c07a45")}
    <path d="M60 112L44 104L46 86M100 112L116 104L114 86" fill="none" stroke="${SKIN}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="46" cy="84" r="6" fill="${SKIN}"/><circle cx="114" cy="84" r="6" fill="${SKIN}"/>
    ${head("happy", "smile")}${medalOn("#e8a36b", "#7a3f12", 3)}`),
  4: svg("Person giving a thumbs up", `${body("#1d9e75")}
    <path d="M60 112L52 138" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 112L118 96" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
    <g class="up"><text x="120" y="98" text-anchor="middle" font-size="30">👍</text></g>
    ${head("happy", "smile")}`),
  5: svg("Determined person with a sweat drop", `${body("#378add")}
    <path d="M60 112L50 126L60 132M100 112L110 126L100 132" fill="none" stroke="${SKIN}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="fall" d="M100 72q-4 7 0 10q4-3 0-10z" fill="#5b8fd6"/>
    ${head("focus", "firm")}`),
  6: svg("Person looking up at an arrow, ready to climb", `${body("#7f77dd")}${armsDown}
    <g class="up"><path d="M80 18v32" stroke="#1d9e75" stroke-width="6" stroke-linecap="round"/><path d="M66 32l14-16 14 16" fill="none" stroke="#1d9e75" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${head("up", "oh")}`),
  last: svg("Sad person crying under a rain cloud", `
    <g fill="#9aa6b8"><circle cx="58" cy="26" r="14"/><circle cx="78" cy="20" r="18"/><circle cx="100" cy="27" r="14"/><rect x="50" y="26" width="58" height="14" rx="7"/></g>
    <g class="fall" stroke="#5b8fd6" stroke-width="2.5" stroke-linecap="round"><path d="M60 46v8"/><path d="M80 46v8"/><path d="M100 46v8"/></g>
    ${body("#8a8f98", 110)}
    <path d="M60 114L52 140M100 114L108 140" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>
    ${head("sad", "sad", 92)}
    <path class="fall" d="M71 95q-3 6 0 9q3-3 0-9z" fill="#5b8fd6"/><path class="fall d2" d="M89 95q-3 6 0 9q3-3 0-9z" fill="#5b8fd6"/>`, ""),
};

const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");

export const medal = (r, total) => r === 1 ? "🥇 " : total > 1 && r === total ? "😢 " : r === 2 ? "🥈 " : r === 3 ? "🥉 " : r ? "🙂 " : "";

export function sticker({ rank, total, gap, leader, final }) {
  if (!rank || total < 2) return "";
  const behind = gap && leader ? `${esc(gap)} behind ${esc(leader)}` : "";
  let key, title, line;
  if (rank === 1) { key = 1; title = "Champion! 🥳"; line = "You're number 1 in this room. Everyone is chasing you now 😎"; }
  else if (rank === total) { key = "last"; title = "Last place this time 😢"; line = `${behind ? behind + ". " : ""}Dry those tears, warm-up is over. Show them next round! 💪`; }
  else if (rank === 2) { key = 2; title = "So close! 😬"; line = `Only ${behind || "a little behind"}. One more round?`; }
  else if (rank === 3) { key = 3; title = "On the podium! 💪"; line = "Top 3! Push for gold next round."; }
  else if (rank === 4) { key = 4; title = "Nice one! 👍"; line = "Just one step off the podium. You've got this!"; }
  else if (rank === 5) { key = 5; title = "Getting serious 😤"; line = `${behind ? behind + ". " : ""}Focus up and climb next round!`; }
  else { key = 6; title = `${ord(rank)} place, keep climbing! 🚀`; line = `You beat ${total - rank} player${total - rank === 1 ? "" : "s"}. Aim higher next round!`; }
  return `<div class="stk ${key === "last" ? "last" : "r" + key}">${PIC[key]}<b>${title}</b><p>${line}</p>
    <small>${final ? "Final" : "So far"}: ${ord(rank)} of ${total}</small></div>`;
}

// Ranks with ties: same value, same rank. better(a,b) true when a beats b.
export function ranks(values, better) {
  return values.map(v => 1 + values.filter(o => better(o, v)).length);
}
