function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-view]');
  const views = document.querySelectorAll('.view[data-view]');
  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      const target = item.dataset.view;
      navItems.forEach((n) => n.classList.remove('active'));
      item.classList.add('active');
      views.forEach((v) => v.classList.toggle('view-active', v.dataset.view === target));
      if (target === 'my-games' && window.PingInMyGames) window.PingInMyGames.load();
    });
  });
}
window.PingInNav = { init: initNavigation };
