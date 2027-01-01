// Data source. Replace this file to switch providers.
const FEED = (() => {
  const URL = "https://site.api.espn.com/apis/site/v2/sports/football/" + (NFL ? "nfl/scoreboard?limit=400" : "college-football/scoreboard?groups=80&limit=400");
  // ESPN counts yardLine from the home goal line. The app draws the home end zone on the right.
  const field = x => x && x.possession && x.yardLine >= 0 && x.yardLine <= 100 ? {
    team: String(x.possession), at: 100 - x.yardLine, red: !!x.isRedZone,
    text: (x.down > 0 && x.downDistanceText) || x.possessionText || "", togo: x.down > 0 && x.distance > 0 ? x.distance : 0, down: x.down,
    last: (x.lastPlay && x.lastPlay.text) || ""
  } : null;
  // ESPN marks SoFi Stadium (7065) as outdoor, but it has a fixed roof.
  const ROOFED = new Set(["7065"]);
  // Forecast for the kickoff hour. ESPN sends it days ahead and drops it once the game ends.
  const weather = (e, c) => {
    const v = c.venue, w = e.weather;
    if (!v || e.status.type.state === "post") return null;
    // Without a kickoff time the forecast is for midnight, so it is left out.
    const known = w && Number.isFinite(w.temperature) && c.timeValid !== false;
    return { roof: !!v.indoor || ROOFED.has(String(v.id)), temp: known ? Math.round(w.temperature) : null, sky: known ? w.displayValue || "" : "", code: known ? Number(w.conditionId) : 0 };
  };
  const parse = e => {
    const c = e.competitions[0], s = e.status.type;
    return {
      id: e.id, date: new Date(e.date), state: s.state, status: s.shortDetail,
      note: (c.notes || []).map(n => n.headline).join(" "),
      tv: c.broadcast || (c.broadcasts || []).flatMap(b => b.names).join(", "),
      tbd: c.timeValid === false,
      weather: weather(e, c),
      field: s.state === "in" && !/half/i.test(s.shortDetail) ? field(c.situation) : null,
      teams: [...c.competitors].sort(a => a.homeAway === "away" ? -1 : 1).map(t => ({
        id: t.team.id, name: t.team.shortDisplayName || t.team.displayName, logo: t.team.logo,
        rank: t.curatedRank && t.curatedRank.current <= 25 ? t.curatedRank.current : null,
        record: ((t.records || []).find(r => r.type === "total") || {}).summary || "",
        score: t.score, winner: t.winner, color: /^[0-9a-f]{6}$/i.test(t.team.color) ? "#" + t.team.color : "#555"
      }))
    };
  };
  const BASE = URL.split("/scoreboard")[0];
  const json = async u => { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r.json(); };
  const games = async query => {
    const r = await fetch(URL + (query ? "&" + query : ""), { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json(), list = d.events.map(parse).sort((a, b) => a.date - b.date);
    if (d.week && d.season) { list.week = d.week.number; list.season = d.season.type; }
    return list;
  };
  // Current poll: committee rankings when published, otherwise the first poll listed.
  let ranks = null, ranksAt = 0;
  games.ranks = async () => {
    if (NFL) return {};
    if (ranks && Date.now() - ranksAt < 600000) return ranks;
    try {
      const list = (await json(BASE + "/rankings")).rankings;
      const poll = list.find(r => r.type === "cfp") || list[0];
      ranks = Object.fromEntries(poll.ranks.map(r => [String(r.team.id), r.current])); ranksAt = Date.now();
    } catch (e) { /* keep the last rankings */ }
    return ranks;
  };
  // NFL playoff games as four rounds. ESPN lists the Super Bowl under week 4 or 5, and may list the Pro Bowl beside it.
  games.playoffs = async () => {
    const r = await Promise.all([1, 2, 3, 4, 5].map(w => games("seasontype=3&week=" + w)));
    return [...r.slice(0, 3), [...r[3], ...r[4]].filter(g => /super bowl/i.test(g.note))];
  };
  // NFL standings: conference, playoff seed and record for every team.
  let table = null, tableAt = 0;
  games.standings = async () => {
    if (table && Date.now() - tableAt < 300000) return table;
    const d = await json("https://site.api.espn.com/apis/v2/sports/football/nfl/standings");
    const list = d.children.flatMap(c => c.standings.entries.map(e => {
      const stat = n => e.stats.find(s => s.name === n) || {};
      return {
        id: String(e.team.id), name: e.team.shortDisplayName || e.team.displayName, conf: c.abbreviation,
        logo: e.team.logos && e.team.logos[0] && e.team.logos[0].href,
        seed: stat("playoffSeed").value || null, record: stat("overall").displayValue || ""
      };
    }));
    table = list; tableAt = Date.now();
    return table;
  };
  // FCS opponents: the FBS scoreboard holds only some of their games, so read the FCS scoreboard too.
  // The record covering the most games is the current one.
  let fcs = null;
  const played = s => s.split("-").reduce((n, x) => n + Number(x), 0);
  const loadFcs = async () => {
    const queries = [...Array.from({ length: 15 }, (_, i) => "seasontype=2&week=" + (i + 1)), "seasontype=3&week=1"];
    const pages = await Promise.all(queries.map(q => json(URL.replace("groups=80", "groups=81") + "&" + q).catch(() => null)));
    if (!pages.some(Boolean)) { fcs = null; return {}; }
    const best = {};
    pages.forEach(p => p && p.events.map(parse).forEach(g => g.teams.forEach(t => {
      if (t.record && (!best[t.id] || played(t.record) > played(best[t.id]))) best[t.id] = t.record;
    })));
    return best;
  };
  games.record = id => (fcs || (fcs = loadFcs())).then(r => r[id] || "");
  return games;
})();
