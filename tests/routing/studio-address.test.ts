import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { site, studioAddress } from '../../src/data/site.ts';

test('the public studio address is consistent across the site data and localized copy', async () => {
  assert.deepEqual(site.address, {
    street: 'Kruiningenstraat 85',
    postalCode: '5045 PT',
    city: 'Tilburg',
  });
  assert.equal(studioAddress, 'Kruiningenstraat 85, 5045 PT Tilburg');

  for (const locale of ['nl', 'en', 'hu']) {
    const copy = await readFile(new URL(`../../src/i18n/${locale}.ts`, import.meta.url), 'utf8');
    assert.match(copy, /areaBody: studioAddress/);
    assert.doesNotMatch(copy, /exacte adres ontvang je|receive the exact address|pontos címet .*foglalás után/i);
  }

  const mailer = await readFile(new URL('../../src/lib/server/booking-email.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(mailer, /BOOKING_STUDIO_ADDRESS/);
  assert.match(mailer, /studioAddress,/);

  const schema = await readFile(new URL('../../src/lib/schema.ts', import.meta.url), 'utf8');
  assert.match(schema, /streetAddress: site\.address\.street/);
  assert.match(schema, /postalCode: site\.address\.postalCode/);

  const calendar = await readFile(new URL('../../src/lib/server/google-calendar.ts', import.meta.url), 'utf8');
  assert.match(calendar, /location: studioAddress/);
});
