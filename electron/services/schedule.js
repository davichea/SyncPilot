// Decides when an automatic job must run. No Electron here, so it is easy to test.
const day = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

function timeToday(time, now) {
  const [hours, minutes] = time.split(':').map(Number);
  const at = new Date(now);
  at.setHours(hours, minutes, 0, 0);
  return at;
}

const nextCopyAt = (settings) => settings.lastCopyAt + settings.everyMinutes * 60_000;

const isCopyDue = (settings, now = new Date()) => settings.copyEnabled && now.getTime() >= nextCopyAt(settings);

// Once a day. If the computer was off at that time, it runs when the app opens.
const isCsxDue = (settings, now = new Date()) =>
  settings.csxEnabled && settings.lastCsxDate !== day(now) && now >= timeToday(settings.csxTime, now);

module.exports = { day, timeToday, isCopyDue, isCsxDue };
