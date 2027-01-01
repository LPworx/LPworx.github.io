// Drawn playoff bracket with pan and zoom.
const BRACKET = (() => {
  const W = 220, GAP = 40, H = 600, CW = 4 * W + 3 * GAP, CH = H + 30;
  const NAMES = ["First Round", "Quarterfinals", "Semifinals", "Championship"];
  const RES = [/first round/i, /quarterfinal/i, /semifinal/i, /national championship/i];
  const COUNT = [4, 4, 2, 1];
  let scale = STORE.get("zoom", null), pos = STORE.get("pos", [0, 0]);
  // Projection from the Dec 1 committee rankings: [seed, name, ESPN logo id]. Hidden once the feed names playoff teams, and after selection day.
  const P = { 1: ["Georgia", 61], 2: ["Utah", 254], 3: ["Texas", 251], 4: ["Notre Dame", 87], 5: ["Tennessee", 2633], 6: ["Miami", 2390], 7: ["Wake Forest", 154], 8: ["BYU", 252], 9: ["Texas Tech", 2641], 10: ["Iowa", 2294], 11: ["Indiana", 84], 12: ["Boise St", 68] };
  const team = s => s ? { rank: s, id: P[s][1], name: P[s][0], logo: `https://a.espncdn.com/i/teamlogos/ncaa/500/${P[s][1]}.png` } : { name: "TBD" };
  const proj = (a, b) => ({ proj: true, state: "pre", teams: [team(a), team(b)] });
  const PROJECTED = [[proj(9, 8), proj(12, 5), proj(10, 7), proj(11, 6)], [proj(0, 1), proj(0, 4), proj(0, 2), proj(0, 3)]];
  const seeds = g => g ? g.teams.map(t => t.rank).filter(Boolean) : [];
  // Order games so each one sits beside the game it feeds. Before seeds exist, keep date order.
  function arrange(games) {
    const r = RES.map((re, i) => games.filter(g => re.test(g.note)).slice(0, COUNT[i]));
    const place = (list, groups) => {
      const slots = groups.map(want => list.find(g => seeds(g).some(s => want.includes(s))));
      const rest = list.filter(g => !slots.includes(g));
      return { list: slots.map(g => g || rest.shift()), known: slots.map(Boolean) };
    };
    const qf = place(r[1], [[1], [4], [2], [3]]);
    const r1 = place(r[0], [[8, 9], [5, 12], [7, 10], [6, 11]]);
    const names = i => qf.list.slice(i, i + 2).flatMap(g => g ? g.teams.map(t => t.name) : []).filter(n => n !== "TBD");
    const sf = [...r[2]];
    if (sf[1] && sf[1].teams.some(t => names(0).includes(t.name)) || sf[0] && sf[0].teams.some(t => names(2).includes(t.name))) sf.reverse();
    return { rounds: [r1.list, qf.list, sf, r[3]], seeded: qf.known.every(Boolean) && r1.known.every(Boolean) };
  }
  const rows = g => g.teams.map(t => `<div ${t.id > 0 && t.name !== "TBD" ? `data-id="${esc(t.id)}"` : ""} class="t ${lost(g, t) ? "lose" : ""}">${t.logo ? `<img src="${esc(t.logo)}" alt="">` : "<i></i>"}<span>${t.rank ? `<small>${t.rank}</small> ` : ""}<em class="nm">${esc(t.name)}</em>${t.record ? ` <small>(${esc(t.record)})</small>` : ""}</span><b>${g.state === "pre" ? "" : esc(t.score)}</b></div>`).join("");
  function box(g, x, y) {
    if (!g) return `<div class="b" style="left:${x}px;top:${y}px">TBD</div>`;
    if (g.proj) return `<div class="b p" style="left:${x}px;top:${y}px"><div class="m"><span>Projected</span></div>` + rows(g) + "</div>";
    const when = g.state === "pre" ? fmt(g.date, { month: "short", day: "numeric", ...(g.tbd && { timeZone: "America/New_York" }) }) + (g.tbd ? ", time TBD" : ", " + time(g.date)) : g.status;
    return `<div class="b" style="left:${x}px;top:${y}px"><div class="m"><span class="${g.state === "in" ? "live" : ""}">${esc(when)}</span><span>${esc([forecastShort(g), g.tv || "TV TBD"].filter(Boolean).join(" "))}</span></div>` + rows(g) + "</div>";
  }
  function html(games, season = []) {
    const latest = {};
    season.forEach(g => g.teams.forEach(t => { latest[t.id] = t.record; }));
    PROJECTED.flat().forEach(g => g.teams.forEach(t => { if (t.id) t.record = latest[t.id] || t.record; }));
    let { rounds, seeded } = arrange(games);
    const projected = Date.now() < Date.UTC(2026, 11, 7) && !games.some(g => g.teams.some(t => t.name !== "TBD"));
    if (projected) { rounds = [...PROJECTED, rounds[2], rounds[3]]; seeded = true; }
    let h = "", lines = "";
    rounds.forEach((list, c) => {
      const x = c * (W + GAP), n = COUNT[c];
      h += `<div class="rn" style="left:${x}px">${NAMES[c]}</div>`;
      for (let i = 0; i < n; i++) {
        const mid = 30 + H * (i + .5) / n;
        h += box(list[i], x, mid - 43);
        if (c < 3 && (c > 0 || seeded)) {
          const next = 30 + H * ((c ? Math.floor(i / 2) : i) + .5) / COUNT[c + 1];
          lines += `M${x + W} ${mid}h${GAP / 2}V${next}h${GAP / 2}`;
        }
      }
    });
    return frame(projected ? "Projected from Dec 1 rankings. Official field due Sun, Dec 6." : seeded ? "" : "First round matchups connect once seeds are posted.", lines, h);
  }
  // Zoom buttons, an optional note, and the canvas that mount() makes pannable.
  const frame = (note, lines, h) => `<div class="zb"><button data-z="out">−</button><button data-z="fit">Fit</button><button data-z="in">+</button></div>` +
    (note ? `<div class="m">${note}</div>` : "") +
    `<div id="vp"><div id="sz"><div id="cv" style="width:${CW}px;height:${CH}px"><svg width="${CW}" height="${CH}"><path d="${lines}" fill="none" stroke="#93a0b6" stroke-width="2"/></svg>${h}</div></div></div>`;
  function mount() {
    const vp = document.getElementById("vp"), cv = document.getElementById("cv"), sz = document.getElementById("sz");
    const fit = () => (vp.clientWidth - 2) / CW;
    // Zoom around the point (px, py) of the viewport.
    function zoom(next, px = vp.clientWidth / 2, py = vp.clientHeight / 2) {
      next = Math.min(2, Math.max(fit(), next));
      const x = (vp.scrollLeft + px) / scale, y = (vp.scrollTop + py) / scale;
      scale = next; apply(); vp.scrollLeft = x * scale - px; vp.scrollTop = y * scale - py;
    }
    function apply() { STORE.set("zoom", scale); cv.style.transform = `scale(${scale})`; sz.style.width = CW * scale + "px"; sz.style.height = CH * scale + "px"; }
    if (scale === null) scale = Math.max(fit(), .8);
    apply(); [vp.scrollLeft, vp.scrollTop] = pos;
    vp.onscroll = () => STORE.set("pos", pos = [vp.scrollLeft, vp.scrollTop]);
    document.querySelectorAll("[data-z]").forEach(b => b.onclick = () => zoom(b.dataset.z === "fit" ? fit() : scale * (b.dataset.z === "in" ? 1.25 : .8)));
    let last = 0;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    vp.addEventListener("touchstart", e => { if (e.touches.length === 2) last = dist(e.touches); });
    vp.addEventListener("touchmove", e => {
      if (e.touches.length !== 2 || !last) return;
      e.preventDefault();
      const d = dist(e.touches), r = vp.getBoundingClientRect(), t = e.touches;
      zoom(scale * d / last, (t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top);
      last = d;
    }, { passive: false });
    vp.addEventListener("wheel", e => { if (e.ctrlKey) { e.preventDefault(); zoom(scale * Math.exp(-e.deltaY / 200)); } }, { passive: false });
  }
  return { html, mount, box, frame, W, GAP, H };
})();
