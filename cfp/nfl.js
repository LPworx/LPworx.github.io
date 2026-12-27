// NFL versions of the Playoff and Stats tabs.
const NFLBRACKET = (() => {
  const { W, GAP, H } = BRACKET;
  const NAMES = ["Wild Card", "Divisional", "Conference", "Super Bowl"], CONFS = ["AFC", "NFC"];
  // ESPN team ids. Every other team is in the NFC.
  const AFC = new Set(["2", "4", "5", "7", "10", "11", "12", "13", "15", "17", "20", "23", "24", "30", "33", "34"]);
  const real = t => t.id > 0 && t.name !== "TBD";
  const confOf = g => {
    const named = /\b(AFC|NFC)\b/.exec(g.note), t = g.teams.find(real);
    return named ? named[1] : t ? (AFC.has(t.id) ? "AFC" : "NFC") : null;
  };
  const data = () => Promise.all([
    FEED.playoffs(),
    FEED.standings().catch(() => [])
  ]);
  const tbd = { name: "TBD" };
  const proj = (a, b) => ({ proj: true, state: "pre", teams: [a || tbd, b || tbd] });
  function html(rounds, table) {
    const seeds = Object.fromEntries(table.map(t => [t.id, t.seed]));
    const seeded = (conf, n) => { const t = table.find(t => t.conf === conf && t.seed === n); return t && { ...t, rank: n }; };
    const named = (rounds[0] || []).some(g => g.teams.some(real));
    const projected = !named && table.length > 0;
    rounds = rounds.map(list => list.map(g => ({ ...g, teams: g.teams.map(t => ({ ...t, rank: real(t) ? seeds[t.id] : null })) })));
    const of = (r, conf) => (rounds[r] || []).filter(g => confOf(g) === conf);
    const has = (g, t) => g && g.teams.some(u => real(u) && u.id === t.id);
    const cols = [[], [], [], [rounds[3] && rounds[3][0]]];
    for (const conf of CONFS) {
      let wild, div;
      if (projected) {
        wild = [[7, 2], [6, 3], [5, 4]].map(([a, b]) => proj(seeded(conf, a), seeded(conf, b)));
        div = [proj({ name: "Lowest seed left" }, seeded(conf, 1)), proj()];
      } else {
        div = of(1, conf);
        // The top seed's game comes first. Until it is listed, show the bye.
        const top = g => g.teams.some(t => t.rank === 1);
        div.sort((a, b) => top(b) - top(a));
        if (!div.some(g => g.teams.some(real)) && seeded(conf, 1)) div = [proj({ name: "Lowest seed left" }, seeded(conf, 1)), proj()];
        const feeds = g => { const i = div.findIndex(d => g.teams.some(t => real(t) && has(d, t))); return i < 0 ? 9 : i; };
        wild = of(0, conf).sort((a, b) => feeds(a) - feeds(b) || a.date - b.date);
      }
      cols[0].push(...Array.from({ length: 3 }, (_, i) => wild[i]));
      cols[1].push(...Array.from({ length: 2 }, (_, i) => div[i]));
      cols[2].push(of(2, conf)[0]);
    }
    let h = "", lines = "";
    const mid = (c, i) => 30 + H * (i + .5) / cols[c].length;
    cols.forEach((list, c) => {
      const x = c * (W + GAP);
      h += `<div class="rn" style="left:${x}px">${NAMES[c]}</div>`;
      list.forEach((g, i) => {
        h += BRACKET.box(g, x, mid(c, i) - 43);
        // The NFL reseeds after the Wild Card, so those lines appear once a winner's next game is known.
        const next = c === 0 ? cols[1].findIndex(d => g && !g.proj && g.teams.some(t => real(t) && has(d, t))) : Math.floor(i / 2);
        if (c < 3 && next >= 0) lines += `M${x + W} ${mid(c, i)}h${GAP / 2}V${mid(c + 1, next)}h${GAP / 2}`;
      });
    });
    CONFS.forEach((conf, i) => { h += `<div class="rn" style="left:${2 * (W + GAP)}px;top:${mid(2, i) - 66}px">${conf}</div>`; });
    return BRACKET.frame(projected ? "Projected from current standings. AFC on top, NFC below." : "AFC on top, NFC below. Teams are reseeded after the Wild Card.", lines, h);
  }
  return { data, html };
})();

// Season metrics worked out from final scores, plus playoff seeds from the standings.
const NFLSTATS = (() => {
  const POST = ["Wild Card", "Divisional", "Conference", "Super Bowl"];
  const pct = r => { const n = r.w + r.l + r.t; return n ? (r.w + r.t / 2) / n : null; };
  const text = r => `${r.w}-${r.l}${r.t ? "-" + r.t : ""}`;
  const add = (r, t, opp) => { t.winner ? r.w++ : opp.winner ? r.l++ : r.t++; };
  const none = () => ({ w: 0, l: 0, t: 0 });
  async function data() {
    const [table, all] = await Promise.all([FEED.standings(), HISTORY.data()]);
    // Regular season only, so playoff teams are compared over the same number of games.
    const games = all.filter(g => !POST.includes(g.week));
    const rows = Object.fromEntries(table.map(t => [t.id, { ...t, rec: none(), good: none(), last: [], pf: 0, pa: 0, n: 0, opps: [] }]));
    const each = f => games.forEach(g => g.teams.forEach((t, i) => { const row = rows[t.id], opp = g.teams[1 - i]; if (row && opp && rows[opp.id]) f(row, t, opp); }));
    each((row, t, opp) => { add(row.rec, t, opp); row.pf += Number(t.score); row.pa += Number(opp.score); row.n++; row.opps.push(opp.id); row.last.push([t, opp]); });
    each((row, t, opp) => { if (pct(rows[opp.id].rec) > .5) add(row.good, t, opp); });
    return Object.values(rows).map(r => {
      const five = none(), o = none();
      r.last.slice(-5).forEach(([t, opp]) => add(five, t, opp));
      r.opps.forEach(id => { const x = rows[id].rec; o.w += x.w; o.l += x.l; o.t += x.t; });
      const per = v => r.n ? v / r.n : null;
      return { ...r, five, pct: pct(r.rec), sos: pct(o), scored: per(r.pf), allowed: per(r.pa), margin: per(r.pf - r.pa) };
    });
  }
  const high = f => (a, b) => (f(b) ?? -999) - (f(a) ?? -999);
  const low = f => (a, b) => (f(a) ?? 999) - (f(b) ?? 999);
  const num = v => v == null ? "–" : v.toFixed(1);
  const signed = v => v == null ? "–" : (v > 0 ? "+" : "") + v.toFixed(1);
  const share = v => v == null ? "–" : v.toFixed(3).replace(/^0/, "");
  const best = high(t => t.pct), wide = high(t => t.margin);
  const METRICS = {
    record: { label: "Record", sort: (a, b) => best(a, b) || wide(a, b), show: t => text(t.rec) },
    seed: { label: "Playoff seed", sort: (a, b) => low(t => t.seed)(a, b) || a.conf.localeCompare(b.conf), show: t => t.seed ? `${t.conf} ${t.seed}` : "–", help: "Current place in each conference. The top 7 make the playoffs." },
    margin: { label: "Average margin", sort: wide, show: t => signed(t.margin), help: "Average points scored minus points allowed." },
    scored: { label: "Points per game", sort: high(t => t.scored), show: t => num(t.scored) },
    allowed: { label: "Points allowed", sort: low(t => t.allowed), show: t => num(t.allowed), help: "Average points given up per game. Lowest is best." },
    good: { label: "Vs winning teams", sort: (a, b) => high(t => pct(t.good))(a, b) || b.good.w - a.good.w, show: t => text(t.good), help: "Record against teams that currently have a winning record." },
    sos: { label: "Strength of schedule", sort: high(t => t.sos), show: t => share(t.sos), help: "Combined win rate of the opponents already played. Highest is hardest." },
    five: { label: "Last 5 games", sort: (a, b) => high(t => pct(t.five))(a, b) || best(a, b), show: t => text(t.five) }
  };
  const GROUPS = { all: ["All teams", () => true], AFC: ["AFC", t => t.conf === "AFC"], NFC: ["NFC", t => t.conf === "NFC"], in: ["Playoff spots", t => t.seed && t.seed <= 7] };
  function html(teams) {
    const pick = (k, set, d) => set[STORE.get(k, d)] ? STORE.get(k, d) : d;
    const key = pick("metric", METRICS, "record"), group = pick("group", GROUPS, "all"), m = METRICS[key];
    const option = (v, label, cur) => `<option value="${v}" ${v === cur ? "selected" : ""}>${label}</option>`;
    return `<div class="f"><select data-s="metric" aria-label="Metric">${Object.entries(METRICS).map(([k, v]) => option(k, v.label, key)).join("")}</select>` +
      `<select data-s="group" aria-label="Teams">${Object.entries(GROUPS).map(([k, v]) => option(k, v[0], group)).join("")}</select></div>` +
      (m.help ? `<div class="m">${m.help}</div>` : "") +
      teams.filter(GROUPS[group][1]).sort(m.sort).map((t, n) => `<div class="g"><div class="t" data-id="${esc(t.id)}"><small class="n">${n + 1}</small>${t.logo ? `<img src="${esc(t.logo)}" alt="">` : "<i></i>"}<span><em class="nm">${esc(t.name)}</em> <small>(${text(t.rec)})</small></span><b>${m.show(t)}</b></div>` +
        `<div class="x">${[t.seed && `${esc(t.conf)} seed ${t.seed}`, `Margin ${signed(t.margin)}`, `Schedule ${share(t.sos)}`, `Last 5 ${text(t.five)}`].filter(Boolean).map(s => `<span style="white-space:nowrap">${s}</span>`).join(" · ")}</div></div>`).join("") +
      `<div class="m">Regular season only, worked out from final scores. Seeds are from ESPN.</div>`;
  }
  return { data, html };
})();
