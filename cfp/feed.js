// Data source. Replace this file to switch providers.
const FEED = (() => {
  const URL = "https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?groups=80&limit=400";
  const parse = e => {
    const c = e.competitions[0], s = e.status.type;
    return {
      date: new Date(e.date), state: s.state, status: s.shortDetail,
      note: (c.notes || []).map(n => n.headline).join(" "),
      tv: c.broadcast || (c.broadcasts || []).flatMap(b => b.names).join(", "),
      tbd: c.timeValid === false,
      teams: [...c.competitors].sort(a => a.homeAway === "away" ? -1 : 1).map(t => ({
        name: t.team.shortDisplayName || t.team.displayName, logo: t.team.logo,
        rank: t.curatedRank && t.curatedRank.current <= 25 ? t.curatedRank.current : null,
        score: t.score, winner: t.winner
      }))
    };
  };
  return async dates => {
    const r = await fetch(URL + (dates ? "&dates=" + dates : ""), { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).events.map(parse).sort((a, b) => a.date - b.date);
  };
})();
