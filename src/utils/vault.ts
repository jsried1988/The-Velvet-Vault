import {
  BoardConfig,
  BoardLayoutStyle,
  BoardRoomSlot,
  BoardSpecialTileKind,
  CategoryId,
  GameSession,
  IntensityTier,
  PartnerSceneState,
  PartnerVaultProgress,
  PawnColorId,
  PawnTokenIcon,
  SessionLimits,
  SessionPace,
  VaultChoiceRole,
  VaultRelic,
  VaultRelicId,
  VaultRoomNode,
  VaultState,
  VaultToken,
  VaultTokenKind,
  VaultTrap,
  WarmUpCurve,
} from '../types/game';
import {
  BOARD_MAP_SERPENTINE_IMG,
  BOARD_MAP_SPIRAL_IMG,
  BOARD_MAP_TWIN_WINGS_IMG,
  TILE_SENSUAL_CUFFS_IMG,
  TILE_SENSUAL_ELIXIR_IMG,
  TILE_SENSUAL_ROSE_IMG,
} from './cardArt';

export const VAULT_RELICS: VaultRelic[] = [
  {
    id: 'skeleton_key',
    name: 'Skeleton Key',
    description:
      'Once per room, peek at the next hidden Token in the pouch before choosing to Bank or Push.',
  },
  {
    id: 'velvet_glove',
    name: 'Velvet Glove',
    description:
      'Automatically blocks the first Alarm drawn in each room, turning it into +1 Hold Key instead.',
  },
  {
    id: 'double_lockpick',
    name: 'Master Lockpick',
    description:
      'Player Match cards add +1 Personal Key straight to your Key purse (safe from Busts).',
  },
  {
    id: 'steady_pulse',
    name: 'Steady Pulse',
    description:
      'Start every newly unlocked room with +1 bonus Personal Key in your purse.',
  },
  {
    id: 'safe_haven',
    name: 'Velvet Insurance',
    description:
      'If a streak Busts on 2 Alarms, salvage half your Hold Keys (min 2) instead of 1.',
  },
  {
    id: 'master_keychain',
    name: 'Master Keychain',
    description:
      'Lowers the Big Haul threshold from 8 to 7 Keys (7+ grants +2 Bonus Keys cleanly).',
  },
];

export const VAULT_RELIC_BY_ID: Record<VaultRelicId, VaultRelic> =
  Object.fromEntries(VAULT_RELICS.map((r) => [r.id, r])) as Record<
    VaultRelicId,
    VaultRelic
  >;

const CATEGORY_ROOM_THEMES: Record<
  CategoryId,
  { name: string; tag: VaultRoomNode['bonusTag']; flavor: string }
> = {
  connection: {
    name: 'Candlelit Salon',
    tag: 'Kissing',
    flavor:
      'Slow eye contact, breath sync, and lingering kisses open the first tumblers.',
  },
  sensation: {
    name: 'Mirror Alcove',
    tag: 'Sensory',
    flavor:
      'Blindfolds, temperature contrasts, and featherlight teasing echo through this room.',
  },
  bondage: {
    name: 'Silk Parlor',
    tag: 'Restraint',
    flavor:
      'Soft ties, held stillness, and willing restraint crack the heavy brass bolts.',
  },
  impact: {
    name: 'Crimson Study',
    tag: 'Impact',
    flavor:
      'Warm palm rhythm and stinging cadence shake the door latch loose.',
  },
  verbal_dirty: {
    name: 'Whisper Gallery',
    tag: 'Verbal',
    flavor:
      'Explicit confessions and breathless praise resonate inside the walls.',
  },
  power_commands: {
    name: 'Sovereign Hall',
    tag: 'Power',
    flavor:
      'Clear commands, poised posture, and permission checks unlock the seal.',
  },
  oral: {
    name: 'Velvet Divan',
    tag: 'Oral',
    flavor: 'Unhurried mouth and tongue devotion drives the lock open.',
  },
  penetrative: {
    name: 'Sanctum Alcove',
    tag: 'Penetrative',
    flavor:
      'Deep shared rhythm and synchronized pace unlock the final tumblers.',
  },
  anal: {
    name: 'Obsidian Chamber',
    tag: 'Anal',
    flavor: 'Patient warm-up and careful depth unlock the hidden bolt.',
  },
  toys: {
    name: 'Artisan Vault',
    tag: 'Toys',
    flavor: 'Targeted vibration and warm oils amplify your progress.',
  },
  abdl: {
    name: 'Plush Nursery',
    tag: 'ABDL',
    flavor: 'Cozy padding, gentle teasing, and attentive care unlock the door.',
  },
  aftercare: {
    name: 'Fireside Haven',
    tag: 'Aftercare',
    flavor:
      'Warm closeness and steady breathing restore calm and unlock cleanly.',
  },
};

export const BANK_MIN_KEYS = 1;
export const BIG_HAUL_THRESHOLD = 8;
export const BIG_HAUL_BONUS_KEYS = 2;
export const FIRST_TO_FINISH_BONUS = 4;
export const SECOND_TO_FINISH_BONUS = 2;
export const RESTRAINT_SKIP_PATIENCE_KEY = 1;

export interface PartnerVictoryScore {
  partnerIndex: 0 | 1;
  name: string;
  position: number;
  keysReceived: number;
  keysSpentOnGates: number;
  remainingPersonalKeys: number;
  unbankedHoldKeys: number;
  bustedAtEnd: boolean;
  arrivedFirst: boolean;
  arrivedSecond: boolean;
  finishBonus: number;
  totalScore: number;
  roomsCompleted: number;
}

export interface VaultVictorySummary {
  firstToFinishIndex: 0 | 1 | null;
  secondToFinishIndex: 0 | 1 | null;
  winnerIndex: 0 | 1;
  loserIndex: 0 | 1;
  isTie: boolean;
  scoreMargin: number;
  scores: [PartnerVictoryScore, PartnerVictoryScore];
}

export function getPartnerTotalKeysReceived(
  session: GameSession,
  partnerIndex: 0 | 1
): number {
  const prog = session.vault.partnerProgress[partnerIndex];
  if (typeof prog.totalKeysReceived === 'number') {
    return prog.totalKeysReceived;
  }
  const spentFromCompleted = prog.completedRoomIds.reduce((sum, roomId) => {
    const node = session.vault.nodes[roomId];
    return sum + (node?.lockTarget ?? 0);
  }, 0);
  return Math.max(0, prog.keys - 1 + spentFromCompleted);
}

export function computeVaultVictorySummary(
  session: GameSession,
  overrideFirstFinishIndex?: 0 | 1 | null
): VaultVictorySummary {
  const firstToFinishIndex =
    overrideFirstFinishIndex !== undefined
      ? overrideFirstFinishIndex
      : session.vault.firstToFinishPartnerIndex ??
        session.vault.winnerPartnerIndex ??
        null;

  const finalGatePosition = getRoomGatePosition(
    4,
    session.pace,
    getWarmUpCurve(session.limits)
  );

  const makeScore = (idx: 0 | 1): PartnerVictoryScore => {
    const prog = session.vault.partnerProgress[idx];
    const keysReceived = getPartnerTotalKeysReceived(session, idx);
    const keysSpentOnGates = prog.completedRoomIds.reduce((sum, roomId) => {
      const node = session.vault.nodes[roomId];
      return sum + (node?.lockTarget ?? 0);
    }, 0);
    const remainingPersonalKeys = Math.max(0, prog.keys ?? 0);
    const bustedAtEnd =
      idx === session.activePartnerIndex && Boolean(session.vault.bustedThisTurn);
    const unbankedHoldKeys =
      idx === session.activePartnerIndex
        ? bustedAtEnd
          ? 0
          : Math.max(0, session.vault.unbankedKeys ?? prog.unbankedKeys ?? 0)
        : Math.max(0, prog.unbankedKeys ?? 0);
    const arrivedFirst = firstToFinishIndex === idx;
    const reachedFinalGate =
      prog.position >= finalGatePosition ||
      prog.completedRoomIds.some(
        (roomId) => session.vault.nodes[roomId]?.stage === 4
      );
    const arrivedSecond =
      firstToFinishIndex !== null && !arrivedFirst && reachedFinalGate;
    const finishBonus = arrivedFirst
      ? FIRST_TO_FINISH_BONUS
      : arrivedSecond
      ? SECOND_TO_FINISH_BONUS
      : 0;
    return {
      partnerIndex: idx,
      name: session.partners[idx].name,
      position: prog.position,
      keysReceived,
      keysSpentOnGates,
      remainingPersonalKeys,
      unbankedHoldKeys,
      bustedAtEnd,
      arrivedFirst,
      arrivedSecond,
      finishBonus,
      totalScore: keysReceived + finishBonus,
      roomsCompleted: prog.completedRoomIds.length,
    };
  };

  const s0 = makeScore(0);
  const s1 = makeScore(1);
  const isTie = s0.totalScore === s1.totalScore;
  const secondToFinishIndex: 0 | 1 | null = s0.arrivedSecond
    ? 0
    : s1.arrivedSecond
    ? 1
    : null;

  let winnerIndex: 0 | 1;
  if (s0.totalScore > s1.totalScore) {
    winnerIndex = 0;
  } else if (s1.totalScore > s0.totalScore) {
    winnerIndex = 1;
  } else {
    winnerIndex = firstToFinishIndex ?? 0;
  }
  const loserIndex: 0 | 1 = winnerIndex === 0 ? 1 : 0;
  const scoreMargin = Math.abs(s0.totalScore - s1.totalScore);

  return {
    firstToFinishIndex,
    secondToFinishIndex,
    winnerIndex,
    loserIndex,
    isTie,
    scoreMargin,
    scores: [s0, s1],
  };
}

export function getStreakBonusKeys(streakSteps: number): number {
  if (streakSteps <= 1) return 0;
  if (streakSteps <= 3) return 1;
  if (streakSteps === 4) return 2;
  return 3;
}

export function getTierDieFaces(
  tier: IntensityTier
): [number, number, number, number, number, number] {
  switch (tier) {
    case 1:
      return [1, 1, 2, 2, 3, 3];
    case 2:
      return [1, 2, 2, 3, 3, 4];
    case 3:
      return [2, 2, 3, 3, 4, 5];
    case 4:
      return [2, 3, 4, 4, 5, 6];
  }
}

export function getDieRangeLabel(tier: IntensityTier): string {
  const faces = getTierDieFaces(tier);
  return `${faces[0]}–${faces[faces.length - 1]} Spaces`;
}

export const VAULT_SWAP_COSTS = {
  freeSingleSwapsPerTurn: 1,
  paidSingleSwapKeys: 1,
  redealWithFreeSwapKeys: 1,
  redealWithoutFreeSwapKeys: 2,
} as const;

export interface VaultSlotModifierConfig {
  role: VaultChoiceRole;
  shortName: string;
  /** Flat bonus added to every die face (or null to use fixedFaces) */
  dieFaceBonus: number;
  fixedFaces?: [number, number, number, number, number, number];
  /** Hold Keys awarded by tier (Tier 1..4) */
  holdKeysByTier: Record<IntensityTier, number>;
  /** Streak steps awarded on completion */
  streakStepsGain: number;
  /** True blocks Alarms from the draw pouch on resolution */
  safeDraw: boolean;
  /** Extra temporary Alarm tokens shuffled into the pull pouch for this draw */
  extraAlarmsOnDraw: number;
  /** Concise summary label for rules/tutorial */
  summary: string;
}

export const VAULT_SLOT_MODIFIERS: Record<
  VaultChoiceRole,
  VaultSlotModifierConfig
> = {
  safe_step: {
    role: 'safe_step',
    shortName: 'Steady Step',
    dieFaceBonus: 0,
    fixedFaces: [1, 1, 1, 2, 2, 2],
    holdKeysByTier: { 1: 1, 2: 1, 3: 1, 4: 1 },
    streakStepsGain: 0,
    safeDraw: true,
    extraAlarmsOnDraw: 0,
    summary: '1–2 spaces, +1 Hold Key, +0 Streak, and blocks Alarms in the pouch.',
  },
  room_match: {
    role: 'room_match',
    shortName: 'Room Match',
    dieFaceBonus: 0,
    holdKeysByTier: { 1: 2, 2: 2, 3: 2, 4: 2 },
    streakStepsGain: 1,
    safeDraw: false,
    extraAlarmsOnDraw: 0,
    summary:
      'Room tier die, +2 Hold Keys, +1 Streak, normal pouch draw, and matches your partner’s room pick.',
  },
  bold_push: {
    role: 'bold_push',
    shortName: 'Bold Challenge',
    dieFaceBonus: 1,
    holdKeysByTier: { 1: 3, 2: 3, 3: 4, 4: 4 },
    streakStepsGain: 2,
    safeDraw: false,
    extraAlarmsOnDraw: 1,
    summary:
      'Tier die +1 space, +3 Hold Keys (+4 at Tier 3–4), +2 Streak, and mixes +1 extra Alarm risk into this draw.',
  },
};

export function getSlotHoldKeys(
  role: VaultChoiceRole,
  tier: IntensityTier
): number {
  return VAULT_SLOT_MODIFIERS[role].holdKeysByTier[tier];
}

export function getSlotBadgeText(
  role: VaultChoiceRole,
  tier: IntensityTier
): string {
  const mod = VAULT_SLOT_MODIFIERS[role];
  const faces = getChoiceDieFaces(role, tier);
  const range = `${faces[0]}–${faces[faces.length - 1]} Sp`;
  const keys = mod.holdKeysByTier[tier];
  const parts: string[] = [range, `${keys}K`];
  if (mod.streakStepsGain > 0) parts.push(`+${mod.streakStepsGain} Str`);
  if (mod.safeDraw) parts.push('No Alarm');
  if (mod.extraAlarmsOnDraw > 0) {
    parts.push(`+${mod.extraAlarmsOnDraw} Alarm Risk`);
  }
  return parts.join(' · ');
}

export function getChoiceDieFaces(
  role: VaultChoiceRole,
  tier: IntensityTier
): [number, number, number, number, number, number] {
  const mod = VAULT_SLOT_MODIFIERS[role];
  if (mod.fixedFaces) {
    return mod.fixedFaces;
  }
  const base = getTierDieFaces(tier);
  if (mod.dieFaceBonus === 0) return base;
  return base.map((f) => f + mod.dieFaceBonus) as [
    number,
    number,
    number,
    number,
    number,
    number
  ];
}

export function getChoiceDieRangeLabel(
  role: VaultChoiceRole,
  tier: IntensityTier
): string {
  const faces = getChoiceDieFaces(role, tier);
  return `${faces[0]}–${faces[faces.length - 1]} Spaces`;
}

/**
 * Room-by-room card Tier progression based on the receiver's max allowed Tier:
 * - Tier 4 allowed: Room 1 -> T1, Room 2 -> T2, Room 3 -> T3, Room 4 -> T4
 * - Tier 3 max:     Room 1 -> T1, Room 2 -> T2, Room 3 -> T3, Room 4 -> T3
 * - Tier 2 max:     Room 1 -> T1, Room 2 -> T1, Room 3 -> T2, Room 4 -> T2
 * - Tier 1 max:     Rooms 1–4 -> T1
 */
export function getRoomCardTier(
  roomStage: IntensityTier,
  maxAllowedTier: IntensityTier
): IntensityTier {
  if (maxAllowedTier <= 1) return 1;
  if (maxAllowedTier === 2) return roomStage <= 2 ? 1 : 2;
  if (maxAllowedTier === 3) return (roomStage >= 3 ? 3 : roomStage) as IntensityTier;
  return roomStage;
}

export function rollTierMovementDie(tier: IntensityTier): {
  roll: number;
  tier: IntensityTier;
  faces: [number, number, number, number, number, number];
  isSafeStep?: boolean;
  role?: VaultChoiceRole;
  timestamp: number;
} {
  const faces = getTierDieFaces(tier);
  const roll = faces[Math.floor(Math.random() * faces.length)];
  return {
    roll,
    tier,
    faces,
    isSafeStep: false,
    timestamp: Date.now(),
  };
}

export function rollChoiceMovementDie(
  role: VaultChoiceRole,
  tier: IntensityTier
): {
  roll: number;
  tier: IntensityTier;
  faces: [number, number, number, number, number, number];
  isSafeStep: boolean;
  role: VaultChoiceRole;
  timestamp: number;
} {
  const isSafeStep = role === 'safe_step';
  const faces = getChoiceDieFaces(role, tier);
  const roll = faces[Math.floor(Math.random() * faces.length)];
  return {
    roll,
    tier: isSafeStep ? 1 : tier,
    faces,
    isSafeStep,
    role,
    timestamp: Date.now(),
  };
}

export const PACE_LOCK_TARGETS: Record<
  SessionPace,
  [number, number, number, number]
> = {
  standard: [3, 4, 5, 6],
  extended: [4, 5, 6, 8],
};

export const WARMUP_ROOM_DISTRIBUTIONS: Record<
  SessionPace,
  Record<WarmUpCurve, [number, number, number, number]>
> = {
  standard: {
    quicker: [4, 5, 6, 7],
  },
  extended: {
    quicker: [6, 8, 9, 11],
  },
};

export function getWarmUpCurve(_limits?: SessionLimits): WarmUpCurve {
  return 'quicker';
}

export function getRoomSpaceCounts(
  pace: SessionPace = 'standard',
  _warmUpCurve: WarmUpCurve = 'quicker'
): [number, number, number, number] {
  const byPace =
    WARMUP_ROOM_DISTRIBUTIONS[pace] ?? WARMUP_ROOM_DISTRIBUTIONS.standard;
  return byPace.quicker;
}

export function getRoomStartPosition(
  stage: IntensityTier,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): number {
  const counts = getRoomSpaceCounts(pace, warmUpCurve);
  let sum = 0;
  for (let i = 0; i < stage - 1; i++) sum += counts[i];
  return sum;
}

export function getRoomGatePosition(
  stage: IntensityTier,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): number {
  const counts = getRoomSpaceCounts(pace, warmUpCurve);
  let sum = 0;
  for (let i = 0; i < stage; i++) sum += counts[i];
  return sum;
}

export function resolveStepLocation(
  step: number,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): { stage: IntensityTier; localSpace: number; roomSpaceCount: number } {
  const counts = getRoomSpaceCounts(pace, warmUpCurve);
  const total = counts[0] + counts[1] + counts[2] + counts[3];
  const clamped = Math.max(1, Math.min(total, step));
  let acc = 0;
  for (let i = 0; i < 4; i++) {
    const roomLen = counts[i];
    if (clamped <= acc + roomLen || i === 3) {
      return {
        stage: (i + 1) as IntensityTier,
        localSpace: Math.max(1, Math.min(roomLen, clamped - acc)),
        roomSpaceCount: roomLen,
      };
    }
    acc += roomLen;
  }
  return { stage: 4, localSpace: counts[3], roomSpaceCount: counts[3] };
}

export const PACE_SPACES_PER_ROOM: Record<SessionPace, number> = {
  standard: 6,
  extended: 9,
};

function shuffleLocal<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildRoomTokenBag(stage: IntensityTier): VaultTokenKind[] {
  const base: VaultTokenKind[] =
    stage === 1
      ? [
          'alarm',
          'alarm',
          'alarm',
          'alarm',
          'trap_wire',
          'trap_wire',
          'key_surge',
          'key_surge',
          'streak_spark',
          'calm_breath',
        ]
      : [
          'alarm',
          'alarm',
          'alarm',
          'alarm',
          'alarm',
          'trap_wire',
          'trap_wire',
          'key_surge',
          'streak_spark',
          'calm_breath',
        ];
  return shuffleLocal(base);
}

export function describeToken(kind: VaultTokenKind, indexSeed = 0): VaultToken {
  const id = `tok_${kind}_${Date.now().toString(36)}_${indexSeed}`;
  switch (kind) {
    case 'key_surge':
      return {
        id,
        kind,
        label: 'Key Surge',
        detail: '+1 extra Hold Key added to your streak pot.',
      };
    case 'streak_spark':
      return {
        id,
        kind,
        label: 'Passion Leap',
        detail:
          'Advances +1 extra space on the board & climbs +1 Streak Step (+1/+2/+3/+5 Bonus Keys)!',
      };
    case 'trap_wire':
      return {
        id,
        kind,
        label: 'Trap Wire',
        detail:
          'Tripped a boundary-safe Trap onto your next card (clear it for +1 Hold Key).',
      };
    case 'calm_breath':
      return {
        id,
        kind,
        label: 'Calm Breath',
        detail: 'Clears 1 active Alarm (or adds +1 Hold Key if clear).',
      };
    case 'alarm':
      return {
        id,
        kind,
        label: 'Alarm Trip',
        detail:
          'Alarm ticked up! Reach 2 Alarms before banking and your streak Busts.',
      };
  }
}

export function pickBoundarySafeTrap(
  limits: SessionLimits,
  recState?: PartnerSceneState,
  leadState?: PartnerSceneState
): VaultTrap {
  const candidates: Array<Omit<VaultTrap, 'turnsRemaining'>> = [];

  const blindfoldAllowed =
    !recState?.blindfolded &&
    limits.availableItems.blindfold !== false &&
    (limits.partnerComfort[0].enabledSubThemes.blindfold_play !== false ||
      limits.partnerComfort[1].enabledSubThemes.blindfold_play !== false);

  if (blindfoldAllowed) {
    candidates.push({
      id: 'trap_blindfold',
      title: 'Velvet Blindfold Tripwire',
      description:
        'Perform the next card with the receiver blindfolded (or eyes closed) to clear the trap (+1 Hold Key).',
      bonusKeysOnClear: 1,
    });
  }

  const silenceAllowed =
    !recState?.isMuted &&
    !recState?.hasPacifier &&
    limits.partnerComfort[0].enabledSubThemes.silence_control !== false &&
    limits.partnerComfort[1].enabledSubThemes.silence_control !== false;

  if (silenceAllowed) {
    candidates.push({
      id: 'trap_silence',
      title: 'Hushed Corridor Seal',
      description:
        'Receiver stays silent during the next action card—completing it clears the trap (+1 Hold Key).',
      bonusKeysOnClear: 1,
    });
  }

  const collarAllowed =
    !recState?.collared &&
    limits.availableItems.collar !== false &&
    (limits.partnerComfort[0].enabledSubThemes.collar_leash !== false ||
      limits.partnerComfort[1].enabledSubThemes.collar_leash !== false);

  if (collarAllowed) {
    candidates.push({
      id: 'trap_collar',
      title: 'Velvet Collar Latch',
      description:
        'Clip on a light collar (or gentle hand-on-neck hold) for the next card to clear the trap (+1 Hold Key).',
      bonusKeysOnClear: 1,
    });
  }

  if (!recState || recState.wristsBound === 'none') {
    candidates.push({
      id: 'trap_hands_off',
      title: 'Hands-Off Restraint Wire',
      description:
        'Receiver keeps hands resting behind their back or flat on the bed during the next card (+1 Hold Key on clear).',
      bonusKeysOnClear: 1,
    });
  }

  candidates.push({
    id: 'trap_full_timer',
    title: 'Slow-Motion Bolt',
    description: 'Uses the full guide timer.',
    bonusKeysOnClear: 1,
  });

  if (!recState?.blindfolded && !leadState?.blindfolded) {
    candidates.push({
      id: 'trap_eye_lock',
      title: 'Unblinking Gaze Lock',
      description:
        'Hold steady eye contact throughout the next card whenever angles allow (+1 Hold Key on clear).',
      bonusKeysOnClear: 1,
    });
  }

  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  return {
    ...picked,
    turnsRemaining: 1,
  };
}

// =========================================================================
// 2D SENSUAL BOARDS — 3 DISTINCT LAYOUTS, PATH COORDINATES & SPACE COUNTS
// =========================================================================

export interface BoardPathNode {
  nodeId: string;
  roomId: string;
  stage: IntensityTier;
  routeStep: number; // 0 = Start, 1..routeLength
  localSpace: number; // 0 = Start, 1..spacesPerRoom
  displayNumber: number; // Visible step # on board
  x: number; // 0..100 %
  y: number; // 0..100 %
  isStart?: boolean;
  isGate?: boolean;
  isFinal?: boolean;
  wing?: 'left' | 'right';
}

export interface BoardPathEdge {
  fromId: string;
  toId: string;
  dashed?: boolean;
  wing?: 'left' | 'right';
}

export interface BoardLayoutSpec {
  id: BoardLayoutStyle;
  label: string;
  subtitle: string;
  spacesLabel: string;
  spacesPerRoom: number;
  roomSpaceCounts: [number, number, number, number];
  totalBoardSpaces: number;
  routeLength: number;
  mapImage: string;
  nodes: BoardPathNode[];
  edges: BoardPathEdge[];
}

export interface JewelTilePalette {
  name: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

export const JEWEL_TILE_PALETTE: JewelTilePalette[] = [
  {
    name: 'Crimson Velvet',
    bgClass: 'bg-gradient-to-br from-[#BE123C]/92 to-[#6B0A22]/95',
    borderClass: 'border-[#FDA4AF]/80',
    textClass: 'text-[#FFF1F2]',
  },
  {
    name: 'Gilded Amber',
    bgClass: 'bg-gradient-to-br from-[#D97706]/92 to-[#78350F]/95',
    borderClass: 'border-[#FDE68A]/85',
    textClass: 'text-[#FFFBEB]',
  },
  {
    name: 'Royal Plum',
    bgClass: 'bg-gradient-to-br from-[#7E22CE]/92 to-[#4C1D95]/95',
    borderClass: 'border-[#D8B4FE]/80',
    textClass: 'text-[#FAF5FF]',
  },
  {
    name: 'Copper Silk',
    bgClass: 'bg-gradient-to-br from-[#C2592B]/92 to-[#6C2710]/95',
    borderClass: 'border-[#FDBA74]/80',
    textClass: 'text-[#FFF7ED]',
  },
  {
    name: 'Wine Satin',
    bgClass: 'bg-gradient-to-br from-[#9F1239]/92 to-[#4C0519]/95',
    borderClass: 'border-[#FBCFE8]/80',
    textClass: 'text-[#FDF2F8]',
  },
  {
    name: 'Midnight Sapphire',
    bgClass: 'bg-gradient-to-br from-[#1D4ED8]/92 to-[#1E3A8A]/95',
    borderClass: 'border-[#93C5FD]/80',
    textClass: 'text-[#EFF6FF]',
  },
];

export function getJewelTilePalette(spaceNumber: number): JewelTilePalette {
  return JEWEL_TILE_PALETTE[
    (Math.max(1, spaceNumber) - 1) % JEWEL_TILE_PALETTE.length
  ];
}

const WINDING_COORDS: Array<[number, number]> = [
  [21, 91],
  [41, 89],
  [61, 91],
  [81, 88],
  [91, 80],
  [84, 70],
  [65, 67],
  [45, 70],
  [25, 67],
  [11, 61],
  [12, 50],
  [30, 46],
  [51, 48],
  [72, 45],
  [89, 39],
  [88, 28],
  [71, 23],
  [51, 25],
  [31, 21],
  [14, 15],
  [27, 9],
  [49, 11],
];

const WINDING_EXTENDED_COORDS: Array<[number, number]> = [
  // Row 1 (bottom terrace -> sunlit parlor)
  [16, 93],
  [34, 91],
  [54, 93],
  [74, 91],
  [90, 91],
  [93, 83],
  // Row 2 (right -> left across middle-lower halls)
  [85, 76],
  [66, 78],
  [46, 75],
  [26, 77],
  [10, 75],
  [7, 67],
  // Row 3 (left -> right across rose courtyard)
  [15, 59],
  [34, 61],
  [54, 58],
  [74, 60],
  [90, 58],
  [93, 50],
  // Row 4 (right -> left across upper bath & garden)
  [85, 42],
  [66, 44],
  [46, 41],
  [26, 43],
  [10, 41],
  [7, 33],
  // Row 5 (left -> right across upper balconies)
  [15, 25],
  [34, 27],
  [54, 24],
  [74, 26],
  [90, 24],
  [93, 16],
  // Row 6 (top velvet suites -> final alcove)
  [85, 9],
  [66, 8],
  [47, 10],
  [27, 8],
  [10, 9],
];

const SPIRAL_COORDS: Array<[number, number]> = [
  // Outer Ring hugging full perimeter (bottom -> west -> north -> east -> southeast)
  [38, 93],
  [24, 89],
  [13, 80],
  [7, 67],
  [6, 51],
  [7, 34],
  [13, 20],
  [23, 10],
  [37, 6],
  [52, 5],
  [68, 7],
  [81, 13],
  [90, 24],
  [94, 38],
  [94, 54],
  [91, 69],
  [83, 81],
  [71, 89],
  // Middle Plush Ring
  [57, 87],
  [42, 84],
  [29, 76],
  [21, 64],
  [18, 50],
  [20, 35],
  [27, 24],
  [39, 17],
  [53, 16],
  [67, 20],
  [77, 29],
  [81, 42],
  [80, 56],
  [73, 68],
  [61, 74],
  // Inner Ring into Glowing Center Sanctum
  [47, 72],
  [36, 64],
  [32, 51],
  [35, 38],
  [45, 31],
  [58, 32],
  [66, 41],
  [65, 54],
  [55, 59],
  [50, 50],
];

function buildLinearBoardSpec(params: {
  id: 'winding_path' | 'spiral_vault';
  label: string;
  subtitle: string;
  spacesLabel: string;
  roomSpaceCounts: [number, number, number, number];
  mapImage: string;
  startCoord: [number, number];
  coords: Array<[number, number]>;
}): BoardLayoutSpec {
  const {
    id,
    label,
    subtitle,
    spacesLabel,
    roomSpaceCounts,
    mapImage,
    startCoord,
    coords,
  } = params;
  const roomIds = ['s1_foyer', 's2_left', 's3_left', 's4_vault'] as const;
  const totalBoardSpaces = coords.length;

  const nodes: BoardPathNode[] = [
    {
      nodeId: 'start',
      roomId: 's1_foyer',
      stage: 1,
      routeStep: 0,
      localSpace: 0,
      displayNumber: 0,
      x: startCoord[0],
      y: startCoord[1],
      isStart: true,
    },
  ];

  const edges: BoardPathEdge[] = [];

  let stageIdx = 0;
  let localSpace = 0;
  coords.forEach(([x, y], idx) => {
    const step = idx + 1;
    localSpace += 1;
    const roomLen = roomSpaceCounts[stageIdx] ?? roomSpaceCounts[3];
    const roomId = roomIds[stageIdx] ?? 's4_vault';
    const nodeId = `${roomId}:${localSpace}`;
    const prevNodeId = nodes[nodes.length - 1].nodeId;
    const isGate = localSpace === roomLen;

    nodes.push({
      nodeId,
      roomId,
      stage: (stageIdx + 1) as IntensityTier,
      routeStep: step,
      localSpace,
      displayNumber: step,
      x,
      y,
      isGate,
      isFinal: step === totalBoardSpaces,
    });

    edges.push({ fromId: prevNodeId, toId: nodeId });

    if (isGate && stageIdx < 3) {
      stageIdx += 1;
      localSpace = 0;
    }
  });

  return {
    id,
    label,
    subtitle,
    spacesLabel,
    spacesPerRoom: Math.round(totalBoardSpaces / 4),
    roomSpaceCounts,
    totalBoardSpaces,
    routeLength: totalBoardSpaces,
    mapImage,
    nodes,
    edges,
  };
}

function resamplePolyline(
  coords: Array<[number, number]>,
  count: number
): Array<[number, number]> {
  if (count <= 0) return [];
  if (coords.length === count) return coords;
  if (coords.length === 1) return Array.from({ length: count }, () => coords[0]);
  if (count === 1) return [coords[coords.length - 1]];

  const cumDist: number[] = [0];
  for (let i = 1; i < coords.length; i++) {
    // Weight horizontal span by 0.75 to match the board's 3:4 aspect ratio in pixel space
    const dx = (coords[i][0] - coords[i - 1][0]) * 0.75;
    const dy = coords[i][1] - coords[i - 1][1];
    cumDist.push(cumDist[i - 1] + Math.hypot(dx, dy));
  }
  const totalDist = cumDist[cumDist.length - 1] || 1;

  const result: Array<[number, number]> = [];
  for (let k = 0; k < count; k++) {
    const target = (k / (count - 1)) * totalDist;
    let segIdx = 0;
    while (segIdx < cumDist.length - 2 && cumDist[segIdx + 1] < target) {
      segIdx++;
    }
    const d0 = cumDist[segIdx];
    const d1 = cumDist[segIdx + 1];
    const span = d1 - d0;
    const t = span > 0 ? (target - d0) / span : 0;
    const x = Math.round((coords[segIdx][0] + (coords[segIdx + 1][0] - coords[segIdx][0]) * t) * 10) / 10;
    const y = Math.round((coords[segIdx][1] + (coords[segIdx + 1][1] - coords[segIdx][1]) * t) * 10) / 10;
    result.push([x, y]);
  }
  return result;
}

function buildTwinWingsSpec(
  roomSpaceCounts: [number, number, number, number] = [5, 6, 8, 9]
): BoardLayoutSpec {
  const [n1, n2, n3, n4] = roomSpaceCounts;
  const nodes: BoardPathNode[] = [
    {
      nodeId: 'start',
      roomId: 's1_foyer',
      stage: 1,
      routeStep: 0,
      localSpace: 0,
      displayNumber: 0,
      x: 37,
      y: 94,
      isStart: true,
    },
  ];
  const edges: BoardPathEdge[] = [];

  const foyerBase: Array<[number, number]> = [
    [46, 93],
    [63, 91],
    [62, 80],
    [38, 80],
    [39, 69],
    [50, 65],
  ];
  const foyerCoords = resamplePolyline(foyerBase, n1);
  foyerCoords.forEach(([x, y], idx) => {
    const localSpace = idx + 1;
    const nodeId = `s1_foyer:${localSpace}`;
    const prevId = nodes[nodes.length - 1].nodeId;
    nodes.push({
      nodeId,
      roomId: 's1_foyer',
      stage: 1,
      routeStep: localSpace,
      localSpace,
      displayNumber: localSpace,
      x,
      y,
      isGate: localSpace === n1,
    });
    edges.push({ fromId: prevId, toId: nodeId });
  });

  // Allocate full outer wing corridor (x: 6..34, y: 91..7.5) proportionally across Stage 2 & Stage 3
  const leftWingFull = resamplePolyline(
    [
      [30, 70],
      [26, 86],
      [13, 91],
      [6, 81],
      [9, 64],
      [27, 58],
      [28, 46],
      [8, 42],
      [7, 29],
      [28, 25],
      [27, 15],
      [9, 13],
      [19, 8.5],
      [34, 7.5],
    ],
    n2 + n3
  );
  const mirrorX = (x: number): number => Math.round((100 - x) * 10) / 10;

  const leftS2Coords = leftWingFull.slice(0, n2);
  leftS2Coords.forEach(([x, y], idx) => {
    const localSpace = idx + 1;
    const routeStep = n1 + localSpace;
    const nodeId = `s2_left:${localSpace}`;
    const prevId = idx === 0 ? `s1_foyer:${n1}` : `s2_left:${localSpace - 1}`;
    nodes.push({
      nodeId,
      roomId: 's2_left',
      stage: 2,
      routeStep,
      localSpace,
      displayNumber: routeStep,
      x,
      y,
      isGate: localSpace === n2,
      wing: 'left',
    });
    edges.push({ fromId: prevId, toId: nodeId, wing: 'left' });
  });

  const rightS2Coords: Array<[number, number]> = leftS2Coords.map(([x, y]) => [
    mirrorX(x),
    y,
  ]);
  rightS2Coords.forEach(([x, y], idx) => {
    const localSpace = idx + 1;
    const routeStep = n1 + localSpace;
    const nodeId = `s2_right:${localSpace}`;
    const prevId = idx === 0 ? `s1_foyer:${n1}` : `s2_right:${localSpace - 1}`;
    nodes.push({
      nodeId,
      roomId: 's2_right',
      stage: 2,
      routeStep,
      localSpace,
      displayNumber: routeStep,
      x,
      y,
      isGate: localSpace === n2,
      wing: 'right',
    });
    edges.push({ fromId: prevId, toId: nodeId, wing: 'right' });
  });

  const leftS3Coords = leftWingFull.slice(n2, n2 + n3);
  leftS3Coords.forEach(([x, y], idx) => {
    const localSpace = idx + 1;
    const routeStep = n1 + n2 + localSpace;
    const nodeId = `s3_left:${localSpace}`;
    const prevId = idx === 0 ? `s2_left:${n2}` : `s3_left:${localSpace - 1}`;
    nodes.push({
      nodeId,
      roomId: 's3_left',
      stage: 3,
      routeStep,
      localSpace,
      displayNumber: routeStep,
      x,
      y,
      isGate: localSpace === n3,
      wing: 'left',
    });
    edges.push({ fromId: prevId, toId: nodeId, wing: 'left' });
  });

  const rightS3Coords: Array<[number, number]> = leftS3Coords.map(([x, y]) => [
    mirrorX(x),
    y,
  ]);
  rightS3Coords.forEach(([x, y], idx) => {
    const localSpace = idx + 1;
    const routeStep = n1 + n2 + localSpace;
    const nodeId = `s3_right:${localSpace}`;
    const prevId = idx === 0 ? `s2_right:${n2}` : `s3_right:${localSpace - 1}`;
    nodes.push({
      nodeId,
      roomId: 's3_right',
      stage: 3,
      routeStep,
      localSpace,
      displayNumber: routeStep,
      x,
      y,
      isGate: localSpace === n3,
      wing: 'right',
    });
    edges.push({ fromId: prevId, toId: nodeId, wing: 'right' });
  });

  const vaultCoords = resamplePolyline(
    [
      [50, 5],
      [38, 12],
      [35, 26],
      [37, 42],
      [42, 53],
      [50, 56],
      [58, 53],
      [63, 42],
      [65, 26],
      [62, 13],
      [50, 14],
    ],
    n4
  );
  vaultCoords.forEach(([x, y], idx) => {
    const localSpace = idx + 1;
    const routeStep = n1 + n2 + n3 + localSpace;
    const nodeId = `s4_vault:${localSpace}`;
    nodes.push({
      nodeId,
      roomId: 's4_vault',
      stage: 4,
      routeStep,
      localSpace,
      displayNumber: routeStep,
      x,
      y,
      isGate: localSpace === n4,
      isFinal: localSpace === n4,
    });
    if (idx === 0) {
      edges.push({ fromId: `s3_left:${n3}`, toId: nodeId, wing: 'left' });
      edges.push({ fromId: `s3_right:${n3}`, toId: nodeId, wing: 'right' });
    } else {
      edges.push({ fromId: `s4_vault:${localSpace - 1}`, toId: nodeId });
    }
  });

  // Subtle dashed bridge showing Stage 2 gates can cross wings at Stage 3
  edges.push({ fromId: `s2_left:${n2}`, toId: `s2_right:${n2}`, dashed: true });

  const routeLength = n1 + n2 + n3 + n4;
  const totalBoardSpaces = n1 + n2 * 2 + n3 * 2 + n4;

  return {
    id: 'twin_wings',
    label: 'Twin-Wing Boudoir Manor',
    subtitle:
      `${totalBoardSpaces} distinct spaces (${routeLength}-step route) splitting into Crimson & Golden Manor Wings`,
    spacesLabel: `${routeLength}-Step Route`,
    spacesPerRoom: Math.round(routeLength / 4),
    roomSpaceCounts,
    totalBoardSpaces,
    routeLength,
    mapImage: BOARD_MAP_TWIN_WINGS_IMG,
    nodes,
    edges,
  };
}

const LAYOUT_SPEC_CACHE = new Map<string, BoardLayoutSpec>();

function buildLayoutSpecForPace(
  layout: BoardLayoutStyle,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): BoardLayoutSpec {
  const roomSpaceCounts = getRoomSpaceCounts(pace, warmUpCurve);
  const [n1, n2, n3, n4] = roomSpaceCounts;
  const routeLength = n1 + n2 + n3 + n4;

  if (layout === 'twin_wings') {
    return buildTwinWingsSpec(roomSpaceCounts);
  }

  if (layout === 'spiral_vault') {
    const coords = resamplePolyline(SPIRAL_COORDS, routeLength);
    return buildLinearBoardSpec({
      id: 'spiral_vault',
      label: 'Grand Spiral Sanctum',
      subtitle: `${routeLength}-space clockwise inward spiral closing into the center Sanctum bedchamber`,
      spacesLabel: `${routeLength} Spaces`,
      roomSpaceCounts,
      mapImage: BOARD_MAP_SPIRAL_IMG,
      startCoord: [50, 95],
      coords,
    });
  }

  const useExtendedSerpentine = routeLength >= 44;
  const windingCoords = resamplePolyline(
    useExtendedSerpentine ? WINDING_EXTENDED_COORDS : WINDING_COORDS,
    routeLength
  );
  return buildLinearBoardSpec({
    id: 'winding_path',
    label: 'Velvet Serpentine Estate',
    subtitle: `${routeLength}-space winding S-curve weaving from balcony terrace to canopy bed`,
    spacesLabel: `${routeLength} Spaces`,
    roomSpaceCounts,
    mapImage: BOARD_MAP_SERPENTINE_IMG,
    startCoord: useExtendedSerpentine ? [7, 94] : [11, 92],
    coords: windingCoords,
  });
}

export function getBoardLayoutSpec(
  layout: BoardLayoutStyle,
  pace: SessionPace = 'standard',
  _warmUpCurve: WarmUpCurve = 'quicker'
): BoardLayoutSpec {
  const safeLayout: BoardLayoutStyle =
    layout === 'twin_wings' || layout === 'spiral_vault' ? layout : 'winding_path';
  const safeCurve: WarmUpCurve = 'quicker';
  const key = `${safeLayout}:${pace}:${safeCurve}`;
  let cached = LAYOUT_SPEC_CACHE.get(key);
  if (!cached) {
    cached = buildLayoutSpecForPace(safeLayout, pace, safeCurve);
    LAYOUT_SPEC_CACHE.set(key, cached);
  }
  return cached;
}

export function getSpacesPerRoom(
  layout: BoardLayoutStyle,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): number {
  return getBoardLayoutSpec(layout, pace, warmUpCurve).spacesPerRoom;
}

export function getRouteLength(
  layout: BoardLayoutStyle,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): number {
  return getBoardLayoutSpec(layout, pace, warmUpCurve).routeLength;
}

export function resolvePartnerBoardNodeId(
  prog: PartnerVaultProgress,
  layout: BoardLayoutStyle,
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): string {
  const spec = getBoardLayoutSpec(layout, pace, warmUpCurve);
  const clampedPos = Math.max(0, Math.min(spec.routeLength, prog.position));
  if (clampedPos === 0) return 'start';

  const { stage, localSpace } = resolveStepLocation(
    clampedPos,
    pace,
    warmUpCurve
  );
  const stageIdx = stage - 1;

  if (layout === 'twin_wings') {
    if (stageIdx === 0) return `s1_foyer:${localSpace}`;
    if (stageIdx === 3) return `s4_vault:${localSpace}`;
    const stagePrefix = stageIdx === 1 ? 's2_' : 's3_';
    if (prog.currentRoomId.startsWith(stagePrefix)) {
      return `${prog.currentRoomId}:${localSpace}`;
    }
    const completedWing = prog.completedRoomIds.find((id) =>
      id.startsWith(stagePrefix)
    );
    if (completedWing) return `${completedWing}:${localSpace}`;
    return `${stagePrefix}left:${localSpace}`;
  }

  const roomIds = ['s1_foyer', 's2_left', 's3_left', 's4_vault'];
  return `${roomIds[stageIdx]}:${localSpace}`;
}

export function getBoardLayoutOptions(
  pace: SessionPace = 'standard',
  warmUpCurve: WarmUpCurve = 'quicker'
): Array<{
  id: BoardLayoutStyle;
  label: string;
  subtitle: string;
  spacesLabel: string;
  mapImage: string;
}> {
  return (['winding_path', 'twin_wings', 'spiral_vault'] as const).map((id) => {
    const s = getBoardLayoutSpec(id, pace, warmUpCurve);
    return {
      id: s.id,
      label: s.label,
      subtitle: s.subtitle,
      spacesLabel: s.spacesLabel,
      mapImage: s.mapImage,
    };
  });
}

export const BOARD_LAYOUT_OPTIONS = getBoardLayoutOptions('standard', 'quicker');

export const PAWN_ICON_OPTIONS: Array<{ id: PawnTokenIcon; label: string }> = [
  { id: 'crown', label: 'Crown' },
  { id: 'heart', label: 'Heart' },
  { id: 'key', label: 'Key' },
  { id: 'flame', label: 'Flame' },
  { id: 'gem', label: 'Gem' },
  { id: 'rose', label: 'Rose' },
];

export const PAWN_COLOR_OPTIONS: Array<{
  id: PawnColorId;
  label: string;
  bgClass: string;
  ringClass: string;
  hex: string;
}> = [
  {
    id: 'sapphire',
    label: 'Sapphire',
    bgClass: 'bg-[#2563EB]',
    ringClass: 'ring-[#93C5FD]',
    hex: '#3B82F6',
  },
  {
    id: 'rose',
    label: 'Rose',
    bgClass: 'bg-[#DB2777]',
    ringClass: 'ring-[#F9A8D4]',
    hex: '#EC4899',
  },
  {
    id: 'gold',
    label: 'Gold',
    bgClass: 'bg-[#D97706]',
    ringClass: 'ring-[#FDE68A]',
    hex: '#F59E0B',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    bgClass: 'bg-[#059669]',
    ringClass: 'ring-[#6EE7B7]',
    hex: '#10B981',
  },
  {
    id: 'violet',
    label: 'Violet',
    bgClass: 'bg-[#7C3AED]',
    ringClass: 'ring-[#DDD6FE]',
    hex: '#8B5CF6',
  },
  {
    id: 'ruby',
    label: 'Ruby',
    bgClass: 'bg-[#DC2626]',
    ringClass: 'ring-[#FCA5A5]',
    hex: '#EF4444',
  },
];

export const SPECIAL_TILE_META: Record<
  BoardSpecialTileKind,
  {
    label: string;
    shortLabel: string;
    description: string;
    imageSrc?: string;
    tileBg: string;
    tileBorder: string;
    textColor: string;
  }
> = {
  none: {
    label: 'Silk Stepping Stone',
    shortLabel: 'Step',
    description: 'Velvet stepping stone along your sensual boudoir route.',
    tileBg: 'bg-[#1D1216]',
    tileBorder: 'border-white/30',
    textColor: 'text-[#FDF8F0]',
  },
  chest: {
    label: 'Elixir Key Cache',
    shortLabel: 'Elixir',
    description:
      'First pawn to reach claims +2 Personal Keys; second pawn claims +1 Key.',
    imageSrc: TILE_SENSUAL_ELIXIR_IMG,
    tileBg: 'bg-[#3D260F]',
    tileBorder: 'border-[#F4C653]/90',
    textColor: 'text-[#FDE68A]',
  },
  sanctuary: {
    label: 'Rose Blindfold Haven',
    shortLabel: 'Rose',
    description: 'Clears 1 active Alarm (or adds +1 Calm Personal Key if clear).',
    imageSrc: TILE_SENSUAL_ROSE_IMG,
    tileBg: 'bg-[#3E1324]',
    tileBorder: 'border-[#F472B6]/85',
    textColor: 'text-[#FBCFE8]',
  },
  trap: {
    label: 'Silk Cuffs Trap',
    shortLabel: 'Cuffs',
    description: 'Uses the full guide timer (+2 Bonus Keys when cleared).',
    imageSrc: TILE_SENSUAL_CUFFS_IMG,
    tileBg: 'bg-[#45111D]',
    tileBorder: 'border-[#FB7185]/90',
    textColor: 'text-[#FECDD3]',
  },
  swap_fountain: {
    label: 'Desire Fountain',
    shortLabel: 'Swap+',
    description: 'Grants +1 extra Free Prompt Swap for your turn.',
    tileBg: 'bg-[#113148]',
    tileBorder: 'border-[#38BDF8]/85',
    textColor: 'text-[#BAE6FD]',
  },
  spark: {
    label: 'Passion Leap',
    shortLabel: 'Leap+',
    description:
      'Jumps your pawn +1 extra space forward toward the Gate and adds +1 Streak Step!',
    tileBg: 'bg-[#4A1C0D]',
    tileBorder: 'border-[#FB923C]/90',
    textColor: 'text-[#FED7AA]',
  },
};

export const SPECIAL_TILE_CYCLE: BoardSpecialTileKind[] = [
  'none',
  'chest',
  'sanctuary',
  'trap',
  'swap_fountain',
  'spark',
];

function pickDistinctCategories(limits: SessionLimits): {
  stage1: CategoryId;
  stage2Pair: [CategoryId, CategoryId];
  stage3Pair: [CategoryId, CategoryId];
  stage4: CategoryId;
} {
  const c0Cats = (
    Object.keys(limits.partnerComfort[0].enabledCategories) as CategoryId[]
  ).filter((k) => limits.partnerComfort[0].enabledCategories[k]);
  const c1Cats = (
    Object.keys(limits.partnerComfort[1].enabledCategories) as CategoryId[]
  ).filter((k) => limits.partnerComfort[1].enabledCategories[k]);
  const allEnabled = (
    Object.keys(limits.enabledCategories) as CategoryId[]
  ).filter((k) => limits.enabledCategories[k]);

  const pool =
    allEnabled.filter((c) => c !== 'aftercare').length > 0
      ? allEnabled.filter((c) => c !== 'aftercare')
      : (['connection'] as CategoryId[]);

  const stage1: CategoryId = pool.includes('connection')
    ? 'connection'
    : pool.includes('sensation')
    ? 'sensation'
    : pool[0];

  const aOnly = c0Cats.filter((c) => !c1Cats.includes(c));
  const bOnly = c1Cats.filter((c) => !c0Cats.includes(c));

  const nonStarterPool = pool.filter((c) => c !== 'aftercare');
  const stage2Left: CategoryId =
    aOnly[0] ?? nonStarterPool.find((c) => c !== stage1) ?? pool[0];
  const stage2Right: CategoryId =
    bOnly[0] ??
    nonStarterPool.find((c) => c !== stage1 && c !== stage2Left) ??
    pool[pool.length - 1];

  const highPool = shuffleLocal(
    nonStarterPool.filter((c) => c !== 'connection')
  );
  const stage3Left: CategoryId = highPool[0] ?? aOnly[1] ?? stage2Right;
  const stage3Right: CategoryId = highPool[1] ?? bOnly[1] ?? stage2Left;

  const stage4: CategoryId = nonStarterPool.includes('penetrative')
    ? 'penetrative'
    : nonStarterPool.includes('oral')
    ? 'oral'
    : nonStarterPool[0] ?? 'connection';

  return {
    stage1,
    stage2Pair: [stage2Left, stage2Right],
    stage3Pair: [stage3Left, stage3Right],
    stage4,
  };
}

function defaultSpecialTilesForStage(
  stage: IntensityTier
): Record<number, BoardSpecialTileKind> {
  if (stage === 1) {
    return {
      1: 'chest',
      2: 'sanctuary',
      3: 'none',
      4: 'spark',
      5: 'swap_fountain',
      6: 'none',
      7: 'chest',
      8: 'trap',
      9: 'sanctuary',
      10: 'spark',
      11: 'none',
      12: 'chest',
      13: 'none',
    };
  }
  if (stage === 2) {
    return {
      1: 'swap_fountain',
      2: 'trap',
      3: 'chest',
      4: 'spark',
      5: 'none',
      6: 'sanctuary',
      7: 'trap',
      8: 'chest',
      9: 'none',
      10: 'spark',
      11: 'swap_fountain',
      12: 'chest',
      13: 'none',
    };
  }
  if (stage === 3) {
    return {
      1: 'spark',
      2: 'trap',
      3: 'chest',
      4: 'sanctuary',
      5: 'swap_fountain',
      6: 'none',
      7: 'trap',
      8: 'spark',
      9: 'chest',
      10: 'none',
      11: 'sanctuary',
      12: 'trap',
      13: 'none',
    };
  }
  return {
    1: 'chest',
    2: 'swap_fountain',
    3: 'trap',
    4: 'spark',
    5: 'sanctuary',
    6: 'none',
    7: 'trap',
    8: 'chest',
    9: 'spark',
    10: 'sanctuary',
    11: 'trap',
    12: 'chest',
    13: 'none',
  };
}

export function createDefaultBoardConfig(limits: SessionLimits): BoardConfig {
  const cats = pickDistinctCategories(limits);
  const makeSlot = (
    roomId: string,
    themeCategory: CategoryId,
    stage: IntensityTier
  ): BoardRoomSlot => ({
    roomId,
    themeCategory,
    specialTiles: defaultSpecialTilesForStage(stage),
  });

  return {
    layout: 'winding_path',
    warmUpCurve: 'quicker',
    pawnA: { icon: 'crown', color: 'sapphire' },
    pawnB: { icon: 'heart', color: 'rose' },
    rooms: {
      s1_foyer: makeSlot('s1_foyer', cats.stage1, 1),
      s2_left: makeSlot('s2_left', cats.stage2Pair[0], 2),
      s2_right: makeSlot('s2_right', cats.stage2Pair[1], 2),
      s3_left: makeSlot('s3_left', cats.stage3Pair[0], 3),
      s3_right: makeSlot('s3_right', cats.stage3Pair[1], 3),
      s4_vault: makeSlot('s4_vault', cats.stage4, 4),
    },
  };
}

export function sanitizeBoardConfig(
  raw: BoardConfig | undefined,
  limits: SessionLimits
): BoardConfig {
  const fallback = createDefaultBoardConfig(limits);
  if (!raw) return fallback;

  const enabledCats = (
    Object.keys(limits.enabledCategories) as CategoryId[]
  ).filter((k) => limits.enabledCategories[k]);

  const safeCategory = (
    cat: CategoryId | undefined,
    fb: CategoryId,
    disallowAftercare = false
  ): CategoryId => {
    if (
      cat &&
      limits.enabledCategories[cat] &&
      (!disallowAftercare || cat !== 'aftercare')
    ) {
      return cat;
    }
    if (
      limits.enabledCategories[fb] &&
      (!disallowAftercare || fb !== 'aftercare')
    ) {
      return fb;
    }
    const nonAftercare = enabledCats.filter((c) => c !== 'aftercare');
    return (disallowAftercare ? nonAftercare[0] : enabledCats[0]) ?? 'connection';
  };

  const nextRooms: Record<string, BoardRoomSlot> = {};
  for (const roomId of Object.keys(fallback.rooms)) {
    const fbSlot = fallback.rooms[roomId];
    const existing = raw.rooms?.[roomId];
    const specialTiles: Record<number, BoardSpecialTileKind> = {};
    for (let space = 1; space <= 13; space++) {
      const kind = existing?.specialTiles?.[space];
      specialTiles[space] =
        kind && SPECIAL_TILE_META[kind] ? kind : fbSlot.specialTiles[space];
    }
    nextRooms[roomId] = {
      roomId,
      themeCategory: safeCategory(
        existing?.themeCategory,
        fbSlot.themeCategory,
        true
      ),
      specialTiles,
    };
  }

  return {
    layout:
      raw.layout === 'winding_path' ||
      raw.layout === 'twin_wings' ||
      raw.layout === 'spiral_vault'
        ? raw.layout
        : fallback.layout,
    warmUpCurve: 'quicker',
    pawnA: {
      icon: PAWN_ICON_OPTIONS.some((p) => p.id === raw.pawnA?.icon)
        ? raw.pawnA.icon
        : fallback.pawnA.icon,
      color: PAWN_COLOR_OPTIONS.some((p) => p.id === raw.pawnA?.color)
        ? raw.pawnA.color
        : fallback.pawnA.color,
    },
    pawnB: {
      icon: PAWN_ICON_OPTIONS.some((p) => p.id === raw.pawnB?.icon)
        ? raw.pawnB.icon
        : fallback.pawnB.icon,
      color: PAWN_COLOR_OPTIONS.some((p) => p.id === raw.pawnB?.color)
        ? raw.pawnB.color
        : fallback.pawnB.color,
    },
    rooms: nextRooms,
  };
}

export function randomizeBoardSpecialTiles(config: BoardConfig): BoardConfig {
  const pool: BoardSpecialTileKind[] = [
    'chest',
    'sanctuary',
    'trap',
    'swap_fountain',
    'spark',
    'none',
    'none',
    'none',
  ];
  const nextRooms: Record<string, BoardRoomSlot> = {};
  for (const [roomId, slot] of Object.entries(config.rooms)) {
    const specialTiles: Record<number, BoardSpecialTileKind> = {};
    for (let space = 1; space <= 13; space++) {
      specialTiles[space] = pool[Math.floor(Math.random() * pool.length)];
    }
    nextRooms[roomId] = { ...slot, specialTiles };
  }
  return { ...config, rooms: nextRooms };
}

export function randomizeBoardThemes(
  config: BoardConfig,
  limits: SessionLimits
): BoardConfig {
  const enabled = (
    Object.keys(limits.enabledCategories) as CategoryId[]
  ).filter((k) => limits.enabledCategories[k] && k !== 'aftercare');
  const fallbackPool = (
    Object.keys(limits.enabledCategories) as CategoryId[]
  ).filter((k) => limits.enabledCategories[k]);
  const pool =
    enabled.length > 0
      ? shuffleLocal(enabled)
      : fallbackPool.length > 0
      ? shuffleLocal(fallbackPool)
      : (['connection'] as CategoryId[]);

  const roomOrder = [
    's1_foyer',
    's2_left',
    's2_right',
    's3_left',
    's3_right',
    's4_vault',
  ];
  const nextRooms: Record<string, BoardRoomSlot> = { ...config.rooms };
  roomOrder.forEach((id, idx) => {
    const slot = nextRooms[id];
    if (slot) {
      nextRooms[id] = {
        ...slot,
        themeCategory: pool[idx % pool.length],
      };
    }
  });
  return { ...config, rooms: nextRooms };
}

export function buildVaultMap(
  limits: SessionLimits,
  pace: SessionPace
): Record<string, VaultRoomNode> {
  const [t1, t2, t3, t4] = PACE_LOCK_TARGETS[pace];
  const board = sanitizeBoardConfig(limits.boardConfig, limits);

  const c1 = board.rooms.s1_foyer.themeCategory;
  const c2L = board.rooms.s2_left.themeCategory;
  const c2R = board.rooms.s2_right.themeCategory;
  const c3L = board.rooms.s3_left.themeCategory;
  const c3R = board.rooms.s3_right.themeCategory;
  const c4 = board.rooms.s4_vault.themeCategory;

  const s1Theme = CATEGORY_ROOM_THEMES[c1];
  const s2LTheme = CATEGORY_ROOM_THEMES[c2L];
  const s2RTheme = CATEGORY_ROOM_THEMES[c2R];
  const s3LTheme = CATEGORY_ROOM_THEMES[c3L];
  const s3RTheme = CATEGORY_ROOM_THEMES[c3R];
  const s4Theme = CATEGORY_ROOM_THEMES[c4];

  const isForked = board.layout === 'twin_wings';

  return {
    s1_foyer: {
      id: 's1_foyer',
      stage: 1,
      name:
        s1Theme.name === 'Candlelit Salon'
          ? 'The Candlelit Foyer'
          : s1Theme.name,
      themeCategory: c1,
      bonusTag: s1Theme.tag,
      lockTarget: t1,
      alarmLimit: 2,
      nextRoomIds: isForked ? ['s2_left', 's2_right'] : ['s2_left'],
      flavor: s1Theme.flavor,
    },
    s2_left: {
      id: 's2_left',
      stage: 2,
      name: s2LTheme.name,
      themeCategory: c2L,
      bonusTag: s2LTheme.tag,
      lockTarget: t2,
      alarmLimit: 2,
      nextRoomIds: isForked ? ['s3_left', 's3_right'] : ['s3_left'],
      flavor: s2LTheme.flavor,
    },
    s2_right: {
      id: 's2_right',
      stage: 2,
      name:
        s2RTheme.name === s2LTheme.name ? 'Moonlit Corridor' : s2RTheme.name,
      themeCategory: c2R,
      bonusTag: s2RTheme.tag,
      lockTarget: t2,
      alarmLimit: 2,
      nextRoomIds: ['s3_left', 's3_right'],
      flavor: s2RTheme.flavor,
    },
    s3_left: {
      id: 's3_left',
      stage: 3,
      name:
        s3LTheme.name === s2LTheme.name
          ? 'Gilded Dressing Room'
          : s3LTheme.name,
      themeCategory: c3L,
      bonusTag: s3LTheme.tag,
      lockTarget: t3,
      alarmLimit: 2,
      nextRoomIds: ['s4_vault'],
      flavor: s3LTheme.flavor,
    },
    s3_right: {
      id: 's3_right',
      stage: 3,
      name:
        s3RTheme.name === s2RTheme.name || s3RTheme.name === s3LTheme.name
          ? 'Shadowed Gallery'
          : s3RTheme.name,
      themeCategory: c3R,
      bonusTag: s3RTheme.tag,
      lockTarget: t3,
      alarmLimit: 2,
      nextRoomIds: ['s4_vault'],
      flavor: s3RTheme.flavor,
    },
    s4_vault: {
      id: 's4_vault',
      stage: 4,
      name: 'The Inner Vault',
      themeCategory: c4,
      bonusTag: s4Theme.tag,
      lockTarget: t4,
      alarmLimit: 2,
      nextRoomIds: [],
      flavor: s4Theme.flavor,
    },
  };
}

export function offerRelicChoices(owned: VaultRelicId[]): VaultRelicId[] {
  const available = shuffleLocal(
    VAULT_RELICS.map((r) => r.id).filter((id) => !owned.includes(id))
  );
  return available.slice(0, 2);
}

export function createBaseVaultState(
  limits: SessionLimits,
  pace: SessionPace
): VaultState {
  const nodes = buildVaultMap(limits, pace);
  const makeInitialProgress = (): PartnerVaultProgress => ({
    position: 0,
    unlockedStage: 1 as IntensityTier,
    keys: 1,
    totalKeysReceived: 0,
    currentRoomId: 's1_foyer',
    completedRoomIds: [],
    relics: [],
    peekUsedInRoom: false,
    shieldUsedInRoom: false,
    unbankedKeys: 0,
    streakCount: 0,
    streakSteps: 0,
    alarmsInStreak: 0,
    activeTrap: null,
    peekedToken: null,
    freeSwapsLeft: 1,
  });

  return {
    nodes,
    currentRoomId: 's1_foyer',
    completedRoomIds: [],
    partnerProgress: [makeInitialProgress(), makeInitialProgress()],
    firstToFinishPartnerIndex: null,
    winnerPartnerIndex: null,
    turnStage: 'CHOOSE_CARD',
    currentChoices: [],
    activeChoice: null,
    roomKeysBanked: 0,
    unbankedKeys: 0,
    streakCount: 0,
    streakSteps: 0,
    alarmsInStreak: 0,
    bustedThisTurn: false,
    freeSwapsLeftInTurn: 1,
    triggeredBoardSpaces: [],
    lastBoardEvent: null,
    lastMoveAnimation: null,
    lastDieRoll: null,
    lastRelicTriggers: [],
    lastTrapCleared: null,
    tokenBag: buildRoomTokenBag(1),
    lastDrawnToken: null,
    lastResolutionSummary: null,
    peekedToken: null,
    peekUsedInRoom: false,
    shieldUsedInRoom: false,
    activeTrap: null,
    relics: [],
    pendingBreach: null,
  };
}
