async function open(game) {
  const panel = document.getElementById("game-detail");
  const cover = document.getElementById("detail-cover");
  const name = document.getElementById("detail-game-name");
  const desc = document.getElementById("detail-description");
  const badge = document.getElementById("detail-status-badge");
  const msg = document.getElementById("mod-unavailable-msg");
  const btn = document.getElementById("btn-install-mod");
  const UI = window.PingInModUI;
  const status = game.onlineOnly ? "blocked" : (game.catalogStatus || "unavailable");

  name.textContent = game.name;
  desc.textContent = game.description || "";
  badge.className = `status-badge ${status}`;
  badge.textContent = UI.CATALOG_LABELS[status] || status;

  UI.attachCoverFallback(cover, game);
  document.body.classList.add("detail-open");

  if (game.onlineOnly) {
    msg.textContent = "Online-only games are not supported. Ping In is for offline games only.";
    btn.disabled = true;
    panel.classList.remove("hidden");
    return;
  }

  const modAvailable = await UI.resolveModAvailable(game);
  msg.textContent = modAvailable
    ? "Mod menu is available. Install from Ping In, then control it inside the game."
    : "Mod menu is not available for this game yet.";
  btn.disabled = !modAvailable;
  panel.classList.remove("hidden");
}

function close() {
  document.getElementById("game-detail")?.classList.add("hidden");
  document.body.classList.remove("detail-open");
}

function initGameDetail() {
  document.getElementById("detail-close")?.addEventListener("click", close);
  document.getElementById("detail-backdrop")?.addEventListener("click", close);
}
window.PingInGameDetail = { open, close, init: initGameDetail };