import {
  CATEGORIES,
  FINALE_CARDS,
  MARKET_CARDS,
  STARTER_CARDS,
} from '../data/cards';
import {
  createDefaultFinalePreference,
  createDefaultPartnerComfort,
  isPartnerComfortableWithCard,
} from '../data/comfort';
import {
  CLOTHING_ITEM_IDS,
  CLOTHING_ITEM_LABELS,
  createDefaultAvailableItems,
} from '../data/items';
import { createDefaultSessionWagers } from '../data/wagers';
import {
  ActionCard,
  BoardSpecialTileKind,
  CategoryId,
  ClothingItemId,
  GameSession,
  IntensityTier,
  PartnerProfile,
  PartnerSceneState,
  PartnerVaultProgress,
  PlayedRecord,
  SceneEffects,
  SessionLimits,
  SessionPace,
  TriggeredRelicNotice,
  VaultChoiceRole,
  VaultRelicId,
  VaultRoomNode,
  VaultState,
  VaultTokenKind,
  VaultTrap,
  VaultTurnChoice,
} from '../types/game';
import { SceneConditionKey } from './personalize';
import {
  BIG_HAUL_THRESHOLD,
  buildRoomTokenBag,
  buildVaultMap,
  computeVaultVictorySummary,
  createBaseVaultState,
  createDefaultBoardConfig,
  describeToken,
  getChoiceDieFaces,
  getChoiceDieRangeLabel,
  getRoomCardTier,
  getRoomGatePosition,
  getStreakBonusKeys,
  getWarmUpCurve,
  offerRelicChoices,
  pickBoundarySafeTrap,
  resolveStepLocation,
  rollChoiceMovementDie,
  sanitizeBoardConfig,
  SPECIAL_TILE_META,
} from './vault';

export const PACE_TARGETS: Record<
  SessionPace,
  { label: string; summary: string; description: string }
> = {
  quick: {
    label: 'Quick Spark',
    summary: '16-Space Route · 4 Gates (4–8 Keys/Gate)',
    description: '20–30 minutes · brisk 4-room route (3–5 spaces per room) across a 16-step board.',
  },
  standard: {
    label: 'Standard Evening',
    summary: '28-Space Route · 4 Gates (4–8 Keys/Gate)',
    description: '45–60 minutes · balanced 4-room route (5–9 spaces per room) across a 28-step board.',
  },
  extended: {
    label: 'Slow Burn',
    summary: '40-Space Route · 4 Gates (4–8 Keys/Gate)',
    description: '70–90 minutes · unhurried 4-room route (7–13 spaces per room) across a 40-step board.',
  },
};

const ALL_PLAYABLE_CARDS: ActionCard[] = (() => {
  const seen = new Set<string>();
  const combined: ActionCard[] = [];
  for (const card of [...STARTER_CARDS, ...MARKET_CARDS]) {
    if (!seen.has(card.id)) {
      seen.add(card.id);
      combined.push(card);
    }
  }
  return combined;
})();

export function getInitialClothesOn(
  limits?: SessionLimits,
  partner?: PartnerProfile
): ClothingItemId[] {
  return CLOTHING_ITEM_IDS.filter((id) => {
    if (id === 'cloth_bra' && partner?.gender === 'male') return false;
    if (limits?.availableItems && limits.availableItems[id] === false) {
      return false;
    }
    return true;
  });
}

export function createDefaultPartnerState(
  limits?: SessionLimits,
  partner?: PartnerProfile
): PartnerSceneState {
  const clothesOn = getInitialClothesOn(limits, partner);
  return {
    wristsBound: 'none',
    anklesBound: false,
    blindfolded: false,
    earplugs: false,
    collared: false,
    clampsOn: false,
    isMuted: false,
    muteTurnsRemaining: 0,
    hasPacifier: false,
    pacifierTurnsRemaining: 0,
    diapered: null,
    diaperWet: false,
    diaperOpen: false,
    onesieOn: false,
    plasticPantsOn: false,
    chestHarnessOn: false,
    buttPlugOn: false,
    posture: 'free',
    clothing:
      clothesOn.length === 0 ? 'nude' : clothesOn.length <= 2 ? 'partial' : 'clothed',
    clothesOn,
  };
}

export function syncLimitsSummary(limits: SessionLimits): SessionLimits {
  const c0 = limits.partnerComfort[0];
  const c1 = limits.partnerComfort[1];
  const enabledCategories = CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] =
        cat.id === 'aftercare'
          ? false
          : Boolean(
              c0.enabledCategories[cat.id] || c1.enabledCategories[cat.id]
            );
      return acc;
    },
    {} as Record<CategoryId, boolean>
  );
  const maxIntensity = Math.max(c0.maxIntensity, c1.maxIntensity) as IntensityTier;

  const partial: SessionLimits = {
    ...limits,
    enabledCategories,
    maxIntensity,
  };

  return {
    ...partial,
    boardConfig: sanitizeBoardConfig(limits.boardConfig, partial),
  };
}

export function createDefaultLimits(): SessionLimits {
  const enabledCategories = CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat.defaultEnabled;
      return acc;
    },
    {} as Record<CategoryId, boolean>
  );

  const base: SessionLimits = {
    enabledCategories,
    maxIntensity: 3,
    blockedCardIds: [],
    availableItems: createDefaultAvailableItems(),
    partnerComfort: [
      createDefaultPartnerComfort(enabledCategories, 3),
      createDefaultPartnerComfort(enabledCategories, 3),
    ],
    finalePreference: createDefaultFinalePreference(),
  };

  return {
    ...base,
    boardConfig: createDefaultBoardConfig(base),
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let uidCounter = 1;
export function nextUid(prefix = 'card'): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

export function isCardAllowedForReceiver(
  card: ActionCard,
  recIndex: 0 | 1,
  limits: SessionLimits,
  partners?: [PartnerProfile, PartnerProfile]
): { allowed: boolean; reason?: string } {
  if (limits.blockedCardIds.includes(card.id)) {
    return { allowed: false, reason: 'Blocked individually' };
  }
  if (
    card.requiredItems &&
    card.requiredItems.some((itemId) => limits.availableItems[itemId] === false)
  ) {
    return { allowed: false, reason: 'Requires an unavailable item' };
  }

  const recComfort = limits.partnerComfort[recIndex];
  const otherIndex: 0 | 1 = recIndex === 0 ? 1 : 0;
  const otherComfort = limits.partnerComfort[otherIndex];
  const recName =
    partners?.[recIndex]?.name || `Partner ${recIndex === 0 ? 'A' : 'B'}`;
  const otherName =
    partners?.[otherIndex]?.name || `Partner ${otherIndex === 0 ? 'A' : 'B'}`;

  if (!isPartnerComfortableWithCard(card, recComfort)) {
    return {
      allowed: false,
      reason: `${recName} has this theme or intensity turned off as receiver`,
    };
  }
  if (card.mutualComfort && !isPartnerComfortableWithCard(card, otherComfort)) {
    return {
      allowed: false,
      reason: `Mutual card — ${otherName} has this theme or intensity turned off`,
    };
  }

  return { allowed: true };
}

export function isCardAllowed(card: ActionCard, limits: SessionLimits): boolean {
  if (limits.blockedCardIds.includes(card.id)) return false;
  if (
    card.requiredItems &&
    card.requiredItems.some((itemId) => limits.availableItems[itemId] === false)
  ) {
    return false;
  }

  const c0 = limits.partnerComfort?.[0];
  const c1 = limits.partnerComfort?.[1];
  if (!c0 || !c1) {
    if (!limits.enabledCategories[card.category]) return false;
    if (card.intensity > limits.maxIntensity) return false;
    return true;
  }

  const ok0 = isPartnerComfortableWithCard(card, c0);
  const ok1 = isPartnerComfortableWithCard(card, c1);

  return card.mutualComfort ? ok0 && ok1 : ok0 || ok1;
}

export function filterAllowedPlayableCards(limits: SessionLimits): ActionCard[] {
  return ALL_PLAYABLE_CARDS.filter(
    (c) =>
      c.category !== 'aftercare' &&
      !c.tags.includes('Aftercare') &&
      isCardAllowed(c, limits)
  );
}

function isClosedDiaperCard(card: ActionCard): boolean {
  return /\b(?:over[- ]the[- ]diaper|over[- ]diaper|diaper front|through the (?:diaper|padding|wet padding)|leg[- ]?(?:gather|cuff)s?|wetness[- ]?(?:check|indicator)|pours? .*warm water|tapes? tight|seals? the top tab|padded seat|plastic-backed)\b/i.test(
    card.prompt
  );
}

export function isPartnerRestrained(state?: PartnerSceneState): boolean {
  if (!state) return false;
  return state.wristsBound !== 'none' || Boolean(state.anklesBound);
}

export function isCardCompatibleWithPartnerStates(
  card: ActionCard,
  leadState?: PartnerSceneState,
  recState?: PartnerSceneState,
  activeTrap?: VaultTrap | null,
  _options?: { allowClothingRemoval?: boolean }
): { compatible: boolean; reason?: string } {
  const eff = card.sceneEffects;
  if (!eff) return { compatible: true };

  // Lead partner active constraints
  if (leadState) {
    if (leadState.blindfolded && eff.requiresSightLead) {
      return {
        compatible: false,
        reason: 'Lead is currently blindfolded (needs sight / eye contact)',
      };
    }
    if (leadState.isMuted && eff.requiresSpeechLead) {
      return {
        compatible: false,
        reason: 'Lead currently has a mute rule active',
      };
    }
    if (leadState.hasPacifier && eff.requiresSpeechLead) {
      return {
        compatible: false,
        reason: 'Lead currently has a pacifier in (needs spoken delivery)',
      };
    }
    if (leadState.wristsBound !== 'none' && eff.requiresFreeHandsLead) {
      return {
        compatible: false,
        reason: 'Lead’s hands are currently bound or in mitts',
      };
    }
    if (
      (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn) &&
      eff.requiresExposedGenitalsLead &&
      (eff.requiresNoDiaper || eff.requiresNude)
    ) {
      return {
        compatible: false,
        reason: 'Lead is currently diapered or wearing a onesie',
      };
    }
    if (eff.requiresExposedGenitalsLead) {
      const leadClothes = leadState.clothesOn ?? [];
      if (
        leadClothes.includes('cloth_bottom') ||
        leadClothes.includes('cloth_underwear')
      ) {
        return {
          compatible: false,
          reason: 'Lead still has lower-body clothing on',
        };
      }
    }
  }

  // Receiver blindfold / active traps
  const blindfoldActive =
    Boolean(recState?.blindfolded) || activeTrap?.id === 'trap_blindfold';

  if (blindfoldActive && eff.requiresSightRec) {
    return {
      compatible: false,
      reason: 'Requires receiver sight / eye contact while blindfolded',
    };
  }

  if (activeTrap?.id === 'trap_hands_off' && eff.requiresFreeHandsRec) {
    return {
      compatible: false,
      reason: 'Active Trap keeps receiver hands behind their back',
    };
  }

  if (activeTrap?.id === 'trap_silence' && eff.requiresSpeechRec) {
    return {
      compatible: false,
      reason: 'Active Trap keeps receiver silent during this card',
    };
  }

  if (activeTrap?.id === 'trap_eye_lock' && eff.setsBlindfold) {
    return {
      compatible: false,
      reason: 'Active Trap requires steady eye contact',
    };
  }

  if (!recState) return { compatible: true };

  if (recState.wristsBound !== 'none') {
    if (eff.setsWrists) {
      return { compatible: false, reason: 'Wrists are already restrained' };
    }
    if (
      eff.requiresFreeHandsRec &&
      (recState.wristsBound === 'back' ||
        recState.wristsBound === 'overhead' ||
        recState.wristsBound === 'mitts')
    ) {
      return {
        compatible: false,
        reason: 'Requires receiver hands free (currently tied or mitted)',
      };
    }
  }

  if (recState.anklesBound) {
    if (eff.setsAnkles) {
      return { compatible: false, reason: 'Ankles are already restrained' };
    }
    if (eff.requiresMobilityRec) {
      return { compatible: false, reason: 'Requires unbound legs/walking' };
    }
  }

  if (recState.blindfolded && eff.setsBlindfold) {
    return { compatible: false, reason: 'Already blindfolded' };
  }

  if (recState.collared && eff.setsCollar) {
    return { compatible: false, reason: 'Collar is already on' };
  }

  if (recState.chestHarnessOn && eff.setsChestHarness) {
    return { compatible: false, reason: 'Chest harness is already worn' };
  }

  if (
    eff.clearsChestHarness &&
    !eff.setsChestHarness &&
    !recState.chestHarnessOn
  ) {
    return { compatible: false, reason: 'No chest harness currently worn' };
  }

  if (recState.clampsOn && eff.setsClamps) {
    return { compatible: false, reason: 'Nipple clips are already on' };
  }

  if (recState.isMuted && eff.requiresSpeechRec) {
    return { compatible: false, reason: 'Mute rule is currently active' };
  }

  if (recState.isMuted && eff.setsSilent && !eff.clearsSilent) {
    return { compatible: false, reason: 'Mute rule is already active' };
  }

  if (recState.hasPacifier) {
    if (eff.setsPacifier && !eff.clearsPacifier) {
      return { compatible: false, reason: 'Pacifier is already in' };
    }
    if (eff.requiresSpeechRec) {
      return { compatible: false, reason: 'Pacifier is in (requires speaking aloud)' };
    }
  }

  if (eff.clearsPacifier && !eff.setsPacifier && !recState.hasPacifier) {
    return { compatible: false, reason: 'No pacifier currently in' };
  }

  if (eff.requiresDiaper && !recState.diapered && !eff.allowsDynamicDiaperPutOn) {
    return { compatible: false, reason: 'Requires a diaper worn first' };
  }

  if (eff.requiresDryDiaper && recState.diaperWet) {
    return { compatible: false, reason: 'Diaper is already wet' };
  }

  if (eff.requiresWetDiaper && (!recState.diapered || !recState.diaperWet)) {
    return { compatible: false, reason: 'Requires a wet diaper first' };
  }

  if (
    recState.diapered !== null &&
    eff.setsDiaper &&
    !eff.clearsDiaper &&
    !recState.diaperWet &&
    !recState.diaperOpen
  ) {
    return {
      compatible: false,
      reason: 'Already wearing a fresh fastened diaper',
    };
  }

  if (recState.diapered && recState.diaperOpen) {
    if (eff.setsDiaperOpen && !eff.clearsDiaperOpen) {
      return {
        compatible: false,
        reason: 'Diaper is already unfastened/open',
      };
    }
    if (
      isClosedDiaperCard(card) &&
      !eff.clearsDiaperOpen &&
      !eff.setsDiaper &&
      !eff.clearsDiaper
    ) {
      return {
        compatible: false,
        reason: 'Diaper tabs are currently open (requires fastened padding)',
      };
    }
  }

  if (eff.requiresPlasticPants && !recState.plasticPantsOn) {
    return { compatible: false, reason: 'Requires plastic pants worn first' };
  }

  if (recState.plasticPantsOn && eff.setsPlasticPants && !eff.clearsPlasticPants) {
    return { compatible: false, reason: 'Already wearing plastic pants' };
  }

  if (
    eff.clearsPlasticPants &&
    !eff.setsPlasticPants &&
    !recState.plasticPantsOn
  ) {
    return { compatible: false, reason: 'No plastic pants currently worn' };
  }

  if (eff.requiresOnesie && !recState.onesieOn) {
    return { compatible: false, reason: 'Requires a onesie worn first' };
  }

  if (recState.onesieOn && eff.setsOnesie && !eff.clearsOnesie) {
    return { compatible: false, reason: 'Already wearing a onesie' };
  }

  if (eff.clearsOnesie && !eff.setsOnesie && !recState.onesieOn) {
    return { compatible: false, reason: 'No onesie currently worn' };
  }

  // Diaper / Onesie / Plastic Pants checks
  const recCoveredByAbdl = Boolean(
    recState.diapered || recState.onesieOn || recState.plasticPantsOn
  );
  if (recCoveredByAbdl) {
    if (eff.requiresNoDiaper && card.category !== 'anal') {
      return {
        compatible: false,
        reason: 'Blocked while receiver is wearing a diaper or onesie',
      };
    }
    if (
      card.category !== 'anal' &&
      eff.requiresExposedGenitals &&
      !eff.adaptsDiaperPullDown &&
      !eff.adaptsOverDiaper &&
      !eff.clearsDiaper &&
      !eff.requiresDiaper
    ) {
      return {
        compatible: false,
        reason: 'Requires bare genitals (receiver is currently diapered or in a onesie)',
      };
    }
  }

  // Seated butt plug compatibility
  if (recState.buttPlugOn && eff.setsButtPlug) {
    return { compatible: false, reason: 'Butt plug is already seated' };
  }
  if (eff.requiresButtPlug && !recState.buttPlugOn) {
    return { compatible: false, reason: 'Requires a seated butt plug first' };
  }
  if (
    eff.clearsButtPlug &&
    !eff.setsButtPlug &&
    !recState.buttPlugOn &&
    /\b(removes?|pulls?[^.]*butt[- ]?plug out|slides? out the butt[- ]?plug)\b/i.test(
      card.prompt
    )
  ) {
    return { compatible: false, reason: 'No butt plug currently seated' };
  }

  // Clothing layer tracking
  const recClothes = recState.clothesOn ?? [];
  const recHasCoverLayer =
    recClothes.length > 0 || (Boolean(eff.adaptsOverDiaper) && recCoveredByAbdl);

  if (eff.requiresTopOn && !recClothes.includes('cloth_top')) {
    return { compatible: false, reason: 'Shirt / Top has already been removed' };
  }
  if (eff.requiresBraOn && !recClothes.includes('cloth_bra')) {
    return { compatible: false, reason: 'Bra has already been removed' };
  }
  if (eff.requiresBottomOn && !recClothes.includes('cloth_bottom')) {
    return { compatible: false, reason: 'Pants / Skirt have already been removed' };
  }
  if (
    eff.requiresUnderwearOn &&
    !eff.adaptsOverDiaper &&
    !recClothes.includes('cloth_underwear')
  ) {
    return { compatible: false, reason: 'Underwear has already been removed' };
  }
  if (eff.requiresOverClothes && !eff.adaptsOverDiaper && !recHasCoverLayer) {
    return { compatible: false, reason: 'Receiver is already undressed' };
  }
  if (eff.requiresAnyClothesOn && !recHasCoverLayer) {
    return { compatible: false, reason: 'Receiver is already completely undressed' };
  }

  if (
    eff.requiresTopOff &&
    !eff.removesClothes?.includes('cloth_top') &&
    !eff.removesClothes?.includes('cloth_bra') &&
    (recClothes.includes('cloth_top') || recClothes.includes('cloth_bra'))
  ) {
    return { compatible: false, reason: 'Upper-body clothing is still on' };
  }
  if (
    eff.requiresBottomOff &&
    !eff.removesClothes?.includes('cloth_bottom') &&
    recClothes.includes('cloth_bottom')
  ) {
    return { compatible: false, reason: 'Pants / Skirt are still on' };
  }
  if (
    eff.requiresUnderwearOff &&
    !eff.removesClothes?.includes('cloth_underwear') &&
    recClothes.includes('cloth_underwear')
  ) {
    return { compatible: false, reason: 'Underwear is still on' };
  }
  if (
    eff.requiresExposedGenitals &&
    !eff.removesClothes?.includes('cloth_bottom') &&
    !eff.removesClothes?.includes('cloth_underwear') &&
    (recClothes.includes('cloth_bottom') || recClothes.includes('cloth_underwear'))
  ) {
    return { compatible: false, reason: 'Lower-body clothing is still on' };
  }
  if (eff.requiresNude && (recClothes.length > 0 || recCoveredByAbdl)) {
    return { compatible: false, reason: 'Requires receiver to be completely undressed first' };
  }

  if (eff.requiresWristsBound && recState.wristsBound === 'none') {
    return { compatible: false, reason: 'Requires wrists to be restrained first' };
  }

  if (
    eff.requiresBound &&
    recState.wristsBound === 'none' &&
    !recState.anklesBound
  ) {
    return { compatible: false, reason: 'Requires active restraints first' };
  }

  if (eff.requiresBlindfold && !recState.blindfolded) {
    return { compatible: false, reason: 'Requires a blindfold worn first' };
  }

  if (eff.requiresCollar && !recState.collared) {
    return { compatible: false, reason: 'Requires a collar worn first' };
  }

  const isPureRestraintRelease =
    (eff.clearsWrists || eff.clearsAnkles) &&
    !eff.setsWrists &&
    !eff.setsAnkles &&
    !eff.setsBlindfold &&
    !eff.setsCollar &&
    !eff.setsClamps &&
    !eff.setsDiaper;

  if (
    isPureRestraintRelease &&
    recState.wristsBound === 'none' &&
    !recState.anklesBound &&
    !recState.blindfolded &&
    !recState.collared &&
    !recState.clampsOn &&
    !recState.chestHarnessOn
  ) {
    return { compatible: false, reason: 'No active restraints to release' };
  }

  if (
    eff.clearsBlindfold &&
    !eff.setsBlindfold &&
    !eff.clearsWrists &&
    !recState.blindfolded
  ) {
    return { compatible: false, reason: 'No blindfold currently worn' };
  }

  if (
    eff.clearsCollar &&
    !eff.setsCollar &&
    !eff.clearsWrists &&
    !recState.collared
  ) {
    return { compatible: false, reason: 'No collar currently worn' };
  }

  if (
    eff.clearsClamps &&
    !eff.setsClamps &&
    !eff.clearsWrists &&
    !recState.clampsOn
  ) {
    return { compatible: false, reason: 'No nipple clips currently attached' };
  }

  if (eff.clearsDiaper && !eff.setsDiaper && !recState.diapered) {
    return { compatible: false, reason: 'No diaper currently worn' };
  }

  return { compatible: true };
}

export function applySceneEffectsToPartnerState(
  prev: PartnerSceneState,
  eff?: SceneEffects
): PartnerSceneState {
  if (!eff) return prev;

  let nextWrists = prev.wristsBound;
  if (eff.setsWrists && eff.clearsWrists) {
    nextWrists = 'none';
  } else {
    if (eff.clearsWrists) nextWrists = 'none';
    if (eff.setsWrists) nextWrists = eff.setsWrists;
  }

  let nextAnkles = prev.anklesBound;
  if (eff.setsAnkles && eff.clearsAnkles) {
    nextAnkles = false;
  } else {
    if (eff.clearsAnkles) nextAnkles = false;
    if (eff.setsAnkles) nextAnkles = true;
  }

  let nextBlindfold = prev.blindfolded;
  if (eff.setsBlindfold && eff.clearsBlindfold) {
    nextBlindfold = false;
  } else {
    if (eff.clearsBlindfold) nextBlindfold = false;
    if (eff.setsBlindfold) nextBlindfold = true;
  }

  let nextEarplugs = prev.earplugs;
  if (eff.clearsEarplugs) nextEarplugs = false;
  if (eff.setsEarplugs) nextEarplugs = true;

  let nextCollar = prev.collared;
  if (eff.setsCollar && eff.clearsCollar) {
    nextCollar = false;
  } else {
    if (eff.clearsCollar) nextCollar = false;
    if (eff.setsCollar) nextCollar = true;
  }

  let nextChestHarness = Boolean(prev.chestHarnessOn);
  if (eff.clearsChestHarness || eff.clearsWrists) nextChestHarness = false;
  if (eff.setsChestHarness) nextChestHarness = true;

  let nextClamps = prev.clampsOn;
  if (eff.setsClamps && eff.clearsClamps) {
    nextClamps = false;
  } else {
    if (eff.clearsClamps) nextClamps = false;
    if (eff.setsClamps) nextClamps = true;
  }

  let nextMuted = prev.isMuted;
  let nextMuteTurns = prev.muteTurnsRemaining;
  if (eff.clearsSilent) {
    nextMuted = false;
    nextMuteTurns = 0;
  }
  if (eff.setsSilent) {
    nextMuted = true;
    nextMuteTurns = Math.max(1, eff.muteDurationTurns ?? 2);
  }

  let nextPacifier = prev.hasPacifier;
  let nextPacifierTurns = prev.pacifierTurnsRemaining;
  if (eff.clearsPacifier) {
    nextPacifier = false;
    nextPacifierTurns = 0;
  }
  if (eff.setsPacifier) {
    nextPacifier = true;
    nextPacifierTurns = Math.max(1, eff.pacifierDurationTurns ?? 2);
  }

  const isDynamicDiaperPutOn =
    !prev.diapered && Boolean(eff.allowsDynamicDiaperPutOn) && !eff.clearsDiaper;

  let nextDiaper = prev.diapered;
  if (eff.clearsDiaper) nextDiaper = null;
  if (eff.setsDiaper) nextDiaper = eff.setsDiaper;
  else if (isDynamicDiaperPutOn) nextDiaper = 'dry';

  let nextDiaperWet = prev.diaperWet;
  if (eff.clearsDiaper || eff.setsDiaper || isDynamicDiaperPutOn) nextDiaperWet = false;
  if (eff.setsDiaperWet && nextDiaper !== null) nextDiaperWet = true;

  let nextDiaperOpen = prev.diaperOpen;
  if (eff.clearsDiaper || eff.setsDiaper || eff.clearsDiaperOpen) {
    nextDiaperOpen = false;
  }
  if (
    eff.setsDiaperOpen &&
    !eff.clearsDiaper &&
    !eff.clearsDiaperOpen &&
    nextDiaper !== null
  ) {
    nextDiaperOpen = true;
  }

  let nextPlasticPants = Boolean(prev.plasticPantsOn);
  if (eff.clearsPlasticPants || eff.clearsDiaper) nextPlasticPants = false;
  if (eff.setsPlasticPants && nextDiaper !== null) nextPlasticPants = true;

  let nextOnesie = prev.onesieOn;
  if (eff.clearsOnesie) nextOnesie = false;
  if (eff.setsOnesie) nextOnesie = true;

  let nextButtPlug = Boolean(prev.buttPlugOn);
  if (eff.clearsButtPlug) nextButtPlug = false;
  if (eff.setsButtPlug) nextButtPlug = true;

  // Do not persist temporary body postures across turns unless wrists/ankles lock it
  let nextPosture = prev.posture;
  if (eff.clearsWrists || eff.clearsAnkles || (!eff.setsPosture && nextWrists === 'none' && !nextAnkles)) {
    nextPosture = 'free';
  }
  if (eff.setsPosture && (eff.setsWrists || eff.setsAnkles || nextWrists !== 'none' || nextAnkles)) {
    nextPosture = eff.setsPosture;
  }

  let nextClothesOn: ClothingItemId[] = [...(prev.clothesOn ?? [])];
  if (eff.removesClothes && eff.removesClothes.length > 0) {
    const toRemove = new Set(eff.removesClothes);
    nextClothesOn = nextClothesOn.filter((id) => !toRemove.has(id));
  } else if (eff.requiresAnyClothesOn && nextClothesOn.length > 0) {
    const order: ClothingItemId[] = [
      'cloth_top',
      'cloth_bottom',
      'cloth_bra',
      'cloth_underwear',
    ];
    const target = order.find((id) => nextClothesOn.includes(id));
    if (target) {
      nextClothesOn = nextClothesOn.filter((id) => id !== target);
    }
  }
  if (eff.putsOnClothes && eff.putsOnClothes.length > 0) {
    for (const id of eff.putsOnClothes) {
      if (!nextClothesOn.includes(id)) nextClothesOn.push(id);
    }
  }
  if (eff.setsDiaper || isDynamicDiaperPutOn) {
    nextClothesOn = nextClothesOn.filter(
      (id) => id !== 'cloth_bottom' && id !== 'cloth_underwear'
    );
  }
  if (eff.setsOnesie) {
    nextClothesOn = nextClothesOn.filter(
      (id) => id !== 'cloth_top' && id !== 'cloth_bottom' && id !== 'cloth_bra'
    );
  }
  if (eff.setsClothing === 'nude') {
    nextClothesOn = [];
  } else if (
    !eff.adaptsOverDiaper &&
    !eff.requiresOverClothes &&
    !eff.removesClothes?.length &&
    !eff.setsDiaper &&
    !isDynamicDiaperPutOn &&
    !prev.diapered
  ) {
    if (eff.requiresTopOff) {
      nextClothesOn = nextClothesOn.filter(
        (id) => id !== 'cloth_top' && id !== 'cloth_bra'
      );
    }
    if (eff.requiresBottomOff) {
      nextClothesOn = nextClothesOn.filter((id) => id !== 'cloth_bottom');
    }
    if (eff.requiresUnderwearOff) {
      nextClothesOn = nextClothesOn.filter((id) => id !== 'cloth_underwear');
    }
  }

  const nextClothing =
    eff.setsClothing ??
    (nextClothesOn.length === 0
      ? 'nude'
      : nextClothesOn.length <= 2
      ? 'partial'
      : 'clothed');

  return {
    wristsBound: nextWrists,
    anklesBound: nextAnkles,
    blindfolded: nextBlindfold,
    earplugs: nextEarplugs,
    collared: nextCollar,
    clampsOn: nextClamps,
    isMuted: nextMuted,
    muteTurnsRemaining: nextMuteTurns,
    hasPacifier: nextPacifier,
    pacifierTurnsRemaining: nextPacifierTurns,
    diapered: nextDiaper,
    diaperWet: nextDiaperWet,
    diaperOpen: nextDiaperOpen,
    onesieOn: nextOnesie,
    plasticPantsOn: nextPlasticPants,
    chestHarnessOn: nextChestHarness,
    buttPlugOn: nextButtPlug,
    posture: nextPosture,
    clothing: nextClothing,
    clothesOn: nextClothesOn,
  };
}

export function clearSceneCondition(
  session: GameSession,
  partnerIndex: 0 | 1,
  key: SceneConditionKey
): GameSession {
  const prev = session.partnerStates[partnerIndex];
  const updated: PartnerSceneState = { ...prev };

  switch (key) {
    case 'wristsBound':
      updated.wristsBound = 'none';
      break;
    case 'anklesBound':
      updated.anklesBound = false;
      break;
    case 'blindfolded':
      updated.blindfolded = false;
      break;
    case 'earplugs':
      updated.earplugs = false;
      break;
    case 'collared':
      updated.collared = false;
      break;
    case 'chestHarnessOn':
      updated.chestHarnessOn = false;
      break;
    case 'clampsOn':
      updated.clampsOn = false;
      break;
    case 'isMuted':
      updated.isMuted = false;
      updated.muteTurnsRemaining = 0;
      break;
    case 'hasPacifier':
      updated.hasPacifier = false;
      updated.pacifierTurnsRemaining = 0;
      break;
    case 'diapered':
      updated.diapered = null;
      updated.diaperWet = false;
      updated.diaperOpen = false;
      updated.plasticPantsOn = false;
      break;
    case 'diaperWet':
      updated.diaperWet = false;
      break;
    case 'diaperOpen':
      updated.diaperOpen = false;
      break;
    case 'plasticPantsOn':
      updated.plasticPantsOn = false;
      break;
    case 'onesieOn':
      updated.onesieOn = false;
      break;
    case 'buttPlugOn':
      updated.buttPlugOn = false;
      break;
    case 'cloth_top':
    case 'cloth_bra':
    case 'cloth_bottom':
    case 'cloth_underwear': {
      const nextClothes = (prev.clothesOn ?? []).filter((id) => id !== key);
      updated.clothesOn = nextClothes;
      updated.clothing =
        nextClothes.length === 0
          ? 'nude'
          : nextClothes.length <= 2
          ? 'partial'
          : 'clothed';
      break;
    }
    case 'posture':
      updated.posture = 'free';
      break;
  }

  const nextStates: [PartnerSceneState, PartnerSceneState] =
    partnerIndex === 0
      ? [updated, session.partnerStates[1]]
      : [session.partnerStates[0], updated];

  return {
    ...session,
    partnerStates: nextStates,
  };
}

export function getAllowedFinaleCards(limits: SessionLimits): ActionCard[] {
  const strictlyAllowed = FINALE_CARDS.filter((c) => isCardAllowed(c, limits));
  if (strictlyAllowed.length > 0) return strictlyAllowed;

  const isCategoryAllowedForFinale = (c: ActionCard): boolean => {
    const c0 = limits.partnerComfort?.[0];
    const c1 = limits.partnerComfort?.[1];
    if (!c0 || !c1) return limits.enabledCategories[c.category];
    return c.mutualComfort
      ? Boolean(c0.enabledCategories[c.category] && c1.enabledCategories[c.category])
      : Boolean(c0.enabledCategories[c.category] || c1.enabledCategories[c.category]);
  };

  const nonBlocked = FINALE_CARDS.filter(
    (c) =>
      !limits.blockedCardIds.includes(c.id) &&
      !c.requiredItems?.some((id) => limits.availableItems[id] === false) &&
      isCategoryAllowedForFinale(c)
  );
  if (nonBlocked.length > 0) return nonBlocked;

  const safeFallback = FINALE_CARDS.filter(
    (c) =>
      c.category !== 'abdl' &&
      c.category !== 'anal' &&
      !limits.blockedCardIds.includes(c.id)
  );
  return safeFallback.length > 0 ? safeFallback : FINALE_CARDS;
}

export function getAllowedAftercareCards(limits: SessionLimits): ActionCard[] {
  const allAftercare = MARKET_CARDS.filter(
    (c) => c.category === 'aftercare' && c.intensity <= 3
  );
  const filtered = allAftercare.filter((c) => {
    if (limits.blockedCardIds.includes(c.id)) return false;
    if (
      c.requiredItems?.some((itemId) => limits.availableItems[itemId] === false)
    ) {
      return false;
    }
    return c.intensity <= limits.maxIntensity;
  });
  return filtered.length > 0 ? filtered : allAftercare;
}

const RECENT_FINALES_STORAGE_KEY = 'velvet_vault_recent_finales_v1';

export function getRecentFinaleIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_FINALES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export function recordRecentFinaleId(finaleId: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const prev = getRecentFinaleIds().filter((id) => id !== finaleId);
    const next = [finaleId, ...prev].slice(0, 5);
    window.localStorage.setItem(
      RECENT_FINALES_STORAGE_KEY,
      JSON.stringify(next)
    );
  } catch {
    // Ignore storage issues safely
  }
}

export function selectBestFinaleCard(
  limits: SessionLimits,
  playHistoryTags: string[],
  recIndex: 0 | 1 = 1
): ActionCard {
  const allAllowed = getAllowedFinaleCards(limits);
  const recentIds = getRecentFinaleIds();
  const nonRecent = allAllowed.filter((c) => !recentIds.includes(c.id));
  const lastOnlyExcluded =
    recentIds.length > 0
      ? allAllowed.filter((c) => c.id !== recentIds[0])
      : allAllowed;

  const candidates =
    nonRecent.length > 0
      ? nonRecent
      : lastOnlyExcluded.length > 0
      ? lastOnlyExcluded
      : allAllowed;

  const pref = limits.finalePreference ?? createDefaultFinalePreference();

  const scored = candidates.map((cand) => {
    const recPrefBoost = isCardAllowedForReceiver(cand, recIndex, limits).allowed
      ? 5
      : 0;
    const overlap = cand.tags.filter((t) => playHistoryTags.includes(t)).length;

    let prefBoost = 0;
    if (pref === 'both_together') {
      if (cand.mutualComfort) prefBoost += 10;
    } else if (pref === 'take_turns_both') {
      if (!cand.mutualComfort || cand.id === 'finale_alternating_climax') {
        prefBoost += 10;
      }
    }

    const score = prefBoost + recPrefBoost + overlap * 2 + cand.intensity;
    return { cand, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const bestScore = scored[0]?.score ?? 0;
  const topMatches = scored.filter((item) => item.score >= bestScore - 6);
  const pool =
    topMatches.length >= 2 ? topMatches : scored.slice(0, Math.min(3, scored.length));

  return pool[Math.floor(Math.random() * pool.length)].cand;
}

function makeChoiceFromCard(
  card: ActionCard,
  role: VaultChoiceRole,
  room: VaultRoomNode,
  hasDoubleLockpick: boolean
): VaultTurnChoice {
  const effectiveTier = role === 'safe_step' ? 1 : card.intensity;
  const dieFaces = getChoiceDieFaces(role, effectiveTier);
  const dieRangeLabel = getChoiceDieRangeLabel(role, effectiveTier);

  switch (role) {
    case 'room_match': {
      const avgSteps = card.intensity >= 3 ? 3 : 2;
      return {
        uid: nextUid('ch'),
        card,
        role,
        roleLabel: `Room Match · ${dieRangeLabel} · +2 Keys`,
        roleHint: hasDoubleLockpick
          ? `Matches ${room.name} (${room.bonusTag}) — rolls Tier ${effectiveTier} die (${dieRangeLabel} spaces), +2 Hold Keys, +1 Streak, & +1 Personal Key.`
          : `Matches ${room.name} (${room.bonusTag}) — rolls Tier ${effectiveTier} die (${dieRangeLabel} spaces), +2 Hold Keys & +1 Streak step.`,
        stepsForward: avgSteps,
        dieFaces,
        dieRangeLabel,
        holdKeys: 2,
        safeDraw: false,
        streakStepsGain: 1,
      };
    }
    case 'safe_step':
      return {
        uid: nextUid('ch'),
        card,
        role,
        roleLabel: `Steady Step · ${dieRangeLabel} · Safe`,
        roleHint: `Gentler pace — rolls Steady Step die (${dieRangeLabel} spaces) and adds +1 Hold Key with zero Alarms in the pouch.`,
        stepsForward: 1,
        dieFaces,
        dieRangeLabel,
        holdKeys: 1,
        safeDraw: true,
        streakStepsGain: 0,
      };
    case 'bold_push': {
      const avgSteps =
        card.intensity >= 3 ? 4 : card.intensity === 2 ? 3 : 2;
      const holdKeys = card.intensity >= 3 ? 3 : 2;
      const streakStepsGain = card.intensity >= 2 || card.durationSec >= 75 ? 2 : 1;
      return {
        uid: nextUid('ch'),
        card,
        role,
        roleLabel: `Bold Challenge · ${dieRangeLabel} · +${holdKeys} Keys`,
        roleHint: `Demanding Tier ${card.intensity} (${formatDuration(
          card.durationSec
        )}) challenge — rolls Tier ${effectiveTier} die (${dieRangeLabel} spaces), +${holdKeys} Hold Keys & +${streakStepsGain} Streak.`,
        stepsForward: avgSteps,
        dieFaces,
        dieRangeLabel,
        holdKeys,
        safeDraw: false,
        streakStepsGain,
      };
    }
  }
}

export function dealThreeVaultChoices(params: {
  limits: SessionLimits;
  room: VaultRoomNode;
  leadState: PartnerSceneState;
  recState: PartnerSceneState;
  receiverIndex: 0 | 1;
  playHistory: PlayedRecord[];
  relics: VaultRelicId[];
  activeTrap?: VaultTrap | null;
  excludeIds?: Set<string>;
}): VaultTurnChoice[] {
  const {
    limits,
    room,
    leadState,
    recState,
    receiverIndex,
    playHistory,
    relics,
    activeTrap,
    excludeIds,
  } = params;

  const prevTurnIds = new Set(excludeIds ?? []);
  const recentIds = new Set(
    playHistory.slice(-14).map((h) => h.card.id)
  );
  for (const id of prevTurnIds) recentIds.add(id);

  const recMaxTier =
    limits.partnerComfort[receiverIndex]?.maxIntensity ?? limits.maxIntensity;
  const roomTier = getRoomCardTier(room.stage, recMaxTier);

  const allAllowed = filterAllowedPlayableCards(limits);
  const receiverStrict = allAllowed.filter(
    (c) =>
      isCardAllowedForReceiver(c, receiverIndex, limits).allowed &&
      isCardCompatibleWithPartnerStates(c, leadState, recState, activeTrap).compatible
  );

  // Never fall back to allowClothingRemoval: true; if < 3 receiverStrict cards exist,
  // widen across allAllowed while strictly honoring active clothing, speech, blindfold & diaper states.
  const anyPartnerStrict = allAllowed.filter(
    (c) =>
      isCardCompatibleWithPartnerStates(c, leadState, recState, activeTrap).compatible
  );

  let rawPool =
    receiverStrict.length >= 3
      ? receiverStrict
      : anyPartnerStrict.length > 0
      ? anyPartnerStrict
      : allAllowed.filter((c) => {
          const eff = c.sceneEffects;
          if (!eff) return true;
          if ((recState.isMuted || recState.hasPacifier) && eff.requiresSpeechRec) return false;
          if ((leadState.isMuted || leadState.hasPacifier) && eff.requiresSpeechLead) return false;
          if (recState.blindfolded && eff.requiresSightRec) return false;
          if (leadState.blindfolded && eff.requiresSightLead) return false;
          return true;
        });

  if (rawPool.length === 0) rawPool = allAllowed;

  // Never deal cards from the Aftercare & Rekindle category during the main board game
  const nonAftercarePool = rawPool.filter((c) => c.category !== 'aftercare');
  const pool = nonAftercarePool.length > 0 ? nonAftercarePool : rawPool;
  const shuffledPool = shuffleArray(pool);

  const pickedIds = new Set<string>();
  const hasDoubleLockpick = relics.includes('double_lockpick');

  const pickBestFromList = (
    sourcePool: ActionCard[],
    predicate: (c: ActionCard) => boolean,
    sortMode: 'random' | 'gentler' | 'higher' | 'hardest' = 'random'
  ): ActionCard | undefined => {
    const freshMatches = sourcePool.filter(
      (c) => !pickedIds.has(c.id) && !recentIds.has(c.id) && predicate(c)
    );
    const nonRolloverMatches =
      freshMatches.length > 0
        ? freshMatches
        : sourcePool.filter(
            (c) =>
              !pickedIds.has(c.id) && !prevTurnIds.has(c.id) && predicate(c)
          );
    const matches =
      nonRolloverMatches.length > 0
        ? nonRolloverMatches
        : sourcePool.filter((c) => !pickedIds.has(c.id) && predicate(c));
    if (matches.length === 0) return undefined;
    if (sortMode === 'gentler') {
      matches.sort((a, b) => {
        if (a.intensity !== b.intensity) return a.intensity - b.intensity;
        const scoreA = a.climaxGain * 60 + a.durationSec;
        const scoreB = b.climaxGain * 60 + b.durationSec;
        return scoreA - scoreB;
      });
      const sliceSize = Math.min(3, matches.length);
      return matches[Math.floor(Math.random() * sliceSize)];
    }
    if (sortMode === 'higher' || sortMode === 'hardest') {
      matches.sort((a, b) => {
        if (b.intensity !== a.intensity) return b.intensity - a.intensity;
        if (sortMode === 'hardest' && b.durationSec !== a.durationSec) {
          return b.durationSec - a.durationSec;
        }
        return 0;
      });
      const topTier = matches[0].intensity;
      const topGroup = matches.filter((m) => m.intensity === topTier);
      const sliceSize =
        sortMode === 'hardest' ? Math.min(3, topGroup.length) : topGroup.length;
      return topGroup[Math.floor(Math.random() * sliceSize)];
    }
    return matches[0];
  };

  const pickBest = (
    predicate: (c: ActionCard) => boolean,
    sortMode: 'random' | 'gentler' | 'higher' | 'hardest' = 'random'
  ): ActionCard | undefined => pickBestFromList(shuffledPool, predicate, sortMode);

  const hasSpeechBlock =
    leadState.isMuted ||
    leadState.hasPacifier ||
    recState.isMuted ||
    recState.hasPacifier;

  const isNonVerbalPreferred = (c: ActionCard): boolean =>
    !c.sceneEffects?.requiresSpeechRec &&
    !c.sceneEffects?.requiresSpeechLead &&
    (c.category === 'connection' ||
      c.category === 'sensation' ||
      c.category === 'bondage' ||
      c.tags.includes('Sensory') ||
      c.tags.includes('Breath') ||
      c.tags.includes('Touch') ||
      c.tags.includes('Massage') ||
      c.tags.includes('Restraint') ||
      c.tags.includes('Kissing'));

  // 1. Room Match card — ALWAYS matches room.themeCategory
  const isNonClothingStateSafe = (c: ActionCard): boolean => {
    const eff = c.sceneEffects;
    if (!eff) return true;
    if (leadState.blindfolded && eff.requiresSightLead) return false;
    if ((leadState.isMuted || leadState.hasPacifier) && eff.requiresSpeechLead) return false;
    if (leadState.wristsBound !== 'none' && eff.requiresFreeHandsLead) return false;
    if ((recState.blindfolded || activeTrap?.id === 'trap_blindfold') && eff.requiresSightRec) {
      return false;
    }
    if ((recState.isMuted || recState.hasPacifier || activeTrap?.id === 'trap_silence') && eff.requiresSpeechRec) {
      return false;
    }
    if (activeTrap?.id === 'trap_eye_lock' && eff.setsBlindfold) return false;
    if (recState.wristsBound !== 'none' && eff.setsWrists) return false;
    if (
      eff.requiresFreeHandsRec &&
      (activeTrap?.id === 'trap_hands_off' ||
        recState.wristsBound === 'back' ||
        recState.wristsBound === 'overhead' ||
        recState.wristsBound === 'mitts')
    ) {
      return false;
    }
    if (recState.anklesBound && (eff.setsAnkles || eff.requiresMobilityRec)) return false;
    if (recState.blindfolded && eff.setsBlindfold) return false;
    if (recState.collared && eff.setsCollar) return false;
    if (recState.clampsOn && eff.setsClamps) return false;
    if (recState.buttPlugOn && eff.setsButtPlug) return false;
    if (eff.requiresButtPlug && !recState.buttPlugOn) return false;
    if (eff.requiresDiaper && !recState.diapered && !eff.allowsDynamicDiaperPutOn) return false;
    if (eff.requiresWetDiaper && (!recState.diapered || !recState.diaperWet)) return false;
    if (eff.requiresDryDiaper && recState.diaperWet) return false;
    if (eff.clearsDiaper && !eff.setsDiaper && !recState.diapered) return false;
    return true;
  };

  const pickThemeCardFrom = (source: ActionCard[]): ActionCard | undefined =>
    (hasSpeechBlock
      ? pickBestFromList(
          source,
          (c) =>
            c.category === room.themeCategory &&
            c.intensity === roomTier &&
            isNonVerbalPreferred(c),
          'random'
        )
      : undefined) ??
    pickBestFromList(
      source,
      (c) => c.category === room.themeCategory && c.intensity === roomTier,
      'random'
    ) ??
    pickBestFromList(
      source,
      (c) => c.category === room.themeCategory && c.intensity <= roomTier,
      'higher'
    ) ??
    pickBestFromList(
      source,
      (c) => c.category === room.themeCategory,
      'random'
    );

  const strictCompatibleAll = shuffleArray(
    allAllowed.filter(
      (c) =>
        c.category !== 'aftercare' &&
        isCardCompatibleWithPartnerStates(c, leadState, recState, activeTrap)
          .compatible
    )
  );
  const relaxedClothingReceiver = shuffleArray(
    allAllowed.filter(
      (c) =>
        c.category === room.themeCategory &&
        c.category !== 'aftercare' &&
        isCardAllowedForReceiver(c, receiverIndex, limits).allowed &&
        isNonClothingStateSafe(c)
    )
  );
  const relaxedClothingAny = shuffleArray(
    allAllowed.filter(
      (c) =>
        c.category === room.themeCategory &&
        c.category !== 'aftercare' &&
        isNonClothingStateSafe(c)
    )
  );
  const lastResortThemePool = shuffleArray(
    ALL_PLAYABLE_CARDS.filter(
      (c) =>
        c.category === room.themeCategory &&
        !limits.blockedCardIds.includes(c.id) &&
        !c.requiredItems?.some((itemId) => limits.availableItems[itemId] === false) &&
        isNonClothingStateSafe(c)
    )
  );
  const absoluteThemePool = shuffleArray(
    ALL_PLAYABLE_CARDS.filter(
      (c) =>
        c.category === room.themeCategory &&
        !limits.blockedCardIds.includes(c.id)
    )
  );

  const roomMatchCard =
    pickThemeCardFrom(shuffledPool) ??
    pickThemeCardFrom(strictCompatibleAll) ??
    pickThemeCardFrom(relaxedClothingReceiver) ??
    pickThemeCardFrom(relaxedClothingAny) ??
    pickThemeCardFrom(lastResortThemePool) ??
    pickThemeCardFrom(absoluteThemePool) ??
    pickBest((c) => c.intensity === roomTier, 'random') ??
    pickBest((c) => c.intensity <= roomTier, 'higher') ??
    pickBest(() => true, 'random');
  if (roomMatchCard) pickedIds.add(roomMatchCard.id);

  // 2. Steady Step (Safe Draw) — gentler / shorter prompt at roomTier
  const safeCard =
    (hasSpeechBlock
      ? pickBest(
          (c) =>
            c.intensity === roomTier &&
            isNonVerbalPreferred(c) &&
            (c.category === 'connection' ||
              c.category === 'sensation' ||
              c.tags.includes('Kissing') ||
              c.tags.includes('Sensory') ||
              c.tags.includes('Touch')),
          'gentler'
        ) ??
        pickBest((c) => c.intensity === roomTier && isNonVerbalPreferred(c), 'gentler')
      : undefined) ??
    pickBest(
      (c) =>
        c.intensity === roomTier &&
        (c.category === 'connection' ||
          c.category === 'sensation' ||
          c.tags.includes('Kissing') ||
          c.tags.includes('Sensory') ||
          c.tags.includes('Touch')),
      'gentler'
    ) ??
    pickBest((c) => c.intensity === roomTier, 'gentler') ??
    pickBest((c) => c.intensity <= roomTier, 'gentler') ??
    pickBest(() => true, 'gentler');
  if (safeCard) pickedIds.add(safeCard.id);

  // 3. Bold Challenge — demanding / longer prompt at roomTier in a contrasting category
  const boldCard =
    (hasSpeechBlock
      ? pickBest(
          (c) =>
            c.intensity === roomTier &&
            isNonVerbalPreferred(c) &&
            c.category !== roomMatchCard?.category &&
            c.category !== safeCard?.category,
          'hardest'
        )
      : undefined) ??
    pickBest(
      (c) =>
        c.intensity === roomTier &&
        c.category !== roomMatchCard?.category &&
        c.category !== safeCard?.category,
      'hardest'
    ) ??
    pickBest(
      (c) =>
        c.intensity === roomTier &&
        c.category !== roomMatchCard?.category,
      'hardest'
    ) ??
    pickBest((c) => c.intensity === roomTier, 'hardest') ??
    pickBest((c) => c.intensity <= roomTier, 'hardest') ??
    pickBest(() => true, 'hardest');
  if (boldCard) pickedIds.add(boldCard.id);

  const choices: VaultTurnChoice[] = [];
  if (roomMatchCard) {
    choices.push(
      makeChoiceFromCard(roomMatchCard, 'room_match', room, hasDoubleLockpick)
    );
  }
  if (safeCard) {
    choices.push(
      makeChoiceFromCard(safeCard, 'safe_step', room, hasDoubleLockpick)
    );
  }
  if (boldCard) {
    choices.push(
      makeChoiceFromCard(boldCard, 'bold_push', room, hasDoubleLockpick)
    );
  }

  return choices;
}

export function createInitialSession(params: {
  partners: [PartnerProfile, PartnerProfile];
  pace: SessionPace;
  limits: SessionLimits;
  soundEnabled: boolean;
}): GameSession {
  const syncedLimits = syncLimitsSummary(params.limits);
  const vault = createBaseVaultState(syncedLimits, params.pace);
  const p0: PartnerProfile = {
    name: params.partners[0].name.trim() || 'Partner A',
    gender: params.partners[0].gender ?? 'male',
  };
  const p1: PartnerProfile = {
    name: params.partners[1].name.trim() || 'Partner B',
    gender: params.partners[1].gender ?? 'female',
  };
  const state0 = createDefaultPartnerState(syncedLimits, p0);
  const state1 = createDefaultPartnerState(syncedLimits, p1);
  const room = vault.nodes[vault.currentRoomId];

  const initialChoices = dealThreeVaultChoices({
    limits: syncedLimits,
    room,
    leadState: state0,
    recState: state1,
    receiverIndex: 1,
    playHistory: [],
    relics: vault.relics,
  });

  return {
    partners: [p0, p1],
    activePartnerIndex: 0,
    turn: 1,
    phase: 'WAGERS',
    pace: params.pace,
    partnerStates: [state0, state1],
    playHistory: [],
    finaleCard: null,
    limits: syncedLimits,
    vault: {
      ...vault,
      currentChoices: initialChoices,
      pendingGateUndress: null,
    },
    wagers: createDefaultSessionWagers(),
    soundEnabled: params.soundEnabled,
  };
}

export function selectVaultChoice(
  session: GameSession,
  choiceUid: string
): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'CHOOSE_CARD') return session;
  const chosen = vault.currentChoices.find((c) => c.uid === choiceUid);
  if (!chosen) return session;

  return {
    ...session,
    vault: {
      ...vault,
      turnStage: 'PERFORMING_CARD',
      activeChoice: chosen,
      lastDrawnToken: null,
      lastResolutionSummary: null,
      bustedThisTurn: false,
    },
  };
}

export function passVaultChoiceToSelect(session: GameSession): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'PERFORMING_CARD') return session;

  return {
    ...session,
    vault: {
      ...vault,
      turnStage: 'CHOOSE_CARD',
      activeChoice: null,
    },
  };
}

function getPartnerProgress(
  vault: VaultState,
  partnerIndex: 0 | 1
): PartnerVaultProgress {
  return vault.partnerProgress[partnerIndex];
}

function updatePartnerProgress(
  vault: VaultState,
  partnerIndex: 0 | 1,
  updater: (prev: PartnerVaultProgress) => PartnerVaultProgress
): [PartnerVaultProgress, PartnerVaultProgress] {
  const next0 =
    partnerIndex === 0
      ? updater(vault.partnerProgress[0])
      : vault.partnerProgress[0];
  const next1 =
    partnerIndex === 1
      ? updater(vault.partnerProgress[1])
      : vault.partnerProgress[1];
  return [next0, next1];
}

function deductActivePartnerKeys(
  vault: VaultState,
  partnerIndex: 0 | 1,
  cost: number
): { ok: boolean; nextPersonalKeys: number; nextUnbanked: number } {
  const progress = getPartnerProgress(vault, partnerIndex);
  const total = progress.keys + vault.unbankedKeys;
  if (total < cost) {
    return {
      ok: false,
      nextPersonalKeys: progress.keys,
      nextUnbanked: vault.unbankedKeys,
    };
  }

  let remaining = cost;
  let nextPersonalKeys = progress.keys;
  let nextUnbanked = vault.unbankedKeys;

  const fromPersonal = Math.min(nextPersonalKeys, remaining);
  nextPersonalKeys -= fromPersonal;
  remaining -= fromPersonal;

  if (remaining > 0) {
    nextUnbanked = Math.max(0, nextUnbanked - remaining);
  }

  return { ok: true, nextPersonalKeys, nextUnbanked };
}

export function swapSingleVaultChoice(
  session: GameSession,
  choiceUid: string
): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'CHOOSE_CARD') return session;

  const targetIndex = vault.currentChoices.findIndex((c) => c.uid === choiceUid);
  if (targetIndex === -1) return session;
  const targetChoice = vault.currentChoices[targetIndex];

  const leadIdx = session.activePartnerIndex;
  const leadProg = getPartnerProgress(vault, leadIdx);
  const room = vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const receiverIndex: 0 | 1 = leadIdx === 0 ? 1 : 0;
  const leadState = session.partnerStates[leadIdx];
  const recState = session.partnerStates[receiverIndex];

  const isTargetBlocked =
    !isCardAllowedForReceiver(
      targetChoice.card,
      receiverIndex,
      session.limits,
      session.partners
    ).allowed ||
    !isCardCompatibleWithPartnerStates(
      targetChoice.card,
      leadState,
      recState,
      vault.activeTrap
    ).compatible;

  let nextFreeSwaps = vault.freeSwapsLeftInTurn ?? 0;
  let nextPersonalKeys = leadProg.keys;
  let nextUnbanked = vault.unbankedKeys;
  let usedFreeSwap = false;

  if (!isTargetBlocked) {
    if (nextFreeSwaps > 0) {
      nextFreeSwaps -= 1;
      usedFreeSwap = true;
    } else {
      const paid = deductActivePartnerKeys(vault, leadIdx, 1);
      if (!paid.ok) return session;
      nextPersonalKeys = paid.nextPersonalKeys;
      nextUnbanked = paid.nextUnbanked;
    }
  }

  const excludeIds = new Set(vault.currentChoices.map((c) => c.card.id));
  const candidateDeals = dealThreeVaultChoices({
    limits: session.limits,
    room,
    leadState,
    recState,
    receiverIndex,
    playHistory: session.playHistory,
    relics: leadProg.relics,
    activeTrap: vault.activeTrap,
    excludeIds,
  });

  const replacement =
    candidateDeals.find((c) => c.role === targetChoice.role) ??
    candidateDeals[0];

  if (!replacement) return session;

  const nextChoices = vault.currentChoices.map((c, idx) =>
    idx === targetIndex ? replacement : c
  );

  return {
    ...session,
    vault: {
      ...vault,
      currentChoices: nextChoices,
      freeSwapsLeftInTurn: nextFreeSwaps,
      unbankedKeys: nextUnbanked,
      partnerProgress: updatePartnerProgress(vault, leadIdx, (p) => ({
        ...p,
        keys: nextPersonalKeys,
        unbankedKeys: nextUnbanked,
        freeSwapsLeft: nextFreeSwaps,
      })),
      lastBoardEvent: isTargetBlocked
        ? 'Replaced blocked card at no cost.'
        : usedFreeSwap
        ? 'Used your 1 Free Prompt Swap for this turn.'
        : 'Spent 1 Key to swap a prompt.',
    },
  };
}

export function dealFreshVaultChoices(session: GameSession): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'CHOOSE_CARD') return session;

  const leadIdx = session.activePartnerIndex;
  const leadProg = getPartnerProgress(vault, leadIdx);
  const room = vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const receiverIndex: 0 | 1 = leadIdx === 0 ? 1 : 0;
  const leadState = session.partnerStates[leadIdx];
  const recState = session.partnerStates[receiverIndex];

  const anyPlayable = vault.currentChoices.some(
    (c) =>
      isCardAllowedForReceiver(
        c.card,
        receiverIndex,
        session.limits,
        session.partners
      ).allowed &&
      isCardCompatibleWithPartnerStates(
        c.card,
        leadState,
        recState,
        vault.activeTrap
      ).compatible
  );

  let nextFreeSwaps = vault.freeSwapsLeftInTurn ?? 0;
  let nextPersonalKeys = leadProg.keys;
  let nextUnbanked = vault.unbankedKeys;
  let eventMsg = 'Safety re-deal: 0 playable cards were available.';

  if (anyPlayable) {
    const cost = nextFreeSwaps > 0 ? 1 : 2;
    const paid = deductActivePartnerKeys(vault, leadIdx, cost);
    if (!paid.ok) return session;
    nextPersonalKeys = paid.nextPersonalKeys;
    nextUnbanked = paid.nextUnbanked;
    nextFreeSwaps = 0;
    eventMsg = `Spent ${cost} Key${cost > 1 ? 's' : ''} to re-deal all 3 cards.`;
  }

  const excludeIds = new Set(vault.currentChoices.map((c) => c.card.id));

  const nextChoices = dealThreeVaultChoices({
    limits: session.limits,
    room,
    leadState,
    recState,
    receiverIndex,
    playHistory: session.playHistory,
    relics: leadProg.relics,
    activeTrap: vault.activeTrap,
    excludeIds,
  });

  return {
    ...session,
    vault: {
      ...vault,
      currentChoices: nextChoices,
      freeSwapsLeftInTurn: nextFreeSwaps,
      unbankedKeys: nextUnbanked,
      partnerProgress: updatePartnerProgress(vault, leadIdx, (p) => ({
        ...p,
        keys: nextPersonalKeys,
        unbankedKeys: nextUnbanked,
        freeSwapsLeft: nextFreeSwaps,
      })),
      lastBoardEvent: eventMsg,
    },
  };
}

function applyBoardMovement(params: {
  partnerIndex: 0 | 1;
  partnerName: string;
  startPosition: number;
  stepsToMove: number;
  room: VaultRoomNode;
  vault: VaultState;
  limits: SessionLimits;
  pace?: SessionPace;
  leadState?: PartnerSceneState;
  recState?: PartnerSceneState;
  nextPersonalKeys: number;
  nextStreakSteps: number;
  nextAlarms: number;
  nextFreeSwaps: number;
  nextTrap: VaultState['activeTrap'];
}): {
  nextPosition: number;
  triggeredBoardSpaces: string[];
  nextPersonalKeys: number;
  nextStreakSteps: number;
  nextAlarms: number;
  nextFreeSwaps: number;
  nextTrap: VaultState['activeTrap'];
  boardEvent: string | null;
} {
  const {
    partnerIndex,
    partnerName,
    startPosition,
    stepsToMove,
    room,
    vault,
    limits,
    pace = 'standard',
    leadState,
    recState,
  } = params;
  const board = sanitizeBoardConfig(limits.boardConfig, limits);
  const warmUpCurve = getWarmUpCurve(limits);
  const slot = board.rooms[room.id];
  const gateSpace = getRoomGatePosition(room.stage, pace, warmUpCurve);

  let nextPosition = Math.min(gateSpace, startPosition + stepsToMove);
  const triggered = [...(vault.triggeredBoardSpaces ?? [])];
  let nextPersonalKeys = params.nextPersonalKeys;
  let nextStreakSteps = params.nextStreakSteps;
  let nextAlarms = params.nextAlarms;
  let nextFreeSwaps = params.nextFreeSwaps;
  let nextTrap = params.nextTrap;
  const events: string[] = [];

  for (
    let globalSpace = startPosition + 1;
    globalSpace <= Math.min(gateSpace - 1, nextPosition);
    globalSpace++
  ) {
    const { localSpace } = resolveStepLocation(globalSpace, pace, warmUpCurve);
    const partnerSpaceKey = `${partnerIndex}:${room.id}:${localSpace}`;
    if (triggered.includes(partnerSpaceKey)) continue;
    triggered.push(partnerSpaceKey);

    const tileKind: BoardSpecialTileKind =
      slot?.specialTiles?.[localSpace] ?? 'none';
    if (tileKind === 'none') continue;

    const meta = SPECIAL_TILE_META[tileKind];
    if (tileKind === 'chest') {
      const chestClaimKey = `chest:${room.id}:${localSpace}`;
      if (!triggered.includes(chestClaimKey)) {
        triggered.push(chestClaimKey);
        nextPersonalKeys += 2;
        events.push(
          `${partnerName} claimed ${meta.label} (#${globalSpace}): +2 Personal Keys!`
        );
      } else {
        nextPersonalKeys += 1;
        events.push(
          `${partnerName} opened ${meta.label} (#${globalSpace}): +1 Personal Key!`
        );
      }
    } else if (tileKind === 'sanctuary') {
      if (nextAlarms > 0) {
        nextAlarms -= 1;
        events.push(
          `${meta.label} (#${globalSpace}): Cleared 1 Alarm!`
        );
      } else {
        nextPersonalKeys += 1;
        events.push(
          `${meta.label} (#${globalSpace}): +1 Calm Personal Key!`
        );
      }
    } else if (tileKind === 'swap_fountain') {
      nextFreeSwaps += 1;
      events.push(
        `${meta.label} (#${globalSpace}): +1 Free Prompt Swap!`
      );
    } else if (tileKind === 'spark') {
      nextStreakSteps += 1;
      const leapPos = Math.min(gateSpace, nextPosition + 1);
      const jumped = leapPos > nextPosition;
      nextPosition = leapPos;
      events.push(
        jumped
          ? `Passion Leap (#${globalSpace}): Jumped +1 extra space to #${nextPosition} & +1 Streak!`
          : `Passion Leap (#${globalSpace}): +1 Streak Step!`
      );
    } else if (tileKind === 'trap') {
      if (!nextTrap) {
        const picked = pickBoundarySafeTrap(limits, recState, leadState);
        nextTrap = {
          ...picked,
          bonusKeysOnClear: 2,
          description: picked.description.replace('+1 Hold Key', '+2 Hold Keys'),
        };
        events.push(
          `${meta.label} (#${globalSpace}): ${nextTrap.title} triggered (+2 Hold Keys on clear)!`
        );
      } else {
        nextPersonalKeys += 1;
        events.push(
          `${meta.label} (#${globalSpace}): +1 Personal Key!`
        );
      }
    }
  }

  if (nextPosition === gateSpace && startPosition < gateSpace) {
    events.push(
      `${partnerName} reached Room ${room.stage} Gate (#${gateSpace}) — Spend ${room.lockTarget} Keys to enter!`
    );
  }

  return {
    nextPosition,
    triggeredBoardSpaces: triggered,
    nextPersonalKeys,
    nextStreakSteps,
    nextAlarms,
    nextFreeSwaps,
    nextTrap,
    boardEvent: events.length > 0 ? events.join(' · ') : null,
  };
}

export function completeVaultAction(
  session: GameSession,
  opts?: { trapCleared?: boolean }
): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'PERFORMING_CARD' || !vault.activeChoice) {
    return session;
  }

  const choice = vault.activeChoice;
  const card = choice.card;
  const leadIdx = session.activePartnerIndex;
  const leadPartner = session.partners[leadIdx];
  const leadProg = getPartnerProgress(vault, leadIdx);
  const room = vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];

  // Update receiver scene state & auto-expire pre-existing mute / pacifier timers after turn completion
  const receiverIndex: 0 | 1 = leadIdx === 0 ? 1 : 0;
  const prevRecState = session.partnerStates[receiverIndex];
  const wasRecRestrainedBeforeCard = isPartnerRestrained(prevRecState);

  const tickTimed = (
    st: PartnerSceneState,
    skipMute: boolean,
    skipPacifier: boolean
  ): { next: PartnerSceneState; expiredNotes: string[] } => {
    const expiredNotes: string[] = [];
    let next = st;
    if (!skipMute && next.isMuted) {
      const rem = Math.max(0, (next.muteTurnsRemaining ?? 1) - 1);
      if (rem <= 0) {
        next = { ...next, isMuted: false, muteTurnsRemaining: 0 };
        expiredNotes.push('Mute rule lifted');
      } else {
        next = { ...next, muteTurnsRemaining: rem };
      }
    }
    if (!skipPacifier && next.hasPacifier) {
      const rem = Math.max(0, (next.pacifierTurnsRemaining ?? 1) - 1);
      if (rem <= 0) {
        next = { ...next, hasPacifier: false, pacifierTurnsRemaining: 0 };
        expiredNotes.push('Pacifier removed');
      } else {
        next = { ...next, pacifierTurnsRemaining: rem };
      }
    }
    return { next, expiredNotes };
  };

  const appliedReceiverState = applySceneEffectsToPartnerState(
    prevRecState,
    card.sceneEffects
  );
  const recTick = tickTimed(
    appliedReceiverState,
    Boolean(card.sceneEffects?.setsSilent && !card.sceneEffects?.clearsSilent),
    Boolean(card.sceneEffects?.setsPacifier && !card.sceneEffects?.clearsPacifier)
  );
  const leadTick = tickTimed(session.partnerStates[leadIdx], false, false);

  let updatedReceiverState = recTick.next;
  let autoUntiedNote: string | null = null;
  if (
    wasRecRestrainedBeforeCard &&
    (updatedReceiverState.wristsBound !== 'none' || updatedReceiverState.anklesBound)
  ) {
    updatedReceiverState = {
      ...updatedReceiverState,
      wristsBound: 'none',
      anklesBound: false,
      posture: 'free',
    };
    autoUntiedNote = `Untie ${session.partners[receiverIndex].name} — wrist/ankle restraints cleared`;
  }

  const updatedLeadState = leadTick.next;
  const nextPartnerStates: [PartnerSceneState, PartnerSceneState] =
    receiverIndex === 0
      ? [updatedReceiverState, updatedLeadState]
      : [updatedLeadState, updatedReceiverState];

  let nextUnbanked = vault.unbankedKeys + choice.holdKeys;
  let nextPersonalKeys = leadProg.keys;
  let bonusSteps = 0;
  const notes: string[] = [
    ...recTick.expiredNotes,
    ...leadTick.expiredNotes,
    ...(autoUntiedNote ? [autoUntiedNote] : []),
  ];
  const relicTriggers: TriggeredRelicNotice[] = [];
  let clearedTrapInfo: { title: string; bonusKeys: number } | null = null;

  const dieRollResult = rollChoiceMovementDie(choice.role, card.intensity);
  const dieLabel = dieRollResult.isSafeStep
    ? 'Steady Step Die'
    : `Tier ${dieRollResult.tier} Die`;

  notes.push(
    `Rolled ${dieRollResult.roll} (${dieLabel}: +${dieRollResult.roll} Space${
      dieRollResult.roll > 1 ? 's' : ''
    })`
  );
  notes.push(`+${choice.holdKeys} Hold Key${choice.holdKeys > 1 ? 's' : ''}`);

  if (
    choice.role === 'room_match' &&
    leadProg.relics.includes('double_lockpick')
  ) {
    nextPersonalKeys += 1;
    notes.push('+1 Personal Key (Master Lockpick)');
    relicTriggers.push({
      id: nextUid('relic'),
      relicId: 'double_lockpick',
      relicName: 'Master Lockpick',
      headline: '+1 Safe Personal Key Added!',
      detail:
        'Playing a Room Match card triggered Master Lockpick—added +1 Key straight to your safe purse.',
      tone: 'emerald',
    });
  }

  let nextTrap = vault.activeTrap;
  if (nextTrap) {
    if (opts?.trapCleared !== false) {
      nextUnbanked += nextTrap.bonusKeysOnClear;
      clearedTrapInfo = {
        title: nextTrap.title,
        bonusKeys: nextTrap.bonusKeysOnClear,
      };
      notes.push(
        `+${nextTrap.bonusKeysOnClear} Hold Key${
          nextTrap.bonusKeysOnClear > 1 ? 's' : ''
        } (Trap Cleared)`
      );
    } else {
      notes.push('Trap skipped (0 Bonus Keys)');
    }
    nextTrap = null;
  }

  const nextStreakCount = vault.streakCount + 1;
  let nextStreakSteps = vault.streakSteps + choice.streakStepsGain;
  let nextAlarms = vault.alarmsInStreak;

  // 1. Advance active partner's pawn along the 2D board path FIRST using Tier-weighted Die roll
  const moved = applyBoardMovement({
    partnerIndex: leadIdx,
    partnerName: leadPartner.name,
    startPosition: leadProg.position,
    stepsToMove: dieRollResult.roll,
    room,
    vault,
    limits: session.limits,
    pace: session.pace,
    leadState: session.partnerStates[leadIdx],
    recState: updatedReceiverState,
    nextPersonalKeys,
    nextStreakSteps,
    nextAlarms,
    nextFreeSwaps: vault.freeSwapsLeftInTurn ?? 1,
    nextTrap,
  });

  nextPersonalKeys = moved.nextPersonalKeys;
  nextStreakSteps = moved.nextStreakSteps;
  nextAlarms = moved.nextAlarms;
  nextTrap = moved.nextTrap;

  // 2. Pull 1 Mystery Token from the room pouch (refill if empty)
  let bag =
    vault.tokenBag.length > 0
      ? [...vault.tokenBag]
      : buildRoomTokenBag(room.stage);

  let drawnKind: VaultTokenKind;
  let drawnToken;
  if (choice.safeDraw) {
    const nonAlarmIdx = bag.findIndex((k) => k !== 'alarm');
    if (nonAlarmIdx !== -1) {
      drawnKind = bag.splice(nonAlarmIdx, 1)[0];
      drawnToken = describeToken(drawnKind, session.turn);
    } else {
      drawnKind = 'calm_breath';
      drawnToken = {
        id: `tok_shield_${session.turn}`,
        kind: 'calm_breath' as const,
        label: 'Shielded Draw (Steady Step)',
        detail:
          'Steady Step blocked an Alarm in the pouch and cleared 1 Alarm (or added +1 Hold Key).',
      };
    }
  } else {
    drawnKind = bag.shift()!;
    drawnToken = describeToken(drawnKind, session.turn);
  }
  if (bag.length === 0) {
    bag = buildRoomTokenBag(room.stage);
  }

  let nextShieldUsed = leadProg.shieldUsedInRoom;
  let busted = false;
  let finalPosition = moved.nextPosition;
  let finalTriggeredSpaces = moved.triggeredBoardSpaces;
  let finalFreeSwaps = moved.nextFreeSwaps;
  let finalBoardEvent = moved.boardEvent;

  if (drawnKind === 'key_surge') {
    nextUnbanked += 1;
  } else if (drawnKind === 'streak_spark') {
    nextStreakSteps += 1;
    bonusSteps += 1;
    drawnToken = {
      ...drawnToken,
      label: 'Passion Leap + Streak',
      detail: 'Advances +1 extra space along the board and climbs +1 Streak step!',
    };
  } else if (drawnKind === 'trap_wire') {
    if (!nextTrap) {
      nextTrap = pickBoundarySafeTrap(
        session.limits,
        updatedReceiverState,
        session.partnerStates[leadIdx]
      );
      drawnToken = {
        ...drawnToken,
        detail: `Snapped "${nextTrap.title}" onto your next card—complete it for +1 Bonus Hold Key.`,
      };
    } else {
      nextUnbanked += 1;
      drawnToken = {
        ...drawnToken,
        detail:
          'Trap Wire reinforced—kept active trap and added +1 Hold Key.',
      };
    }
  } else if (drawnKind === 'calm_breath') {
    if (nextAlarms > 0) {
      nextAlarms -= 1;
      drawnToken = {
        ...drawnToken,
        label: 'Calm Breath (Alarm Cleared)',
        detail: `Cleared 1 active Alarm down to ${nextAlarms}/${room.alarmLimit}!`,
      };
    } else {
      nextUnbanked += 1;
      drawnToken = {
        ...drawnToken,
        detail: 'No Alarms active—added +1 Hold Key to your pot instead!',
      };
    }
  } else if (drawnKind === 'alarm') {
    if (leadProg.relics.includes('velvet_glove') && !nextShieldUsed) {
      nextShieldUsed = true;
      nextUnbanked += 1;
      drawnToken = {
        ...drawnToken,
        label: 'Alarm Stopped (Velvet Glove)',
        detail:
          'Velvet Glove absorbed your first Alarm in this room and added +1 Hold Key instead!',
      };
      relicTriggers.push({
        id: nextUid('relic'),
        relicId: 'velvet_glove',
        relicName: 'Velvet Glove',
        headline: 'Alarm Stopped! (+1 Hold Key)',
        detail:
          'Velvet Glove blocked the first Alarm in this room and converted it into +1 Hold Key.',
        tone: 'gold',
      });
    } else {
      nextAlarms += 1;
      drawnToken = {
        ...drawnToken,
        detail:
          nextAlarms >= room.alarmLimit
            ? `Alarm hit ${nextAlarms}/${room.alarmLimit} — Streak Busted!`
            : `Alarms increased to ${nextAlarms}/${room.alarmLimit}. 1 more Alarm before banking will Bust!`,
      };
    }
  }

  // Apply bonus space movement if Passion Leap token was drawn
  if (bonusSteps > 0) {
    const extraMoved = applyBoardMovement({
      partnerIndex: leadIdx,
      partnerName: leadPartner.name,
      startPosition: finalPosition,
      stepsToMove: bonusSteps,
      room,
      vault: {
        ...vault,
        triggeredBoardSpaces: finalTriggeredSpaces,
      },
      limits: session.limits,
      pace: session.pace,
      leadState: session.partnerStates[leadIdx],
      recState: updatedReceiverState,
      nextPersonalKeys,
      nextStreakSteps,
      nextAlarms,
      nextFreeSwaps: finalFreeSwaps,
      nextTrap,
    });
    finalPosition = extraMoved.nextPosition;
    finalTriggeredSpaces = extraMoved.triggeredBoardSpaces;
    nextPersonalKeys = extraMoved.nextPersonalKeys;
    nextStreakSteps = extraMoved.nextStreakSteps;
    nextAlarms = extraMoved.nextAlarms;
    finalFreeSwaps = extraMoved.nextFreeSwaps;
    nextTrap = extraMoved.nextTrap;
    if (extraMoved.boardEvent) {
      finalBoardEvent = finalBoardEvent
        ? `${finalBoardEvent} · ${extraMoved.boardEvent}`
        : extraMoved.boardEvent;
    }
  }

  let finalStreakCount = nextStreakCount;
  // Check if Busted!
  if (nextAlarms >= room.alarmLimit) {
    busted = true;
    const hasSafeHaven = leadProg.relics.includes('safe_haven');
    const salvaged = hasSafeHaven
      ? Math.max(2, Math.ceil(nextUnbanked / 2))
      : 1;
    nextPersonalKeys += salvaged;
    nextUnbanked = 0;
    finalStreakCount = 0;
    nextStreakSteps = 0;
    nextAlarms = 0;
    if (!nextTrap) {
      nextTrap = pickBoundarySafeTrap(
        session.limits,
        updatedReceiverState,
        session.partnerStates[leadIdx]
      );
    }
    if (hasSafeHaven) {
      relicTriggers.push({
        id: nextUid('relic'),
        relicId: 'safe_haven',
        relicName: 'Velvet Insurance',
        headline: `Salvaged ${salvaged} Personal Keys!`,
        detail: `Velvet Insurance protected half your pot on Bust (+${salvaged} Keys instead of 1).`,
        tone: 'emerald',
      });
    }
    notes.push(
      `BUSTED on ${room.alarmLimit}/${room.alarmLimit} Alarms! Salvaged +${salvaged} Personal Key${
        salvaged > 1 ? 's' : ''
      }; ${nextTrap.title} sprang.`
    );
  }

  const nextHistory: PlayedRecord[] = [
    ...session.playHistory,
    {
      uid: nextUid('hist'),
      card,
      leadPartnerIndex: leadIdx,
      turn: session.turn,
      role: choice.role,
      keysEarned: choice.holdKeys,
      passed: false,
    },
  ];

  const lastMoveAnimation =
    finalPosition !== leadProg.position
      ? {
          partnerIndex: leadIdx,
          fromPosition: leadProg.position,
          toPosition: finalPosition,
          roomId: room.id,
          timestamp: Date.now(),
        }
      : null;

  const personalKeysGained = Math.max(0, nextPersonalKeys - leadProg.keys);

  const nextPartnerProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
    ...p,
    position: finalPosition,
    keys: nextPersonalKeys,
    totalKeysReceived: (p.totalKeysReceived ?? 0) + personalKeysGained,
    shieldUsedInRoom: nextShieldUsed,
    unbankedKeys: nextUnbanked,
    streakCount: finalStreakCount,
    streakSteps: nextStreakSteps,
    alarmsInStreak: nextAlarms,
    activeTrap: nextTrap,
    peekedToken: null,
    freeSwapsLeft: finalFreeSwaps,
  }));

  if (autoUntiedNote) {
    finalBoardEvent = finalBoardEvent
      ? `${finalBoardEvent} · ${autoUntiedNote}`
      : autoUntiedNote;
  }

  return {
    ...session,
    partnerStates: nextPartnerStates,
    playHistory: nextHistory,
    vault: {
      ...vault,
      currentRoomId: room.id,
      partnerProgress: nextPartnerProgress,
      turnStage: 'RESOLVE_TOKEN',
      activeChoice: null,
      roomKeysBanked: nextPersonalKeys,
      unbankedKeys: nextUnbanked,
      streakCount: finalStreakCount,
      streakSteps: nextStreakSteps,
      alarmsInStreak: nextAlarms,
      bustedThisTurn: busted,
      freeSwapsLeftInTurn: finalFreeSwaps,
      triggeredBoardSpaces: finalTriggeredSpaces,
      lastBoardEvent: finalBoardEvent,
      lastMoveAnimation,
      lastDieRoll: dieRollResult,
      lastRelicTriggers: relicTriggers,
      lastTrapCleared: clearedTrapInfo,
      tokenBag: bag,
      lastDrawnToken: drawnToken,
      lastResolutionSummary: notes.join(' · '),
      peekedToken: null,
      peekUsedInRoom: leadProg.peekUsedInRoom,
      shieldUsedInRoom: nextShieldUsed,
      activeTrap: nextTrap,
      pendingRestraintSkip: null,
    },
  };
}

function resolveNextTurnLeadIndex(
  session: GameSession,
  currentLeadIdx: 0 | 1,
  partnerStates: [PartnerSceneState, PartnerSceneState]
): {
  nextLeadIndex: 0 | 1;
  skippedRestrainedNote: string | null;
  pendingRestraintSkip: VaultState['pendingRestraintSkip'];
} {
  const candidateNextLead: 0 | 1 = currentLeadIdx === 0 ? 1 : 0;
  const candidateState = partnerStates[candidateNextLead];
  const candidateRestrained = isPartnerRestrained(candidateState);
  const currentRestrained = isPartnerRestrained(partnerStates[currentLeadIdx]);
  if (candidateRestrained && !currentRestrained) {
    const skippedName = session.partners[candidateNextLead].name;
    const actingName = session.partners[currentLeadIdx].name;
    const restraintReason =
      candidateState.wristsBound === 'mitts'
        ? 'bondage mitts'
        : candidateState.wristsBound !== 'none' && candidateState.anklesBound
        ? 'wrist & ankle restraints'
        : candidateState.wristsBound !== 'none'
        ? 'wrist restraints'
        : 'ankle restraints';
    return {
      nextLeadIndex: currentLeadIdx,
      skippedRestrainedNote: `${skippedName} is restrained — ${skippedName}’s turn is skipped so ${actingName} takes the next prompt (untie after).`,
      pendingRestraintSkip: {
        skippedPartnerIndex: candidateNextLead,
        skippedPartnerName: skippedName,
        actingPartnerName: actingName,
        restraintReason,
      },
    };
  }
  return {
    nextLeadIndex: candidateNextLead,
    skippedRestrainedNote: null,
    pendingRestraintSkip: null,
  };
}

export function bankVaultKeys(session: GameSession): GameSession {
  const vault = session.vault;
  if (vault.unbankedKeys <= 0) return session;
  const leadIdx = session.activePartnerIndex;
  const leadProg = getPartnerProgress(vault, leadIdx);
  const room = vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];

  const streakBonus = getStreakBonusKeys(vault.streakSteps);
  const potTotal = vault.unbankedKeys + streakBonus;
  const hasMasterKeychain = leadProg.relics.includes('master_keychain');
  const bigHaulThreshold = hasMasterKeychain
    ? BIG_HAUL_THRESHOLD - 1
    : BIG_HAUL_THRESHOLD;
  const isBigHaul = potTotal >= bigHaulThreshold;
  const bankedGain = potTotal + (isBigHaul ? 2 : 0);

  const relicTriggers: TriggeredRelicNotice[] = [];
  if (hasMasterKeychain && isBigHaul && potTotal < BIG_HAUL_THRESHOLD) {
    relicTriggers.push({
      id: nextUid('relic'),
      relicId: 'master_keychain',
      relicName: 'Master Keychain',
      headline: 'Early Big Haul Triggered! (+2 Bonus Keys)',
      detail: `Master Keychain lowered Big Haul to ${bigHaulThreshold}+ Pot Keys—added +2 Bonus Keys & 0 Alarms!`,
      tone: 'gold',
    });
  }

  let nextTokenBag =
    vault.tokenBag.length > 0
      ? [...vault.tokenBag]
      : buildRoomTokenBag(room.stage);

  // Small Banks add +1 Alarm into the pouch
  if (!isBigHaul) {
    nextTokenBag = shuffleArray([...nextTokenBag, 'alarm']);
  }

  const nextPersonalKeys = leadProg.keys + bankedGain;
  const nextPartnerProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
    ...p,
    keys: nextPersonalKeys,
    totalKeysReceived: (p.totalKeysReceived ?? 0) + bankedGain,
    unbankedKeys: 0,
    streakCount: 0,
    streakSteps: 0,
    alarmsInStreak: 0,
    freeSwapsLeft: 1,
    peekedToken: vault.peekedToken,
  }));

  // Alternate turns back-and-forth unless the rival is actively restrained (skip their turn so Lead acts once more)
  const { nextLeadIndex, skippedRestrainedNote, pendingRestraintSkip } =
    resolveNextTurnLeadIndex(session, leadIdx, session.partnerStates);
  const nextLeadProg = nextPartnerProgress[nextLeadIndex];
  const nextLeadRoom =
    vault.nodes[nextLeadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const nextReceiverIndex: 0 | 1 = nextLeadIndex === 0 ? 1 : 0;

  const prevChoiceIds = new Set([
    ...vault.currentChoices.map((c) => c.card.id),
    ...(vault.activeChoice ? [vault.activeChoice.card.id] : []),
  ]);

  const nextChoices = dealThreeVaultChoices({
    limits: session.limits,
    room: nextLeadRoom,
    leadState: session.partnerStates[nextLeadIndex],
    recState: session.partnerStates[nextReceiverIndex],
    receiverIndex: nextReceiverIndex,
    playHistory: session.playHistory,
    relics: nextLeadProg.relics,
    activeTrap: nextLeadProg.activeTrap,
    excludeIds: prevChoiceIds,
  });

  const leadPartner = session.partners[leadIdx];
  const bankMsg = `${leadPartner.name} banked +${bankedGain} Key${
    bankedGain > 1 ? 's' : ''
  }${isBigHaul ? ' (Big Haul!)' : ''}.`;

  return {
    ...session,
    activePartnerIndex: nextLeadIndex,
    turn: session.turn + 1,
    vault: {
      ...vault,
      currentRoomId: nextLeadRoom.id,
      partnerProgress: nextPartnerProgress,
      turnStage: 'CHOOSE_CARD',
      currentChoices: nextChoices,
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      bustedThisTurn: false,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      lastDieRoll: null,
      lastRelicTriggers: relicTriggers,
      lastTrapCleared: null,
      lastBoardEvent: skippedRestrainedNote
        ? `${bankMsg} · ${skippedRestrainedNote}`
        : bankMsg,
      tokenBag: nextTokenBag,
      lastDrawnToken: null,
      lastResolutionSummary: null,
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingRestraintSkip,
    },
  };
}

export function pushVaultDeeper(session: GameSession): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'RESOLVE_TOKEN') return session;

  const leadIdx = session.activePartnerIndex;
  const bonusSwaps = vault.bustedThisTurn
    ? 0
    : Math.max(0, (vault.freeSwapsLeftInTurn ?? 1) - 1);

  // Save active partner's preserved pot, streak, alarms, trap & peeked token before passing turn
  const nextPartnerProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
    ...p,
    unbankedKeys: vault.unbankedKeys,
    streakCount: vault.streakCount,
    streakSteps: vault.streakSteps,
    alarmsInStreak: vault.alarmsInStreak,
    activeTrap: vault.activeTrap,
    peekedToken: vault.peekedToken,
    freeSwapsLeft: 1 + bonusSwaps,
  }));

  // Alternate turns back-and-forth unless the rival is actively restrained
  const { nextLeadIndex, skippedRestrainedNote, pendingRestraintSkip } =
    resolveNextTurnLeadIndex(session, leadIdx, session.partnerStates);
  const nextLeadProg = nextPartnerProgress[nextLeadIndex];
  const nextLeadRoom =
    vault.nodes[nextLeadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const nextReceiverIndex: 0 | 1 = nextLeadIndex === 0 ? 1 : 0;

  const prevChoiceIds = new Set([
    ...vault.currentChoices.map((c) => c.card.id),
    ...(vault.activeChoice ? [vault.activeChoice.card.id] : []),
  ]);

  const nextChoices = dealThreeVaultChoices({
    limits: session.limits,
    room: nextLeadRoom,
    leadState: session.partnerStates[nextLeadIndex],
    recState: session.partnerStates[nextReceiverIndex],
    receiverIndex: nextReceiverIndex,
    playHistory: session.playHistory,
    relics: nextLeadProg.relics,
    activeTrap: nextLeadProg.activeTrap,
    excludeIds: prevChoiceIds,
  });

  return {
    ...session,
    activePartnerIndex: nextLeadIndex,
    turn: session.turn + 1,
    vault: {
      ...vault,
      currentRoomId: nextLeadRoom.id,
      partnerProgress: nextPartnerProgress,
      turnStage: 'CHOOSE_CARD',
      currentChoices: nextChoices,
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      bustedThisTurn: false,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      lastDieRoll: null,
      lastRelicTriggers: [],
      lastTrapCleared: null,
      lastBoardEvent: skippedRestrainedNote,
      lastDrawnToken: null,
      lastResolutionSummary: null,
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingRestraintSkip,
    },
  };
}

export function unlockVaultGate(session: GameSession): GameSession {
  const vault = session.vault;
  if (
    vault.turnStage !== 'CHOOSE_CARD' &&
    vault.turnStage !== 'RESOLVE_TOKEN'
  ) {
    return session;
  }

  const leadIdx = session.activePartnerIndex;
  const leadProg = getPartnerProgress(vault, leadIdx);
  const room = vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const warmUpCurve = getWarmUpCurve(session.limits);
  const gateSpace = getRoomGatePosition(room.stage, session.pace, warmUpCurve);

  if (leadProg.position < gateSpace) return session;

  // Spend Personal Keys first, then cover any gate shortfall from Unbanked Hold Keys
  // while leaving any remaining Hold Keys & Streak intact across the Room Gate.
  const availableKeys = leadProg.keys + vault.unbankedKeys;
  if (availableKeys < room.lockTarget) return session;

  const fromPersonal = Math.min(leadProg.keys, room.lockTarget);
  const remainingPersonalKeys = leadProg.keys - fromPersonal;
  const fromUnbanked = room.lockTarget - fromPersonal;
  const remainingUnbanked = Math.max(0, vault.unbankedKeys - fromUnbanked);

  const keepStreak = remainingUnbanked > 0;
  const nextStreakCount = keepStreak ? vault.streakCount : 0;
  const nextStreakSteps = keepStreak ? vault.streakSteps : 0;
  const nextAlarmsInStreak = keepStreak ? vault.alarmsInStreak : 0;

  const partnerCompleted = leadProg.completedRoomIds.includes(room.id)
    ? leadProg.completedRoomIds
    : [...leadProg.completedRoomIds, room.id];
  const globalCompleted = vault.completedRoomIds.includes(room.id)
    ? vault.completedRoomIds
    : [...vault.completedRoomIds, room.id];

  const nextPartnerProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
    ...p,
    keys: remainingPersonalKeys,
    totalKeysReceived: (p.totalKeysReceived ?? 0) + fromUnbanked,
    completedRoomIds: partnerCompleted,
    unbankedKeys: remainingUnbanked,
    streakCount: nextStreakCount,
    streakSteps: nextStreakSteps,
    alarmsInStreak: nextAlarmsInStreak,
    activeTrap: vault.activeTrap,
    freeSwapsLeft: Math.max(1, vault.freeSwapsLeftInTurn ?? p.freeSwapsLeft ?? 1),
  }));

  // Gate Unlock Clothing Removal: unlocker removes 1 remaining garment if dressed
  const gateRemovalOrder: ClothingItemId[] = [
    'cloth_top',
    'cloth_bottom',
    'cloth_bra',
    'cloth_underwear',
  ];
  const prevLeadState = session.partnerStates[leadIdx];
  const prevLeadClothes = prevLeadState.clothesOn ?? [];
  const removedGarmentId = gateRemovalOrder.find((id) =>
    prevLeadClothes.includes(id)
  );
  let nextPartnerStates = session.partnerStates;
  let pendingGateUndress: VaultState['pendingGateUndress'] = null;
  if (removedGarmentId) {
    const nextClothesOn = prevLeadClothes.filter((id) => id !== removedGarmentId);
    const updatedLeadState: PartnerSceneState = {
      ...prevLeadState,
      clothesOn: nextClothesOn,
      clothing:
        nextClothesOn.length === 0
          ? 'nude'
          : nextClothesOn.length <= 2
          ? 'partial'
          : 'clothed',
    };
    nextPartnerStates =
      leadIdx === 0
        ? [updatedLeadState, session.partnerStates[1]]
        : [session.partnerStates[0], updatedLeadState];
    pendingGateUndress = {
      partnerIndex: leadIdx,
      partnerName: session.partners[leadIdx].name,
      garmentId: removedGarmentId,
      garmentLabel: CLOTHING_ITEM_LABELS[removedGarmentId],
      roomName: room.name,
    };
  }

  const gateUndressEvent = pendingGateUndress
    ? `Gate Tribute: ${pendingGateUndress.partnerName} removes ${pendingGateUndress.garmentLabel}.`
    : vault.lastBoardEvent;

  if (room.nextRoomIds.length === 0) {
    const allPlayedTags = session.playHistory.flatMap((h) => h.card.tags);
    const receiverIndex: 0 | 1 = leadIdx === 0 ? 1 : 0;
    const chosenFinale = selectBestFinaleCard(
      session.limits,
      allPlayedTags,
      receiverIndex
    );
    recordRecentFinaleId(chosenFinale.id);

    const victory = computeVaultVictorySummary(
      {
        ...session,
        partnerStates: nextPartnerStates,
        vault: {
          ...vault,
          completedRoomIds: globalCompleted,
          partnerProgress: nextPartnerProgress,
          firstToFinishPartnerIndex: leadIdx,
          unbankedKeys: remainingUnbanked,
          bustedThisTurn: false,
        },
      },
      leadIdx
    );

    return {
      ...session,
      phase: 'FINALE_UNLOCKED',
      finaleCard: chosenFinale,
      partnerStates: nextPartnerStates,
      vault: {
        ...vault,
        completedRoomIds: globalCompleted,
        partnerProgress: nextPartnerProgress,
        firstToFinishPartnerIndex: leadIdx,
        winnerPartnerIndex: victory.winnerIndex,
        roomKeysBanked: remainingPersonalKeys,
        unbankedKeys: remainingUnbanked,
        streakCount: nextStreakCount,
        streakSteps: nextStreakSteps,
        alarmsInStreak: nextAlarmsInStreak,
        bustedThisTurn: false,
        lastBoardEvent: gateUndressEvent,
        lastMoveAnimation: null,
        lastDieRoll: null,
        activeTrap: null,
        pendingBreach: null,
        pendingGateUndress,
        pendingRestraintSkip: null,
      },
    };
  }

  return {
    ...session,
    partnerStates: nextPartnerStates,
    vault: {
      ...vault,
      completedRoomIds: globalCompleted,
      partnerProgress: nextPartnerProgress,
      turnStage: 'ROOM_BREACHED',
      roomKeysBanked: remainingPersonalKeys,
      unbankedKeys: remainingUnbanked,
      streakCount: nextStreakCount,
      streakSteps: nextStreakSteps,
      alarmsInStreak: nextAlarmsInStreak,
      bustedThisTurn: false,
      lastBoardEvent: gateUndressEvent,
      lastMoveAnimation: null,
      activeTrap: vault.activeTrap,
      lastDrawnToken: null,
      lastResolutionSummary: null,
      pendingBreach: {
        clearedRoomName: room.name,
        offeredRelicIds: offerRelicChoices(leadProg.relics),
        nextRoomIds: room.nextRoomIds,
      },
      pendingGateUndress,
    },
  };
}

export function dismissGateUndressNotice(session: GameSession): GameSession {
  if (!session.vault.pendingGateUndress) return session;
  return {
    ...session,
    vault: {
      ...session.vault,
      pendingGateUndress: null,
    },
  };
}

export function dismissRestraintSkipNotice(session: GameSession): GameSession {
  if (!session.vault.pendingRestraintSkip) return session;
  return {
    ...session,
    vault: {
      ...session.vault,
      pendingRestraintSkip: null,
    },
  };
}

export function peekVaultToken(session: GameSession): GameSession {
  const vault = session.vault;
  const leadIdx = session.activePartnerIndex;
  const leadProg = getPartnerProgress(vault, leadIdx);
  if (!leadProg.relics.includes('skeleton_key') || leadProg.peekUsedInRoom) {
    return session;
  }
  const room = vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const bag =
    vault.tokenBag.length > 0
      ? [...vault.tokenBag]
      : buildRoomTokenBag(room.stage);
  const peeked = describeToken(bag[0], session.turn + 99);

  return {
    ...session,
    vault: {
      ...vault,
      tokenBag: bag,
      peekedToken: peeked,
      peekUsedInRoom: true,
      partnerProgress: updatePartnerProgress(vault, leadIdx, (p) => ({
        ...p,
        peekUsedInRoom: true,
        peekedToken: peeked,
      })),
    },
  };
}

export function advanceVaultRoom(
  session: GameSession,
  nextRoomId: string,
  chosenRelicId?: VaultRelicId
): GameSession {
  const vault = session.vault;
  const nextRoom = vault.nodes[nextRoomId];
  if (!nextRoom) return session;

  const leadIdx = session.activePartnerIndex;
  const leadProg = getPartnerProgress(vault, leadIdx);
  const leadPartner = session.partners[leadIdx];

  const nextRelics: VaultRelicId[] =
    chosenRelicId && !leadProg.relics.includes(chosenRelicId)
      ? [...leadProg.relics, chosenRelicId]
      : [...leadProg.relics];

  const bonusStartingKey = nextRelics.includes('steady_pulse') ? 1 : 0;
  const relicTriggers: TriggeredRelicNotice[] = [];
  if (bonusStartingKey > 0) {
    relicTriggers.push({
      id: nextUid('relic'),
      relicId: 'steady_pulse',
      relicName: 'Steady Pulse',
      headline: '+1 Bonus Personal Key Added!',
      detail: `${leadPartner.name}'s Steady Pulse granted +1 Personal Key upon entering ${nextRoom.name}.`,
      tone: 'emerald',
    });
  }

  const nextPartnerProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
    ...p,
    unlockedStage: nextRoom.stage,
    currentRoomId: nextRoomId,
    keys: p.keys + bonusStartingKey,
    totalKeysReceived: (p.totalKeysReceived ?? 0) + bonusStartingKey,
    relics: nextRelics,
    peekUsedInRoom: false,
    shieldUsedInRoom: false,
    peekedToken: null,
    freeSwapsLeft: 1,
  }));

  // Hand the next turn to the rival partner (or skip if rival is actively restrained)
  const { nextLeadIndex, skippedRestrainedNote, pendingRestraintSkip } =
    resolveNextTurnLeadIndex(session, leadIdx, session.partnerStates);
  const nextLeadProg = nextPartnerProgress[nextLeadIndex];
  const nextLeadRoom =
    vault.nodes[nextLeadProg.currentRoomId] ?? vault.nodes[nextRoomId];
  const nextReceiverIndex: 0 | 1 = nextLeadIndex === 0 ? 1 : 0;

  const prevChoiceIds = new Set([
    ...vault.currentChoices.map((c) => c.card.id),
    ...(vault.activeChoice ? [vault.activeChoice.card.id] : []),
  ]);

  const nextChoices = dealThreeVaultChoices({
    limits: session.limits,
    room: nextLeadRoom,
    leadState: session.partnerStates[nextLeadIndex],
    recState: session.partnerStates[nextReceiverIndex],
    receiverIndex: nextReceiverIndex,
    playHistory: session.playHistory,
    relics: nextLeadProg.relics,
    activeTrap: nextLeadProg.activeTrap,
    excludeIds: prevChoiceIds,
  });

  const enterMsg = `${leadPartner.name} spent Keys and entered ${nextRoom.name}!`;

  return {
    ...session,
    activePartnerIndex: nextLeadIndex,
    turn: session.turn + 1,
    vault: {
      ...vault,
      currentRoomId: nextLeadRoom.id,
      partnerProgress: nextPartnerProgress,
      turnStage: 'CHOOSE_CARD',
      currentChoices: nextChoices,
      activeChoice: null,
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      bustedThisTurn: false,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      lastDieRoll: null,
      lastRelicTriggers: relicTriggers,
      lastTrapCleared: null,
      lastBoardEvent: skippedRestrainedNote
        ? `${enterMsg} · ${skippedRestrainedNote}`
        : enterMsg,
      tokenBag: buildRoomTokenBag(nextLeadRoom.stage),
      lastDrawnToken: null,
      lastResolutionSummary: null,
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingBreach: null,
      pendingRestraintSkip,
    },
  };
}

export function reconcileLimitsMidSession(
  session: GameSession,
  rawNewLimits: SessionLimits
): GameSession {
  const newLimits = syncLimitsSummary(rawNewLimits);
  const vault = session.vault;

  const rebuiltNodes = buildVaultMap(newLimits, session.pace);
  const mergedNodes: Record<string, VaultRoomNode> = { ...vault.nodes };
  for (const [id, node] of Object.entries(rebuiltNodes)) {
    const occupied = vault.partnerProgress.some((p) => p.currentRoomId === id);
    if (!vault.completedRoomIds.includes(id) && !occupied) {
      mergedNodes[id] = node;
    }
  }

  const leadProg = getPartnerProgress(vault, session.activePartnerIndex);
  const room = mergedNodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const receiverIndex: 0 | 1 = session.activePartnerIndex === 0 ? 1 : 0;

  const activeStillAllowed =
    vault.activeChoice && isCardAllowed(vault.activeChoice.card, newLimits)
      ? vault.activeChoice
      : null;

  const nextTurnStage =
    vault.turnStage === 'PERFORMING_CARD' && !activeStillAllowed
      ? 'CHOOSE_CARD'
      : vault.turnStage;

  const filterDisabledState = (state: PartnerSceneState): PartnerSceneState => {
    const nextClothesOn = (state.clothesOn ?? []).filter(
      (id) => newLimits.availableItems[id] !== false
    );
    const avail = newLimits.availableItems;
    const clearDiaper = avail.adult_diapers === false;
    return {
      ...state,
      wristsBound:
        state.wristsBound === 'mitts' && avail.bondage_mitts === false && avail.baby_mittens === false
          ? 'none'
          : state.wristsBound !== 'none' &&
            avail.wrist_cuffs === false &&
            avail.bondage_rope === false &&
            avail.silk_scarf === false
          ? 'none'
          : state.wristsBound,
      anklesBound:
        state.anklesBound &&
        avail.ankle_cuffs === false &&
        avail.bondage_rope === false &&
        avail.spreader_bar === false
          ? false
          : state.anklesBound,
      blindfolded: state.blindfolded && avail.blindfold === false ? false : state.blindfolded,
      collared: state.collared && avail.collar === false ? false : state.collared,
      clampsOn:
        state.clampsOn && avail.nipple_clamps === false && avail.clothespins === false
          ? false
          : state.clampsOn,
      hasPacifier:
        state.hasPacifier && avail.adult_pacifier === false ? false : state.hasPacifier,
      pacifierTurnsRemaining:
        avail.adult_pacifier === false ? 0 : state.pacifierTurnsRemaining,
      chestHarnessOn:
        state.chestHarnessOn && avail.chest_harness === false ? false : state.chestHarnessOn,
      buttPlugOn:
        state.buttPlugOn && avail.butt_plug === false ? false : state.buttPlugOn,
      diapered: clearDiaper ? null : state.diapered,
      diaperWet: clearDiaper ? false : state.diaperWet,
      diaperOpen: clearDiaper ? false : state.diaperOpen,
      plasticPantsOn:
        clearDiaper || avail.plastic_pants === false ? false : state.plasticPantsOn,
      onesieOn: state.onesieOn && avail.onesie === false ? false : state.onesieOn,
      clothesOn: nextClothesOn,
      clothing:
        nextClothesOn.length === 0
          ? 'nude'
          : nextClothesOn.length <= 2
          ? 'partial'
          : 'clothed',
    };
  };

  const nextPartnerStates: [PartnerSceneState, PartnerSceneState] = [
    filterDisabledState(session.partnerStates[0]),
    filterDisabledState(session.partnerStates[1]),
  ];

  const nextChoices = dealThreeVaultChoices({
    limits: newLimits,
    room,
    leadState: nextPartnerStates[session.activePartnerIndex],
    recState: nextPartnerStates[receiverIndex],
    receiverIndex,
    playHistory: session.playHistory,
    relics: leadProg.relics,
    activeTrap: vault.activeTrap,
  });

  return {
    ...session,
    partnerStates: nextPartnerStates,
    limits: newLimits,
    vault: {
      ...vault,
      nodes: mergedNodes,
      turnStage: nextTurnStage,
      activeChoice: activeStillAllowed,
      currentChoices: nextChoices,
    },
  };
}

export function switchVaultLead(session: GameSession): GameSession {
  const vault = session.vault;
  const prevLeadIndex = session.activePartnerIndex;
  const savedPartnerProgress = updatePartnerProgress(vault, prevLeadIndex, (p) => ({
    ...p,
    unbankedKeys: vault.unbankedKeys,
    streakCount: vault.streakCount,
    streakSteps: vault.streakSteps,
    alarmsInStreak: vault.alarmsInStreak,
    activeTrap: vault.activeTrap,
    peekedToken: vault.peekedToken,
    freeSwapsLeft: vault.freeSwapsLeftInTurn,
  }));

  const nextLeadIndex: 0 | 1 = prevLeadIndex === 0 ? 1 : 0;
  const nextLeadProg = savedPartnerProgress[nextLeadIndex];
  const nextRoom =
    vault.nodes[nextLeadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const nextReceiverIndex: 0 | 1 = nextLeadIndex === 0 ? 1 : 0;

  const prevChoiceIds = new Set([
    ...vault.currentChoices.map((c) => c.card.id),
    ...(vault.activeChoice ? [vault.activeChoice.card.id] : []),
  ]);

  const nextChoices =
    vault.turnStage !== 'ROOM_BREACHED'
      ? dealThreeVaultChoices({
          limits: session.limits,
          room: nextRoom,
          leadState: session.partnerStates[nextLeadIndex],
          recState: session.partnerStates[nextReceiverIndex],
          receiverIndex: nextReceiverIndex,
          playHistory: session.playHistory,
          relics: nextLeadProg.relics,
          activeTrap: nextLeadProg.activeTrap,
          excludeIds: prevChoiceIds,
        })
      : vault.currentChoices;

  return {
    ...session,
    activePartnerIndex: nextLeadIndex,
    vault: {
      ...vault,
      currentRoomId: nextRoom.id,
      partnerProgress: savedPartnerProgress,
      turnStage:
        vault.turnStage === 'ROOM_BREACHED' ? 'ROOM_BREACHED' : 'CHOOSE_CARD',
      activeChoice: null,
      currentChoices: nextChoices,
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingRestraintSkip: null,
    },
  };
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}

export function getCategoryLabel(catId: CategoryId): string {
  return CATEGORIES.find((c) => c.id === catId)?.label ?? catId;
}

export function getIntensityLabel(tier: IntensityTier): string {
  switch (tier) {
    case 1:
      return 'Tier 1';
    case 2:
      return 'Tier 2';
    case 3:
      return 'Tier 3';
    case 4:
      return 'Tier 4';
  }
}
