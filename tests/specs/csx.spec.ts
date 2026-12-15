// These tests use a sample file, so they do not need the internet.
import { expect, test } from '../fixtures/app';

test.describe('CSX data', () => {
  test('shows the saved data', async ({ csxPage }) => {
    await csxPage.open();

    await expect(csxPage.content()).toContainText('CSX INDEX 578.35');
  });

  test('search shows only matching lines', async ({ csxPage }) => {
    await csxPage.open();
    await csxPage.search('exchange');

    await expect(csxPage.content()).toHaveText('Exchange rate 4,070');
  });
});
