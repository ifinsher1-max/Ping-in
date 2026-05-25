let catalogByAppId = new Map();

async function buildCatalogMap() {
  const data = await window.pingIn.getCatalog();
  catalogByAppId = new Map((data.games || []).map((g) => [String(g.steamAppId), g]));
}

function steamToDetailGame(steamGame) {
  const catalog = catalogByAppId.get(String(steamGame.appId));
  if (catalog) {
    return { ...catalog, onlineOnly: steamGame.onlineOnly, headerUrl: steamGame.headerUrl, headerLocal: steamGame.headerLocal, fallbackUrls: steamGame.fallbackUrls, fromSteam: true };
  }
  return {
    id: `steam-${steamGame.appId}`,
    name: steamGame.name,
    steamAppId: Number(steamGame.appId),
    appId: steamGame.appId,
    catalogStatus: steamGame.onlineOnly ? "blocked" : "unavailable",
    onlineOnly: !!steamGame.onlineOnly,
    description: steamGame.onlineOnly ? "Online-only game — mod menu not supported." : "Installed via Steam.",
    headerUrl: steamGame.headerUrl,
    headerLocal: steamGame.headerLocal,
    fallbackUrls: steamGame.fallbackUrls,
    coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamGame.appId}/header.jpg`,
    fromSteam: true,
  };
}

function setStatus(type, text) {
  const el = document.getElementById("steam-status");
  if (!el) return;
  el.className = `steam-status ${type}`;
  el.textContent = text;
}

async function load() {
  const grid = document.getElementById("steam-grid");
  if (!grid) return;
  grid.innerHTML = "";
  setStatus("info", "Scanning Steam library...");
  await buildCatalogMap();
  const result = await window.pingIn.getSteamGames();
  if (!result.ok) { setStatus("error", "Steam was not found on this PC."); return; }
  if (!result.games.length) { setStatus("warn", "No installed games found."); return; }
  setStatus("info", `Found ${result.games.length} game(s). Click a game for details.`);
  const UI = window.PingInModUI;
  grid.innerHTML = result.games.map((g, i) => {
    const cat = catalogByAppId.get(String(g.appId));
    return `
    <article class="game-card glass-panel" data-steam-index="${i}">
      <div class="game-cover">
        <img alt="${g.name}" loading="lazy" data-steam-index="${i}" />
        ${UI.steamCardBadge(g, cat)}
      </div>
      <div class="game-info"><h4>${g.name}</h4><p>${g.onlineOnly ? "Online — not supported" : "Installed on Steam"}</p></div>
    </article>`;
  }).join("");
  window._steamGamesList = result.games;
  result.games.forEach((g, i) => {
    const img = grid.querySelector(`img[data-steam-index="${i}"]`);
    const enriched = { ...g, steamAppId: g.appId, coverUrl: `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${g.appId}/header.jpg` };
    if (img) UI.attachCoverFallback(img, enriched);
  });
  grid.querySelectorAll(".game-card").forEach((card) => {
    card.addEventListener("click", () => {
      const steam = window._steamGamesList?.[Number(card.dataset.steamIndex)];
      if (steam) window.PingInGameDetail?.open(steamToDetailGame(steam));
    });
  });
}

function initMyGames() {
  document.getElementById("steam-refresh")?.addEventListener("click", load);
}
window.PingInMyGames = { load, init: initMyGames };