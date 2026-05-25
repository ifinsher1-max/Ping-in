async function getModStatus(_gameId) {
  return { available: false, installed: false, phase: null };
}
async function installMod(_gameId) {
  throw new Error('Mod menu is not available for any game yet.');
}
async function uninstallMod(_gameId) {
  throw new Error('Mod menu is not available for any game yet.');
}
module.exports = { getModStatus, installMod, uninstallMod };
