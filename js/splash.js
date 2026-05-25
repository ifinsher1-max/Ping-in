const SPLASH_MS = 1400;
const SKELETON_MS = 800;

async function runStartup(animationsEnabled) {
  const splash = document.getElementById('splash-screen');
  const skeleton = document.getElementById('skeleton-screen');
  const app = document.getElementById('app-shell');

  if (!animationsEnabled) {
    splash?.classList.add('hidden');
    skeleton?.classList.add('hidden');
    app?.classList.remove('hidden');
    return;
  }

  await wait(SPLASH_MS);
  splash?.classList.add('fade-out');
  await wait(500);
  splash?.classList.add('hidden');
  skeleton?.classList.remove('hidden');
  await wait(SKELETON_MS);
  skeleton?.classList.add('hidden');
  app?.classList.remove('hidden');
  app?.classList.add('reveal');
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

window.PingInSplash = { run: runStartup };
