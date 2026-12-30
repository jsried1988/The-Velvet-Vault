import {
  GameSession,
  PartnerWager,
  SessionWagers,
  WagerCategory,
  WagerDurationSpec,
  WagerDurationUnit,
  WagerPreset,
  WagerRecipient,
} from '../types/game';
import {
  computeVaultVictorySummary,
  getBoardLayoutSpec,
  getWarmUpCurve,
  sanitizeBoardConfig,
} from '../utils/vault';

export const WAGER_CATEGORY_META: Record<
  WagerCategory,
  {
    label: string;
    shortLabel: string;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
  }
> = {
  sexual: {
    label: 'Sexual & Kink',
    shortLabel: 'Sexual',
    badgeBg: 'bg-[#5E142C]',
    badgeBorder: 'border-[#FB7185]/70',
    badgeText: 'text-[#FFE4E6]',
  },
  chore: {
    label: 'Chores & Service',
    shortLabel: 'Chores',
    badgeBg: 'bg-[#4E2716]',
    badgeBorder: 'border-[#FB923C]/70',
    badgeText: 'text-[#FFEDD5]',
  },
  punishment: {
    label: 'Strict Punishments',
    shortLabel: 'Punishment',
    badgeBg: 'bg-[#4F3010]',
    badgeBorder: 'border-[#F59E0B]/70',
    badgeText: 'text-[#FEF3C7]',
  },
};

const UNIT_LABELS: Record<
  WagerDurationUnit,
  { singular: string; plural: string }
> = {
  seconds: { singular: 'second', plural: 'seconds' },
  minutes: { singular: 'minute', plural: 'minutes' },
  hours: { singular: 'hour', plural: 'hours' },
  days: { singular: 'day', plural: 'days' },
  evenings: { singular: 'evening', plural: 'evenings' },
  mornings: { singular: 'morning', plural: 'mornings' },
  nights: { singular: 'dinner night', plural: 'dinner nights' },
  weekend_days: { singular: 'weekend day', plural: 'weekend days' },
  ice_cubes: { singular: 'ice cube', plural: 'ice cubes' },
  sets: { singular: 'set', plural: 'sets' },
  times: { singular: 'time', plural: 'times' },
  swats: { singular: 'swat', plural: 'swats' },
};

export function formatWagerUnitAmount(
  amount: number,
  unit: WagerDurationUnit,
  suffix?: string,
  includeEquivalent = true
): string {
  const rounded = Math.round(amount * 10) / 10;
  const labels = UNIT_LABELS[unit];
  const unitWord = rounded === 1 ? labels.singular : labels.plural;
  let core = `${rounded} ${unitWord}`;

  if (includeEquivalent) {
    if (unit === 'hours' && rounded >= 24) {
      const days = rounded / 24;
      const daysRounded = Math.round(days * 10) / 10;
      if (daysRounded === 1 || daysRounded === 1.5 || Number.isInteger(daysRounded)) {
        core = `${rounded} hours (${daysRounded} ${
          daysRounded === 1 ? 'day' : 'days'
        })`;
      }
    } else if (unit === 'minutes' && rounded >= 60) {
      const hrs = Math.floor(rounded / 60);
      const mins = Math.round(rounded % 60);
      core =
        mins === 0
          ? `${rounded} minutes (${hrs} ${hrs === 1 ? 'hr' : 'hrs'})`
          : `${rounded} minutes (${hrs}h ${mins}m)`;
    } else if (unit === 'seconds' && rounded >= 60) {
      const mins = Math.floor(rounded / 60);
      const secs = Math.round(rounded % 60);
      core =
        secs === 0
          ? `${rounded} seconds (${mins} ${mins === 1 ? 'min' : 'mins'})`
          : `${rounded} seconds (${mins}m ${secs}s)`;
    }
  }

  return suffix ? `${core} ${suffix}` : core;
}

export function getMarginPenaltyTiers(
  scoreMargin: number,
  scaleByMargin: boolean
): 0 | 1 | 2 {
  if (!scaleByMargin) return 0;
  if (scoreMargin >= 21) return 2;
  if (scoreMargin >= 10) return 1;
  return 0;
}

export function parseFallbackDurationSpec(
  baseText: string
): WagerDurationSpec | null {
  const m = baseText.match(
    /(\d+(?:\.\d+)?)\s*(sec(?:ond)?s?|min(?:ute)?s?|hrs?|hours?|days?|evenings?|mornings?|nights?|times?|swats?)/i
  );
  if (!m) return null;
  const rawNum = parseFloat(m[1]);
  if (!Number.isFinite(rawNum) || rawNum <= 0) return null;
  const rawUnit = m[2].toLowerCase();
  let unit: WagerDurationUnit = 'hours';
  if (rawUnit.startsWith('sec')) unit = 'seconds';
  else if (rawUnit.startsWith('min')) unit = 'minutes';
  else if (rawUnit.startsWith('h')) unit = 'hours';
  else if (rawUnit.startsWith('day')) unit = 'days';
  else if (rawUnit.startsWith('evening')) unit = 'evenings';
  else if (rawUnit.startsWith('morning')) unit = 'mornings';
  else if (rawUnit.startsWith('night')) unit = 'nights';
  else if (rawUnit.startsWith('time')) unit = 'times';
  else if (rawUnit.startsWith('swat')) unit = 'swats';

  const penaltyPerTier = Math.max(1, Math.round(rawNum * 0.5));
  return {
    baseAmount: rawNum,
    penaltyPerTier,
    unit,
  };
}

export interface ComputedWagerRequirement {
  baseText: string;
  penaltyAddedText: string;
  finalRequiredText: string;
  tierOneTotalText: string;
  tierTwoTotalText: string;
  tierRuleSummary: string;
}

export function computeWagerRequirement(
  wager: PartnerWager,
  penaltyTiers: 0 | 1 | 2,
  scaleByMargin: boolean
): ComputedWagerRequirement {
  const presetMatch = wager.presetId
    ? WAGER_PRESETS.find((p) => p.id === wager.presetId)
    : undefined;
  const spec =
    wager.durationSpec ??
    presetMatch?.durationSpec ??
    parseFallbackDurationSpec(wager.baseDurationText);

  if (!spec) {
    const mult = penaltyTiers + 1;
    return {
      baseText: wager.baseDurationText,
      penaltyAddedText:
        penaltyTiers > 0 && scaleByMargin
          ? `${mult}× margin multiplier`
          : 'No extra penalty',
      finalRequiredText:
        penaltyTiers > 0 && scaleByMargin
          ? `${wager.baseDurationText} (${mult}× total)`
          : wager.baseDurationText,
      tierOneTotalText: `2× ${wager.baseDurationText}`,
      tierTwoTotalText: `3× ${wager.baseDurationText}`,
      tierRuleSummary: scaleByMargin
        ? '10–20 pts: 2× · 21+ pts: 3×'
        : 'Fixed base duration',
    };
  }

  const baseText = formatWagerUnitAmount(
    spec.baseAmount,
    spec.unit,
    spec.suffix,
    true
  );
  const tier1Amount = spec.baseAmount + spec.penaltyPerTier;
  const tier2Amount = spec.baseAmount + spec.penaltyPerTier * 2;
  const activePenaltyAmount = scaleByMargin
    ? spec.penaltyPerTier * penaltyTiers
    : 0;
  const totalAmount = spec.baseAmount + activePenaltyAmount;

  const tierOneTotalText = formatWagerUnitAmount(
    tier1Amount,
    spec.unit,
    spec.suffix,
    true
  );
  const tierTwoTotalText = formatWagerUnitAmount(
    tier2Amount,
    spec.unit,
    spec.suffix,
    true
  );
  const finalRequiredText = formatWagerUnitAmount(
    totalAmount,
    spec.unit,
    spec.suffix,
    true
  );

  const penaltyStepLabel = formatWagerUnitAmount(
    spec.penaltyPerTier,
    spec.unit,
    undefined,
    false
  );
  const penaltyAddedText =
    activePenaltyAmount > 0
      ? `+${formatWagerUnitAmount(
          activePenaltyAmount,
          spec.unit,
          undefined,
          false
        )}`
      : '+0 (Close Finish)';

  return {
    baseText,
    penaltyAddedText,
    finalRequiredText,
    tierOneTotalText,
    tierTwoTotalText,
    tierRuleSummary:
      spec.penaltyPerTier > 0
        ? `+${penaltyStepLabel} (10–20 pts) · +${formatWagerUnitAmount(
            spec.penaltyPerTier * 2,
            spec.unit,
            undefined,
            false
          )} (21+ pts)`
        : 'Fixed stakes',
  };
}

export const WAGER_PRESETS: WagerPreset[] = [
  // Sexual & Kink
  {
    id: 'wager_diaper_wear',
    category: 'sexual',
    title: 'Padded Diaper Duty',
    description:
      'Loser wears a thick taped adult diaper under lounge clothes around the house for the full period, with winner-controlled check-ins.',
    baseDurationText: '24 hours (1 day)',
    scaledText: '+12 hrs (10–20 pts) · +24 hrs (21+ pts)',
    durationSpec: { baseAmount: 24, penaltyPerTier: 12, unit: 'hours' },
  },
  {
    id: 'wager_butt_plug',
    category: 'sexual',
    title: 'Butt Plug Wear Sentence',
    description:
      'Loser wears a comfortable, generously lubricated silicone butt plug around the house for the full duration while the winner checks in anytime.',
    baseDurationText: '2 hours worn',
    scaledText: '+2 hrs (10–20 pts) · +4 hrs (21+ pts)',
    durationSpec: {
      baseAmount: 2,
      penaltyPerTier: 2,
      unit: 'hours',
      suffix: 'worn',
    },
  },
  {
    id: 'wager_cock_lock',
    category: 'sexual',
    title: 'Chastity / Cock Lock Sentence',
    description:
      'Loser is locked in chastity (or wears a gentle denial ring/belt) with the winner holding the key until the full timer expires.',
    baseDurationText: '24 hours locked',
    scaledText: '+24 hrs (10–20 pts) · +48 hrs (21+ pts)',
    durationSpec: {
      baseAmount: 24,
      penaltyPerTier: 24,
      unit: 'hours',
      suffix: 'locked',
    },
  },
  {
    id: 'wager_daily_spank',
    category: 'sexual',
    title: 'Multi-Day Daily Spanking',
    description:
      'Loser receives a bare or padded spanking (15–25 firm strikes) once every day, bent over the winner’s lap or bed.',
    baseDurationText: '2 days',
    scaledText: '+1 day (10–20 pts) · +2 days (21+ pts)',
    durationSpec: { baseAmount: 2, penaltyPerTier: 1, unit: 'days' },
  },
  {
    id: 'wager_collar_service',
    category: 'sexual',
    title: 'Collar & Bedroom Devotion',
    description:
      'Loser wears a collar for each scheduled evening and drops to deliver kisses, massage, or oral/manual teasing whenever called.',
    baseDurationText: '1 evening',
    scaledText: '+1 evening (10–20 pts) · +2 evenings (21+ pts)',
    durationSpec: { baseAmount: 1, penaltyPerTier: 1, unit: 'evenings' },
  },
  {
    id: 'wager_blindfold_tease',
    category: 'sexual',
    title: 'Blindfolded Tease & Edge Session',
    description:
      'Winner blindfolds and restrains the loser’s wrists for an uninterrupted sensory tease & edging session of the winner’s choice.',
    baseDurationText: '20 minutes',
    scaledText: '+15 mins (10–20 pts) · +30 mins (21+ pts)',
    durationSpec: { baseAmount: 20, penaltyPerTier: 15, unit: 'minutes' },
  },
  {
    id: 'wager_massage_worship',
    category: 'sexual',
    title: 'Full-Body Oil Massage & Finish',
    description:
      'Loser gives an uninterrupted warm-oil full-body massage, lingering wherever the winner points until the full timer runs out.',
    baseDurationText: '30 minutes',
    scaledText: '+15 mins (10–20 pts) · +30 mins (21+ pts)',
    durationSpec: { baseAmount: 30, penaltyPerTier: 15, unit: 'minutes' },
  },

  // Chores & Service
  {
    id: 'wager_laundry_week',
    category: 'chore',
    title: 'Household Laundry Duty',
    description:
      'Loser handles sorting, washing, drying, folding, and putting away every load of household laundry without complaint.',
    baseDurationText: '7 days',
    scaledText: '+3 days (10–20 pts) · +6 days (21+ pts)',
    durationSpec: { baseAmount: 7, penaltyPerTier: 3, unit: 'days' },
  },
  {
    id: 'wager_kitchen_duty',
    category: 'chore',
    title: 'Kitchen & Dishwashing Duty',
    description:
      'Loser washes all dishes, loads/unloads the dishwasher, wipes counters, and leaves the kitchen spotless every night.',
    baseDurationText: '4 days',
    scaledText: '+2 days (10–20 pts) · +4 days (21+ pts)',
    durationSpec: { baseAmount: 4, penaltyPerTier: 2, unit: 'days' },
  },
  {
    id: 'wager_breakfast_bed',
    category: 'chore',
    title: 'Breakfast-in-Bed & Coffee Butler',
    description:
      'Loser wakes early to prepare and serve coffee/tea and breakfast in bed cleanly on a tray.',
    baseDurationText: '2 mornings',
    scaledText: '+1 morning (10–20 pts) · +2 mornings (21+ pts)',
    durationSpec: { baseAmount: 2, penaltyPerTier: 1, unit: 'mornings' },
  },
  {
    id: 'wager_dinner_chef',
    category: 'chore',
    title: 'Private Chef Dinner & Cleanup',
    description:
      'Loser plans, cooks, plates, and cleans up a full multi-course dinner (with drinks) of the winner’s choosing.',
    baseDurationText: '1 dinner night',
    scaledText: '+1 night (10–20 pts) · +2 nights (21+ pts)',
    durationSpec: { baseAmount: 1, penaltyPerTier: 1, unit: 'nights' },
  },
  {
    id: 'wager_bedroom_reset',
    category: 'chore',
    title: 'Trash, Sheets & Tidy Reset',
    description:
      'Loser strips and makes the bed with fresh sheets, empties all household trash, and vacuums/tidies common rooms.',
    baseDurationText: '5 days',
    scaledText: '+2 days (10–20 pts) · +4 days (21+ pts)',
    durationSpec: { baseAmount: 5, penaltyPerTier: 2, unit: 'days' },
  },
  {
    id: 'wager_weekend_valet',
    category: 'chore',
    title: 'Weekend Attendant Pass',
    description:
      'Loser fetches every drink, snack, blanket, and errand across each full day while the winner relaxes completely.',
    baseDurationText: '1 weekend day',
    scaledText: '+1 day (10–20 pts) · +2 days (21+ pts)',
    durationSpec: { baseAmount: 1, penaltyPerTier: 1, unit: 'weekend_days' },
  },

  // Strict Punishments
  {
    id: 'wager_cold_shower',
    category: 'punishment',
    title: 'Brisk Cold Shower Challenge',
    description:
      'Loser stands under a cold shower without dodging the spray while the winner watches and counts down the exact timer.',
    baseDurationText: '90 seconds (1m 30s)',
    scaledText: '+30s (10–20 pts) · +60s (21+ pts)',
    durationSpec: {
      baseAmount: 90,
      penaltyPerTier: 30,
      unit: 'seconds',
      suffix: 'under cold water',
    },
  },
  {
    id: 'wager_soap_mouth',
    category: 'punishment',
    title: 'Soap-in-the-Mouth Taste Penalty',
    description:
      'Consensual old-school discipline: loser holds a mild safe soap rinse or brief soap-bar taste check for the exact timer before rinsing.',
    baseDurationText: '15 seconds',
    scaledText: '+15s (10–20 pts) · +30s (21+ pts)',
    durationSpec: {
      baseAmount: 15,
      penaltyPerTier: 15,
      unit: 'seconds',
      suffix: 'hold',
    },
  },
  {
    id: 'wager_corner_time',
    category: 'punishment',
    title: 'Corner Time & Posture Hold',
    description:
      'Loser stands nose-near-wall or kneels quietly with hands behind back in complete stillness while awaiting inspection.',
    baseDurationText: '10 minutes',
    scaledText: '+5 mins (10–20 pts) · +10 mins (21+ pts)',
    durationSpec: {
      baseAmount: 10,
      penaltyPerTier: 5,
      unit: 'minutes',
      suffix: 'still',
    },
  },
  {
    id: 'wager_ice_endurance',
    category: 'punishment',
    title: 'Ice Cube Melting Sentence',
    description:
      'Loser stays completely still while the winner slowly melts every ice cube across their chest, inner thighs, and lower back.',
    baseDurationText: '2 ice cubes',
    scaledText: '+2 cubes (10–20 pts) · +4 cubes (21+ pts)',
    durationSpec: { baseAmount: 2, penaltyPerTier: 2, unit: 'ice_cubes' },
  },
  {
    id: 'wager_wall_sit',
    category: 'punishment',
    title: 'Wall-Sit Discipline Sets',
    description:
      'Loser holds clean 90-degree wall sits (45s per set) with hands on head while the winner supervises form and counts down.',
    baseDurationText: '2 sets (45s each)',
    scaledText: '+1 set (10–20 pts) · +2 sets (21+ pts)',
    durationSpec: {
      baseAmount: 2,
      penaltyPerTier: 1,
      unit: 'sets',
      suffix: '(45s each)',
    },
  },
  {
    id: 'wager_silent_hour',
    category: 'punishment',
    title: 'Silent Service Window',
    description:
      'Loser stays completely silent for the full duration, communicating only through nods, kneeling, or asking permission first.',
    baseDurationText: '45 minutes silent',
    scaledText: '+30 mins (10–20 pts) · +60 mins (21+ pts)',
    durationSpec: {
      baseAmount: 45,
      penaltyPerTier: 30,
      unit: 'minutes',
      suffix: 'silent',
    },
  },
  {
    id: 'wager_genital_swat',
    category: 'punishment',
    title: 'Solid Balls / Vulva Swat',
    description:
      'Loser stands with legs parted and hips tilted forward to receive solid, measured consensual swats square to the balls or vulva (open palm or soft padded paddle), spaced by slow breaths.',
    baseDurationText: '1 solid swat',
    scaledText: '+1 swat (10–20 pts) · +2 swats (21+ pts)',
    durationSpec: {
      baseAmount: 1,
      penaltyPerTier: 1,
      unit: 'swats',
      suffix: 'to the balls or vulva',
    },
  },
];

export function presetToPartnerWager(
  preset: WagerPreset,
  recipient: WagerRecipient = 'loser'
): PartnerWager {
  return {
    presetId: preset.id,
    category: preset.category,
    title: preset.title,
    description: preset.description,
    baseDurationText: preset.baseDurationText,
    scaledText: preset.scaledText,
    durationSpec: { ...preset.durationSpec },
    recipient: preset.category === 'sexual' ? recipient : 'loser',
  };
}

export function getWagerRoleText(
  wager: PartnerWager,
  winnerName: string,
  loserName: string
): string {
  if (wager.category === 'sexual' && wager.recipient === 'winner') {
    return `${winnerName} receives from ${loserName} (winner's reward)`;
  }
  return `Owed by ${loserName} to ${winnerName}`;
}

export function formatWagerDescriptionForRecipient(
  wager: PartnerWager
): string {
  if (wager.category === 'sexual' && wager.recipient === 'winner') {
    return wager.description.replace(
      /\b(The loser|the loser|Loser|loser|The winner|the winner|Winner|winner)\b/g,
      (match) => {
        switch (match) {
          case 'The loser':
            return 'The winner';
          case 'the loser':
            return 'the winner';
          case 'Loser':
            return 'Winner';
          case 'loser':
            return 'winner';
          case 'The winner':
            return 'The loser';
          case 'the winner':
            return 'the loser';
          case 'Winner':
            return 'Loser';
          case 'winner':
            return 'loser';
          default:
            return match;
        }
      }
    );
  }
  return wager.description;
}

export function createDefaultSessionWagers(): SessionWagers {
  return {
    enabled: true,
    scaleByMargin: true,
    owedByPartnerA: presetToPartnerWager(WAGER_PRESETS[6]), // Household Laundry Duty
    owedByPartnerB: presetToPartnerWager(WAGER_PRESETS[2]), // Multi-Day Daily Spanking
  };
}

export interface WagerSettlement {
  winnerIndex: 0 | 1;
  loserIndex: 0 | 1;
  winnerName: string;
  loserName: string;
  winnerScore: number;
  loserScore: number;
  scoreMargin: number;
  spacesMargin: number;
  roomsMargin: number;
  penaltyTiers: 0 | 1 | 2;
  multiplier: 1 | 2 | 3;
  severityLabel: string;
  baseRequiredText: string;
  penaltyAddedText: string;
  finalRequiredText: string;
  owedWager: PartnerWager;
}

export function computeWagerOutcome(
  session: GameSession
): WagerSettlement | null {
  if (!session.wagers?.enabled) return null;
  if (
    session.vault.winnerPartnerIndex === null ||
    session.vault.winnerPartnerIndex === undefined
  ) {
    return null;
  }

  const victory = computeVaultVictorySummary(session);
  const winnerIdx = victory.winnerIndex;
  const loserIdx = victory.loserIndex;
  const winnerWager =
    winnerIdx === 0
      ? session.wagers.owedByPartnerA
      : session.wagers.owedByPartnerB;
  const loserWager =
    loserIdx === 0
      ? session.wagers.owedByPartnerA
      : session.wagers.owedByPartnerB;
  const owedWager =
    winnerWager?.category === 'sexual' && winnerWager.recipient === 'winner'
      ? winnerWager
      : loserWager;

  if (!owedWager) return null;

  const board = sanitizeBoardConfig(session.limits.boardConfig, session.limits);
  const spec = getBoardLayoutSpec(
    board.layout,
    session.pace,
    getWarmUpCurve(session.limits)
  );
  const winnerProg = session.vault.partnerProgress[winnerIdx];
  const loserProg = session.vault.partnerProgress[loserIdx];

  const spacesMargin = Math.max(
    0,
    Math.min(spec.routeLength, winnerProg.position) -
      Math.min(spec.routeLength, loserProg.position)
  );
  const roomsMargin = Math.max(
    0,
    winnerProg.completedRoomIds.length - loserProg.completedRoomIds.length
  );

  const scaleByMargin = session.wagers.scaleByMargin;
  const penaltyTiers = getMarginPenaltyTiers(victory.scoreMargin, scaleByMargin);
  const multiplier = (penaltyTiers + 1) as 1 | 2 | 3;

  let severityLabel = scaleByMargin
    ? 'Close Finish (0–9 pt margin · Base Stakes)'
    : 'Fixed Stakes (No Margin Penalty)';
  if (penaltyTiers === 2) {
    severityLabel = `Landslide Victory (${victory.scoreMargin} pt margin · +2× Penalty)`;
  } else if (penaltyTiers === 1) {
    severityLabel = `Clear Lead (${victory.scoreMargin} pt margin · +1× Penalty)`;
  }

  const req = computeWagerRequirement(owedWager, penaltyTiers, scaleByMargin);

  return {
    winnerIndex: winnerIdx,
    loserIndex: loserIdx,
    winnerName: session.partners[winnerIdx].name,
    loserName: session.partners[loserIdx].name,
    winnerScore: victory.scores[winnerIdx].totalScore,
    loserScore: victory.scores[loserIdx].totalScore,
    scoreMargin: victory.scoreMargin,
    spacesMargin,
    roomsMargin,
    penaltyTiers,
    multiplier,
    severityLabel,
    baseRequiredText: req.baseText,
    penaltyAddedText: req.penaltyAddedText,
    finalRequiredText: req.finalRequiredText,
    owedWager,
  };
}
