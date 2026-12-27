// Expandable team stats and leaders on live and finished game cards.
const BOX = (() => {
  const URL = "https://site.api.espn.com/apis/site/v2/sports/football/" + (NFL ? "nfl" : "college-football") + "/summary?event=";
  const ROWS = [["totalYards", "Total yards"], ["netPassingYards", "Passing yards"], ["completionAttempts", "Completions"],
    ["rushingYards", "Rushing yards"], ["yardsPerRushAttempt", "Yards per rush"], ["firstDowns", "First downs"],
    ["thirdDownEff", "3rd down"], ["fourthDownEff", "4th down"], ["turnovers", "Turnovers"],
    ["totalPenaltiesYards", "Penalties"], ["possessionTime", "Possession"]];
  const LEADERS = [["passing", "Passing", ["C/ATT", "YDS", "TD", "INT"]], ["rushing", "Rushing", ["CAR", "YDS", "TD"]], ["receiving", "Receiving", ["REC", "YDS", "TD"]]];
  const open = new Set(), cache = {};
  function html(d, ids) {
    const side = list => ids.map(id => (list || []).find(x => String(x.team.id) === id));
    const teams = side(d.boxscore && d.boxscore.teams);
    if (!teams.every(t => t && t.statistics && t.statistics.length)) return `<div class="m">No stats yet.</div>`;
    const value = (t, k) => (t.statistics.find(s => s.name === k) || {}).displayValue || "–";
    const head = `<tr><th>${esc(teams[0].team.abbreviation)}</th><th></th><th>${esc(teams[1].team.abbreviation)}</th></tr>`;
    let h = `<table>${head}${ROWS.map(([k, label]) => `<tr><td>${esc(value(teams[0], k))}</td><td>${label}</td><td>${esc(value(teams[1], k))}</td></tr>`).join("")}</table>`;
    const players = side(d.boxscore.players);
    for (const [key, label, want] of LEADERS) {
      const lines = players.map(p => {
        const c = p && p.statistics.find(s => s.name === key), a = c && c.athletes[0];
        if (!a) return "";
        const stats = want.map(w => { const i = c.labels.indexOf(w); return i < 0 ? "" : `${a.stats[i]} ${w}`; }).filter(Boolean).join(", ");
        return `<div><b>${esc(p.team.abbreviation)}</b> ${esc(a.athlete.displayName)}: ${esc(stats)}</div>`;
      }).join("");
      if (lines) h += `<h3>${label}</h3>${lines}`;
    }
    return h;
  }
  async function fill(box) {
    const id = box.dataset.box, body = box.querySelector(".bx");
    try {
      const r = await fetch(URL + encodeURIComponent(id), { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      cache[id] = html(await r.json(), box.dataset.teams.split(","));
    } catch (e) {
      if (!cache[id]) { body.innerHTML = `<div class="m">Stats did not load.</div>`; return; }
    }
    body.innerHTML = cache[id];
  }
  const button = on => `Game stats ${on ? "▲" : "▼"}`;
  // Markup for one card. Open cards stay open, with the last stats shown, across score updates.
  function card(g) {
    if (g.state === "pre") return "";
    const on = open.has(g.id);
    return `<div class="box" data-box="${esc(g.id)}" data-teams="${esc(g.teams.map(t => t.id).join(","))}"><button type="button" aria-expanded="${on}">${button(on)}</button>` +
      `<div class="bx" ${on ? "" : "hidden"}>${on ? cache[g.id] || "" : ""}</div></div>`;
  }
  function toggle(box) {
    const id = box.dataset.box, on = !open.has(id), b = box.querySelector("button"), body = box.querySelector(".bx");
    on ? open.add(id) : open.delete(id);
    b.textContent = button(on); b.setAttribute("aria-expanded", on); body.hidden = !on;
    if (on) { body.innerHTML = cache[id] || `<div class="m">Loading...</div>`; fill(box); }
  }
  const mount = () => document.querySelectorAll("#out .box").forEach(box => { if (open.has(box.dataset.box)) fill(box); });
  return { card, toggle, mount };
})();
