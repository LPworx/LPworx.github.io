// Remembers where the app was left. Storage can be unavailable, so every access is guarded.
const STORE = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem("cfp-state")) || {}; } catch (e) {}
  return { get: (k, d) => s[k] ?? d, set: (k, v) => { s[k] = v; try { localStorage.setItem("cfp-state", JSON.stringify(s)); } catch (e) {} } };
})();
