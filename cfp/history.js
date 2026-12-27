// This season's results with team, week and win/loss filters.
const HISTORY = (() => {
  const QUERIES = NFL ? Array.from({ length: 18 }, (_, i) => "seasontype=2&week=" + (i + 1)) : [...Array.from({ length: 15 }, (_, i) => "seasontype=2&week=" + (i + 1)), "seasontype=3&week=1", "seasontype=3&week=999"];
  const label = i => NFL ? ["Wild Card", "Divisional", "Conference", "Super Bowl"][i - 18] || "Week " + (i + 1) : i < 15 ? "Week " + (i + 1) : "Postseason";
  let cache, at = 0;
  async function data() {
    if (cache && Date.now() - at < 300000) return cache;
    const [lists, rounds] = await Promise.all([Promise.all(QUERIES.map(q => FEED(q))), NFL ? FEED.playoffs() : []]);
    lists.push(...rounds);
    const all = new Map();
    lists.forEach((list, i) => list.forEach(g => { if (g.state === "post" && !all.has(g.id)) all.set(g.id, { ...g, week: label(NFL ? i : Math.min(i, 15)) }); }));
    at = Date.now();
    const games = [...all.values()].sort((a, b) => a.date - b.date);
    // Show each team's overall record, taken from its latest finished game.
    const latest = {};
    games.forEach(g => g.teams.forEach(t => { if (t.record) latest[t.id] = t.record; }));
    const count = {};
    games.forEach(g => g.teams.forEach(t => { count[t.id] = (count[t.id] || 0) + 1; }));
    // Lower-division opponents get their record looked up directly.
    games.forEach(g => g.teams.forEach(t => { t.record = latest[t.id] || ""; t.lookup = !NFL && count[t.id] < 6; }));
    return cache = games;
  }
  const option = (v, text, cur) => `<option value="${esc(v)}" ${String(v) === cur ? "selected" : ""}>${esc(text)}</option>`;
  function html(games) {
    const count = {}, names = {};
    games.forEach(g => g.teams.forEach(t => { count[t.id] = (count[t.id] || 0) + 1; names[t.id] = t.name; }));
    // Lower-division opponents appear only a few times, so they stay out of the team list.
    const teams = Object.keys(names).filter(id => NFL || count[id] >= 6).sort((a, b) => names[a].localeCompare(names[b]));
    const weeks = [...new Set(games.map(g => g.week))];
    let team = STORE.get("team", ""), week = STORE.get("week", weeks[weeks.length - 1] || ""), res = STORE.get("result", "");
    if (!teams.includes(team)) team = "";
    if (week !== "all" && !weeks.includes(week)) week = weeks[weeks.length - 1] || "all";
    const mine = games.filter(g => !team || g.teams.some(t => t.id === team));
    const won = g => g.teams.some(t => t.id === team && t.winner);
    const tied = g => !g.teams.some(t => t.winner);
    // A chosen team shows its whole season. Otherwise the week filter applies.
    const shown = team ? mine.filter(g => !res || !tied(g) && won(g) === (res === "W")) : mine.filter(g => week === "all" || g.week === week);
    const wins = team ? mine.filter(won).length : 0, ties = team ? mine.filter(tied).length : 0;
    return `<div class="f"><select data-f="team">${option("", "All teams", team)}${teams.map(id => option(id, names[id], team)).join("")}</select>` +
      (team ? `<select data-f="result">${option("", "All results", res)}${option("W", "Wins", res)}${option("L", "Losses", res)}</select></div><h2>${esc(names[team])}: ${wins} wins, ${mine.length - wins - ties} losses${ties ? `, ${ties} tie${ties > 1 ? "s" : ""}` : ""}</h2>`
        : `<select data-f="week">${option("all", "All weeks", week)}${weeks.map(w => option(w, w, week)).join("")}</select></div>`) +
      (shown.map(g => `<div class="m">${g.week}, ${day(g)}</div>` + card(g)).join("") || "<p>No games found.</p>");
  }
  function mount(redraw) {
    document.querySelectorAll("#out [data-rec]").forEach(el => FEED.record(el.dataset.rec).then(r => { if (r) el.textContent = `(${r})`; }));
    // Tapping a team name in a game card selects it in the team filter.
    const pick = document.querySelector('[data-f="team"]');
    const listed = new Set([...pick.options].map(o => o.value));
    document.querySelectorAll("#out .t[data-id] .nm").forEach(name => {
      const id = name.parentElement.closest(".t").dataset.id;
      if (!listed.has(id) || id === pick.value) return;
      name.onclick = () => { STORE.set("team", id); STORE.set("result", ""); redraw(); window.scrollTo(0, 0); };
    });
    document.querySelectorAll("[data-f]").forEach(el => el.onchange = () => { STORE.set(el.dataset.f, el.value); redraw(); window.scrollTo(0, 0); });
  }
  return { data, html, mount };
})();
