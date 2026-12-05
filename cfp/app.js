const TZ = "America/Denver";
const fmt = (d, o) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d);
// Games without a kickoff time arrive as midnight Eastern, so keep the Eastern date.
const day = g => fmt(g.date, { weekday: "long", month: "short", day: "numeric", ...(g.tbd && { timeZone: "America/New_York" }) });
const time = d => fmt(d, { hour: "numeric", minute: "2-digit" }) + " MT";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const out = document.getElementById("out"), msg = document.getElementById("msg");

// Field strip: away end zone on the left, home on the right.
function field(g) {
  const f = g.field, i = g.teams.findIndex(t => t.id === f.team);
  if (i < 0) return "";
  const t = g.teams[i], x = 10 + f.at;
  const lines = Array.from({ length: 9 }, (_, n) => `<line x1="${20 + n * 10}" x2="${20 + n * 10}" y1="0" y2="30"/>`).join("");
  return `<div class="fd"><div class="fh${f.red ? " red" : ""}">\u{1F3C8} ${esc(t.name)} ball${f.text ? ", " + esc(f.text) : ""}</div>` +
    `<svg viewBox="0 -11 120 41" role="img" aria-label="Ball position"><rect width="120" height="30" fill="#2e7d46"/>` +
    `<rect width="10" height="30" fill="${g.teams[0].color}"/><rect x="110" width="10" height="30" fill="${g.teams[1].color}"/>` +
    `<g stroke="#fff" stroke-width=".3" opacity=".6">${lines}</g><text x="60" y="28">50</text>` +
    `<line x1="${x}" x2="${x}" y1="0" y2="30" stroke="#ffd600" stroke-width="1"/>` +
    `<ellipse cx="${x}" cy="13" rx="4" ry="2.6" fill="#8d4a21" stroke="#fff" stroke-width=".6"/>` +
    // Large drive arrow in its own band above the grass, so the direction reads at a glance.
    `<rect y="-11" width="120" height="11" fill="#101a30"/>` +
    `<path transform="translate(${Math.min(107, Math.max(13, x))} -5.5) scale(${i ? -1 : 1} 1)" d="M-12-2H1V-4.5L12 0L1 4.5V2H-12Z" fill="#ffd600"/>` +
    // Each logo sits on its team's side of the ball: away on the left, home on the right.
    g.teams.map((u, n) => {
      const c = Math.min(113, Math.max(7, x + (n ? 12 : -12)));
      return u.logo ? `<circle cx="${c}" cy="13" r="6.5" fill="#fff"${n === i ? ' stroke="#ffd600" stroke-width="1"' : ""}/><image href="${esc(u.logo)}" x="${c - 5}" y="8" width="10" height="10"/>` : "";
    }).join("") + `</svg>` +
    `<div class="m"><span>\u2039 ${esc(g.teams[0].name)} goal</span><span>${esc(g.teams[1].name)} goal \u203A</span></div>` +
    (f.last ? `<div class="m">${esc(f.last)}</div>` : "") + "</div>";
}
let ranks = null;
const rankOf = t => ranks ? ranks[t.id] : t.rank;
function card(g) {
  const when = g.state === "pre" ? (g.tbd ? "Time TBD" : time(g.date)) : g.status;
  return `<div class="g" data-g="${esc(g.id)}"><div class="m"><span class="${g.state === "in" ? "live" : ""}">${esc(when)}</span><span>${esc(g.tv || "TV TBD")}</span></div>` +
    (g.note ? `<div class="m">${esc(g.note)}</div>` : "") +
    g.teams.map(t => `<div data-id="${esc(t.id)}" class="t ${g.state === "post" && !t.winner ? "lose" : ""}">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : "<i></i>"}<span>${rankOf(t) ? `<small>${rankOf(t)}</small> ` : ""}${esc(t.name)}${t.lookup ? ` <small data-rec="${esc(t.id)}"></small>` : t.record ? ` <small>(${esc(t.record)})</small>` : ""}</span><b>${g.state === "pre" ? "" : esc(t.score)}</b></div>`).join("") + (g.field ? field(g) : "") + "</div>";
}
function byDay(games) {
  let last = "", h = "";
  for (const g of games) { const d = day(g); if (d !== last) h += `<h2>${d}</h2>`; last = d; h += card(g); }
  return h || "<p>No games found.</p>";
}
const VIEWS = {
  history: async () => HISTORY.html(await HISTORY.data()),
  scores: async () => byDay(await FEED()),
  playoff: async () => BRACKET.html(...await Promise.all([FEED("seasontype=3&week=999"), HISTORY.data().catch(() => [])])),
  schedule: async () => {
    const lists = await Promise.all(["", "seasontype=2&week=15", "seasontype=3&week=1", "seasontype=3&week=999"].map(q => FEED(q)));
    const all = new Map(lists.flat().map(g => [g.id, g]));
    return byDay([...all.values()].filter(g => g.state === "pre").sort((a, b) => a.date - b.date));
  }
};
// Scores remembers the game at the top of the screen, so new or finished games do not shift the spot.
const edge = () => Math.max(0, document.querySelector("header").getBoundingClientRect().bottom);
function place() {
  if (view !== "scores") return window.scrollTo(0, STORE.get("y-" + view, 0));
  const spot = STORE.get("spot", null), cards = [...out.querySelectorAll(".g")];
  const saved = spot && cards.find(c => c.dataset.g === spot.id);
  // With no saved spot, open at the first live game.
  const target = saved || cards.find(c => c.querySelector(".m .live"));
  if (target) window.scrollBy(0, target.getBoundingClientRect().top - edge() - (saved ? spot.top : 8));
}
function remember() {
  STORE.set("y-" + view, window.scrollY);
  if (view !== "scores") return;
  const top = edge(), c = [...out.querySelectorAll(".g")].find(c => c.getBoundingClientRect().bottom > top + 20);
  if (c) STORE.set("spot", window.scrollY > 0 ? { id: c.dataset.g, top: c.getBoundingClientRect().top - top } : null);
}
let view = STORE.get("view", "scores"), timer, run = 0, restore = false;
if (!VIEWS[view]) view = "scores";
async function load() {
  clearTimeout(timer); const id = ++run;
  try {
    ranks = await FEED.ranks();
    const h = await VIEWS[view](); if (id !== run) return;
    out.innerHTML = h; if (view === "playoff") BRACKET.mount();
    if (view === "history") HISTORY.mount(load);
    if (restore) { restore = false; place(); }
    msg.textContent = "Updated " + fmt(new Date(), { hour: "numeric", minute: "2-digit", second: "2-digit" });
  } catch (e) {
    if (id !== run) return;
    msg.textContent = "Could not reach the score feed. Retrying.";
    if (view === "playoff" && !out.innerHTML) { out.innerHTML = BRACKET.html([]); BRACKET.mount(); }
  }
  if (view !== "history") timer = setTimeout(load, 30000);
}
function show(v) {
  view = v; STORE.set("view", v); restore = true; out.innerHTML = ""; msg.textContent = "Loading...";
  document.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  load();
}
// Tapping a team on any other tab opens its season in History.
out.addEventListener("click", e => {
  const row = view !== "history" && e.target.closest(".t[data-id]");
  if (!row) return;
  STORE.set("team", row.dataset.id); STORE.set("result", ""); STORE.set("y-history", 0);
  show("history");
});
document.querySelectorAll("button").forEach(b => b.onclick = () => show(b.dataset.v));
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
window.addEventListener("scroll", () => { if (!restore && out.innerHTML) remember(); }, { passive: true });
show(view);
