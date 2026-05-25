const CDN = (id, file) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/${file}`;
let games = [];
let filter = "all";
let searchQuery = "";

function buildFallbacks(g) {
  const id = g.steamAppId;
  return [
    g.coverUrl,
    CDN(id, "header.jpg"),
    CDN(id, "library_600x900.jpg"),
    CDN(id, "library_header.jpg"),
    `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`,
    `https://cdn.akamai.steamstatic.com/steam/apps/${id}/header.jpg`,
  ].filter(Boolean);
}

function matchesFilter(game) {
  if (filter !== "all" && game.catalogStatus !== filter) return false;
  if (searchQuery && !game.name.toLowerCase().includes(searchQuery)) return false;
  return true;
}

function renderCatalogGrid() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  const UI = window.PingInModUI;
  const filtered = games.filter(matchesFilter);
  if (!filtered.length) {
    grid.innerHTML = `<p class="steam-status warn">No games match this filter. Try &quot;All&quot; or &quot;Coming Soon&quot;.</p>`;
    return;
  }
  grid.innerHTML = filtered.map((g) => `
    <article class="game-card glass-panel" data-game-id="${g.id}">
      <div class="game-cover">
        <img alt="${g.name}" loading="lazy" data-game-id="${g.id}" />
        ${UI.catalogBadgeHtml(g.catalogStatus)}
      </div>
      <div class="game-info">
        <h4>${g.name}</h4>
        <p>${g.description || ""}</p>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll(".game-card").forEach((card) => {
    const game = games.find((x) => x.id === card.dataset.gameId);
    const img = card.querySelector("img");
    if (game && img) {
      game.fallbackUrls = buildFallbacks(game);
      UI.attachCoverFallback(img, game);
    }
    card.addEventListener("click", () => { if (game) window.PingInGameDetail?.open(game); });
  });
}

function initCatalogFilters() {
  document.querySelectorAll("#catalog-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#catalog-filters .filter-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      filter = chip.dataset.filter || "all";
      renderCatalogGrid();
    });
  });
  document.getElementById("catalog-search")?.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderCatalogGrid();
  });
}

async function loadCatalog() {
  const data = await window.pingIn.getCatalog();
  games = data.games || [];
  renderCatalogGrid();
}

window.PingInCatalog = { load: loadCatalog, initFilters: initCatalogFilters, getGames: () => games };