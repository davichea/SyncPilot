// Checks every few seconds if an automatic job must start.
const settings = require('../services/settings');
const { day, isCopyDue, isCsxDue } = require('../services/schedule');
const { runCopy, isCopying } = require('./copy.job');
const { runCsx, isScraping } = require('./csx.job');

const CHECK_EVERY_MS = 15_000;

function check(context) {
  const current = settings.load();
  const now = new Date();
  if (isCopyDue(current, now) && !isCopying()) {
    settings.save({ lastCopyAt: now.getTime() });
    runCopy(context, current, true);
  }
  if (isCsxDue(current, now) && !isScraping()) {
    settings.save({ lastCsxDate: day(now) });
    runCsx(context, true);
  }
}

function startScheduler(context) {
  // Wait for the screen, so it receives the progress.
  context.win.webContents.once('did-finish-load', () => {
    setTimeout(() => check(context), 1000);
    setInterval(() => check(context), CHECK_EVERY_MS);
  });
}

module.exports = { startScheduler };
