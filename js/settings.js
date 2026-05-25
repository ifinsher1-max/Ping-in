async function loadSettings() {
  const s = await window.pingIn.getSettings();
  const anim = document.getElementById('setting-animations');
  if (anim) anim.checked = s.animationsEnabled !== false;
  document.documentElement.classList.toggle('no-animations', s.animationsEnabled === false);
  return s;
}

function initSettings() {
  const anim = document.getElementById('setting-animations');
  anim?.addEventListener('change', async () => {
    const enabled = anim.checked;
    await window.pingIn.setSettings({ animationsEnabled: enabled });
    document.documentElement.classList.toggle('no-animations', !enabled);
  });
}

window.PingInSettings = { load: loadSettings, init: initSettings };
