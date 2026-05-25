const fs = require("fs");
const path = require("path");
let cache = null;
function load() {
  if (cache) return cache;
  try {
    const p = path.join(__dirname, "..", "data", "online-only-apps.json");
    cache = JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
  } catch (_) {
    cache = { appIds: [], namePatterns: [] };
  }
  return cache;
}
function isOnlineOnly(appId, name) {
  const data = load();
  if (data.appIds.includes(String(appId))) return true;
  const n = (name || "").toLowerCase();
  return (data.namePatterns || []).some((p) => n.includes(p.toLowerCase()));
}
module.exports = { isOnlineOnly };