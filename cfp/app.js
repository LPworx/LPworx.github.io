const TZ = "America/Denver";
const fmt = (d, o) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d);
// Games without a kickoff time arrive as midnight Eastern, so keep the Eastern date.
const day = g => fmt(g.date, { weekday: "long", month: "short", day: "numeric", ...(g.tbd && { timeZone: "America/New_York" }) });
const time = d => fmt(d, { hour: "numeric", minute: "2-digit" }) + " MT";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const out = document.getElementById("out"), msg = document.getElementById("msg");

function card(g) {
  const when = g.state === "pre" ? (g.tbd ? "Time TBD" : time(g.date)) : g.status;
  return `<div class="g"><div class="m"><span class="${g.state === "in" ? "live" : ""}">${esc(when)}</span><span>${esc(g.tv || "TV TBD")}</span></div>` +
    (g.note ? `<div class="m">${esc(g.note)}</div>` : "") +
    g.teams.map(t => `<div class="t ${g.state === "post" && !t.winner ? "lose" : ""}">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : "<i></i>"}<span>${t.rank ? `<small>${t.rank}</small> ` : ""}${esc(t.name)}</span><b>${g.state === "pre" ? "" : esc(t.score)}</b></div>`).join("") + "</div>";
}
function byDay(games) {
  let last = "", h = "";
  for (const g of games) { const d = day(g); if (d !== last) h += `<h2>${d}</h2>`; last = d; h += card(g); }
  return h || "<p>No games found.</p>";
}
const VIEWS = {
  history: async () => HISTORY.html(await HISTORY.data()),
  scores: async () => byDay(await FEED()),
  playoff: async () => BRACKET.html(await FEED("seasontype=3&week=999")),
  schedule: async () => {
    const lists = await Promise.all(["", "seasontype=2&week=15", "seasontype=3&week=1", "seasontype=3&week=999"].map(q => FEED(q)));
    const all = new Map(lists.flat().map(g => [g.id, g]));
    return byDay([...all.values()].filter(g => g.state === "pre").sort((a, b) => a.date - b.date));
  }
};
let view = STORE.get("view", "scores"), timer, run = 0, restore = false;
if (!VIEWS[view]) view = "scores";
async function load() {
  clearTimeout(timer); const id = ++run;
  try {
    const h = await VIEWS[view](); if (id !== run) return;
    out.innerHTML = h; if (view === "playoff") BRACKET.mount();
    if (view === "history") HISTORY.mount(load);
    if (restore) { restore = false; window.scrollTo(0, STORE.get("y-" + view, 0)); }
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
document.querySelectorAll("button").forEach(b => b.onclick = () => show(b.dataset.v));
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
window.addEventListener("scroll", () => { if (!restore && out.innerHTML) STORE.set("y-" + view, window.scrollY); }, { passive: true });
show(view);
