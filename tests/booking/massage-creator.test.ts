import assert from 'node:assert/strict';
import test from 'node:test';
import { massageCreatorText } from '../../src/i18n/massage-creator.ts';
import {
  calculateCreatorSelection,
  createMassageCreatorBookingDetails,
} from '../../src/lib/booking/massage-creator.ts';

test('calculates a 120-minute Relax Massage composition and its final price', () => {
  assert.deepEqual(
    calculateCreatorSelection({ base: 'relax', back: 30, face: 15, foot: 15 }),
    {
      base: 'relax',
      back: 30,
      face: 15,
      foot: 15,
      enhancement: 'none',
      minutes: 120,
      priceEur: 150,
      serviceKey: 'relax',
    },
  );
});

test('allows the supported 120-minute back-base composition', () => {
  const result = calculateCreatorSelection({ base: 'back', face: 30, foot: 30 });
  assert.equal(result?.minutes, 120);
  assert.equal(result?.priceEur, 150);
  assert.equal(result?.serviceKey, 'neck-shoulder-back');
});

test('rejects duplicate back work and combinations longer than 120 minutes', () => {
  assert.equal(calculateCreatorSelection({ base: 'back', back: 30 }), null);
  assert.equal(
    calculateCreatorSelection({ base: 'relax', back: 30, face: 30, foot: 15 }),
    null,
  );
});

test('uses the supplied twenty-euro price for both 15-minute add-ons', () => {
  const face = calculateCreatorSelection({ base: 'relax', face: 15 });
  const foot = calculateCreatorSelection({ base: 'relax', foot: 15 });
  assert.equal(face?.priceEur, 85);
  assert.equal(foot?.priceEur, 85);
});

test('supports the new 90-minute Relax Massage base', () => {
  const result = calculateCreatorSelection({ base: 'relax90', face: 30 });
  assert.equal(result?.minutes, 120);
  assert.equal(result?.priceEur, 135);
  assert.equal(result?.serviceKey, 'relax');
  assert.equal(
    calculateCreatorSelection({ base: 'relax90', face: 30, foot: 15 }),
    null,
  );
});

test('supports the new 30-minute back massage base without duplicate back work', () => {
  const result = calculateCreatorSelection({ base: 'back30', face: 30, foot: 30 });
  assert.equal(result?.minutes, 90);
  assert.equal(result?.priceEur, 125);
  assert.equal(result?.serviceKey, 'neck-shoulder-back');
  assert.equal(calculateCreatorSelection({ base: 'back30', back: 30 }), null);
});

test('offers either free enhancement without changing price or duration', () => {
  const plain = calculateCreatorSelection({ base: 'relax', face: 15 });
  const stones = calculateCreatorSelection({ base: 'relax', face: 15, enhancement: 'hot_stones' });
  const magnesium = calculateCreatorSelection({ base: 'relax', face: 15, enhancement: 'magnesium_oil' });
  assert.ok(plain && stones && magnesium);
  assert.equal(stones.minutes, plain.minutes);
  assert.equal(stones.priceEur, plain.priceEur);
  assert.equal(magnesium.minutes, plain.minutes);
  assert.equal(magnesium.priceEur, plain.priceEur);
  assert.equal(stones.enhancement, 'hot_stones');
  assert.equal(magnesium.enhancement, 'magnesium_oil');
});

test('does not allow hot stones with the 30-minute back base', () => {
  assert.equal(calculateCreatorSelection({ base: 'back30', enhancement: 'hot_stones' }), null);
  assert.equal(calculateCreatorSelection({ base: 'back30', face: 30, enhancement: 'hot_stones' }), null);
  assert.equal(calculateCreatorSelection({ base: 'back30', enhancement: 'magnesium_oil' })?.enhancement, 'magnesium_oil');
  assert.equal(calculateCreatorSelection({ base: 'back', enhancement: 'hot_stones' })?.enhancement, 'hot_stones');
});

test('rejects a forged selection containing both free enhancements', () => {
  assert.equal(calculateCreatorSelection({
    base: 'relax',
    enhancement: ['hot_stones', 'magnesium_oil'] as unknown as 'hot_stones',
  }), null);
});

test('creates a detailed booking snapshot for the confirmation email', () => {
  const selection = calculateCreatorSelection({ base: 'relax', back: 30, face: 15 });
  assert.ok(selection);
  assert.deepEqual(createMassageCreatorBookingDetails(selection), {
    kind: 'massage_creator',
    base: { key: 'relax', minutes: 60, priceEur: 65 },
    addons: [
      { key: 'back', minutes: 30, priceEur: 45 },
      { key: 'face', minutes: 15, priceEur: 20 },
    ],
  });
});

test('records the selected free enhancement in the booking snapshot', () => {
  const selection = calculateCreatorSelection({ base: 'relax', enhancement: 'magnesium_oil' });
  assert.ok(selection);
  assert.equal(createMassageCreatorBookingDetails(selection).enhancement, 'magnesium_oil');
});

test('uses short enhancement labels only on the Creator choice cards', () => {
  assert.deepEqual(
    ['nl', 'en', 'hu'].map((locale) => {
      const copy = massageCreatorText(locale as 'nl' | 'en' | 'hu');
      return [copy.enhancementHotStonesCard, copy.enhancementMagnesiumOilCard];
    }),
    [
      ['Met lavastenen', 'Met magnesiumolie'],
      ['With hot stones', 'With magnesium oil'],
      ['Lávakővel', 'Magnézium olajjal'],
    ],
  );
  assert.equal(massageCreatorText('hu').enhancementHotStones, 'Lávaköves masszázs');
  assert.equal(massageCreatorText('hu').enhancementMagnesiumOil, 'Magnéziumolajos masszázs');
});
