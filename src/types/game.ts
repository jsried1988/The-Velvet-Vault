export type CategoryId =
  | 'connection'
  | 'sensation'
  | 'bondage'
  | 'impact'
  | 'verbal_dirty'
  | 'power_commands'
  | 'oral'
  | 'penetrative'
  | 'anal'
  | 'toys'
  | 'abdl'
  | 'aftercare';

export type IntensityTier = 1 | 2 | 3 | 4;

export type Gender = 'male' | 'female';
export type PronounSet = 'he' | 'she' | 'they';
export type AnatomyType = 'penis' | 'vagina';

export interface PartnerProfile {
  name: string;
  gender: Gender;
}

export type CardTag =
  | 'Eye Contact'
  | 'Touch'
  | 'Kissing'
  | 'Massage'
  | 'Sensory'
  | 'Restraint'
  | 'Verbal'
  | 'Tease'
  | 'Oral'
  | 'Manual'
  | 'Position'
  | 'Penetrative'
  | 'Anal'
  | 'Toys'
  | 'Impact'
  | 'Power'
  | 'ABDL'
  | 'Aftercare'
  | 'Breath';

export type EquipId =
  // Room & Furniture
  | 'headboard'
  | 'open_wall'
  | 'closed_door'
  | 'mirror'
  | 'chair'
  // Restraints & Bondage
  | 'blindfold'
  | 'silk_scarf'
  | 'bondage_rope'
  | 'wrist_cuffs'
  | 'ankle_cuffs'
  | 'bondage_mitts'
  | 'collar'
  | 'leash'
  | 'spreader_bar'
  | 'chest_harness'
  // Clothing & Attire
  | ClothingItemId
  // Sensory, Temperature & Kitchen
  | 'feather'
  | 'soft_brush'
  | 'pinwheel'
  | 'ice_cubes'
  | 'chilled_spoon'
  | 'smooth_stone'
  | 'wooden_spoon'
  | 'headphones'
  | 'earplugs'
  | 'finger_food'
  | 'water_drink'
  | 'warm_washcloth'
  | 'bath_towel'
  // Impact & Clamps
  | 'open_hand'
  | 'flogger'
  | 'leather_paddle'
  | 'padded_paddle'
  | 'riding_crop'
  | 'leather_belt'
  | 'cane'
  | 'nipple_clamps'
  | 'clothespins'
  | 'suction_cups'
  // Vibrators, Toys & Lubricants
  | 'wand_vibrator'
  | 'bullet_vibrator'
  | 'remote_vibe'
  | 'dildo'
  | 'glass_wand'
  | 'butt_plug'
  | 'anal_beads'
  | 'cock_ring'
  | 'stroker_sleeve'
  | 'personal_lube'
  | 'massage_oil'
  | 'body_lotion'
  | 'massage_candle'
  // Diapers & ABDL Gear
  | 'adult_diapers'
  | 'plastic_pants'
  | 'diaper_booster'
  | 'adult_pacifier'
  | 'baby_bottle'
  | 'baby_powder'
  | 'baby_wipes'
  | 'baby_oil'
  | 'onesie'
  | 'baby_mittens'
  | 'plushie';

export type ClothingItemId =
  | 'cloth_top'
  | 'cloth_bottom'
  | 'cloth_underwear'
  | 'cloth_bra';

export type EquipGroup =
  | 'Clothing & Attire'
  | 'Room & Furniture'
  | 'Restraints & Bondage'
  | 'Sensory, Temperature & Kitchen'
  | 'Impact & Clamps'
  | 'Vibrators, Toys & Lubricants'
  | 'Diapers & ABDL Gear';

export interface EquipMeta {
  id: EquipId;
  label: string;
  group: EquipGroup;
  description: string;
  defaultAvailable: boolean;
}

export type SubThemeId =
  // Connection & Touch
  | 'eye_contact_breath'
  | 'kissing_neck'
  | 'sensual_massage'
  | 'skin_tracing'
  | 'undressing_tease'
  // Sensation & Temperature
  | 'blindfold_play'
  | 'audio_deprivation'
  | 'ice_cold_play'
  | 'warm_heat_play'
  | 'feather_brush_play'
  | 'nipple_sensation'
  | 'hand_feeding_care'
  // Bondage & Restraint
  | 'wrist_restraints'
  | 'ankle_restraints'
  | 'mitts_restraint'
  | 'collar_leash'
  | 'stillness_pos_hold'
  // Impact Play
  | 'hand_spanking'
  | 'leather_paddle_impact'
  | 'padded_paddle_impact'
  | 'flogger_impact'
  | 'riding_crop_impact'
  | 'belt_impact'
  | 'cane_impact'
  | 'nipple_clamps_pins'
  | 'controlled_biting'
  | 'hair_pulling'
  // Impact Play Positions
  | 'impact_pos_otk'
  | 'impact_pos_diaper'
  | 'impact_pos_over_bed'
  | 'impact_pos_over_chair'
  | 'impact_pos_hands_ankles'
  | 'impact_pos_prone'
  | 'impact_pos_all_fours'
  | 'impact_pos_wall'
  // Dirty Talk & Praise
  | 'erotic_praise'
  | 'dirty_confessions'
  | 'guided_fantasies'
  // Commands & Protocol
  | 'direct_commands'
  | 'kneeling_posture'
  | 'permission_asking'
  | 'silence_control'
  // Oral & Manual
  | 'manual_genital'
  | 'oral_genital'
  | 'mutual_69'
  // Positions & Penetrative
  | 'vaginal_intercourse'
  | 'edging_denial'
  // Anal Play
  | 'anal_external_rim'
  | 'anal_rimming'
  | 'anal_finger_play'
  | 'anal_plug_beads'
  | 'anal_penetration'
  // Toys & Props
  | 'external_vibrators'
  | 'insertable_dildos'
  | 'cock_ring_sleeves'
  | 'warm_oils_candles'
  // Diapers & ABDL
  | 'diaper_taping_wear'
  | 'diaper_over_tease'
  | 'diaper_aside_sex'
  | 'diaper_spanking'
  | 'nursery_props_care'
  // Aftercare
  | 'cuddle_hydration'
  | 'warm_wash_soothe';

export interface SubThemeMeta {
  id: SubThemeId;
  category: CategoryId;
  label: string;
  description: string;
  defaultEnabled: boolean;
  group?: string;
}

export type ScaleLevel = 1 | 2 | 3 | 4 | 5;

export interface PartnerScaleSettings {
  impactStrikes: ScaleLevel;
}

export type FinishSensitivity = 'standard' | 'quick_finish';
export type ClimaxPathway = 'piv_friendly' | 'clitoral_focus';
export type EdgingPace = 'off' | 'slow_build' | 'standard';

export interface PartnerPacingPreferences {
  finishSensitivity: FinishSensitivity;
  climaxPathway: ClimaxPathway;
  edgingPace: EdgingPace;
}

export interface PartnerComfortProfile {
  maxIntensity: IntensityTier;
  enabledCategories: Record<CategoryId, boolean>;
  enabledSubThemes: Record<SubThemeId, boolean>;
  scales: PartnerScaleSettings;
  pacing?: PartnerPacingPreferences;
  preferredMatchCategory?: CategoryId | null;
  preferredSubThemeId?: SubThemeId | null;
  roomMatchPreferences?: Record<IntensityTier, CategoryId | null>;
}

export type WristRestraintKind =
  | 'none'
  | 'front'
  | 'back'
  | 'overhead'
  | 'mitts';

export type PostureKind =
  | 'free'
  | 'kneeling'
  | 'face_up'
  | 'face_down'
  | 'seated'
  | 'standing'
  | 'all_fours';

export type ClothingStage = 'clothed' | 'partial' | 'nude';

export type DiaperState = 'dry' | 'padded_thick';

export interface PartnerSceneState {
  wristsBound: WristRestraintKind;
  anklesBound: boolean;
  blindfolded: boolean;
  earplugs: boolean;
  collared: boolean;
  clampsOn: boolean;
  isMuted: boolean;
  muteTurnsRemaining: number;
  hasPacifier: boolean;
  pacifierTurnsRemaining: number;
  diapered: DiaperState | null;
  diaperWet: boolean;
  diaperOpen: boolean;
  onesieOn: boolean;
  plasticPantsOn?: boolean;
  chestHarnessOn?: boolean;
  buttPlugOn?: boolean;
  posture: PostureKind;
  clothing: ClothingStage;
  clothesOn?: ClothingItemId[];
}

export interface SceneEffects {
  setsWrists?: Exclude<WristRestraintKind, 'none'>;
  clearsWrists?: boolean;
  setsAnkles?: boolean;
  clearsAnkles?: boolean;
  setsBlindfold?: boolean;
  clearsBlindfold?: boolean;
  setsEarplugs?: boolean;
  clearsEarplugs?: boolean;
  setsCollar?: boolean;
  clearsCollar?: boolean;
  setsClamps?: boolean;
  clearsClamps?: boolean;
  setsSilent?: boolean;
  clearsSilent?: boolean;
  muteDurationTurns?: number;
  setsDiaper?: DiaperState;
  clearsDiaper?: boolean;
  setsDiaperWet?: boolean;
  setsDiaperOpen?: boolean;
  clearsDiaperOpen?: boolean;
  setsOnesie?: boolean;
  clearsOnesie?: boolean;
  setsPlasticPants?: boolean;
  clearsPlasticPants?: boolean;
  setsChestHarness?: boolean;
  clearsChestHarness?: boolean;
  setsPacifier?: boolean;
  clearsPacifier?: boolean;
  pacifierDurationTurns?: number;
  setsPosture?: PostureKind;
  setsClothing?: ClothingStage;
  removesClothes?: ClothingItemId[];
  putsOnClothes?: ClothingItemId[];
  requiresFreeHandsRec?: boolean;
  requiresFreeHandsLead?: boolean;
  requiresSightRec?: boolean;
  requiresSightLead?: boolean;
  requiresSpeechRec?: boolean;
  requiresSpeechLead?: boolean;
  requiresMobilityRec?: boolean;
  requiresOverClothes?: boolean;
  requiresChestHarness?: boolean;
  setsButtPlug?: boolean;
  clearsButtPlug?: boolean;
  requiresButtPlug?: boolean;
  requiresTopOn?: boolean;
  requiresBottomOn?: boolean;
  requiresUnderwearOn?: boolean;
  requiresBraOn?: boolean;
  requiresAnyClothesOn?: boolean;
  requiresShirtOff?: boolean;
  requiresTopOff?: boolean;
  requiresTopOffLead?: boolean;
  requiresBottomOff?: boolean;
  requiresUnderwearOff?: boolean;
  requiresNude?: boolean;
  requiresExposedGenitals?: boolean;
  requiresExposedGenitalsLead?: boolean;
  adaptsDiaperPullDown?: boolean;
  adaptsOverDiaper?: boolean;
  requiresClampsOff?: boolean;
  requiresDiaper?: boolean;
  requiresDryDiaper?: boolean;
  requiresWetDiaper?: boolean;
  requiresOnesie?: boolean;
  requiresPlasticPants?: boolean;
  requiresNoDiaper?: boolean;
  requiresWristsBound?: boolean;
  requiresBound?: boolean;
  requiresBlindfold?: boolean;
  requiresCollar?: boolean;
  allowsDynamicDiaperPutOn?: boolean;
}

export interface ComboRule {
  precededByTags: CardTag[];
  description: string;
  bonusDesire: number;
  bonusClimax: number;
  bonusDraw?: number;
  coolDownDelta?: number;
  durationMultiplier?: number;
}

export interface ActionCard {
  id: string;
  title: string;
  category: CategoryId;
  intensity: IntensityTier;
  tags: CardTag[];
  cost: number;
  durationSec: number;
  prompt: string;
  desireGain: number;
  climaxGain: number;
  coolDownDelta: number;
  comboRule?: ComboRule;
  requiredItems?: EquipId[];
  requiredItemAlternatives?: EquipId[][];
  subThemes?: SubThemeId[];
  mutualComfort?: boolean;
  sceneEffects?: SceneEffects;
  isStarter?: boolean;
  isFinale?: boolean;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
  defaultEnabled: boolean;
}

export interface IntensityMeta {
  tier: IntensityTier;
  label: string;
  summary: string;
}

export type VaultTokenKind =
  | 'key_surge'
  | 'streak_spark'
  | 'trap_wire'
  | 'calm_breath'
  | 'alarm';

export interface VaultToken {
  id: string;
  kind: VaultTokenKind;
  label: string;
  detail: string;
}

export type VaultRelicId =
  | 'skeleton_key'
  | 'velvet_glove'
  | 'double_lockpick'
  | 'steady_pulse'
  | 'safe_haven'
  | 'master_keychain';

export interface VaultRelic {
  id: VaultRelicId;
  name: string;
  description: string;
}

export interface VaultTrap {
  id: string;
  title: string;
  description: string;
  bonusKeysOnClear: number;
  turnsRemaining: number;
}

export interface VaultRoomNode {
  id: string;
  stage: IntensityTier;
  name: string;
  themeCategory: CategoryId;
  bonusTag: CardTag;
  lockTarget: number;
  alarmLimit: number;
  nextRoomIds: string[];
  flavor: string;
}

export type VaultChoiceRole = 'room_match' | 'safe_step' | 'bold_push';

export interface VaultTurnChoice {
  uid: string;
  card: ActionCard;
  role: VaultChoiceRole;
  roleLabel: string;
  roleHint: string;
  stepsForward: number;
  dieFaces: [number, number, number, number, number, number];
  dieRangeLabel: string;
  holdKeys: number;
  safeDraw: boolean;
  streakStepsGain: number;
  roomMatchFallbackReason?: string | null;
  matchOwnerName?: string;
  matchCategory?: CategoryId;
  matchIsAuto?: boolean;
  matchRoomStage?: IntensityTier;
  softClothingPrep?: boolean;
  previouslyShown?: boolean;
  /** Concise pre-selection slot modifier delta shown on PlayingCard */
  slotDeltaBadge?: string;
  /** True when resolving this slot mixes +1 temporary Alarm into the pouch */
  extraAlarmRisk?: boolean;
}

export type VaultTurnStage =
  | 'CHOOSE_CARD'
  | 'PERFORMING_CARD'
  | 'RESOLVE_TOKEN'
  | 'ROOM_BREACHED';

export type BoardLayoutStyle = 'winding_path' | 'twin_wings' | 'spiral_vault';

export type PawnTokenIcon = 'crown' | 'heart' | 'key' | 'flame' | 'gem' | 'rose';

export type PawnColorId =
  | 'sapphire'
  | 'rose'
  | 'gold'
  | 'emerald'
  | 'violet'
  | 'ruby';

export type BoardSpecialTileKind =
  | 'none'
  | 'chest'
  | 'sanctuary'
  | 'trap'
  | 'swap_fountain'
  | 'spark';

export interface BoardRoomSlot {
  roomId: string;
  themeCategory: CategoryId;
  specialTiles: Record<number, BoardSpecialTileKind>;
}

export type WarmUpCurve = 'quicker';

export interface BoardConfig {
  layout: BoardLayoutStyle;
  warmUpCurve?: WarmUpCurve;
  pawnA: { icon: PawnTokenIcon; color: PawnColorId };
  pawnB: { icon: PawnTokenIcon; color: PawnColorId };
  rooms: Record<string, BoardRoomSlot>;
}

export interface PartnerVaultProgress {
  position: number;
  unlockedStage: IntensityTier;
  keys: number;
  totalKeysReceived?: number;
  currentRoomId: string;
  completedRoomIds: string[];
  relics: VaultRelicId[];
  peekUsedInRoom: boolean;
  shieldUsedInRoom: boolean;
  unbankedKeys: number;
  streakCount: number;
  streakSteps: number;
  alarmsInStreak: number;
  activeTrap: VaultTrap | null;
  peekedToken: VaultToken | null;
  freeSwapsLeft: number;
}

export interface VaultMoveAnimation {
  partnerIndex: 0 | 1;
  fromPosition: number;
  toPosition: number;
  roomId: string;
  timestamp: number;
}

export interface TriggeredRelicNotice {
  id: string;
  relicId: VaultRelicId;
  relicName: string;
  headline: string;
  detail: string;
  tone: 'gold' | 'emerald' | 'rose';
}

export interface SpecialTileLandingNotice {
  id: string;
  tileKind: Exclude<BoardSpecialTileKind, 'none'>;
  globalSpace: number;
  label: string;
  effectText: string;
  detailText: string;
  timestamp: number;
}

export interface VaultState {
  nodes: Record<string, VaultRoomNode>;
  currentRoomId: string;
  completedRoomIds: string[];
  partnerProgress: [PartnerVaultProgress, PartnerVaultProgress];
  firstToFinishPartnerIndex?: 0 | 1 | null;
  winnerPartnerIndex: 0 | 1 | null;
  turnStage: VaultTurnStage;
  currentChoices: VaultTurnChoice[];
  activeChoice: VaultTurnChoice | null;
  roomKeysBanked: number;
  unbankedKeys: number;
  streakCount: number;
  streakSteps: number;
  alarmsInStreak: number;
  bustedThisTurn: boolean;
  freeSwapsLeftInTurn: number;
  triggeredBoardSpaces: string[];
  recentDealtCardIds?: string[];
  shownCardIds?: string[];
  lastBoardEvent: string | null;
  lastSpecialTileEvents?: SpecialTileLandingNotice[];
  lastMoveAnimation?: VaultMoveAnimation | null;
  /** Secondary animated movement triggered AFTER bag draw reveals Passion Leap */
  postTokenMoveAnimation?: VaultMoveAnimation | null;
  /** Special tile events triggered by the secondary Passion Leap move */
  postTokenSpecialTileEvents?: SpecialTileLandingNotice[];
  lastDieRoll?: {
    roll: number;
    tier: IntensityTier;
    faces: [number, number, number, number, number, number];
    isSafeStep?: boolean;
    role?: VaultChoiceRole;
    timestamp: number;
  } | null;
  lastRelicTriggers?: TriggeredRelicNotice[];
  lastTrapCleared?: { title: string; bonusKeys: number } | null;
  tokenBag: VaultTokenKind[];
  lastDrawnToken: VaultToken | null;
  lastResolutionSummary: string | null;
  peekedToken: VaultToken | null;
  peekUsedInRoom: boolean;
  shieldUsedInRoom: boolean;
  activeTrap: VaultTrap | null;
  relics: VaultRelicId[];
  pendingBreach: {
    clearedRoomName: string;
    offeredRelicIds: VaultRelicId[];
    nextRoomIds: string[];
  } | null;
  pendingGateUndress?: {
    partnerIndex: 0 | 1;
    partnerName: string;
    garmentId: ClothingItemId;
    garmentLabel: string;
    roomName: string;
  } | null;
  pendingRestraintSkip?: {
    skippedPartnerIndex: 0 | 1;
    skippedPartnerName: string;
    actingPartnerName: string;
    restraintReason: string;
  } | null;
  pendingPacifierNotice?: {
    partnerIndex: 0 | 1;
    partnerName: string;
    turnsRemaining: number;
  } | null;
}

export type FinalePreference =
  | 'both_together'
  | 'take_turns_both'
  | 'auto_matched'
  | 'choose_at_finale';

export interface SessionLimits {
  enabledCategories: Record<CategoryId, boolean>;
  maxIntensity: IntensityTier;
  blockedCardIds: string[];
  availableItems: Record<EquipId, boolean>;
  partnerComfort: [PartnerComfortProfile, PartnerComfortProfile];
  finalePreference: FinalePreference;
  boardConfig?: BoardConfig;
}

export type SessionPace = 'standard' | 'extended';

export type GamePhase =
  | 'SETUP'
  | 'WAGERS'
  | 'PLAYING'
  | 'FINALE_UNLOCKED'
  | 'AFTERCARE_SUMMARY';

export type WagerCategory = 'sexual' | 'chore' | 'punishment';

export type WagerDurationUnit =
  | 'seconds'
  | 'minutes'
  | 'hours'
  | 'days'
  | 'evenings'
  | 'mornings'
  | 'nights'
  | 'weekend_days'
  | 'ice_cubes'
  | 'sets'
  | 'times'
  | 'swats';

export interface WagerDurationSpec {
  baseAmount: number;
  penaltyPerTier: number;
  unit: WagerDurationUnit;
  suffix?: string;
}

export interface WagerPreset {
  id: string;
  category: WagerCategory;
  title: string;
  description: string;
  baseDurationText: string;
  scaledText: string;
  durationSpec: WagerDurationSpec;
}

export type WagerRecipient = 'loser' | 'winner';

export interface PartnerWager {
  presetId: string | null;
  category: WagerCategory;
  title: string;
  description: string;
  baseDurationText: string;
  scaledText?: string;
  durationSpec?: WagerDurationSpec;
  recipient?: WagerRecipient;
}

export interface SessionWagers {
  enabled: boolean;
  scaleByMargin: boolean;
  owedByPartnerA: PartnerWager | null;
  owedByPartnerB: PartnerWager | null;
}

export type ColorThemeId = 'blush_plum' | 'cream_berry' | 'cocoa_apricot';

export type TableTab = 'table' | 'limits' | 'rules' | 'settings';

export interface PlayedRecord {
  uid: string;
  card: ActionCard;
  leadPartnerIndex: 0 | 1;
  turn: number;
  role: VaultChoiceRole;
  keysEarned: number;
  passed: boolean;
}

export interface GameSession {
  partners: [PartnerProfile, PartnerProfile];
  activePartnerIndex: 0 | 1;
  turn: number;
  phase: GamePhase;
  pace: SessionPace;
  partnerStates: [PartnerSceneState, PartnerSceneState];
  playHistory: PlayedRecord[];
  finaleCard: ActionCard | null;
  limits: SessionLimits;
  vault: VaultState;
  wagers?: SessionWagers;
  soundEnabled: boolean;
  startedAt?: number;
  endedAt?: number;
}
