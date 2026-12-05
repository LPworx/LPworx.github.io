// Data source. Replace this file to switch providers.
const FEED = (() => {
  const URL = "https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?groups=80&limit=400";
  // ESPN counts yardLine from the home goal line. The app draws the home end zone on the right.
  const field = x => x && x.possession && x.yardLine >= 0 && x.yardLine <= 100 ? {
    team: String(x.possession), at: 100 - x.yardLine, red: !!x.isRedZone,
    text: (x.down > 0 && x.downDistanceText) || x.possessionText || "", togo: x.down > 0 && x.distance > 0 ? x.distance : 0, down: x.down,
    last: (x.lastPlay && x.lastPlay.text) || ""
  } : null;
  const parse = e => {
    const c = e.competitions[0], s = e.status.type;
    return {
      id: e.id, date: new Date(e.date), state: s.state, status: s.shortDetail,
      note: (c.notes || []).map(n => n.headline).join(" "),
      tv: c.broadcast || (c.broadcasts || []).flatMap(b => b.names).join(", "),
      tbd: c.timeValid === false,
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
    return (await r.json()).events.map(parse).sort((a, b) => a.date - b.date);
  };
  // Current poll: committee rankings when published, otherwise the first poll listed.
  let ranks = null, ranksAt = 0;
  games.ranks = async () => {
    if (ranks && Date.now() - ranksAt < 600000) return ranks;
    try {
      const list = (await json(BASE + "/rankings")).rankings;
      const poll = list.find(r => r.type === "cfp") || list[0];
      ranks = Object.fromEntries(poll.ranks.map(r => [String(r.team.id), r.current])); ranksAt = Date.now();
    } catch (e) { /* keep the last rankings */ }
    return ranks;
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
