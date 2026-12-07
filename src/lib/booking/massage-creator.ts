import type { MassageCreatorBookingDetails } from './types';

export const creatorMaximumMinutes = 120;

export const creatorBases = {
  relax: { minutes: 60, priceEur: 65, serviceKey: 'relax' },
  relax90: { minutes: 90, priceEur: 95, serviceKey: 'relax' },
  back30: { minutes: 30, priceEur: 45, serviceKey: 'neck-shoulder-back' },
  back: { minutes: 60, priceEur: 70, serviceKey: 'neck-shoulder-back' },
} as const;

export const creatorAddons = {
  back: { 30: 45 },
  face: { 15: 20, 30: 40 },
  foot: { 15: 20, 30: 40 },
} as const;

export type CreatorBase = keyof typeof creatorBases;
export type CreatorBackMinutes = 0 | 30;
export type CreatorAddonMinutes = 0 | 15 | 30;
export type CreatorEnhancement = 'none' | 'hot_stones' | 'magnesium_oil';

export interface CreatorSelection {
  base: CreatorBase;
  back?: CreatorBackMinutes;
  face?: CreatorAddonMinutes;
  foot?: CreatorAddonMinutes;
  enhancement?: CreatorEnhancement;
}

export interface CreatorCalculation {
  base: CreatorBase;
  back: CreatorBackMinutes;
  face: CreatorAddonMinutes;
  foot: CreatorAddonMinutes;
  enhancement: CreatorEnhancement;
  minutes: number;
  priceEur: number;
  serviceKey: 'relax' | 'neck-shoulder-back';
}

export function calculateCreatorSelection(selection: CreatorSelection): CreatorCalculation | null {
  const base = creatorBases[selection.base];
  if (!base) return null;

  const back = selection.back ?? 0;
  const face = selection.face ?? 0;
  const foot = selection.foot ?? 0;
  const enhancement = selection.enhancement ?? 'none';

  if (![0, 30].includes(back) || ![0, 15, 30].includes(face) || ![0, 15, 30].includes(foot)) {
    return null;
  }
  if (base.serviceKey === 'neck-shoulder-back' && back !== 0) return null;
  if (!['none', 'hot_stones', 'magnesium_oil'].includes(enhancement)) return null;
  if (selection.base === 'back30' && enhancement === 'hot_stones') return null;

  const minutes = base.minutes + back + face + foot;
  if (minutes > creatorMaximumMinutes) return null;

  const backPrice = back === 30 ? creatorAddons.back[30] : 0;
  const facePrice = face ? creatorAddons.face[face] : 0;
  const footPrice = foot ? creatorAddons.foot[foot] : 0;

  return {
    base: selection.base,
    back,
    face,
    foot,
    enhancement,
    minutes,
    priceEur: base.priceEur + backPrice + facePrice + footPrice,
    serviceKey: base.serviceKey,
  };
}

export function createMassageCreatorBookingDetails(
  creator: CreatorCalculation,
): MassageCreatorBookingDetails {
  const base = creatorBases[creator.base];
  return {
    kind: 'massage_creator',
    base: {
      key: base.serviceKey === 'relax' ? 'relax' : 'back',
      minutes: base.minutes,
      priceEur: base.priceEur,
    },
    addons: [
      ...(creator.back
        ? [{ key: 'back' as const, minutes: creator.back, priceEur: creatorAddons.back[creator.back] }]
        : []),
      ...(creator.face
        ? [{ key: 'face' as const, minutes: creator.face, priceEur: creatorAddons.face[creator.face] }]
        : []),
      ...(creator.foot
        ? [{ key: 'foot' as const, minutes: creator.foot, priceEur: creatorAddons.foot[creator.foot] }]
        : []),
    ],
    ...(creator.enhancement !== 'none' ? { enhancement: creator.enhancement } : {}),
  };
}
