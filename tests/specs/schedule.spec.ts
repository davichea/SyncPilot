// Fast tests of the time rules. They do not open the app.
import { expect, test } from '@playwright/test';

const { isCopyDue, isCsxDue, day } = require('../../electron/services/schedule');

const now = new Date(2026, 0, 15, 14, 0);

test('copy waits for the chosen minutes', () => {
  const settings = { copyEnabled: true, everyMinutes: 30, lastCopyAt: now.getTime() - 29 * 60_000 };

  expect(isCopyDue(settings, now)).toBe(false);
  expect(isCopyDue({ ...settings, everyMinutes: 29 }, now)).toBe(true);
  expect(isCopyDue({ ...settings, copyEnabled: false, everyMinutes: 1 }, now)).toBe(false);
});

test('CSX data runs once a day, at or after the chosen time', () => {
  const settings = { csxEnabled: true, csxTime: '13:00', lastCsxDate: '' };

  expect(isCsxDue(settings, now)).toBe(true);
  expect(isCsxDue({ ...settings, csxTime: '15:00' }, now)).toBe(false);
  expect(isCsxDue({ ...settings, lastCsxDate: day(now) }, now)).toBe(false);
});
