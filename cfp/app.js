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
  const t = g.teams[i], dir = i ? -1 : 1, X = y => 25 + y * 3, x = X(f.at);
  // Away drives right and home drives left. No first down line between downs, such as kickoffs.
  const to = f.togo > 0 ? Math.min(100, Math.max(0, f.at + dir * f.togo)) : null;
  const line = (p, c) => `<line x1="${p}" x2="${p}" y1="0" y2="130" stroke="${c}" stroke-width="3"/>`;
  const pill = (cx, y, w, h, bg, fg, label) => `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}"/><text x="${cx}" y="${y + h / 2 + 4}" font-size="12" font-weight="700" style="fill:${fg}">${esc(label)}</text>`;
  let s = `<rect width="350" height="130" fill="#2e7d32"/>` +
    g.teams.map((u, n) => `<rect x="${n ? 325 : 0}" width="25" height="130" fill="${u.color}"/>` +
      // Each end zone carries its team's logo, so the sides stay readable.
      (u.logo ? `<circle cx="${n ? 337.5 : 12.5}" cy="65" r="11" fill="#fff"/><image href="${esc(u.logo)}" x="${n ? 328.5 : 3.5}" y="56" width="18" height="18"/>` : "")).join("") +
    Array.from({ length: 11 }, (_, n) => `<line x1="${X(n * 10)}" x2="${X(n * 10)}" y1="0" y2="130" stroke="#fff" stroke-opacity=".4"/>` +
      (n % 10 ? `<text x="${X(n * 10)}" y="124" font-size="11">${50 - Math.abs(50 - n * 10)}</text>` : "")).join("");
  if (to !== null) s += `<rect x="${Math.min(x, X(to))}" width="${Math.abs(X(to) - x)}" height="130" fill="#ffd600" fill-opacity=".35"/>`;
  // Chevrons trail the ball and point the way the offense is going.
  for (let k = 0; k < 5; k++) {
    const c = x - dir * (30 + (4 - k) * 30);
    if (c > 25 && c < 325) s += `<path d="M${c} 50l${16 * dir} 15l${-16 * dir} 15" fill="none" stroke="#fff" stroke-width="5" stroke-opacity="${.2 + .2 * k}"/>`;
  }
  s += line(x, "#40c4ff") + (to !== null ? line(X(to), "#ffd600") : "") +
    `<circle cx="${x}" cy="65" r="20" fill="#fff" stroke="#ffd600" stroke-width="3"/>` +
    (t.logo ? `<image href="${esc(t.logo)}" x="${x - 15}" y="50" width="30" height="30"/>` : "");
  const title = `${t.name.toUpperCase()} BALL`;
  s += pill(175, 8, Math.min(300, 40 + title.length * 8), 22, "#101a30", "#ffd600", title);
  if (to !== null) {
    const nth = ["", "1ST", "2ND", "3RD", "4TH"][f.down] || "";
    const tag = `${nth} & ${to === 0 || to === 100 ? "GOAL" : f.togo + " TO GO"}`.trim();
    const w = 24 + tag.length * 9;
    s += pill(Math.min(323 - w / 2, Math.max(27 + w / 2, (x + X(to)) / 2)), 86, w, 24, "#ffd600", "#101a30", tag);
  }
  return `<div class="fd"><div class="fh${f.red ? " red" : ""}">\u{1F3C8} ${esc(t.name)} ball${f.text ? ", " + esc(f.text) : ""}</div>` +
    `<svg viewBox="0 0 350 130" role="img" aria-label="Ball position">${s}</svg>` +
    (f.last ? `<div class="m">${esc(f.last)}</div>` : "") + "</div>";
}
// Icons for AccuWeather condition numbers, which ESPN passes through.
const SKY = [["\u2600\uFE0F", [1, 2, 30]], ["\u26C5", [3, 4, 5]], ["\u2601\uFE0F", [6, 7, 8, 35, 36, 37, 38]], ["\u{1F32B}\uFE0F", [11]], ["\u{1F327}\uFE0F", [12, 13, 14, 18, 26, 39, 40]],
  ["\u26C8\uFE0F", [15, 16, 17, 41, 42]], ["\u2744\uFE0F", [19, 20, 21, 22, 23, 24, 25, 29, 31, 43, 44]], ["\u{1F4A8}", [32]], ["\u{1F319}", [33, 34]]];
const skyIcon = w => (SKY.find(s => s[1].includes(w.code)) || ["\u{1F321}\uFE0F"])[0];
function forecast(g) {
  const w = g.weather;
  if (!w) return "";
  const sky = w.sky ? ", " + w.sky.toLowerCase() : "";
  const text = w.roof ? "\u{1F3DF}\uFE0F Roofed stadium" + (w.temp === null ? "" : ` \u00B7 ${w.temp}\u00B0F outside${sky}`)
    : w.temp !== null ? `${skyIcon(w)} ${w.temp}\u00B0F${sky}` : g.state === "pre" ? "\u{1F321}\uFE0F Forecast not posted yet" : "";
  return text && `<div class="m wx">${esc(text)}</div>`;
}
// Short form for the small bracket boxes.
const forecastShort = g => { const w = g.weather; return !w ? "" : w.roof ? "\u{1F3DF}\uFE0F" : w.temp === null ? "" : `${skyIcon(w)} ${w.temp}\u00B0`; };
// In a tie nobody is the winner, so neither side is dimmed.
const lost = (g, t) => g.state === "post" && !t.winner && g.teams.some(u => u.winner);
let ranks = null;
const rankOf = t => ranks ? ranks[t.id] : t.rank;
function card(g) {
  const when = g.state === "pre" ? (g.tbd ? "Time TBD" : time(g.date)) : g.status;
  return `<div class="g" data-g="${esc(g.id)}"><div class="m top"><span class="st ${g.state === "in" ? "live" : g.state === "post" ? "done" : "next"}">${g.state === "in" ? "\u25CF LIVE \u00B7 " : ""}${esc(when)}</span><span>${esc(g.tv || "TV TBD")}</span></div>` +
    (g.note ? `<div class="m">${esc(g.note)}</div>` : "") + forecast(g) +
    g.teams.map(t => `<div data-id="${esc(t.id)}" class="t ${lost(g, t) ? "lose" : ""}">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : "<i></i>"}<span>${rankOf(t) ? `<small>${rankOf(t)}</small> ` : ""}<em class="nm">${esc(t.name)}</em>${t.lookup ? ` <small data-rec="${esc(t.id)}"></small>` : t.record ? ` <small>(${esc(t.record)})</small>` : ""}</span><b>${g.state === "pre" ? "" : esc(t.score)}</b></div>`).join("") + (g.field ? field(g) : "") + BOX.card(g) + "</div>";
}
function byDay(games) {
  let last = "", h = "";
  for (const g of games) { const d = day(g); if (d !== last) h += `<h2>${d}</h2>`; last = d; h += card(g); }
  return h || "<p>No games found.</p>";
}
let ahead = null, aheadAt = 0;
async function later(season, week) {
  if (ahead && Date.now() - aheadAt < 600000) return ahead;
  const weeks = season === 3 ? [] : Array.from({ length: 18 }, (_, i) => i + 1).filter(w => season !== 2 || w > week);
  const lists = await Promise.all([...weeks.map(w => FEED("seasontype=2&week=" + w)), FEED.playoffs()]);
  aheadAt = Date.now();
  return ahead = lists.flat(2);
}
const VIEWS = {
  history: async () => HISTORY.html(await HISTORY.data()),
  stats: async () => (NFL ? NFLSTATS : CFBSTATS).html(await (NFL ? NFLSTATS : CFBSTATS).data(ranks)),
  scores: async () => byDay(await FEED()),
  playoff: async () => NFL ? NFLBRACKET.html(...await NFLBRACKET.data()) : BRACKET.html(...await Promise.all([FEED("seasontype=3&week=999"), HISTORY.data().catch(() => [])])),
  schedule: async () => {
    if (NFL) {
      // Later weeks change rarely, so only the current week is read on every refresh.
      const now = await FEED(), after = await later(now.season, now.week);
      const all = new Map([...after, ...now].map(g => [g.id, g]));
      return byDay([...all.values()].filter(g => g.state === "pre").sort((a, b) => a.date - b.date));
    }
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
  clearTimeout(timer); const id = ++run; let failed = false;
  try {
    ranks = await FEED.ranks();
    const h = await VIEWS[view](); if (id !== run) return;
    out.innerHTML = h; if (view === "playoff") BRACKET.mount();
    if (view === "history") HISTORY.mount(load);
    if (view === "stats") CFBSTATS.mount(load);
    BOX.mount();
    if (restore) { restore = false; place(); }
    msg.textContent = "Updated " + fmt(new Date(), { hour: "numeric", minute: "2-digit", second: "2-digit" });
  } catch (e) {
    if (id !== run) return;
    failed = true;
    msg.textContent = "Could not reach the score feed. Retrying.";
    if (view === "playoff" && !out.innerHTML) { out.innerHTML = NFL ? NFLBRACKET.html([], []) : BRACKET.html([]); BRACKET.mount(); }
  }
  if (failed || view !== "history" && view !== "stats") timer = setTimeout(load, 30000);
}
function show(v) {
  view = v; STORE.set("view", v); restore = true; out.innerHTML = ""; msg.textContent = "Loading...";
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  load();
}
// Tapping a team on any other tab opens its season in History.
out.addEventListener("click", e => {
  const toggle = e.target.closest(".box > button");
  if (toggle) return BOX.toggle(toggle.parentElement);
  const row = view !== "history" && e.target.matches(".nm") && e.target.closest(".t[data-id]");
  if (!row) return;
  STORE.set("team", row.dataset.id); STORE.set("result", ""); STORE.set("y-history", 0);
  show("history");
});
document.querySelectorAll("nav button").forEach(b => b.onclick = () => show(b.dataset.v));
document.querySelectorAll("[data-l]").forEach(b => {
  const on = (b.dataset.l === "nfl") === NFL;
  b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
  b.onclick = () => { if (!on) { STORE.set("league", b.dataset.l); location.reload(); } };
});
// A full reload picks up new app versions and drops cached rankings and history.
document.getElementById("refresh").onclick = () => location.reload();
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
window.addEventListener("scroll", () => { if (!restore && out.innerHTML) remember(); }, { passive: true });
show(view);
