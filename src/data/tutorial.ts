import { BoardSpecialTileKind, PartnerProfile } from '../types/game';
import { VAULT_SLOT_MODIFIERS, VAULT_SWAP_COSTS } from '../utils/vault';

export type TutorialChapterId = 'setup' | 'wagers' | 'table';

export type TutorialSetupTab =
  | 'session'
  | 'board'
  | 'items'
  | 'comfort_a'
  | 'comfort_b';

export type ContextualTutorialTipId =
  | 'first_bank_keep'
  | 'first_alarm_bust'
  | 'first_gate_arrival'
  | 'first_gate_unlocked';

export interface TutorialHintStatus {
  done: boolean;
  text: string;
}

export interface TutorialLiveContext {
  partners: [PartnerProfile, PartnerProfile];
}

export interface TutorialStep {
  id: string;
  chapter: TutorialChapterId;
  chapterLabel: string;
  title: string;
  body: string;
  /** Empty string shows a clean centered modal card without a cutout. */
  targetSelector: string;
  requiredSetupTab?: TutorialSetupTab;
  preferredMobilePane?: 'cards' | 'board';
  padding?: number;
  shouldSkip?: (ctx: TutorialLiveContext) => boolean;
  getHintStatus?: (ctx: TutorialLiveContext) => TutorialHintStatus;
  nextLabel?: string;
}

export interface TutorialStorageState {
  autoStartDone: boolean;
  dismissed: boolean;
  completedChapters: Record<TutorialChapterId, boolean>;
  seenSpecialTiles: BoardSpecialTileKind[];
  seenContextualTips: ContextualTutorialTipId[];
}

export const TUTORIAL_STORAGE_KEY = 'velvet-vault-tutorial-v1';

export const DEFAULT_TUTORIAL_STORAGE: TutorialStorageState = {
  autoStartDone: false,
  dismissed: false,
  completedChapters: {
    setup: false,
    wagers: false,
    table: false,
  },
  seenSpecialTiles: [],
  seenContextualTips: [],
};

export const CONTEXTUAL_TUTORIAL_TIPS: Record<
  ContextualTutorialTipId,
  { title: string; body: string }
> = {
  first_bank_keep: {
    title: 'Bank vs. Keep Your Keys',
    body: 'Bank Keys saves your unbanked Keys safely toward your total score so you can’t lose them to an Alarm. Keep Keys leaves them on the table to push your streak higher—consecutive turns earn bonus Keys on top, though hitting the room’s Alarm limit busts the unbanked pot.',
  },
  first_alarm_bust: {
    title: 'Alarm Limit Hit — You Busted',
    body: 'Hitting the room’s Alarm limit clears your unbanked Hold Pot and resets your streak (you still keep your banked Keys safely and salvage 1 Key). A light Trap also attaches to your next card—Bank earlier next time to protect bigger pots.',
  },
  first_gate_arrival: {
    title: 'Unlocking a Room Gate',
    body: 'You reached a Room Gate! Spend the required Keys to unlock the door into the next room. Opening a gate also removes one garment as the game heats up.',
  },
  first_gate_unlocked: {
    title: 'Claiming a Personal Relic',
    body: 'Relics are special perks you keep for the rest of the game after unlocking a gate. Each Relic gives an ongoing edge—like blocking Alarms, saving Keys on a bust, or peeking at upcoming tokens.',
  },
};

export const SPECIAL_TILE_FIRST_TIME_TIPS: Record<
  Exclude<BoardSpecialTileKind, 'none'>,
  string
> = {
  chest:
    'First time landing here! Elixir Key Caches reward instant Personal Keys—the first partner to reach one claims +2 Keys, and the second gets +1.',
  sanctuary:
    'First time landing here! Rose Blindfold Havens are a safe breather: they clear 1 active Alarm right away, or award +1 bonus Key if you have no Alarms.',
  trap:
    'First time landing here! Silk Cuffs Traps use the full guide timer on your next card. Completing that card clears the trap and awards +2 bonus Keys.',
  swap_fountain:
    'First time landing here! Desire Fountains grant +1 extra Free Prompt Swap for this turn so you can refresh a card without spending Keys.',
  spark:
    'First time landing here! Passion Leaps bounce your pawn +1 extra space closer to the Gate and add +1 Streak Step toward bigger bonus payouts.',
};

const isDefaultName = (name: string, fallback: string) => {
  const trimmed = name.trim();
  return trimmed.length === 0 || trimmed.toLowerCase() === fallback.toLowerCase();
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  // ── CHAPTER 1: SETUP ──────────────────────────────────────────
  {
    id: 'setup-welcome',
    chapter: 'setup',
    chapterLabel: 'Welcome',
    title: 'Welcome to The Velvet Vault',
    body: 'Take turns picking cards, rolling to move across 4 rooms, and collecting Keys. Whoever collects the most Keys and reaches the Inner Vault wins the race and your chosen wager.',
    targetSelector: '',
    requiredSetupTab: 'session',
    nextLabel: 'Get Started',
  },
  {
    id: 'setup-partners',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Partner Names & Gender',
    body: 'Enter both names and pick each partner’s gender so every card uses the right names and pronouns.',
    targetSelector: '[data-tutorial="setup-partners"]',
    requiredSetupTab: 'session',
    padding: 10,
    getHintStatus: ({ partners }) => {
      const aSet = !isDefaultName(partners[0].name, 'Partner A');
      const bSet = !isDefaultName(partners[1].name, 'Partner B');
      if (aSet && bSet) {
        return { done: true, text: 'Both names entered — ready for Next.' };
      }
      return {
        done: false,
        text: 'Fill out both names and genders above before clicking Next.',
      };
    },
  },
  {
    id: 'setup-finish-sensitivity',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Finish Sensitivity',
    body: 'If the man ejaculates quickly, select Quick-Finish. If he can handle longer, select Standard.',
    targetSelector: '[data-tutorial="setup-finish-sensitivity"]',
    requiredSetupTab: 'session',
    padding: 8,
    shouldSkip: ({ partners }) =>
      partners[0].gender !== 'male' && partners[1].gender !== 'male',
    getHintStatus: () => ({
      done: false,
      text: 'Pick Quick-Finish or Standard above, then click Next.',
    }),
  },
  {
    id: 'setup-climax-pathway',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Climax Pathway',
    body: 'If the woman can climax with PIV, select PIV Focus. If she needs clitoral stimulation, select Clitoral Focus.',
    targetSelector: '[data-tutorial="setup-climax-pathway"]',
    requiredSetupTab: 'session',
    padding: 8,
    shouldSkip: ({ partners }) =>
      partners[0].gender !== 'female' && partners[1].gender !== 'female',
    getHintStatus: () => ({
      done: false,
      text: 'Pick PIV Focus or Clitoral Focus above, then click Next.',
    }),
  },
  {
    id: 'setup-edging-pace-a',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Edging Pace — First Partner',
    body: 'Some cards will bring your partner to the edge. Off turns edging off, Slow Build gives extra time to reach the edge, and Quick gives shorter time to reach the edge.',
    targetSelector: '[data-tutorial="setup-edging-pace-a"]',
    requiredSetupTab: 'session',
    padding: 8,
    getHintStatus: ({ partners }) => ({
      done: false,
      text: `Choose Off, Slow Build, or Quick for ${
        partners[0].name.trim() || 'Partner A'
      }, then click Next.`,
    }),
  },
  {
    id: 'setup-edging-pace-b',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Edging Pace — Second Partner',
    body: 'Some cards will bring your partner to the edge. Off turns edging off, Slow Build gives extra time to reach the edge, and Quick gives shorter time to reach the edge.',
    targetSelector: '[data-tutorial="setup-edging-pace-b"]',
    requiredSetupTab: 'session',
    padding: 8,
    getHintStatus: ({ partners }) => ({
      done: false,
      text: `Choose Off, Slow Build, or Quick for ${
        partners[1].name.trim() || 'Partner B'
      }, then click Next.`,
    }),
  },
  {
    id: 'setup-pace',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Session Pace',
    body: 'Choose either a shorter game (Standard Evening) or a longer game (Slow Burn).',
    targetSelector: '[data-tutorial="setup-pace"]',
    requiredSetupTab: 'session',
    padding: 10,
    getHintStatus: () => ({
      done: false,
      text: 'Select a shorter or longer game, then click Next.',
    }),
  },
  {
    id: 'setup-finale',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Final Cooperative Objective',
    body: 'This sets how the Inner Vault finale guides you both at the end. Click Next to jump to the Game Board & Pawns tab.',
    targetSelector: '[data-tutorial="setup-finale"]',
    requiredSetupTab: 'session',
    padding: 10,
    nextLabel: 'Next: Board Tab',
  },
  {
    id: 'setup-board-layouts',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Choose Your Board Layout',
    body: 'Pick one of three illustrated 4-room boards.',
    targetSelector: '[data-tutorial="board-layouts"]',
    requiredSetupTab: 'board',
    padding: 10,
    getHintStatus: () => ({
      done: false,
      text: 'Tap a board style you like, then click Next.',
    }),
  },
  {
    id: 'setup-board-pawns',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Customize Partner Pawns',
    body: 'Pick a board piece icon and enamel color for each partner so you can spot each other easily on the map.',
    targetSelector: '[data-tutorial="board-pawns"]',
    requiredSetupTab: 'board',
    padding: 10,
  },
  {
    id: 'setup-board-tiles',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Special Board Spaces',
    body: 'For your first game, leave the tiles as they are. In future games, you can manually change or shuffle the tiles right here.',
    targetSelector: '[data-tutorial="board-tiles"]',
    requiredSetupTab: 'board',
    padding: 10,
    nextLabel: 'Next: Items Tab',
  },
  {
    id: 'setup-items',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Available Items & Props',
    body: 'Toggle every toy, restraint, and prop you actually own. Your choices auto-save so cards will never ask for something you turned off.',
    targetSelector: '[data-tutorial="items-panel"]',
    requiredSetupTab: 'items',
    padding: 8,
    nextLabel: 'Next: Comfort',
  },
  {
    id: 'setup-comfort-tier',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Max Intensity Tier',
    body: 'Set each partner’s comfort ceiling independently. Cards above a partner’s max tier won’t be dealt to them.',
    targetSelector: '[data-tutorial="comfort-tier"]',
    requiredSetupTab: 'comfort_a',
    padding: 10,
  },
  {
    id: 'setup-comfort-categories',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Comfort & Categories',
    body: 'Everything turned on here means this partner is comfortable receiving any of those categories. Go through and select all the categories you want enabled. If a specific card comes up that you are not comfortable with, you can also turn off individual cards anytime in Limits.',
    targetSelector: '[data-tutorial="comfort-categories-list"]',
    requiredSetupTab: 'comfort_a',
    padding: 10,
    getHintStatus: () => ({
      done: false,
      text: 'Turn on/off any categories you want below, then click Next.',
    }),
  },
  {
    id: 'setup-comfort-room-match',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: '4 Room Match Settings',
    body: `Pick each partner’s favorite category for each of the 4 rooms. When cards are dealt for them in that room, the ${VAULT_SLOT_MODIFIERS.room_match.shortName} slot prioritizes that pick while respecting every boundary.`,
    targetSelector: '[data-tutorial="comfort-room-match"]',
    requiredSetupTab: 'comfort_a',
    padding: 10,
  },
  {
    id: 'setup-comfort-b',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Review the Second Partner',
    body: 'Remember to check the second partner’s comfort tab too—everything selected there means they are comfortable receiving those categories, and you can customize their Room Match picks too.',
    targetSelector: '[data-tutorial="comfort-b-tab"]',
    requiredSetupTab: 'comfort_b',
    padding: 8,
  },
  {
    id: 'setup-launch',
    chapter: 'setup',
    chapterLabel: 'Setup',
    title: 'Set Wagers & Start',
    body: 'When you’re happy with setup, click Set Wagers & Start Game. A short guide will continue once you reach the Wagers page.',
    targetSelector: '[data-tutorial="setup-launch"]',
    requiredSetupTab: 'comfort_b',
    padding: 8,
    nextLabel: 'Got It',
  },

  // ── CHAPTER 2: WAGERS ─────────────────────────────────────────
  {
    id: 'wagers-stakes',
    chapter: 'wagers',
    chapterLabel: 'Wagers',
    title: 'Each Partner’s Stake',
    body: 'Tap either card to choose what happens at the end of the race. On Sexual & Kink favors, you can pick whether the Winner or Loser receives it.',
    targetSelector: '[data-tutorial="wagers-stakes"]',
    padding: 10,
  },
  {
    id: 'wagers-margin',
    chapter: 'wagers',
    chapterLabel: 'Wagers',
    title: 'Score-Margin Scaling',
    body: 'Toggle this on if winning by 10+ or 21+ points should add extra bonus days, time, or reps to the wager. You can also copy one stake to both partners.',
    targetSelector: '[data-tutorial="wagers-margin"]',
    padding: 10,
  },
  {
    id: 'wagers-library',
    chapter: 'wagers',
    chapterLabel: 'Wagers',
    title: 'Pick, Write, or Skip Wagers',
    body: 'Browse all wagers below—filter by category or pick Winner/Loser for Sexual & Kink favors. You can also tap Write Custom Wager to create your own terms, or skip wagers to play casual.',
    targetSelector: '[data-tutorial="wagers-library"]',
    padding: 10,
    nextLabel: 'Got It',
  },

  // ── CHAPTER 3: ACTIVE TABLE ───────────────────────────────────
  {
    id: 'table-hud',
    chapter: 'table',
    chapterLabel: 'Vault Table',
    title: 'Winning With Keys & Turning Off Cards',
    body: 'Winning the game is based on collecting Keys—only banked and spent Keys count toward your final Score. Open Stakes, Pouch & Relics, Memory, or Limits anytime. Inside Limits → Individual Cards, you can turn off any specific card if either partner isn’t comfortable with it.',
    targetSelector: '[data-tutorial="table-hud"]',
    preferredMobilePane: 'cards',
    padding: 8,
  },
  {
    id: 'table-board',
    chapter: 'table',
    chapterLabel: 'Vault Table',
    title: 'Live 2D Game Board',
    body: 'Watch both pawns move toward each room gate. The first time either partner lands on a special space, its pop-up will explain what it does.',
    targetSelector: '[data-tutorial="table-board"]',
    preferredMobilePane: 'board',
    padding: 8,
  },
  {
    id: 'table-choices',
    chapter: 'table',
    chapterLabel: 'Vault Table',
    title: 'Card Slots, Swapping & Re-Dealing',
    body: `Tap any card box to open it. Each card shows its spaces, Keys, and Alarm risk badge. You get ${VAULT_SWAP_COSTS.freeSingleSwapsPerTurn} free Swap each turn—extra swaps cost ${VAULT_SWAP_COSTS.paidSingleSwapKeys}K and Re-deal All costs ${VAULT_SWAP_COSTS.redealWithFreeSwapKeys}–${VAULT_SWAP_COSTS.redealWithoutFreeSwapKeys}K.`,
    targetSelector: '[data-tutorial="table-choices"]',
    preferredMobilePane: 'cards',
    padding: 8,
  },
  {
    id: 'table-menu',
    chapter: 'table',
    chapterLabel: 'Vault Table',
    title: 'Help & Replay Tutorial',
    body: 'Open this menu anytime for How to Play, Settings, or to replay this tutorial from the start—including resetting first-time board space and gameplay tips.',
    targetSelector: '[data-tutorial="topbar-menu"]',
    preferredMobilePane: 'cards',
    padding: 6,
    nextLabel: 'Start Playing',
  },
];

export function loadTutorialStorage(): TutorialStorageState {
  try {
    const raw = localStorage.getItem(TUTORIAL_STORAGE_KEY);
    if (!raw) return DEFAULT_TUTORIAL_STORAGE;
    const parsed = JSON.parse(raw) as Partial<TutorialStorageState>;
    return {
      autoStartDone: Boolean(parsed.autoStartDone),
      dismissed: Boolean(parsed.dismissed),
      completedChapters: {
        setup: Boolean(parsed.completedChapters?.setup),
        wagers: Boolean(parsed.completedChapters?.wagers),
        table: Boolean(parsed.completedChapters?.table),
      },
      seenSpecialTiles: Array.isArray(parsed.seenSpecialTiles)
        ? parsed.seenSpecialTiles
        : [],
      seenContextualTips: Array.isArray(parsed.seenContextualTips)
        ? parsed.seenContextualTips
        : [],
    };
  } catch {
    return DEFAULT_TUTORIAL_STORAGE;
  }
}

export function saveTutorialStorage(state: TutorialStorageState): void {
  try {
    localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
