// Team metrics the playoff committee weighs. Resume ranks come from ESPN's power index; the rest from this season's results.
const CFBSTATS = (() => {
  const URL = "https://site.web.api.espn.com/apis/fitt/v3/sports/football/college-football/powerindex?region=us&lang=en&limit=200";
  let cache, at = 0;
  async function index() {
    if (cache && Date.now() - at < 300000) return cache;
    const r = await fetch(URL, { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    const names = Object.fromEntries(d.categories.map(c => [c.name, c.names]));
    cache = d.teams.map(x => {
      const get = (cat, key) => {
        const c = x.categories.find(c => c.name === cat), i = names[cat].indexOf(key);
        return c && i >= 0 && c.values[i] != null ? c.values[i] : null;
      };
      const eff = x.categories.find(c => c.name === "efficiencies");
      return {
        id: String(x.team.id), name: x.team.shortDisplayName || x.team.nickname || x.team.displayName,
        logo: x.team.logos && x.team.logos[0] && x.team.logos[0].href,
        wins: get("fpi", "numwins"), losses: get("fpi", "numlosses"),
        sor: get("resume", "accomplishmentrank"), sos: get("resume", "avgsosrank"),
        control: get("resume", "gamecontrolrank"), fpi: get("resume", "fpirank"),
        eff: eff ? eff.values[1] : null
      };
    });
    at = Date.now();
    return cache;
  }
  // Record against the current Top 25 and average scoring margin.
  function results(teams, games, ranks) {
    const out = {};
    teams.forEach(t => { out[t.id] = { w: 0, l: 0, points: 0, n: 0 }; });
    games.forEach(g => g.teams.forEach((t, i) => {
      const row = out[t.id], opp = g.teams[1 - i];
      if (!row || !opp) return;
      row.points += Number(t.score) - Number(opp.score); row.n++;
      if (ranks[opp.id]) t.winner ? row.w++ : row.l++;
    }));
    return teams.map(t => {
      const r = out[t.id];
      return { ...t, cfp: ranks[t.id] || null, w25: r.w, l25: r.l, margin: r.n ? r.points / r.n : null };
    });
  }
  const low = k => (a, b) => (a[k] ?? 999) - (b[k] ?? 999);
  const place = v => v == null ? "–" : "#" + v;
  const signed = v => v == null ? "–" : (v > 0 ? "+" : "") + v.toFixed(1);
  const METRICS = {
    cfp: { label: "CFP ranking", sort: low("cfp"), show: t => place(t.cfp) },
    sor: { label: "Strength of record", sort: low("sor"), show: t => place(t.sor), help: "How hard this record would be to match against this schedule." },
    sos: { label: "Strength of schedule", sort: low("sos"), show: t => place(t.sos), help: "Difficulty of the games already played. #1 is hardest." },
    top: { label: "Record vs Top 25", sort: (a, b) => b.w25 - a.w25 || a.l25 - b.l25 || low("sor")(a, b), show: t => `${t.w25}-${t.l25}`, help: "Games against teams in the current CFP Top 25." },
    margin: { label: "Average margin", sort: (a, b) => (b.margin ?? -999) - (a.margin ?? -999), show: t => signed(t.margin), help: "Average points scored minus points allowed." },
    control: { label: "Game control", sort: low("control"), show: t => place(t.control), help: "How firmly a team led its games from start to finish." },
    eff: { label: "Efficiency", sort: low("eff"), show: t => place(t.eff), help: "Play by play performance, adjusted for opponents." },
    fpi: { label: "Power index (FPI)", sort: low("fpi"), show: t => place(t.fpi), help: "ESPN's rating of overall team strength." }
  };
  const data = async ranks => results(...await Promise.all([index(), HISTORY.data()]), ranks || {});
  function html(teams) {
    const key = METRICS[STORE.get("metric", "sor")] ? STORE.get("metric", "sor") : "sor";
    const group = STORE.get("group", "25"), m = METRICS[key];
    const shown = teams.filter(t => group === "all" || t.cfp).sort(m.sort);
    const option = (v, text, cur) => `<option value="${v}" ${v === cur ? "selected" : ""}>${text}</option>`;
    return `<div class="f"><select data-s="metric" aria-label="Metric">${Object.entries(METRICS).map(([k, v]) => option(k, v.label, key)).join("")}</select>` +
      `<select data-s="group" aria-label="Teams">${option("25", "CFP Top 25", group)}${option("all", "All teams", group)}</select></div>` +
      (m.help ? `<div class="m">${m.help}</div>` : "") +
      shown.map((t, n) => `<div class="g"><div class="t" data-id="${esc(t.id)}"><small class="n">${n + 1}</small>${t.logo ? `<img src="${esc(t.logo)}" alt="">` : "<i></i>"}<span>${t.cfp ? `<small>${t.cfp}</small> ` : ""}<em class="nm">${esc(t.name)}</em> <small>(${t.wins}-${t.losses})</small></span><b>${m.show(t)}</b></div>` +
        `<div class="x">Record ${place(t.sor)} · Schedule ${place(t.sos)} · Top 25 ${t.w25}-${t.l25} · Margin ${signed(t.margin)}</div></div>`).join("") +
      `<div class="m">Schedule, record, control, efficiency and FPI ranks are from ESPN. The committee's own figures may differ.</div>`;
  }
  function mount(redraw) {
    document.querySelectorAll("[data-s]").forEach(el => el.onchange = () => { STORE.set(el.dataset.s, el.value); redraw(); window.scrollTo(0, 0); });
  }
  return { data, html, mount };
})();
