import {
  CATEGORIES,
  FINALE_CARDS,
  MAIN_CATEGORIES,
  MARKET_CARDS,
  STARTER_CARDS,
} from '../data/cards';
import {
  createDefaultFinalePreference,
  createDefaultPartnerComfort,
  createDefaultRoomMatchPreferences,
  isPartnerComfortableWithCard,
  SUB_THEMES,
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
  EquipId,
  GameSession,
  IntensityTier,
  PartnerProfile,
  PartnerSceneState,
  PartnerVaultProgress,
  PlayedRecord,
  SceneEffects,
  SessionLimits,
  SessionPace,
  SpecialTileLandingNotice,
  SubThemeId,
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
  BIG_HAUL_BONUS_KEYS,
  BIG_HAUL_THRESHOLD,
  buildRoomTokenBag,
  buildVaultMap,
  computeVaultVictorySummary,
  createBaseVaultState,
  createDefaultBoardConfig,
  describeToken,
  getChoiceDieFaces,
  getChoiceDieRangeLabel,
  getPartnerTotalKeysReceived,
  getRoomCardTier,
  getRoomGatePosition,
  getSlotBadgeText,
  getSlotHoldKeys,
  getStreakBonusKeys,
  getWarmUpCurve,
  offerRelicChoices,
  pickBoundarySafeTrap,
  resolveStepLocation,
  RESTRAINT_SKIP_PATIENCE_KEY,
  rollChoiceMovementDie,
  sanitizeBoardConfig,
  SPECIAL_TILE_META,
  VAULT_SLOT_MODIFIERS,
} from './vault';

export const PACE_TARGETS: Record<
  SessionPace,
  { label: string; summary: string; description: string }
> = {
  standard: {
    label: 'Standard Evening',
    summary: '22-Space Route',
    description:
      'Balanced 4-room route across 22 spaces; length varies with dice rolls and pacing.',
  },
  extended: {
    label: 'Slow Burn',
    summary: '34-Space Route',
    description:
      'Longer 4-room route across 34 spaces; length varies with dice rolls and pacing.',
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

export function getValidMatchCategoriesForPartner(
  comfort: SessionLimits['partnerComfort'][0],
  availableItems: Record<EquipId, boolean>,
  blockedCardIds: string[]
): CategoryId[] {
  const valid: CategoryId[] = [];
  for (const cat of MAIN_CATEGORIES) {
    if (!comfort?.enabledCategories?.[cat.id]) continue;
    const hasPlayable = ALL_PLAYABLE_CARDS.some(
      (c) =>
        c.category === cat.id &&
        !blockedCardIds.includes(c.id) &&
        hasRequiredItemsAvailable(c, availableItems) &&
        isPartnerComfortableWithCard(c, comfort)
    );
    if (hasPlayable) valid.push(cat.id);
  }
  return valid;
}

function sanitizePartnerMatchPreference(
  comfort: SessionLimits['partnerComfort'][0],
  availableItems: Record<EquipId, boolean>,
  blockedCardIds: string[],
  partnerIndex: 0 | 1
): SessionLimits['partnerComfort'][0] {
  const validCats = getValidMatchCategoriesForPartner(
    comfort,
    availableItems,
    blockedCardIds
  );
  const rawCat = comfort.preferredMatchCategory ?? null;
  const validCat =
    rawCat && rawCat !== 'aftercare' && validCats.includes(rawCat)
      ? rawCat
      : null;

  let validSub: SubThemeId | null = null;
  if (validCat && comfort.preferredSubThemeId) {
    const subDef = SUB_THEMES.find(
      (st) => st.id === comfort.preferredSubThemeId && st.category === validCat
    );
    if (subDef && comfort.enabledSubThemes[subDef.id] !== false) {
      const hasSubCard = ALL_PLAYABLE_CARDS.some(
        (c) =>
          c.category === validCat &&
          c.subThemes?.includes(subDef.id) &&
          !blockedCardIds.includes(c.id) &&
          hasRequiredItemsAvailable(c, availableItems) &&
          isPartnerComfortableWithCard(c, comfort)
      );
      if (hasSubCard) validSub = subDef.id;
    }
  }

  const baseRooms =
    comfort.roomMatchPreferences ??
    (validCat
      ? { 1: validCat, 2: validCat, 3: validCat, 4: validCat }
      : createDefaultRoomMatchPreferences(
          comfort.enabledCategories,
          partnerIndex
        ));
  const nextRooms: Record<IntensityTier, CategoryId | null> = {
    1: null,
    2: null,
    3: null,
    4: null,
  };
  for (const stage of [1, 2, 3, 4] as IntensityTier[]) {
    const roomCat = baseRooms[stage] ?? null;
    nextRooms[stage] =
      roomCat && roomCat !== 'aftercare' && validCats.includes(roomCat)
        ? roomCat
        : null;
  }

  return {
    ...comfort,
    preferredMatchCategory: validCat,
    preferredSubThemeId: validSub,
    roomMatchPreferences: nextRooms,
  };
}

export function syncLimitsSummary(limits: SessionLimits): SessionLimits {
  const avail = limits.availableItems;
  const blocked = limits.blockedCardIds ?? [];
  const c0 = sanitizePartnerMatchPreference(
    limits.partnerComfort[0],
    avail,
    blocked,
    0
  );
  const c1 = sanitizePartnerMatchPreference(
    limits.partnerComfort[1],
    avail,
    blocked,
    1
  );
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
    partnerComfort: [c0, c1],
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
      createDefaultPartnerComfort(enabledCategories, 3, 0),
      createDefaultPartnerComfort(enabledCategories, 3, 1),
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

export function hasRequiredItemsAvailable(
  card: ActionCard,
  availableItems: Record<EquipId, boolean>
): boolean {
  if (
    card.requiredItems &&
    card.requiredItems.some((itemId) => availableItems[itemId] === false)
  ) {
    return false;
  }
  if (
    card.requiredItemAlternatives &&
    card.requiredItemAlternatives.some(
      (group) =>
        group.length > 0 && group.every((itemId) => availableItems[itemId] === false)
    )
  ) {
    return false;
  }
  return true;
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
  if (!hasRequiredItemsAvailable(card, limits.availableItems)) {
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
  if (!hasRequiredItemsAvailable(card, limits.availableItems)) {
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
  options?: { allowClothingRemoval?: boolean; allowShirtRemoval?: boolean }
): { compatible: boolean; reason?: string; softClothingPrep?: boolean } {
  const eff = card.sceneEffects;
  if (!eff) return { compatible: true };

  let needsClothingPrep = false;

  const leadCoveredByAbdl = Boolean(
    leadState &&
      (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
  );
  const recCoveredByAbdl = Boolean(
    recState &&
      (recState.diapered || recState.onesieOn || recState.plasticPantsOn)
  );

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
      leadCoveredByAbdl &&
      eff.requiresExposedGenitalsLead &&
      (eff.requiresNoDiaper || eff.requiresNude)
    ) {
      return {
        compatible: false,
        reason: 'Lead is currently diapered or wearing a onesie',
      };
    }
    if (eff.requiresTopOffLead && !eff.requiresOverClothes) {
      const leadClothes = leadState.clothesOn ?? [];
      const hasLeadTop =
        leadClothes.includes('cloth_top') || leadClothes.includes('cloth_bra');
      if (hasLeadTop) {
        if (options?.allowClothingRemoval) {
          needsClothingPrep = true;
        } else {
          return {
            compatible: false,
            reason: 'Lead still has upper-body clothing on',
          };
        }
      }
    }
    if (eff.requiresExposedGenitalsLead) {
      const leadClothes = leadState.clothesOn ?? [];
      const hasLeadLower =
        leadClothes.includes('cloth_bottom') ||
        leadClothes.includes('cloth_underwear');
      if (hasLeadLower) {
        const canPrepLeadLower = Boolean(
          options?.allowClothingRemoval &&
            !eff.requiresNoDiaper &&
            !eff.requiresOverClothes &&
            !eff.adaptsOverDiaper &&
            !leadCoveredByAbdl
        );
        if (canPrepLeadLower) {
          needsClothingPrep = true;
        } else {
          return {
            compatible: false,
            reason: 'Lead still has lower-body clothing on',
          };
        }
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
  if (eff.requiresAnyClothesOn) {
    if (
      eff.removesClothes?.includes('cloth_top') &&
      !recClothes.includes('cloth_top') &&
      !recClothes.includes('cloth_bra')
    ) {
      return {
        compatible: false,
        reason: 'Upper-body clothing has already been removed',
      };
    }
    if (!recHasCoverLayer) {
      return {
        compatible: false,
        reason: 'Receiver is already completely undressed',
      };
    }
  }

  if (eff.requiresNude) {
    if (recCoveredByAbdl || leadCoveredByAbdl) {
      return {
        compatible: false,
        reason: 'Requires both partners to be completely undressed first',
      };
    }
    const leadClothesCount = leadState?.clothesOn?.length ?? 0;
    if (recClothes.length > 0 || leadClothesCount > 0) {
      const canPrepMutualNude = Boolean(
        options?.allowClothingRemoval &&
          !eff.requiresTopOn &&
          !eff.requiresBraOn &&
          !eff.requiresBottomOn &&
          !eff.requiresUnderwearOn &&
          !eff.requiresAnyClothesOn &&
          !eff.requiresOverClothes &&
          !eff.adaptsOverDiaper
      );
      if (canPrepMutualNude) {
        needsClothingPrep = true;
      } else {
        return {
          compatible: false,
          reason: 'Requires both partners to be completely undressed first',
        };
      }
    }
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

  // Layer-aware receiver clothing-layer checks (allow slipping off needed layers when allowClothingRemoval is enabled)
  const canPrepRecTop = Boolean(
    options?.allowClothingRemoval &&
      !eff.requiresTopOn &&
      !eff.requiresBraOn &&
      !eff.requiresAnyClothesOn &&
      !eff.requiresOverClothes
  );
  const canPrepRecShirt = Boolean(
    (options?.allowClothingRemoval || options?.allowShirtRemoval) &&
      !eff.requiresTopOn &&
      !eff.requiresAnyClothesOn &&
      !eff.requiresOverClothes
  );
  const canPrepRecBottom = Boolean(
    options?.allowClothingRemoval &&
      !eff.requiresBottomOn &&
      !eff.requiresAnyClothesOn &&
      !eff.requiresOverClothes &&
      !eff.adaptsOverDiaper &&
      !eff.requiresDiaper &&
      !eff.setsDiaper &&
      !eff.setsPlasticPants &&
      !eff.setsOnesie
  );
  const canPrepRecUnderwear = Boolean(
    canPrepRecBottom && !eff.requiresUnderwearOn && !recCoveredByAbdl
  );

  if (
    eff.requiresTopOff &&
    !eff.removesClothes?.includes('cloth_top') &&
    !eff.removesClothes?.includes('cloth_bra') &&
    (recClothes.includes('cloth_top') || recClothes.includes('cloth_bra'))
  ) {
    if (canPrepRecTop) {
      needsClothingPrep = true;
    } else {
      return {
        compatible: false,
        reason: 'Upper-body clothing is still on',
      };
    }
  } else if (
    eff.requiresShirtOff &&
    !eff.requiresTopOff &&
    !eff.removesClothes?.includes('cloth_top') &&
    recClothes.includes('cloth_top')
  ) {
    if (canPrepRecShirt) {
      needsClothingPrep = true;
    } else {
      return {
        compatible: false,
        reason: 'Shirt / Top is still on',
      };
    }
  }
  if (
    eff.requiresBottomOff &&
    !eff.removesClothes?.includes('cloth_bottom') &&
    recClothes.includes('cloth_bottom')
  ) {
    if (canPrepRecBottom) {
      needsClothingPrep = true;
    } else {
      return {
        compatible: false,
        reason: 'Pants / Skirt are still on',
      };
    }
  }
  if (
    eff.requiresUnderwearOff &&
    !eff.removesClothes?.includes('cloth_underwear') &&
    recClothes.includes('cloth_underwear')
  ) {
    if (canPrepRecUnderwear) {
      needsClothingPrep = true;
    } else {
      return {
        compatible: false,
        reason: 'Underwear is still on',
      };
    }
  }
  if (
    eff.requiresExposedGenitals &&
    !eff.removesClothes?.includes('cloth_bottom') &&
    !eff.removesClothes?.includes('cloth_underwear')
  ) {
    const needsBot = recClothes.includes('cloth_bottom');
    const needsUnd = !recCoveredByAbdl && recClothes.includes('cloth_underwear');
    if (needsBot || needsUnd) {
      if (
        (!needsBot || canPrepRecBottom) &&
        (!needsUnd || canPrepRecUnderwear)
      ) {
        needsClothingPrep = true;
      } else {
        return {
          compatible: false,
          reason: 'Lower-body clothing is still on',
        };
      }
    }
  }

  return needsClothingPrep
    ? { compatible: true, softClothingPrep: true }
    : { compatible: true };
}

export function isHardSceneConflict(compat: {
  compatible: boolean;
  softClothingPrep?: boolean;
}): boolean {
  return !compat.compatible && !compat.softClothingPrep;
}

export function applySceneEffectsToPartnerState(
  prev: PartnerSceneState,
  eff?: SceneEffects,
  options?: { preserveLowerClothes?: boolean }
): PartnerSceneState {
  if (!eff) return prev;
  const preserveLowerClothes = Boolean(options?.preserveLowerClothes);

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
  if (
    eff.setsClothing === 'nude' ||
    (eff.requiresNude &&
      !prev.diapered &&
      !prev.onesieOn &&
      !prev.plasticPantsOn)
  ) {
    nextClothesOn = [];
  } else if (
    !eff.requiresOverClothes &&
    !eff.setsDiaper &&
    !isDynamicDiaperPutOn
  ) {
    if (
      (eff.requiresTopOff || eff.requiresNude) &&
      !eff.requiresTopOn &&
      !eff.requiresBraOn &&
      !eff.removesClothes?.includes('cloth_top') &&
      !eff.removesClothes?.includes('cloth_bra')
    ) {
      nextClothesOn = nextClothesOn.filter(
        (id) => id !== 'cloth_top' && id !== 'cloth_bra'
      );
    } else if (
      eff.requiresShirtOff &&
      !eff.requiresTopOn &&
      !eff.removesClothes?.includes('cloth_top')
    ) {
      nextClothesOn = nextClothesOn.filter((id) => id !== 'cloth_top');
    }
    if (
      !preserveLowerClothes &&
      !eff.adaptsOverDiaper &&
      (eff.requiresBottomOff || eff.requiresExposedGenitals || eff.requiresNude) &&
      !eff.requiresBottomOn &&
      !eff.removesClothes?.includes('cloth_bottom')
    ) {
      nextClothesOn = nextClothesOn.filter((id) => id !== 'cloth_bottom');
    }
    if (
      !preserveLowerClothes &&
      !prev.diapered &&
      !eff.adaptsOverDiaper &&
      (eff.requiresUnderwearOff ||
        eff.requiresExposedGenitals ||
        eff.requiresNude) &&
      !eff.requiresUnderwearOn &&
      !eff.removesClothes?.includes('cloth_underwear')
    ) {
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

export interface ResolvedPlayerMatchPreference {
  ownerIndex: 0 | 1;
  ownerName: string;
  configuredCategory: CategoryId | null;
  configuredSubThemeId: SubThemeId | null;
  effectiveCategory: CategoryId | null;
  effectiveSubThemeId: SubThemeId | null;
  isAuto: boolean;
  fellBackFromCategory: CategoryId | null;
}

export function resolvePlayerMatchPreference(params: {
  limits: SessionLimits;
  receiverIndex: 0 | 1;
  roomStage?: IntensityTier;
  partners?: [PartnerProfile, PartnerProfile];
  leadState?: PartnerSceneState;
  recState?: PartnerSceneState;
  activeTrap?: VaultTrap | null;
  precomputedPools?: {
    strictPool: ActionCard[];
    prepPool: ActionCard[];
  };
}): ResolvedPlayerMatchPreference {
  const {
    limits,
    receiverIndex,
    roomStage = 1,
    partners,
    leadState,
    recState,
    activeTrap,
    precomputedPools,
  } = params;
  const recComfort = limits.partnerComfort[receiverIndex];
  const ownerName =
    partners?.[receiverIndex]?.name?.trim() ||
    (receiverIndex === 0 ? 'Partner A' : 'Partner B');

  const rawConfiguredCat = recComfort?.roomMatchPreferences
    ? recComfort.roomMatchPreferences[roomStage] ?? null
    : recComfort?.preferredMatchCategory ?? null;
  const configuredCategory: CategoryId | null =
    rawConfiguredCat && rawConfiguredCat !== 'aftercare'
      ? rawConfiguredCat
      : null;
  const configuredSubThemeId: SubThemeId | null =
    configuredCategory && configuredCategory === recComfort?.preferredMatchCategory
      ? recComfort?.preferredSubThemeId ?? null
      : null;

  let strictPool: ActionCard[];
  let prepPool: ActionCard[];
  if (precomputedPools) {
    strictPool = precomputedPools.strictPool;
    prepPool = precomputedPools.prepPool;
  } else {
    const allAllowed = filterAllowedPlayableCards(limits);
    const receiverStrict: ActionCard[] = [];
    const anyPartnerStrict: ActionCard[] = [];
    const receiverPrep: ActionCard[] = [];
    const anyPartnerPrep: ActionCard[] = [];
    const allowClothRm = roomStage >= 2;

    for (const c of allAllowed) {
      if (c.category === 'aftercare') continue;
      const recOk = isCardAllowedForReceiver(c, receiverIndex, limits, partners).allowed;
      const strictCompat = isCardCompatibleWithPartnerStates(
        c,
        leadState,
        recState,
        activeTrap,
        { allowClothingRemoval: allowClothRm && c.intensity >= 2 }
      ).compatible;
      if (strictCompat) {
        anyPartnerStrict.push(c);
        if (recOk) receiverStrict.push(c);
      }
      const prepCompat = strictCompat
        ? true
        : isCardCompatibleWithPartnerStates(c, leadState, recState, activeTrap, {
            allowClothingRemoval: true,
          }).compatible;
      if (prepCompat) {
        anyPartnerPrep.push(c);
        if (recOk) receiverPrep.push(c);
      }
    }

    strictPool = receiverStrict.length > 0 ? receiverStrict : anyPartnerStrict;
    prepPool = receiverPrep.length > 0 ? receiverPrep : anyPartnerPrep;
  }

  if (configuredCategory) {
    const strictHasConfigured = strictPool.some(
      (c) => c.category === configuredCategory
    );
    const prepHasConfigured = prepPool.some(
      (c) => c.category === configuredCategory
    );
    if (strictHasConfigured || prepHasConfigured) {
      const checkPool = strictHasConfigured ? strictPool : prepPool;
      const hasSubCards =
        configuredSubThemeId !== null &&
        checkPool.some(
          (c) =>
            c.category === configuredCategory &&
            c.subThemes?.includes(configuredSubThemeId)
        );
      return {
        ownerIndex: receiverIndex,
        ownerName,
        configuredCategory,
        configuredSubThemeId,
        effectiveCategory: configuredCategory,
        effectiveSubThemeId: hasSubCards ? configuredSubThemeId : null,
        isAuto: false,
        fellBackFromCategory: null,
      };
    }

    const searchPool = strictPool.length > 0 ? strictPool : prepPool;
    const fallbackCat =
      MAIN_CATEGORIES.find(
        (cat) =>
          recComfort?.enabledCategories?.[cat.id] &&
          searchPool.some((c) => c.category === cat.id)
      )?.id ??
      MAIN_CATEGORIES.find((cat) =>
        searchPool.some((c) => c.category === cat.id)
      )?.id ??
      searchPool[0]?.category ??
      null;

    return {
      ownerIndex: receiverIndex,
      ownerName,
      configuredCategory,
      configuredSubThemeId,
      effectiveCategory: fallbackCat,
      effectiveSubThemeId: null,
      isAuto: false,
      fellBackFromCategory: configuredCategory,
    };
  }

  const autoSearchPool = strictPool.length > 0 ? strictPool : prepPool;
  const autoCat =
    MAIN_CATEGORIES.find(
      (cat) =>
        recComfort?.enabledCategories?.[cat.id] &&
        autoSearchPool.some((c) => c.category === cat.id)
    )?.id ??
    MAIN_CATEGORIES.find((cat) =>
      autoSearchPool.some((c) => c.category === cat.id)
    )?.id ??
    autoSearchPool[0]?.category ??
    null;

  return {
    ownerIndex: receiverIndex,
    ownerName,
    configuredCategory: null,
    configuredSubThemeId: null,
    effectiveCategory: autoCat,
    effectiveSubThemeId: null,
    isAuto: true,
    fellBackFromCategory: null,
  };
}

function makeChoiceFromCard(
  card: ActionCard,
  role: VaultChoiceRole,
  room: VaultRoomNode,
  hasDoubleLockpick: boolean,
  matchMeta?: {
    ownerName: string;
    isAuto: boolean;
    subThemeLabel?: string | null;
    fallbackReason?: string | null;
  },
  softClothingPrep?: boolean,
  previouslyShown?: boolean
): VaultTurnChoice {
  const effectiveTier = role === 'safe_step' ? 1 : card.intensity;
  const mod = VAULT_SLOT_MODIFIERS[role];
  const dieFaces = getChoiceDieFaces(role, effectiveTier);
  const dieRangeLabel = getChoiceDieRangeLabel(role, effectiveTier);
  const holdKeys = getSlotHoldKeys(role, effectiveTier);
  const slotDeltaBadge = getSlotBadgeText(role, effectiveTier);
  const extraAlarmRisk = mod.extraAlarmsOnDraw > 0;
  const prepFlag = softClothingPrep ? { softClothingPrep: true } : {};
  const shownFlag = previouslyShown ? { previouslyShown: true } : {};

  switch (role) {
    case 'room_match': {
      const avgSteps = Math.round(
        dieFaces.reduce((acc, f) => acc + f, 0) / dieFaces.length
      );
      const ownerName = matchMeta?.ownerName || 'Partner';
      const shortOwner =
        ownerName.length > 14 ? `${ownerName.slice(0, 13)}…` : ownerName;
      const catLabel = getCategoryLabel(card.category);
      const subSuffix = matchMeta?.subThemeLabel
        ? ` · ${matchMeta.subThemeLabel}`
        : '';
      const modeDesc = matchMeta?.isAuto
        ? `${ownerName}'s Room ${room.stage} auto match (${catLabel})`
        : `${ownerName}'s Room ${room.stage} pick (${catLabel}${subSuffix})`;

      return {
        uid: nextUid('ch'),
        card,
        role,
        roleLabel: `${shortOwner}'s Match`,
        roleHint: hasDoubleLockpick
          ? `Matches ${modeDesc} — moves ${dieRangeLabel} (Tier ${effectiveTier}), +${holdKeys} Hold Keys, +${mod.streakStepsGain} Streak, & +1 Safe Personal Key.`
          : `Matches ${modeDesc} — moves ${dieRangeLabel} (Tier ${effectiveTier}), +${holdKeys} Hold Keys & +${mod.streakStepsGain} Streak step.`,
        stepsForward: avgSteps,
        dieFaces,
        dieRangeLabel,
        holdKeys,
        safeDraw: mod.safeDraw,
        streakStepsGain: mod.streakStepsGain,
        slotDeltaBadge,
        extraAlarmRisk,
        matchOwnerName: ownerName,
        matchCategory: card.category,
        matchIsAuto: Boolean(matchMeta?.isAuto),
        matchRoomStage: room.stage,
        ...prepFlag,
        ...shownFlag,
        ...(matchMeta?.fallbackReason
          ? { roomMatchFallbackReason: matchMeta.fallbackReason }
          : {}),
      };
    }
    case 'safe_step':
      return {
        uid: nextUid('ch'),
        card,
        role,
        roleLabel: mod.shortName,
        roleHint: `Gentler pace — moves ${dieRangeLabel} and adds +${holdKeys} Hold Key with zero Alarms in the pouch.`,
        stepsForward: 1,
        dieFaces,
        dieRangeLabel,
        holdKeys,
        safeDraw: mod.safeDraw,
        streakStepsGain: mod.streakStepsGain,
        slotDeltaBadge,
        extraAlarmRisk,
        ...prepFlag,
        ...shownFlag,
      };
    case 'bold_push': {
      const avgSteps = Math.round(
        dieFaces.reduce((acc, f) => acc + f, 0) / dieFaces.length
      );
      return {
        uid: nextUid('ch'),
        card,
        role,
        roleLabel: mod.shortName,
        roleHint: `High-stakes Tier ${card.intensity} (${formatDuration(
          card.durationSec
        )}) challenge — moves ${dieRangeLabel} (Tier ${effectiveTier} +${mod.dieFaceBonus}), +${holdKeys} Hold Keys, +${mod.streakStepsGain} Streak, and adds +${mod.extraAlarmsOnDraw} extra Alarm risk into this pouch draw.`,
        stepsForward: avgSteps,
        dieFaces,
        dieRangeLabel,
        holdKeys,
        safeDraw: mod.safeDraw,
        streakStepsGain: mod.streakStepsGain,
        slotDeltaBadge,
        extraAlarmRisk,
        ...prepFlag,
        ...shownFlag,
      };
    }
  }
}

function getBlueprintKey(cardId: string): string {
  return cardId.replace(/_\d+$/, '');
}

function getOpeningStem(prompt: string): string {
  return prompt
    .toLowerCase()
    .split(/\s+/)
    .slice(0, 5)
    .join(' ');
}

function getTitleWords(title: string): string[] {
  return title
    .toLowerCase()
    .split(/[\s\-–—]+/)
    .filter((w) => w.length >= 3);
}

function appendRecentDealtIds(
  prev: string[] | undefined,
  choices: VaultTurnChoice[],
  extraIds?: Iterable<string>
): string[] {
  const incoming: string[] = [];
  if (extraIds) {
    for (const id of extraIds) {
      if (id) incoming.push(id);
    }
  }
  for (const ch of choices) {
    if (ch?.card?.id) incoming.push(ch.card.id);
  }
  const incomingSet = new Set(incoming);
  const kept = (prev ?? []).filter((id) => !incomingSet.has(id));
  const merged = [...kept, ...incoming];
  const deduped: string[] = [];
  const seen = new Set<string>();
  for (let i = merged.length - 1; i >= 0; i--) {
    const id = merged[i];
    if (!seen.has(id)) {
      seen.add(id);
      deduped.push(id);
    }
  }
  deduped.reverse();
  return deduped.slice(-36);
}

function appendShownCardIds(
  prev: string[] | undefined,
  choices: VaultTurnChoice[],
  extraIds?: Iterable<string>
): string[] {
  const incoming: string[] = [];
  if (extraIds) {
    for (const id of extraIds) {
      if (id) incoming.push(id);
    }
  }
  for (const ch of choices) {
    if (ch?.card?.id) incoming.push(ch.card.id);
  }
  const incomingSet = new Set(incoming);
  const kept = (prev ?? []).filter((id) => !incomingSet.has(id));
  const merged = [...kept, ...incoming];
  const deduped: string[] = [];
  const seen = new Set<string>();
  for (let i = merged.length - 1; i >= 0; i--) {
    const id = merged[i];
    if (!seen.has(id)) {
      seen.add(id);
      deduped.push(id);
    }
  }
  deduped.reverse();
  return deduped;
}

const CARD_BY_ID_MAP: Map<string, ActionCard> = (() => {
  const m = new Map<string, ActionCard>();
  for (const c of ALL_PLAYABLE_CARDS) m.set(c.id, c);
  return m;
})();

const CARD_META_MAP: Map<
  string,
  { blueprint: string; stem: string; titleWords: string[] }
> = (() => {
  const m = new Map<
    string,
    { blueprint: string; stem: string; titleWords: string[] }
  >();
  for (const c of ALL_PLAYABLE_CARDS) {
    m.set(c.id, {
      blueprint: getBlueprintKey(c.id),
      stem: getOpeningStem(c.prompt),
      titleWords: getTitleWords(c.title),
    });
  }
  return m;
})();

export function dealThreeVaultChoices(params: {
  limits: SessionLimits;
  room: VaultRoomNode;
  leadState: PartnerSceneState;
  recState: PartnerSceneState;
  receiverIndex: 0 | 1;
  playHistory: PlayedRecord[];
  relics: VaultRelicId[];
  partners?: [PartnerProfile, PartnerProfile];
  activeTrap?: VaultTrap | null;
  excludeIds?: Set<string>;
  recentDealtCardIds?: string[];
  shownCardIds?: string[];
}): VaultTurnChoice[] {
  const {
    limits,
    room,
    leadState,
    recState,
    receiverIndex,
    playHistory,
    relics,
    partners,
    activeTrap,
    excludeIds,
    recentDealtCardIds,
    shownCardIds,
  } = params;

  const prevTurnIds = new Set(excludeIds ?? []);
  const recentIds = new Set(
    playHistory.slice(-18).map((h) => h.card.id)
  );
  const dealtSlice = (recentDealtCardIds ?? []).slice(-30);
  for (const id of dealtSlice) recentIds.add(id);
  for (const id of prevTurnIds) recentIds.add(id);

  // Full-session seen card set & oldest-to-newest order so unseen cards are always dealt before any repeat
  const shownOrdered: string[] = [];
  const shownSet = new Set<string>();
  const addShownId = (id: string) => {
    if (!id || shownSet.has(id)) return;
    shownSet.add(id);
    shownOrdered.push(id);
  };
  for (const id of shownCardIds ?? []) addShownId(id);
  for (const h of playHistory) addShownId(h.card.id);
  for (const id of recentDealtCardIds ?? []) addShownId(id);
  for (const id of prevTurnIds) addShownId(id);

  const shownOrderRank = new Map<string, number>();
  shownOrdered.forEach((id, idx) => shownOrderRank.set(id, idx + 1));

  // Older-to-newer recency index for fallback cycling when a filtered pool is small
  const idRecencyRank = new Map<string, number>();
  let rankIdx = 1;
  for (const h of playHistory.slice(-18)) {
    idRecencyRank.set(h.card.id, rankIdx++);
  }
  for (const id of dealtSlice) {
    idRecencyRank.set(id, rankIdx++);
  }
  for (const id of prevTurnIds) {
    idRecencyRank.set(id, rankIdx + 20);
  }

  const getMeta = (c: ActionCard) =>
    CARD_META_MAP.get(c.id) ?? {
      blueprint: getBlueprintKey(c.id),
      stem: getOpeningStem(c.prompt),
      titleWords: getTitleWords(c.title),
    };

  const recentTitles = new Set<string>();
  const recentBlueprints = new Set<string>();
  const recentOpeningStems = new Set<string>();
  for (const h of playHistory.slice(-8)) {
    const meta = getMeta(h.card);
    recentTitles.add(h.card.title);
    recentBlueprints.add(meta.blueprint);
    recentOpeningStems.add(meta.stem);
  }
  for (const id of dealtSlice.slice(-10)) {
    const c = CARD_BY_ID_MAP.get(id);
    if (c) {
      const meta = getMeta(c);
      recentTitles.add(c.title);
      recentBlueprints.add(meta.blueprint);
      recentOpeningStems.add(meta.stem);
    }
  }
  for (const id of prevTurnIds) {
    const c = CARD_BY_ID_MAP.get(id);
    if (c) {
      const meta = getMeta(c);
      recentTitles.add(c.title);
      recentBlueprints.add(meta.blueprint);
      recentOpeningStems.add(meta.stem);
    }
  }

  const recMaxTier =
    limits.partnerComfort[receiverIndex]?.maxIntensity ?? limits.maxIntensity;
  const roomTier = getRoomCardTier(room.stage, recMaxTier);

  // Single-pass pool construction (eliminates 8× redundant catalog scans per turn)
  const allAllowed = filterAllowedPlayableCards(limits);
  const receiverStrict: ActionCard[] = [];
  const anyPartnerStrict: ActionCard[] = [];
  const receiverPrep: ActionCard[] = [];
  const anyPartnerPrep: ActionCard[] = [];

  for (const c of allAllowed) {
    const recOk = isCardAllowedForReceiver(c, receiverIndex, limits, partners).allowed;
    const strictCompat = isCardCompatibleWithPartnerStates(
      c,
      leadState,
      recState,
      activeTrap,
      { allowShirtRemoval: true }
    ).compatible;
    if (strictCompat) {
      anyPartnerStrict.push(c);
      if (recOk) receiverStrict.push(c);
    }
    const prepCompat = strictCompat
      ? true
      : isCardCompatibleWithPartnerStates(c, leadState, recState, activeTrap, {
          allowClothingRemoval: true,
          allowShirtRemoval: true,
        }).compatible;
    if (prepCompat) {
      anyPartnerPrep.push(c);
      if (recOk) receiverPrep.push(c);
    }
  }

  const rawPool =
    receiverStrict.length > 0 ? receiverStrict : anyPartnerStrict;

  // Never deal cards from the Aftercare & Rekindle category during the main board game
  const nonAftercarePool = rawPool.filter((c) => c.category !== 'aftercare');
  const pool = nonAftercarePool.length > 0 ? nonAftercarePool : rawPool;
  const shuffledPool = shuffleArray(pool);

  const rawPrepPool =
    receiverPrep.length > 0 ? receiverPrep : anyPartnerPrep;
  const nonAftercarePrepPool = rawPrepPool.filter(
    (c) => c.category !== 'aftercare'
  );
  const prepPool =
    nonAftercarePrepPool.length > 0 ? nonAftercarePrepPool : rawPrepPool;
  const shuffledPrepPool = shuffleArray(prepPool);

  const pickedIds = new Set<string>();
  const pickedTitles = new Set<string>();
  const pickedTitleWords = new Set<string>();
  const pickedBlueprints = new Set<string>();
  const pickedOpeningStems = new Set<string>();
  const hasDoubleLockpick = relics.includes('double_lockpick');

  const recordPicked = (card: ActionCard) => {
    const meta = getMeta(card);
    pickedIds.add(card.id);
    pickedTitles.add(card.title);
    for (const w of meta.titleWords) pickedTitleWords.add(w);
    pickedBlueprints.add(meta.blueprint);
    pickedOpeningStems.add(meta.stem);
  };

  const getDiversityPenalty = (card: ActionCard): number => {
    let penalty = 0;
    if (pickedTitles.has(card.title)) penalty += 1000;
    const meta = getMeta(card);
    if (pickedBlueprints.has(meta.blueprint)) penalty += 300;
    if (pickedOpeningStems.has(meta.stem)) penalty += 150;
    for (const w of meta.titleWords) {
      if (pickedTitleWords.has(w)) penalty += 80;
    }
    const rank = idRecencyRank.get(card.id) ?? 0;
    if (rank > 0) penalty += 200 + rank * 12;
    const shownRank = shownOrderRank.get(card.id) ?? 0;
    if (shownRank > 0) penalty += 100 + shownRank * 4;
    if (recentBlueprints.has(meta.blueprint)) penalty += 40;
    if (recentTitles.has(card.title)) penalty += 30;
    if (recentOpeningStems.has(meta.stem)) penalty += 20;
    return penalty;
  };

  const pickBestFromList = (
    sourcePool: ActionCard[],
    predicate: (c: ActionCard) => boolean,
    sortMode: 'random' | 'gentler' | 'higher' | 'hardest' = 'random',
    allowPrevTurn = false,
    requireUnseen = false
  ): ActionCard | undefined => {
    const unseenMatches = sourcePool.filter(
      (c) =>
        !pickedIds.has(c.id) &&
        !prevTurnIds.has(c.id) &&
        !shownSet.has(c.id) &&
        predicate(c)
    );
    if (requireUnseen && unseenMatches.length === 0) return undefined;
    const freshMatches =
      unseenMatches.length > 0
        ? unseenMatches
        : sourcePool.filter(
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
        : allowPrevTurn
        ? sourcePool.filter((c) => !pickedIds.has(c.id) && predicate(c))
        : [];
    if (matches.length === 0) return undefined;

    if (sortMode === 'gentler') {
      matches.sort((a, b) => {
        if (a.intensity !== b.intensity) return a.intensity - b.intensity;
        const scoreA = a.climaxGain * 60 + a.durationSec;
        const scoreB = b.climaxGain * 60 + b.durationSec;
        if (Math.abs(scoreA - scoreB) > 45) return scoreA - scoreB;
        const penDiff = getDiversityPenalty(a) - getDiversityPenalty(b);
        if (penDiff !== 0) return penDiff;
        return scoreA - scoreB;
      });
      const minInt = matches[0].intensity;
      const minPen = getDiversityPenalty(matches[0]);
      const slice = matches
        .filter((m) => m.intensity === minInt && getDiversityPenalty(m) <= minPen + 40)
        .slice(0, 3);
      return slice[Math.floor(Math.random() * slice.length)] ?? matches[0];
    }

    if (sortMode === 'higher' || sortMode === 'hardest') {
      matches.sort((a, b) => {
        if (b.intensity !== a.intensity) return b.intensity - a.intensity;
        const penDiff = getDiversityPenalty(a) - getDiversityPenalty(b);
        if (penDiff !== 0) return penDiff;
        if (sortMode === 'hardest' && b.durationSec !== a.durationSec) {
          return b.durationSec - a.durationSec;
        }
        return 0;
      });
      const topTier = matches[0].intensity;
      const topGroup = matches.filter((m) => m.intensity === topTier);
      const minPen = getDiversityPenalty(topGroup[0]);
      const cleanTop = topGroup.filter(
        (m) => getDiversityPenalty(m) <= minPen + 20
      );
      const sliceSize =
        sortMode === 'hardest' ? Math.min(3, cleanTop.length) : cleanTop.length;
      return cleanTop[Math.floor(Math.random() * sliceSize)] ?? topGroup[0];
    }

    let minPenalty = Infinity;
    for (const m of matches) {
      const p = getDiversityPenalty(m);
      if (p < minPenalty) minPenalty = p;
    }
    const cleanMatches = matches.filter(
      (m) => getDiversityPenalty(m) <= minPenalty + 15
    );
    return cleanMatches[Math.floor(Math.random() * cleanMatches.length)] ?? matches[0];
  };

  const pickBest = (
    predicate: (c: ActionCard) => boolean,
    sortMode: 'random' | 'gentler' | 'higher' | 'hardest' = 'random',
    allowPrevTurn = false,
    requireUnseen = false
  ): ActionCard | undefined =>
    pickBestFromList(shuffledPool, predicate, sortMode, allowPrevTurn, requireUnseen);

  const pickBestPrep = (
    predicate: (c: ActionCard) => boolean,
    sortMode: 'random' | 'gentler' | 'higher' | 'hardest' = 'random',
    allowPrevTurn = false,
    requireUnseen = false
  ): ActionCard | undefined =>
    pickBestFromList(shuffledPrepPool, predicate, sortMode, allowPrevTurn, requireUnseen);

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

  // 1. Player Match card — matches receiver partner's Room setting (Room 1–4)
  // while honoring scene, clothing, mute, blindfold, item & comfort constraints
  // (allowing clean slip-off clothing prep when needed so tight categories never deadlock).
  const matchPref = resolvePlayerMatchPreference({
    limits,
    receiverIndex,
    roomStage: room.stage,
    partners,
    leadState,
    recState,
    activeTrap,
    precomputedPools: {
      strictPool: pool,
      prepPool,
    },
  });
  const targetCategory = matchPref.effectiveCategory ?? room.themeCategory;
  const targetSubTheme = matchPref.effectiveSubThemeId;

  const preferPrepAtTier = roomTier >= 2;
  const pickPrimary = preferPrepAtTier ? pickBestPrep : pickBest;

  const pickCategoryCardFrom = (
    strictSource: ActionCard[],
    prepSource: ActionCard[],
    catId: CategoryId,
    subId: SubThemeId | null,
    allowPrevTurn: boolean,
    requireUnseen: boolean
  ): ActionCard | undefined => {
    const primarySource = preferPrepAtTier ? prepSource : strictSource;
    const matchesSub = (c: ActionCard) =>
      !subId || Boolean(c.subThemes?.includes(subId));
    if (subId) {
      const subHit =
        (hasSpeechBlock
          ? pickBestFromList(
              primarySource,
              (c) =>
                c.category === catId &&
                matchesSub(c) &&
                c.intensity === roomTier &&
                isNonVerbalPreferred(c),
              'random',
              allowPrevTurn,
              requireUnseen
            ) ??
            pickBestFromList(
              prepSource,
              (c) =>
                c.category === catId &&
                matchesSub(c) &&
                c.intensity === roomTier &&
                isNonVerbalPreferred(c),
              'random',
              allowPrevTurn,
              requireUnseen
            )
          : undefined) ??
        pickBestFromList(
          primarySource,
          (c) =>
            c.category === catId && matchesSub(c) && c.intensity === roomTier,
          'random',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          prepSource,
          (c) =>
            c.category === catId && matchesSub(c) && c.intensity === roomTier,
          'random',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          primarySource,
          (c) =>
            c.category === catId &&
            matchesSub(c) &&
            c.intensity >= 2 &&
            c.intensity <= roomTier,
          'higher',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          prepSource,
          (c) =>
            c.category === catId &&
            matchesSub(c) &&
            c.intensity >= 2 &&
            c.intensity <= roomTier,
          'higher',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          primarySource,
          (c) =>
            c.category === catId && matchesSub(c) && c.intensity <= roomTier,
          'higher',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          prepSource,
          (c) =>
            c.category === catId && matchesSub(c) && c.intensity <= roomTier,
          'higher',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          primarySource,
          (c) => c.category === catId && matchesSub(c),
          'random',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestFromList(
          prepSource,
          (c) => c.category === catId && matchesSub(c),
          'random',
          allowPrevTurn,
          requireUnseen
        );
      if (subHit) return subHit;
    }

    return (
      (hasSpeechBlock
        ? pickBestFromList(
            primarySource,
            (c) =>
              c.category === catId &&
              c.intensity === roomTier &&
              isNonVerbalPreferred(c),
            'random',
            allowPrevTurn,
            requireUnseen
          ) ??
          pickBestFromList(
            prepSource,
            (c) =>
              c.category === catId &&
              c.intensity === roomTier &&
              isNonVerbalPreferred(c),
            'random',
            allowPrevTurn,
            requireUnseen
          )
        : undefined) ??
      pickBestFromList(
        primarySource,
        (c) => c.category === catId && c.intensity === roomTier,
        'random',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        prepSource,
        (c) => c.category === catId && c.intensity === roomTier,
        'random',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        primarySource,
        (c) =>
          c.category === catId && c.intensity >= 2 && c.intensity <= roomTier,
        'higher',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        prepSource,
        (c) =>
          c.category === catId && c.intensity >= 2 && c.intensity <= roomTier,
        'higher',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        primarySource,
        (c) => c.category === catId && c.intensity <= roomTier,
        'higher',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        prepSource,
        (c) => c.category === catId && c.intensity <= roomTier,
        'higher',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        primarySource,
        (c) => c.category === catId,
        'random',
        allowPrevTurn,
        requireUnseen
      ) ??
      pickBestFromList(
        prepSource,
        (c) => c.category === catId,
        'random',
        allowPrevTurn,
        requireUnseen
      )
    );
  };

  const strictCompatibleAll = shuffledPool;
  const prepCompatibleAll = shuffledPrepPool;

  const pickMatchSlot = (
    allowPrevTurn: boolean,
    requireUnseen: boolean
  ): ActionCard | undefined =>
    pickCategoryCardFrom(
      shuffledPool,
      shuffledPrepPool,
      targetCategory,
      targetSubTheme,
      allowPrevTurn,
      requireUnseen
    ) ??
    pickCategoryCardFrom(
      strictCompatibleAll,
      prepCompatibleAll,
      targetCategory,
      targetSubTheme,
      allowPrevTurn,
      requireUnseen
    ) ??
    (hasSpeechBlock
      ? pickPrimary(
          (c) => c.intensity === roomTier && isNonVerbalPreferred(c),
          'random',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestPrep(
          (c) => c.intensity === roomTier && isNonVerbalPreferred(c),
          'random',
          allowPrevTurn,
          requireUnseen
        )
      : undefined) ??
    pickPrimary((c) => c.intensity === roomTier, 'random', allowPrevTurn, requireUnseen) ??
    pickBestPrep((c) => c.intensity === roomTier, 'random', allowPrevTurn, requireUnseen) ??
    pickPrimary((c) => c.intensity <= roomTier, 'higher', allowPrevTurn, requireUnseen) ??
    pickBestPrep((c) => c.intensity <= roomTier, 'higher', allowPrevTurn, requireUnseen) ??
    pickPrimary(() => true, 'random', allowPrevTurn, requireUnseen) ??
    pickBestPrep(() => true, 'random', allowPrevTurn, requireUnseen);

  const roomMatchCard =
    pickMatchSlot(false, true) ??
    pickMatchSlot(false, false) ??
    pickMatchSlot(true, false);

  let roomMatchFallbackReason: string | null = null;
  if (roomMatchCard) {
    recordPicked(roomMatchCard);
    const wantedCategory = matchPref.configuredCategory;
    const wantedSubId = matchPref.configuredSubThemeId;
    const wantedSubLabel = wantedSubId
      ? SUB_THEMES.find((st) => st.id === wantedSubId)?.label ?? null
      : null;

    if (wantedCategory && roomMatchCard.category !== wantedCategory) {
      roomMatchFallbackReason = `No ${getCategoryLabel(
        wantedCategory
      )} cards fit ${matchPref.ownerName}'s Room ${room.stage} active items, clothing/scene state, or comfort toggles right now—substituted ${getCategoryLabel(
        roomMatchCard.category
      )}.`;
    } else if (
      wantedSubId &&
      wantedSubLabel &&
      !roomMatchCard.subThemes?.includes(wantedSubId)
    ) {
      roomMatchFallbackReason = `No ${wantedSubLabel} cards fit active items or scene state in ${getCategoryLabel(
        roomMatchCard.category
      )}—broadened within ${getCategoryLabel(roomMatchCard.category)}.`;
    } else if (roomMatchCard.intensity < roomTier) {
      roomMatchFallbackReason = `No Tier ${roomTier} ${getCategoryLabel(
        roomMatchCard.category
      )} cards fit active items or scene state—dealt a Tier ${roomMatchCard.intensity} prompt instead.`;
    }
  }

  // 2. Steady Step (Safe Draw) — gentler / shorter prompt at roomTier, with prepPool enabled at Tier 2–4 so tight categories have full variety
  const pickSafeSlot = (
    allowPrevTurn: boolean,
    requireUnseen: boolean
  ): ActionCard | undefined =>
    (hasSpeechBlock
      ? pickPrimary(
          (c) =>
            c.intensity === roomTier &&
            isNonVerbalPreferred(c) &&
            (c.category === 'connection' ||
              c.category === 'sensation' ||
              c.tags.includes('Kissing') ||
              c.tags.includes('Sensory') ||
              c.tags.includes('Touch')),
          'gentler',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickPrimary(
          (c) => c.intensity === roomTier && isNonVerbalPreferred(c),
          'gentler',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestPrep(
          (c) => c.intensity === roomTier && isNonVerbalPreferred(c),
          'gentler',
          allowPrevTurn,
          requireUnseen
        )
      : undefined) ??
    pickPrimary(
      (c) =>
        c.intensity === roomTier &&
        (c.category === 'connection' ||
          c.category === 'sensation' ||
          c.tags.includes('Kissing') ||
          c.tags.includes('Sensory') ||
          c.tags.includes('Touch')),
      'gentler',
      allowPrevTurn,
      requireUnseen
    ) ??
    pickPrimary((c) => c.intensity === roomTier, 'gentler', allowPrevTurn, requireUnseen) ??
    pickBestPrep((c) => c.intensity === roomTier, 'gentler', allowPrevTurn, requireUnseen) ??
    pickPrimary((c) => c.intensity <= roomTier, 'gentler', allowPrevTurn, requireUnseen) ??
    pickBestPrep((c) => c.intensity <= roomTier, 'gentler', allowPrevTurn, requireUnseen) ??
    pickPrimary(() => true, 'gentler', allowPrevTurn, requireUnseen) ??
    pickBestPrep(() => true, 'gentler', allowPrevTurn, requireUnseen);

  const safeCard =
    pickSafeSlot(false, true) ??
    pickSafeSlot(false, false) ??
    pickSafeSlot(true, false);
  if (safeCard) recordPicked(safeCard);

  // 3. Bold Challenge — demanding / longer prompt in a contrasting category, with prepPool enabled at Tier 2–4
  const pickBoldSlot = (
    allowPrevTurn: boolean,
    requireUnseen: boolean
  ): ActionCard | undefined =>
    (hasSpeechBlock
      ? pickPrimary(
          (c) =>
            c.intensity === roomTier &&
            isNonVerbalPreferred(c) &&
            c.category !== roomMatchCard?.category &&
            c.category !== safeCard?.category,
          'hardest',
          allowPrevTurn,
          requireUnseen
        ) ??
        pickBestPrep(
          (c) =>
            c.intensity === roomTier &&
            isNonVerbalPreferred(c) &&
            c.category !== roomMatchCard?.category &&
            c.category !== safeCard?.category,
          'hardest',
          allowPrevTurn,
          requireUnseen
        )
      : undefined) ??
    pickPrimary(
      (c) =>
        c.intensity === roomTier &&
        c.category !== roomMatchCard?.category &&
        c.category !== safeCard?.category,
      'hardest',
      allowPrevTurn,
      requireUnseen
    ) ??
    pickBestPrep(
      (c) =>
        c.intensity === roomTier &&
        c.category !== roomMatchCard?.category &&
        c.category !== safeCard?.category,
      'hardest',
      allowPrevTurn,
      requireUnseen
    ) ??
    pickPrimary(
      (c) =>
        c.intensity === roomTier &&
        c.category !== roomMatchCard?.category,
      'hardest',
      allowPrevTurn,
      requireUnseen
    ) ??
    pickBestPrep(
      (c) =>
        c.intensity === roomTier &&
        c.category !== roomMatchCard?.category,
      'hardest',
      allowPrevTurn,
      requireUnseen
    ) ??
    pickPrimary((c) => c.intensity === roomTier, 'hardest', allowPrevTurn, requireUnseen) ??
    pickBestPrep((c) => c.intensity === roomTier, 'hardest', allowPrevTurn, requireUnseen) ??
    pickPrimary((c) => c.intensity <= roomTier, 'hardest', allowPrevTurn, requireUnseen) ??
    pickBestPrep((c) => c.intensity <= roomTier, 'hardest', allowPrevTurn, requireUnseen) ??
    pickPrimary(() => true, 'hardest', allowPrevTurn, requireUnseen) ??
    pickBestPrep(() => true, 'hardest', allowPrevTurn, requireUnseen);

  const boldCard =
    pickBoldSlot(false, true) ??
    pickBoldSlot(false, false) ??
    pickBoldSlot(true, false);
  if (boldCard) recordPicked(boldCard);

  const subThemeLabel =
    matchPref.effectiveSubThemeId &&
    roomMatchCard &&
    roomMatchCard.category === matchPref.effectiveCategory &&
    roomMatchCard.subThemes?.includes(matchPref.effectiveSubThemeId)
      ? SUB_THEMES.find((st) => st.id === matchPref.effectiveSubThemeId)?.label ??
        null
      : null;

  const needsSoftPrep = (card: ActionCard) =>
    !isCardCompatibleWithPartnerStates(card, leadState, recState, activeTrap, {
      allowClothingRemoval: false,
    }).compatible;

  const choices: VaultTurnChoice[] = [];
  if (roomMatchCard) {
    choices.push(
      makeChoiceFromCard(
        roomMatchCard,
        'room_match',
        room,
        hasDoubleLockpick,
        {
          ownerName: matchPref.ownerName,
          isAuto:
            matchPref.isAuto ||
            Boolean(
              matchPref.configuredCategory &&
                roomMatchCard.category !== matchPref.configuredCategory
            ),
          subThemeLabel,
          fallbackReason: roomMatchFallbackReason,
        },
        needsSoftPrep(roomMatchCard),
        shownSet.has(roomMatchCard.id)
      )
    );
  }
  if (safeCard) {
    choices.push(
      makeChoiceFromCard(
        safeCard,
        'safe_step',
        room,
        hasDoubleLockpick,
        undefined,
        needsSoftPrep(safeCard),
        shownSet.has(safeCard.id)
      )
    );
  }
  if (boldCard) {
    choices.push(
      makeChoiceFromCard(
        boldCard,
        'bold_push',
        room,
        hasDoubleLockpick,
        undefined,
        needsSoftPrep(boldCard),
        shownSet.has(boldCard.id)
      )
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
  const openingLeadIndex: 0 | 1 = Math.random() < 0.5 ? 0 : 1;
  const openingReceiverIndex: 0 | 1 = openingLeadIndex === 0 ? 1 : 0;
  const openingStates: [PartnerSceneState, PartnerSceneState] = [state0, state1];
  const partnersTuple: [PartnerProfile, PartnerProfile] = [p0, p1];

  const initialChoices = dealThreeVaultChoices({
    limits: syncedLimits,
    room,
    leadState: openingStates[openingLeadIndex],
    recState: openingStates[openingReceiverIndex],
    receiverIndex: openingReceiverIndex,
    playHistory: [],
    relics: vault.relics,
    partners: partnersTuple,
  });

  return {
    partners: partnersTuple,
    activePartnerIndex: openingLeadIndex,
    turn: 1,
    phase: 'WAGERS',
    pace: params.pace,
    partnerStates: openingStates,
    playHistory: [],
    finaleCard: null,
    limits: syncedLimits,
    vault: {
      ...vault,
      currentChoices: initialChoices,
      recentDealtCardIds: appendRecentDealtIds([], initialChoices),
      shownCardIds: appendShownCardIds([], initialChoices),
      pendingGateUndress: null,
      pendingPacifierNotice: null,
      lastBoardEvent: `${partnersTuple[openingLeadIndex].name} won the opening coin flip and takes Turn 1.`,
    },
    wagers: createDefaultSessionWagers(),
    soundEnabled: params.soundEnabled,
    startedAt: Date.now(),
  };
}

export function evaluateVaultChoiceStatus(
  choice: VaultTurnChoice,
  session: GameSession
): {
  comfortCheck: { allowed: boolean; reason?: string };
  compat: { compatible: boolean; reason?: string; softClothingPrep?: boolean };
  isBlocked: boolean;
  sceneConflict: boolean;
  isUnplayable: boolean;
} {
  const leadIdx = session.activePartnerIndex;
  const receiverIndex: 0 | 1 = leadIdx === 0 ? 1 : 0;
  const leadState = session.partnerStates[leadIdx];
  const recState = session.partnerStates[receiverIndex];
  const comfortCheck = isCardAllowedForReceiver(
    choice.card,
    receiverIndex,
    session.limits,
    session.partners
  );
  const compat = isCardCompatibleWithPartnerStates(
    choice.card,
    leadState,
    recState,
    session.vault.activeTrap,
    {
      allowClothingRemoval:
        Boolean(choice.softClothingPrep) || choice.card.intensity >= 2,
      allowShirtRemoval: true,
    }
  );
  const isBlocked = !comfortCheck.allowed;
  const sceneConflict = isHardSceneConflict(compat);
  return {
    comfortCheck,
    compat,
    isBlocked,
    sceneConflict,
    isUnplayable: isBlocked || sceneConflict,
  };
}

export function isVaultChoiceUnplayable(
  choice: VaultTurnChoice,
  session: GameSession
): boolean {
  return evaluateVaultChoiceStatus(choice, session).isUnplayable;
}

export function selectVaultChoice(
  session: GameSession,
  choiceUid: string
): GameSession {
  const vault = session.vault;
  if (vault.turnStage !== 'CHOOSE_CARD') return session;
  const chosen = vault.currentChoices.find((c) => c.uid === choiceUid);
  if (!chosen) return session;

  if (isVaultChoiceUnplayable(chosen, session)) return session;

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

  const isTargetBlocked = isVaultChoiceUnplayable(targetChoice, session);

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
    partners: session.partners,
    activeTrap: vault.activeTrap,
    excludeIds,
    recentDealtCardIds: vault.recentDealtCardIds,
    shownCardIds: vault.shownCardIds,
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
      recentDealtCardIds: appendRecentDealtIds(
        vault.recentDealtCardIds,
        nextChoices,
        [targetChoice.card.id]
      ),
      shownCardIds: appendShownCardIds(
        vault.shownCardIds,
        nextChoices,
        [targetChoice.card.id]
      ),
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
    (c) => !isVaultChoiceUnplayable(c, session)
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
    partners: session.partners,
    activeTrap: vault.activeTrap,
    excludeIds,
    recentDealtCardIds: vault.recentDealtCardIds,
    shownCardIds: vault.shownCardIds,
  });

  return {
    ...session,
    vault: {
      ...vault,
      currentChoices: nextChoices,
      recentDealtCardIds: appendRecentDealtIds(
        vault.recentDealtCardIds,
        nextChoices,
        excludeIds
      ),
      shownCardIds: appendShownCardIds(
        vault.shownCardIds,
        nextChoices,
        excludeIds
      ),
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
  specialTileEvents: SpecialTileLandingNotice[];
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
  const specialTileEvents: SpecialTileLandingNotice[] = [];
  const nowTs = Date.now();

  // Only trigger a special tile if the pawn actually LANDS on it (never when passing over it).
  if (nextPosition > startPosition && nextPosition < gateSpace) {
    const globalSpace = nextPosition;
    const { localSpace } = resolveStepLocation(globalSpace, pace, warmUpCurve);
    const partnerSpaceKey = `${partnerIndex}:${room.id}:${localSpace}`;
    const alreadyTriggered = triggered.includes(partnerSpaceKey);

    const tileKind: BoardSpecialTileKind =
      slot?.specialTiles?.[localSpace] ?? 'none';
    if (!alreadyTriggered && tileKind !== 'none') {
      triggered.push(partnerSpaceKey);

    const meta = SPECIAL_TILE_META[tileKind];
    if (tileKind === 'chest') {
      const chestClaimKey = `chest:${room.id}:${localSpace}`;
      const rivalIndex: 0 | 1 = partnerIndex === 0 ? 1 : 0;
      const rivalProg = vault.partnerProgress[rivalIndex];
      const selfProg = vault.partnerProgress[partnerIndex];
      const isTrailingOnBoardOrKeys =
        startPosition < rivalProg.position ||
        nextPersonalKeys < rivalProg.keys ||
        selfProg.completedRoomIds.length < rivalProg.completedRoomIds.length;
      if (!triggered.includes(chestClaimKey)) {
        triggered.push(chestClaimKey);
        nextPersonalKeys += 2;
        events.push(
          `${partnerName} claimed ${meta.label} (#${globalSpace}): +2 Personal Keys!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: '+2 Personal Keys',
          detailText: `${partnerName} was first to reach this cache and claimed +2 Personal Keys!`,
          timestamp: nowTs,
        });
      } else if (isTrailingOnBoardOrKeys) {
        nextPersonalKeys += 2;
        events.push(
          `${partnerName} opened ${meta.label} (#${globalSpace}) while trailing: +2 Personal Keys!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: '+2 Catch-Up Keys',
          detailText: `${partnerName} opened this cache while trailing and claimed +2 Personal Keys!`,
          timestamp: nowTs,
        });
      } else {
        nextPersonalKeys += 1;
        events.push(
          `${partnerName} opened ${meta.label} (#${globalSpace}): +1 Personal Key!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: '+1 Personal Key',
          detailText: `${partnerName} opened this cache and added +1 Personal Key.`,
          timestamp: nowTs,
        });
      }
    } else if (tileKind === 'sanctuary') {
      if (nextAlarms > 0) {
        nextAlarms -= 1;
        events.push(
          `${meta.label} (#${globalSpace}): Cleared 1 Alarm!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: 'Cleared 1 Alarm',
          detailText: `The haven calmed the room—1 active Alarm has been cleared for ${partnerName}.`,
          timestamp: nowTs,
        });
      } else {
        nextPersonalKeys += 1;
        events.push(
          `${meta.label} (#${globalSpace}): +1 Calm Personal Key!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: '+1 Calm Personal Key',
          detailText: `No active Alarms to clear—${partnerName} earned +1 safe Personal Key.`,
          timestamp: nowTs,
        });
      }
    } else if (tileKind === 'swap_fountain') {
      nextFreeSwaps += 1;
      events.push(
        `${meta.label} (#${globalSpace}): +1 Free Prompt Swap!`
      );
      specialTileEvents.push({
        id: nextUid('tile'),
        tileKind,
        globalSpace,
        label: meta.label,
        effectText: '+1 Free Prompt Swap',
        detailText: `${partnerName} gained an extra Free Prompt Swap for this turn.`,
        timestamp: nowTs,
      });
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
      specialTileEvents.push({
        id: nextUid('tile'),
        tileKind,
        globalSpace,
        label: meta.label,
        effectText: jumped
          ? `Jumped to #${nextPosition} & +1 Streak`
          : '+1 Streak Step',
        detailText: jumped
          ? `${partnerName} leaped +1 extra space forward toward the Gate and added +1 Streak Step!`
          : `${partnerName} added +1 Streak Step toward bonus Hold Keys.`,
        timestamp: nowTs,
      });
    } else if (tileKind === 'trap') {
      if (!nextTrap) {
        nextTrap = {
          id: 'trap_full_timer',
          title: 'Silk Cuffs Trap',
          description: 'Uses the full guide timer.',
          bonusKeysOnClear: 2,
          turnsRemaining: 1,
        };
        events.push(
          `${meta.label} (#${globalSpace}): uses the full guide timer (+2 Hold Keys on clear)!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: 'Uses the Full Guide Timer',
          detailText:
            'Your next card uses the full guide timer (+2 Bonus Hold Keys when cleared).',
          timestamp: nowTs,
        });
      } else {
        nextPersonalKeys += 1;
        events.push(
          `${meta.label} (#${globalSpace}): +1 Personal Key!`
        );
        specialTileEvents.push({
          id: nextUid('tile'),
          tileKind,
          globalSpace,
          label: meta.label,
          effectText: '+1 Personal Key',
          detailText: `A trap is already active, so ${partnerName} received +1 Personal Key instead.`,
          timestamp: nowTs,
        });
      }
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
    specialTileEvents,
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
  const hadPreExistingWrists = prevRecState.wristsBound !== 'none';
  const hadPreExistingAnkles = Boolean(prevRecState.anklesBound);
  const hadPreExistingBlindfold = Boolean(prevRecState.blindfolded);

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

  const isTier1TempLowerPullDown = Boolean(
    card.intensity === 1 &&
      !card.isFinale &&
      !card.sceneEffects?.requiresNude &&
      card.category !== 'abdl' &&
      !card.sceneEffects?.adaptsOverDiaper
  );

  const appliedReceiverState = applySceneEffectsToPartnerState(
    prevRecState,
    card.sceneEffects,
    { preserveLowerClothes: isTier1TempLowerPullDown }
  );
  const recTick = tickTimed(
    appliedReceiverState,
    Boolean(card.sceneEffects?.setsSilent && !card.sceneEffects?.clearsSilent),
    Boolean(card.sceneEffects?.setsPacifier && !card.sceneEffects?.clearsPacifier)
  );
  const leadTick = tickTimed(session.partnerStates[leadIdx], false, false);

  let updatedReceiverState = recTick.next;
  let autoUntiedNote: string | null = null;
  const clearPreWrists =
    hadPreExistingWrists &&
    !card.sceneEffects?.setsWrists &&
    updatedReceiverState.wristsBound !== 'none';
  const clearPreAnkles =
    hadPreExistingAnkles &&
    !card.sceneEffects?.setsAnkles &&
    updatedReceiverState.anklesBound;
  const clearPreBlindfold =
    hadPreExistingBlindfold &&
    !card.sceneEffects?.setsBlindfold &&
    updatedReceiverState.blindfolded;

  if (clearPreWrists || clearPreAnkles || clearPreBlindfold) {
    const nextWrists = clearPreWrists ? 'none' : updatedReceiverState.wristsBound;
    const nextAnkles = clearPreAnkles ? false : updatedReceiverState.anklesBound;
    const nextBlindfold = clearPreBlindfold ? false : updatedReceiverState.blindfolded;
    updatedReceiverState = {
      ...updatedReceiverState,
      wristsBound: nextWrists,
      anklesBound: nextAnkles,
      blindfolded: nextBlindfold,
      posture:
        nextWrists === 'none' && !nextAnkles
          ? 'free'
          : updatedReceiverState.posture,
    };
    const clearedParts = [
      clearPreWrists ? 'wrists' : null,
      clearPreAnkles ? 'ankles' : null,
      clearPreBlindfold ? 'blindfold' : null,
    ].filter(Boolean);
    autoUntiedNote = `Removed ${session.partners[receiverIndex].name}’s pre-existing ${clearedParts.join(
      ' & '
    )}`;
  }

  let updatedLeadState = leadTick.next;
  const leadCoveredAbdlNow = Boolean(
    updatedLeadState.diapered ||
      updatedLeadState.onesieOn ||
      updatedLeadState.plasticPantsOn
  );
  if (card.sceneEffects?.requiresNude && !leadCoveredAbdlNow) {
    if ((updatedLeadState.clothesOn?.length ?? 0) > 0) {
      updatedLeadState = {
        ...updatedLeadState,
        clothesOn: [],
        clothing: 'nude',
      };
    }
  } else {
    const prevLeadClothes = updatedLeadState.clothesOn ?? [];
    const stripLeadTop = Boolean(
      card.sceneEffects?.requiresTopOffLead && !card.sceneEffects?.requiresOverClothes
    );
    const stripLeadLower = Boolean(
      !isTier1TempLowerPullDown &&
        card.sceneEffects?.requiresExposedGenitalsLead &&
        !card.sceneEffects?.adaptsOverDiaper &&
        !card.sceneEffects?.requiresOverClothes
    );
    if (stripLeadTop || stripLeadLower) {
      const nextLeadClothes = prevLeadClothes.filter((id) => {
        if (stripLeadTop && (id === 'cloth_top' || id === 'cloth_bra')) return false;
        if (stripLeadLower && id === 'cloth_bottom') return false;
        if (stripLeadLower && id === 'cloth_underwear' && !updatedLeadState.diapered)
          return false;
        return true;
      });
      if (nextLeadClothes.length !== prevLeadClothes.length) {
        updatedLeadState = {
          ...updatedLeadState,
          clothesOn: nextLeadClothes,
          clothing:
            nextLeadClothes.length === 0
              ? 'nude'
              : nextLeadClothes.length <= 2
              ? 'partial'
              : 'clothed',
        };
      }
    }
  }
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
  const moveTierLabel = dieRollResult.isSafeStep
    ? 'Steady Step'
    : `Tier ${dieRollResult.tier}`;

  notes.push(
    `+${dieRollResult.roll} Space${
      dieRollResult.roll > 1 ? 's' : ''
    } (${moveTierLabel})`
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
        'Playing a Player Match card triggered Master Lockpick—added +1 Key straight to your safe purse.',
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
  const specialTileEvents: SpecialTileLandingNotice[] = [
    ...moved.specialTileEvents,
  ];

  // 2. Pull 1 Mystery Token from the room pouch (refill if empty)
  let bag =
    vault.tokenBag.length > 0
      ? [...vault.tokenBag]
      : buildRoomTokenBag(room.stage);

  const slotMod = VAULT_SLOT_MODIFIERS[choice.role];
  let drawnKind: VaultTokenKind;
  let drawnToken;
  let boldExtraAlarmTriggered = false;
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
  } else if (slotMod.extraAlarmsOnDraw > 0) {
    // Mix temporary Bold Challenge Alarm token(s) into this single draw without
    // permanently polluting the room's remaining bag.
    const extraCount = slotMod.extraAlarmsOnDraw;
    const totalSlots = bag.length + extraCount;
    const hitIdx = Math.floor(Math.random() * totalSlots);
    if (hitIdx < extraCount) {
      drawnKind = 'alarm';
      boldExtraAlarmTriggered = true;
      drawnToken = describeToken(drawnKind, session.turn);
    } else {
      drawnKind = bag.shift()!;
      drawnToken = describeToken(drawnKind, session.turn);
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
        label: boldExtraAlarmTriggered
          ? 'Alarm! (Bold Challenge Risk)'
          : drawnToken.label,
        detail:
          nextAlarms >= room.alarmLimit
            ? `Alarm hit ${nextAlarms}/${room.alarmLimit} — Streak Busted!`
            : boldExtraAlarmTriggered
            ? `Bold Challenge's extra Alarm risk triggered! Alarms rose to ${nextAlarms}/${room.alarmLimit}.`
            : `Alarms increased to ${nextAlarms}/${room.alarmLimit}. 1 more Alarm before banking will Bust!`,
      };
    }
  }

  // Apply bonus space movement if Passion Leap token was drawn (stored as a
  // separate post-token animation so the die landing -> bag draw -> extra leap play in order).
  const postTokenSpecialTileEvents: SpecialTileLandingNotice[] = [];
  const dieLandedPosition = moved.nextPosition;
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
    if (extraMoved.specialTileEvents.length > 0) {
      postTokenSpecialTileEvents.push(...extraMoved.specialTileEvents);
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

  const nowAnimTs = Date.now();
  const lastMoveAnimation =
    dieLandedPosition !== leadProg.position
      ? {
          partnerIndex: leadIdx,
          fromPosition: leadProg.position,
          toPosition: dieLandedPosition,
          roomId: room.id,
          timestamp: nowAnimTs,
        }
      : null;

  const postTokenMoveAnimation =
    bonusSteps > 0 && finalPosition !== dieLandedPosition
      ? {
          partnerIndex: leadIdx,
          fromPosition: dieLandedPosition,
          toPosition: finalPosition,
          roomId: room.id,
          timestamp: nowAnimTs + 1,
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
      lastSpecialTileEvents: specialTileEvents,
      postTokenSpecialTileEvents,
      lastMoveAnimation,
      postTokenMoveAnimation,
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
      pendingPacifierNotice: null,
    },
  };
}

function resolveNextTurnLeadIndex(
  session: GameSession,
  currentLeadIdx: 0 | 1,
  partnerStates: [PartnerSceneState, PartnerSceneState]
): {
  nextLeadIndex: 0 | 1;
  skippedPartnerIndex: 0 | 1 | null;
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
      skippedPartnerIndex: candidateNextLead,
      skippedRestrainedNote: `${skippedName} is restrained (+${RESTRAINT_SKIP_PATIENCE_KEY} Patience Key) — ${skippedName}’s turn is skipped so ${actingName} takes the next prompt (untie after).`,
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
    skippedPartnerIndex: null,
    skippedRestrainedNote: null,
    pendingRestraintSkip: null,
  };
}

function buildPendingPacifierNotice(
  session: GameSession,
  nextLeadIndex: 0 | 1,
  partnerStates: [PartnerSceneState, PartnerSceneState]
): VaultState['pendingPacifierNotice'] {
  const nextRecIndex: 0 | 1 = nextLeadIndex === 0 ? 1 : 0;
  const order: Array<0 | 1> = [nextLeadIndex, nextRecIndex];
  for (const idx of order) {
    const st = partnerStates[idx];
    if (st?.hasPacifier) {
      return {
        partnerIndex: idx,
        partnerName: session.partners[idx].name,
        turnsRemaining: Math.max(1, st.pacifierTurnsRemaining ?? 1),
      };
    }
  }
  return null;
}

function applyTurnTransitionSupport(params: {
  session: GameSession;
  partnerProgress: [PartnerVaultProgress, PartnerVaultProgress];
  nextLeadIndex: 0 | 1;
  skippedPartnerIndex: 0 | 1 | null;
}): {
  partnerProgress: [PartnerVaultProgress, PartnerVaultProgress];
  catchUpNote: string | null;
} {
  const { session, skippedPartnerIndex, nextLeadIndex } = params;
  let updatedProgress: [PartnerVaultProgress, PartnerVaultProgress] = [
    params.partnerProgress[0],
    params.partnerProgress[1],
  ];

  // 1. Patience offset when a restrained partner's turn is skipped
  if (skippedPartnerIndex !== null) {
    const sk = updatedProgress[skippedPartnerIndex];
    const patched: PartnerVaultProgress = {
      ...sk,
      keys: sk.keys + RESTRAINT_SKIP_PATIENCE_KEY,
      totalKeysReceived:
        (sk.totalKeysReceived ?? 0) + RESTRAINT_SKIP_PATIENCE_KEY,
    };
    updatedProgress =
      skippedPartnerIndex === 0
        ? [patched, updatedProgress[1]]
        : [updatedProgress[0], patched];
  }

  // 2. Trailing Catch-Up Support at turn start (when genuinely trailing behind)
  const rivalIndex: 0 | 1 = nextLeadIndex === 0 ? 1 : 0;
  const myProg = updatedProgress[nextLeadIndex];
  const rivalProg = updatedProgress[rivalIndex];
  const tempSession: GameSession = {
    ...session,
    vault: { ...session.vault, partnerProgress: updatedProgress },
  };
  const myTotalKeys = getPartnerTotalKeysReceived(tempSession, nextLeadIndex);
  const rivalTotalKeys = getPartnerTotalKeysReceived(tempSession, rivalIndex);

  const behindInRooms =
    myProg.completedRoomIds.length < rivalProg.completedRoomIds.length;
  const behindInKeys = rivalTotalKeys - myTotalKeys >= 3;
  const behindInPosition = rivalProg.position - myProg.position >= 2;

  const myRoom =
    session.vault.nodes[myProg.currentRoomId] ??
    session.vault.nodes[session.vault.currentRoomId];
  const myRoomGate = myRoom
    ? getRoomGatePosition(
        myRoom.stage,
        session.pace,
        getWarmUpCurve(session.limits)
      )
    : myProg.position;

  const addKey = behindInRooms || behindInKeys ? 1 : 0;
  // Never silently move a pawn forward before that player rolls.
  const addSpace = 0;

  let catchUpNote: string | null = null;
  if (addKey > 0 || addSpace > 0) {
    const boosted: PartnerVaultProgress = {
      ...myProg,
      keys: myProg.keys + addKey,
      totalKeysReceived: (myProg.totalKeysReceived ?? 0) + addKey,
      position: myProg.position + addSpace,
    };
    updatedProgress =
      nextLeadIndex === 0
        ? [boosted, updatedProgress[1]]
        : [updatedProgress[0], boosted];
    const parts: string[] = [];
    if (addKey > 0) parts.push('+1 Personal Key');
    if (addSpace > 0) parts.push('+1 Space');
    catchUpNote = `Catch-Up Surge for trailing ${session.partners[nextLeadIndex].name}: ${parts.join(' & ')}`;
  }

  return { partnerProgress: updatedProgress, catchUpNote };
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
  const bankedGain = potTotal + (isBigHaul ? BIG_HAUL_BONUS_KEYS : 0);

  const relicTriggers: TriggeredRelicNotice[] = [];
  if (hasMasterKeychain && isBigHaul && potTotal < BIG_HAUL_THRESHOLD) {
    relicTriggers.push({
      id: nextUid('relic'),
      relicId: 'master_keychain',
      relicName: 'Master Keychain',
      headline: `Early Big Haul Triggered! (+${BIG_HAUL_BONUS_KEYS} Bonus Keys)`,
      detail: `Master Keychain lowered Big Haul to ${bigHaulThreshold}+ Pot Keys—added +${BIG_HAUL_BONUS_KEYS} Bonus Keys & 0 Alarms!`,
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
  const bankedProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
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

  // Alternate turns back-and-forth unless the rival is actively restrained
  const {
    nextLeadIndex,
    skippedPartnerIndex,
    skippedRestrainedNote,
    pendingRestraintSkip,
  } = resolveNextTurnLeadIndex(session, leadIdx, session.partnerStates);

  const { partnerProgress: nextPartnerProgress, catchUpNote } =
    applyTurnTransitionSupport({
      session,
      partnerProgress: bankedProgress,
      nextLeadIndex,
      skippedPartnerIndex,
    });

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
    partners: session.partners,
    activeTrap: nextLeadProg.activeTrap,
    excludeIds: prevChoiceIds,
    recentDealtCardIds: vault.recentDealtCardIds,
    shownCardIds: vault.shownCardIds,
  });

  const leadPartner = session.partners[leadIdx];
  const bankMsg = `${leadPartner.name} banked +${bankedGain} Key${
    bankedGain > 1 ? 's' : ''
  }${isBigHaul ? ' (Big Haul!)' : ''}.`;
  const eventParts = [bankMsg, skippedRestrainedNote, catchUpNote].filter(Boolean);
  const pendingPacifierNotice = buildPendingPacifierNotice(
    session,
    nextLeadIndex,
    session.partnerStates
  );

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
      recentDealtCardIds: appendRecentDealtIds(
        vault.recentDealtCardIds,
        nextChoices,
        prevChoiceIds
      ),
      shownCardIds: appendShownCardIds(
        vault.shownCardIds,
        nextChoices,
        prevChoiceIds
      ),
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      bustedThisTurn: false,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      postTokenMoveAnimation: null,
      postTokenSpecialTileEvents: [],
      lastDieRoll: null,
      lastRelicTriggers: relicTriggers,
      lastTrapCleared: null,
      lastBoardEvent: eventParts.join(' · '),
      tokenBag: nextTokenBag,
      lastDrawnToken: null,
      lastResolutionSummary: null,
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingRestraintSkip,
      pendingPacifierNotice,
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
  const savedProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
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
  const {
    nextLeadIndex,
    skippedPartnerIndex,
    skippedRestrainedNote,
    pendingRestraintSkip,
  } = resolveNextTurnLeadIndex(session, leadIdx, session.partnerStates);

  const { partnerProgress: nextPartnerProgress, catchUpNote } =
    applyTurnTransitionSupport({
      session,
      partnerProgress: savedProgress,
      nextLeadIndex,
      skippedPartnerIndex,
    });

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
    partners: session.partners,
    activeTrap: nextLeadProg.activeTrap,
    excludeIds: prevChoiceIds,
    recentDealtCardIds: vault.recentDealtCardIds,
    shownCardIds: vault.shownCardIds,
  });

  const eventParts = [skippedRestrainedNote, catchUpNote].filter(Boolean);
  const pendingPacifierNotice = buildPendingPacifierNotice(
    session,
    nextLeadIndex,
    session.partnerStates
  );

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
      recentDealtCardIds: appendRecentDealtIds(
        vault.recentDealtCardIds,
        nextChoices,
        prevChoiceIds
      ),
      shownCardIds: appendShownCardIds(
        vault.shownCardIds,
        nextChoices,
        prevChoiceIds
      ),
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      bustedThisTurn: false,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      postTokenMoveAnimation: null,
      postTokenSpecialTileEvents: [],
      lastDieRoll: null,
      lastRelicTriggers: [],
      lastTrapCleared: null,
      lastBoardEvent: eventParts.length > 0 ? eventParts.join(' · ') : null,
      lastDrawnToken: null,
      lastResolutionSummary: null,
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingRestraintSkip,
      pendingPacifierNotice,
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

    const finalePartnerStates: [PartnerSceneState, PartnerSceneState] = [
      {
        ...nextPartnerStates[0],
        wristsBound: 'none',
        anklesBound: false,
      },
      {
        ...nextPartnerStates[1],
        wristsBound: 'none',
        anklesBound: false,
      },
    ];

    return {
      ...session,
      phase: 'FINALE_UNLOCKED',
      finaleCard: chosenFinale,
      partnerStates: finalePartnerStates,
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
      postTokenMoveAnimation: null,
      postTokenSpecialTileEvents: [],
        lastDieRoll: null,
        activeTrap: null,
        pendingBreach: null,
        pendingGateUndress,
        pendingRestraintSkip: null,
        pendingPacifierNotice: null,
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
      postTokenMoveAnimation: null,
      postTokenSpecialTileEvents: [],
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

export function dismissPacifierNotice(session: GameSession): GameSession {
  if (!session.vault.pendingPacifierNotice) return session;
  return {
    ...session,
    vault: {
      ...session.vault,
      pendingPacifierNotice: null,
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
  const rivalIdx: 0 | 1 = leadIdx === 0 ? 1 : 0;
  const leadProg = getPartnerProgress(vault, leadIdx);
  const rivalProg = getPartnerProgress(vault, rivalIdx);
  const leadPartner = session.partners[leadIdx];

  const nextRelics: VaultRelicId[] =
    chosenRelicId && !leadProg.relics.includes(chosenRelicId)
      ? [...leadProg.relics, chosenRelicId]
      : [...leadProg.relics];

  const bonusStartingKey = nextRelics.includes('steady_pulse') ? 1 : 0;

  // Grant +1 Catch-Up Personal Key when entering a room while trailing in rooms completed, position, or Keys
  const myTotalKeys = getPartnerTotalKeysReceived(session, leadIdx);
  const rivalTotalKeys = getPartnerTotalKeysReceived(session, rivalIdx);
  const trailingOnRooms =
    leadProg.completedRoomIds.length < rivalProg.completedRoomIds.length ||
    (leadProg.completedRoomIds.length === rivalProg.completedRoomIds.length &&
      rivalProg.unlockedStage >= nextRoom.stage);
  const trailingOnPosition = leadProg.position < rivalProg.position;
  const trailingOnKeys = myTotalKeys < rivalTotalKeys;
  const catchUpRoomKey =
    trailingOnRooms || trailingOnPosition || trailingOnKeys ? 1 : 0;

  const totalEntryBonusKeys = bonusStartingKey + catchUpRoomKey;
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

  const enteredProgress = updatePartnerProgress(vault, leadIdx, (p) => ({
    ...p,
    unlockedStage: nextRoom.stage,
    currentRoomId: nextRoomId,
    keys: p.keys + totalEntryBonusKeys,
    totalKeysReceived: (p.totalKeysReceived ?? 0) + totalEntryBonusKeys,
    relics: nextRelics,
    peekUsedInRoom: false,
    shieldUsedInRoom: false,
    peekedToken: null,
    freeSwapsLeft: 1,
  }));

  // Hand the next turn to the rival partner (or skip if rival is actively restrained)
  const {
    nextLeadIndex,
    skippedPartnerIndex,
    skippedRestrainedNote,
    pendingRestraintSkip,
  } = resolveNextTurnLeadIndex(session, leadIdx, session.partnerStates);

  const { partnerProgress: nextPartnerProgress, catchUpNote } =
    applyTurnTransitionSupport({
      session,
      partnerProgress: enteredProgress,
      nextLeadIndex,
      skippedPartnerIndex,
    });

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
    partners: session.partners,
    activeTrap: nextLeadProg.activeTrap,
    excludeIds: prevChoiceIds,
    recentDealtCardIds: vault.recentDealtCardIds,
    shownCardIds: vault.shownCardIds,
  });

  const enterMsg = `${leadPartner.name} spent Keys and entered ${nextRoom.name}${
    catchUpRoomKey > 0 ? ' (+1 Catch-Up Key for trailing)' : ''
  }!`;
  const eventParts = [enterMsg, skippedRestrainedNote, catchUpNote].filter(Boolean);
  const pendingPacifierNotice = buildPendingPacifierNotice(
    session,
    nextLeadIndex,
    session.partnerStates
  );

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
      recentDealtCardIds: appendRecentDealtIds(
        vault.recentDealtCardIds,
        nextChoices,
        prevChoiceIds
      ),
      shownCardIds: appendShownCardIds(
        vault.shownCardIds,
        nextChoices,
        prevChoiceIds
      ),
      activeChoice: null,
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      bustedThisTurn: false,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      postTokenMoveAnimation: null,
      postTokenSpecialTileEvents: [],
      lastDieRoll: null,
      lastRelicTriggers: relicTriggers,
      lastTrapCleared: null,
      lastBoardEvent: eventParts.join(' · '),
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
      pendingPacifierNotice,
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
    partners: session.partners,
    activeTrap: vault.activeTrap,
    recentDealtCardIds: vault.recentDealtCardIds,
    shownCardIds: vault.shownCardIds,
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
      recentDealtCardIds: appendRecentDealtIds(
        vault.recentDealtCardIds,
        nextChoices
      ),
      shownCardIds: appendShownCardIds(vault.shownCardIds, nextChoices),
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
          partners: session.partners,
          activeTrap: nextLeadProg.activeTrap,
          excludeIds: prevChoiceIds,
          recentDealtCardIds: vault.recentDealtCardIds,
          shownCardIds: vault.shownCardIds,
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
      recentDealtCardIds:
        vault.turnStage !== 'ROOM_BREACHED'
          ? appendRecentDealtIds(
              vault.recentDealtCardIds,
              nextChoices,
              prevChoiceIds
            )
          : vault.recentDealtCardIds,
      shownCardIds:
        vault.turnStage !== 'ROOM_BREACHED'
          ? appendShownCardIds(
              vault.shownCardIds,
              nextChoices,
              prevChoiceIds
            )
          : vault.shownCardIds,
      roomKeysBanked: nextLeadProg.keys,
      unbankedKeys: nextLeadProg.unbankedKeys,
      streakCount: nextLeadProg.streakCount,
      streakSteps: nextLeadProg.streakSteps,
      alarmsInStreak: nextLeadProg.alarmsInStreak,
      freeSwapsLeftInTurn: Math.max(1, nextLeadProg.freeSwapsLeft),
      lastMoveAnimation: null,
      postTokenMoveAnimation: null,
      postTokenSpecialTileEvents: [],
      peekedToken: nextLeadProg.peekedToken,
      peekUsedInRoom: nextLeadProg.peekUsedInRoom,
      shieldUsedInRoom: nextLeadProg.shieldUsedInRoom,
      activeTrap: nextLeadProg.activeTrap,
      relics: nextLeadProg.relics,
      pendingRestraintSkip: null,
      pendingPacifierNotice:
        vault.turnStage !== 'ROOM_BREACHED'
          ? buildPendingPacifierNotice(session, nextLeadIndex, session.partnerStates)
          : null,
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
