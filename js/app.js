function initWindowControls() {
  document.getElementById('btn-minimize')?.addEventListener('click', () => window.pingIn?.minimize());
  document.getElementById('btn-maximize')?.addEventListener('click', () => window.pingIn?.maximize());
  document.getElementById('btn-close')?.addEventListener('click', () => window.pingIn?.close());
}

document.addEventListener('DOMContentLoaded', async () => {
  initWindowControls();
  window.PingInNav?.init();
  window.PingInGameDetail?.init();
  window.PingInMyGames?.init();
  window.PingInSettings?.init();
  window.PingInCatalog?.initFilters();

  const settings = await window.PingInSettings.load();
  await window.PingInSplash.run(settings.animationsEnabled !== false);
  await window.PingInCatalog.load();
});
