const CATALOG_LABELS = { available: "Listed", coming_soon: "Coming Soon", unavailable: "Unavailable", blocked: "Blocked" };

function catalogBadgeHtml(status) {
  const label = CATALOG_LABELS[status] || status;
  return `<span class="status-badge ${status}">${label}</span>`;
}

function steamCardBadge(game, catalogEntry) {
  if (game.onlineOnly) return catalogBadgeHtml("blocked");
  if (catalogEntry) return catalogBadgeHtml(catalogEntry.catalogStatus);
  return catalogBadgeHtml("unavailable");
}

function attachCoverFallback(img, game) {
  const urls = [];
  if (game.coverUrl) urls.push(game.coverUrl);
  if (game.headerLocal && window.pingIn?.toFileUrl) urls.push(window.pingIn.toFileUrl(game.headerLocal));
  if (game.fallbackUrls?.length) urls.push(...game.fallbackUrls);
  if (game.headerUrl) urls.push(game.headerUrl);
  const id = game.steamAppId || game.appId;
  if (id) {
    urls.push(
      `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`,
      `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`,
      `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900.jpg`,
      `https://cdn.akamai.steamstatic.com/steam/apps/${id}/header.jpg`
    );
  }
  const unique = [...new Set(urls.filter(Boolean))];
  let idx = 0;
  img.src = unique[0] || "";
  img.onerror = () => { idx++; if (idx < unique.length) img.src = unique[idx]; else img.onerror = null; };
}

async function resolveModAvailable(game) {
  if (game.onlineOnly) return false;
  const id = game.id || (game.steamAppId ? `steam-${game.steamAppId}` : game.appId ? `steam-${game.appId}` : null);
  if (!id) return false;
  const status = await window.pingIn.getModStatus(id);
  return status?.available === true;
}

window.PingInModUI = { catalogBadgeHtml, steamCardBadge, attachCoverFallback, resolveModAvailable, CATALOG_LABELS };