import assert from 'node:assert/strict';
import test from 'node:test';
import { studioAddress } from '../../src/data/site.ts';
import {
  buildCustomerBookingEmail,
  buildCustomerCancellationEmail,
  buildOwnerBookingEmail,
  type BookingEmailContext,
  type BookingEmailDetails,
} from '../../src/lib/booking/email-templates.ts';

const context: BookingEmailContext = {
  ownerEmail: 'info@relaxbridge.nl',
  studioAddress: 'Teststraat 1, Tilburg',
  timeZone: 'Europe/Amsterdam',
  whatsappUrl: 'https://wa.me/31653964923',
};

const booking: BookingEmailDetails = {
  id: 'd68c17b8-3d8e-4b0c-93f8-76b41086f171',
  reference: 'RB-20260811-ABC123',
  serviceTitle: 'Relax Massage',
  category: 'studio',
  durationMinutes: 60,
  priceEur: 65,
  customerName: 'Anna & Co',
  customerEmail: 'anna@example.com',
  customerPhone: '+31 6 12345678',
  locale: 'nl',
  startsAt: '2026-08-11T08:00:00Z',
  endsAt: '2026-08-11T09:00:00Z',
};

test('builds a localized customer confirmation with escaped HTML', () => {
  const message = buildCustomerBookingEmail(booking, context);
  assert.match(message.subject, /bevestigd/i);
  assert.match(message.text, /Teststraat 1, Tilburg/);
  assert.match(message.text, /RB-20260811-ABC123/);
  assert.match(message.html, /Anna &amp; Co/);
  assert.doesNotMatch(message.html, /Anna & Co/);
});

test('shows the public studio address in booking and cancellation emails', () => {
  for (const locale of ['nl', 'en', 'hu'] as const) {
    const details = { ...booking, locale };
    const liveContext = { ...context, studioAddress };
    assert.match(buildCustomerBookingEmail(details, liveContext).text, /Kruiningenstraat 85, 5045 PT Tilburg/);
    assert.match(buildCustomerCancellationEmail(details, liveContext).text, /Kruiningenstraat 85, 5045 PT Tilburg/);
  }
});

test('includes the home address in a Hungarian confirmation', () => {
  const message = buildCustomerBookingEmail({
    ...booking,
    locale: 'hu',
    category: 'home',
    homeAddress: 'Tilburg <centrum>',
    homePostalCode: '5038 EA',
  }, context);
  assert.match(message.subject, /visszaigazolása/i);
  assert.match(message.text, /Tilburg <centrum>/);
  assert.match(message.text, /5038 EA/);
  assert.match(message.html, /Tilburg &lt;centrum&gt;/);
  assert.match(message.html, /5038 EA/);
});

for (const [locale, expected] of [
  ['nl', ['Basisbehandeling', 'Relaxmassage', 'Gezichts- en hoofdmassage', 'Voetmassage']],
  ['en', ['Base treatment', 'Relax Massage', 'Face & Head Massage', 'Foot Massage']],
  ['hu', ['Alapkezelés', 'Relaxmasszázs', 'Arc- és fejmasszázs', 'Talpmasszázs']],
] as const) {
  test(`lists every Massage Creator treatment in the ${locale} customer confirmation`, () => {
    const message = buildCustomerBookingEmail({
      ...booking,
      locale,
      serviceTitle: 'Massage Creator',
      durationMinutes: 105,
      priceEur: 125,
      serviceDetails: {
        kind: 'massage_creator',
        base: { key: 'relax', minutes: 60, priceEur: 65 },
        addons: [
          { key: 'face', minutes: 15, priceEur: 20 },
          { key: 'foot', minutes: 30, priceEur: 40 },
        ],
      },
    }, context);

    for (const text of expected) assert.match(message.text, new RegExp(text));
    assert.match(message.text, /60 (minuten|minutes|perc)/);
    assert.match(message.text, /15 (minuten|minutes|perc)/);
    assert.match(message.text, /30 (minuten|minutes|perc)/);
  });
}

test('confirms the hot stone choice in the owner notification', () => {
  const message = buildOwnerBookingEmail({
    ...booking,
    serviceTitle: 'Massage Creator',
    serviceDetails: {
      kind: 'massage_creator',
      base: { key: 'relax', minutes: 60, priceEur: 65 },
      addons: [],
      enhancement: 'hot_stones',
    },
  }, context);
  assert.match(message.text, /Hotstonemassage/);
  assert.match(message.text, /zonder meerprijs/);
});

test('states when a Massage Creator treatment has no add-ons', () => {
  const message = buildCustomerBookingEmail({
    ...booking,
    locale: 'hu',
    serviceTitle: 'Massage Creator',
    serviceDetails: {
      kind: 'massage_creator',
      base: { key: 'back', minutes: 60, priceEur: 70 },
      addons: [],
    },
  }, context);

  assert.match(message.text, /Kiegészítők: Nincs kiegészítő/);
});

for (const [locale, expected] of [
  ['nl', 'Massage met magnesiumolie'],
  ['en', 'Magnesium oil massage'],
  ['hu', 'Magnéziumolajos masszázs'],
] as const) {
  test(`confirms the free magnesium oil choice in ${locale}`, () => {
    const message = buildCustomerBookingEmail({
      ...booking,
      locale,
      serviceTitle: 'Massage Creator',
      serviceDetails: {
        kind: 'massage_creator',
        base: { key: 'relax', minutes: 60, priceEur: 65 },
        addons: [],
        enhancement: 'magnesium_oil',
      },
    }, context);
    assert.match(message.text, new RegExp(expected));
    assert.match(message.text, /zonder meerprijs|no extra charge|felár nélkül/);
  });
}

test('builds the owner notification with customer contact details', () => {
  const message = buildOwnerBookingEmail({ ...booking, notes: 'Első alkalom.' }, context);
  assert.match(message.subject, /Új foglalás/);
  assert.match(message.text, /anna@example.com/);
  assert.match(message.text, /Első alkalom/);
});

for (const [locale, subject, notice] of [
  ['nl', /geannuleerd/i, /Je afspraak is geannuleerd/],
  ['en', /cancelled/i, /Your appointment has been cancelled/],
  ['hu', /lemondva/i, /A foglalásodat lemondtuk/],
] as const) {
  test(`builds the ${locale} customer cancellation email with booking details`, () => {
    const message = buildCustomerCancellationEmail({ ...booking, locale }, context);
    assert.match(message.subject, subject);
    assert.match(message.text, notice);
    assert.match(message.text, /RB-20260811-ABC123/);
    assert.match(message.text, /Relax Massage/);
    assert.match(message.html, /Anna &amp; Co/);
    assert.doesNotMatch(message.text, /confirmed|végleges|staat vast/i);
  });
}

test('includes Massage Creator details and escapes the home address in a cancellation', () => {
  const message = buildCustomerCancellationEmail({
    ...booking,
    locale: 'hu',
    category: 'home',
    homeAddress: 'Tilburg <centrum>',
    homePostalCode: '5038 EA',
    serviceTitle: 'Massage Creator',
    serviceDetails: {
      kind: 'massage_creator',
      base: { key: 'relax', minutes: 60, priceEur: 65 },
      addons: [{ key: 'face', minutes: 15, priceEur: 20 }],
    },
  }, context);
  assert.match(message.text, /Alapkezelés: Relaxmasszázs/);
  assert.match(message.text, /Kiegészítő 1: Arc- és fejmasszázs/);
  assert.match(message.text, /Tilburg <centrum>, 5038 EA/);
  assert.match(message.html, /Tilburg &lt;centrum&gt;, 5038 EA/);
});
