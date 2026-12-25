// Focus IQ level: each game has a fixed average result, and that average is IQ 100.
// Better play gives a higher number. It is a fun game score, not a real IQ test.
// To make a game stricter or easier, change its numbers here.

// Number Rush: average seconds to finish, for each grid size. Faster is better.
const NUMBERS = { 3: 6, 4: 14, 5: 30, 6: 80, 7: 200, 8: 380, 9: 620, 10: 1050 };
const LETTERS = { 3: 7, 4: 16, 5: 35 };
const WRONG_TAP_SECONDS = 1; // each wrong tap in Number Rush adds this to the time
const SPREAD = 0.25;         // bigger = time matters less

// Other games: avg = average score, step = points that move the IQ by 15, max = best possible score.
const SCORES = {
  "clash-3": { avg: 34, step: 7 }, "clash": { avg: 28, step: 7 }, "clash-6": { avg: 22, step: 6 }, "clash-8": { avg: 19, step: 5 },
  "memory": { avg: 5, step: 2 }, "odd": { avg: 18, step: 5 }, "maths": { avg: 10, step: 3.5 },
  "arrow-1": { avg: 26, step: 7 }, "arrow-2": { avg: 24, step: 7 }, "arrow-3": { avg: 17, step: 6 },
  "nback-1": { avg: 13, step: 2.5, max: 16 }, "nback-2": { avg: 8, step: 3.5, max: 16 }, "nback-3": { avg: 5, step: 3.5, max: 16 }
};

export const LOWEST = 70, HIGHEST = 145;
export const LEVELS = [ // highest first; from = the lowest IQ of that level
  { from: 140, name: "Advanced intelligent", emoji: "🤩🏆", say: "Outstanding!" },
  { from: 130, name: "Intelligent", emoji: "🤩", say: "Brilliant play!" },
  { from: 120, name: "Best", emoji: "😎", say: "Very sharp!" },
  { from: 113, name: "Better", emoji: "😄", say: "Well above average!" },
  { from: 105, name: "Good", emoji: "🙂", say: "Better than average!" },
  { from: 95, name: "Average", emoji: "👍", say: "Right around the average." },
  { from: 85, name: "Fair", emoji: "💪", say: "Close to average. Try once more!" },
  { from: LOWEST, name: "Keep practising", emoji: "🌱", say: "You'll improve with practice." }
];
export const levelOf = iq => LEVELS.find(l => iq >= l.from) || LEVELS[LEVELS.length - 1];

function averageTime(key){ const m = /^nr-([NL])-(\d+)$/.exec(key); return m ? (m[1] === "L" ? LETTERS : NUMBERS)[m[2]] : undefined; }

// value = seconds for Number Rush, or the score for the other games. wrong = wrong taps not already in the score.
export function iqFor(key, value, wrong = 0){
  const time = averageTime(key), game = SCORES[key];
  let iq;
  if (time && value > 0) iq = 100 + 15 * Math.log(time / (value + wrong * WRONG_TAP_SECONDS)) / SPREAD;
  else if (game && value >= 0) iq = 100 + 15 * (value - wrong - game.avg) / game.step;
  else return null;
  return Math.max(LOWEST, Math.min(HIGHEST, Math.round(iq)));
}

const seconds = t => t >= 100 ? `${Math.floor(t / 60)} min ${Math.floor(t % 60)} s` : (Math.floor(t * 10) / 10) + " s";
// The slowest time or lowest score that still reaches this IQ.
function needed(key, iq){
  const time = averageTime(key), game = SCORES[key], z = (iq - 0.5 - 100) / 15;
  if (time) return seconds(time * Math.exp(-z * SPREAD)) + " or less";
  const score = Math.ceil(game.avg + game.step * z);
  return score > (game.max || Infinity) ? "Try a harder level" : score + " or more";
}
const range = i => i === 0 ? `${LEVELS[0].from}–${HIGHEST}` : `${LEVELS[i].from}–${LEVELS[i - 1].from - 1}`;

// Result card shown when a game ends.
export function iqCard(key, value, wrong = 0){
  const iq = iqFor(key, value, wrong); if (iq === null) return "";
  const level = levelOf(iq), time = averageTime(key), taps = `${wrong} wrong tap${wrong === 1 ? "" : "s"}`;
  const how = time
    ? `Average time: ${seconds(time)}. Yours: ${value.toFixed(2)} s` + (wrong ? ` + ${wrong * WRONG_TAP_SECONDS} s for ${taps}.` : ".")
    : `Average score: ${SCORES[key].avg}. Yours: ${value}` + (wrong ? ` − ${wrong} for ${taps}.` : ".");
  const rows = LEVELS.map((l, i) => `<tr${l === level ? ' class="on"' : ""}><td>${l.name}</td><td>${range(i)}</td><td>${i === LEVELS.length - 1 ? (time ? "Slower than that" : "Lower than that") : needed(key, l.from)}</td></tr>`).join("");
  return `<div class="iqcard"><div class="iqemo">${level.emoji}</div><div><div class="iqme">Your IQ level: <b>${iq}</b></div><div class="iqmsg">${level.name}: ${level.say}</div><div class="iqhow">${how}</div>
    <details><summary>See all levels</summary><table class="iqtab"><tr><th>Level</th><th>IQ</th><th>You need</th></tr>${rows}</table></details>
    <div class="iqfoot">A fun game score, not a real IQ test.</div></div></div>`;
}

// "How your IQ level works" on the home page.
export function iqInfo(){
  const avg = key => averageTime(key) ? seconds(averageTime(key)) : SCORES[key].avg;
  const games = [["Number Rush 3 × 3", "nr-N-3"], ["Number Rush 5 × 5", "nr-N-5"], ["Number Rush 10 × 10", "nr-N-10"], ["Colour Clash, 4 colours", "clash"], ["Memory Grid", "memory"], ["Odd One Out", "odd"],
    ["Quick Maths", "maths"], ["Arrow Focus, Easy", "arrow-1"], ["Brain Back, 1 back", "nback-1"]];
  return `<details class="iqinfo"><summary>How your IQ level works</summary>
    <p>Every game has a set average, and an average result is IQ 100. Faster times, higher scores and fewer mistakes raise it. It is a fun game score, not a real IQ test.</p>
    <table class="iqtab"><tr><th>Level</th><th>IQ</th></tr>${LEVELS.map((l, i) => `<tr><td>${l.emoji} ${l.name}</td><td>${range(i)}</td></tr>`).join("")}</table>
    <table class="iqtab"><tr><th>Game</th><th>Average</th></tr>${games.map(([name, key]) => `<tr><td>${name}</td><td>${key === "memory" ? "level " : ""}${avg(key)}</td></tr>`).join("")}</table></details>`;
}

export const IQ_CSS = ".iqcard{display:flex;gap:12px;align-items:flex-start;text-align:left;margin:10px auto 0;max-width:420px;background:linear-gradient(135deg,#f4f0fc,#fff6d6);color:#222;border:1px solid #e3d8f5;border-radius:14px;padding:12px 14px}.iqcard>div:last-child{flex:1;min-width:0}.iqemo{font-size:36px;line-height:1.1}.iqme{font-size:18px}.iqme b{font-size:24px;color:#5b3fa0}.iqmsg{font-weight:700;color:#6b4e00;margin:2px 0}.iqhow{font-size:13px;color:#333}.iqcard summary,.iqinfo summary{cursor:pointer;font-weight:600;padding:6px 0}.iqcard summary{font-size:13px;color:#5b3fa0}.iqtab{width:100%;border-collapse:collapse;font-size:13px;margin:4px 0 10px}.iqtab th,.iqtab td{text-align:left;padding:5px 6px;border-bottom:1px solid #ddd3ee}.iqtab tr.on td{font-weight:700;background:#e9defa}.iqfoot{font-size:11px;color:#666;margin-top:3px}.iqinfo{max-width:560px;margin:18px auto 0;text-align:left}.iqinfo p{margin:4px 0 10px}";
