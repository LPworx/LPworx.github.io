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
// Official 2026-27 rounds, shown until the feed lists a round's games. Times Mountain.
const ROUNDS = [
  ["First Round", /first round/i, ["Fri, Dec 18: 6:00 PM, ESPN", "Sat, Dec 19: 10:00 AM, ABC/ESPN", "Sat, Dec 19: 1:30 PM, TNT", "Sat, Dec 19: 5:30 PM, TNT"]],
  ["Quarterfinals", /quarterfinal/i, ["Wed, Dec 30: 5:30 PM, TNT", "Fri, Jan 1: 10:00 AM, TNT", "Fri, Jan 1: 2:00 PM, ABC/ESPN", "Fri, Jan 1: 6:00 PM, ESPN"]],
  ["Semifinals", /semifinal/i, ["Thu, Jan 14: Orange Bowl", "Fri, Jan 15: Sugar Bowl"]],
  ["National Championship", /national championship/i, ["Mon, Jan 25: 5:30 PM, ABC/ESPN, Las Vegas"]]
];
function bracket(games) {
  const cfp = games.filter(g => /college football playoff|\bCFP\b/i.test(g.note));
  return ROUNDS.map(([name, re, slots]) => {
    const found = cfp.filter(g => re.test(g.note));
    return `<h2>${name}</h2>` + (found.length ? found.map(g => `<div class="m">${day(g)}</div>` + card(g)).join("") : slots.map(s => `<div class="g">${s}<div class="m">Teams TBD</div></div>`).join(""));
  }).join("");
}
const VIEWS = {
  scores: async () => byDay(await FEED()),
  playoff: async () => bracket(await FEED("seasontype=3&week=999")),
  schedule: async () => {
    const lists = await Promise.all(["", "seasontype=2&week=15", "seasontype=3&week=1", "seasontype=3&week=999"].map(q => FEED(q)));
    const all = new Map(lists.flat().map(g => [g.id, g]));
    return byDay([...all.values()].filter(g => g.state === "pre").sort((a, b) => a.date - b.date));
  }
};
let view = "scores", timer, run = 0;
async function load() {
  clearTimeout(timer); const id = ++run;
  try {
    const h = await VIEWS[view](); if (id !== run) return;
    out.innerHTML = h; msg.textContent = "Updated " + fmt(new Date(), { hour: "numeric", minute: "2-digit", second: "2-digit" });
  } catch (e) {
    if (id !== run) return;
    msg.textContent = "Could not reach the score feed. Retrying.";
    if (view === "playoff" && !out.innerHTML) out.innerHTML = bracket([]);
  }
  timer = setTimeout(load, 30000);
}
function show(v) {
  view = v; out.innerHTML = ""; msg.textContent = "Loading...";
  document.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  load();
}
document.querySelectorAll("button").forEach(b => b.onclick = () => show(b.dataset.v));
document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
show("scores");
