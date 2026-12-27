// Remembers where the app was left. Storage can be unavailable, so every access is guarded.
const STORE = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem("cfp-state")) || {}; } catch (e) {}
  // The open tab and league are shared. Everything else, such as filters and scroll spots, is kept per league.
  const nfl = s.league === "nfl", key = k => nfl && k !== "view" && k !== "league" ? "nfl-" + k : k;
  return { nfl, get: (k, d) => s[key(k)] ?? d, set: (k, v) => { s[key(k)] = v; try { localStorage.setItem("cfp-state", JSON.stringify(s)); } catch (e) {} } };
})();
// The league is fixed for the life of the page. Switching saves the choice and reloads, so no cached data crosses over.
const NFL = STORE.nfl;
