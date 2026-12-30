import { useCallback, useEffect, useState } from 'react';
import { FinaleView } from './components/FinaleView';
import { LimitsView } from './components/LimitsView';
import { RulesView } from './components/RulesView';
import { SettingsView } from './components/SettingsView';
import { SetupView } from './components/SetupView';
import { TableView } from './components/TableView';
import { TopBar } from './components/TopBar';
import { TutorialOverlay } from './components/TutorialOverlay';
import { WagersView } from './components/WagersView';
import { CATEGORIES } from './data/cards';
import {
  createDefaultFinalePreference,
  createDefaultRoomMatchPreferences,
  createDefaultScaleSettings,
  normalizePacingPreferences,
  SUB_THEMES,
} from './data/comfort';
import { EQUIP_ITEMS } from './data/items';
import {
  ContextualTutorialTipId,
  loadTutorialStorage,
  saveTutorialStorage,
  TUTORIAL_STEPS,
  TutorialChapterId,
  TutorialSetupTab,
  TutorialStorageState,
} from './data/tutorial';
import {
  ActionCard,
  BoardSpecialTileKind,
  CategoryId,
  ColorThemeId,
  FinalePreference,
  GameSession,
  IntensityTier,
  PartnerProfile,
  PartnerSceneState,
  ScaleLevel,
  SessionLimits,
  SessionPace,
  SessionWagers,
  TableTab,
  VaultRelicId,
  WristRestraintKind,
} from './types/game';
import {
  advanceVaultRoom,
  bankVaultKeys,
  clearSceneCondition,
  completeVaultAction,
  createDefaultLimits,
  createInitialSession,
  dealFreshVaultChoices,
  dismissGateUndressNotice,
  dismissPacifierNotice,
  dismissRestraintSkipNotice,
  getInitialClothesOn,
  passVaultChoiceToSelect,
  peekVaultToken,
  pushVaultDeeper,
  reconcileLimitsMidSession,
  recordRecentFinaleId,
  selectVaultChoice,
  swapSingleVaultChoice,
  switchVaultLead,
  syncLimitsSummary,
  unlockVaultGate,
} from './utils/engine';
import { SceneConditionKey } from './utils/personalize';
import { soundEngine } from './utils/sound';
import {
  applyColorTheme,
  loadUiSettings,
  saveUiSettings,
  UiSettings,
} from './utils/theme';
import {
  getChoiceDieFaces,
  getChoiceDieRangeLabel,
  getRouteLength,
  sanitizeBoardConfig,
} from './utils/vault';

const SESSION_STORAGE_KEY = 'coop_escalation_session_v1';
const PREFS_STORAGE_KEY = 'coop_escalation_prefs_v1';

interface SavedPrefs {
  partners: [PartnerProfile, PartnerProfile];
  pace: SessionPace;
  limits: SessionLimits;
}

function isValidScaleLevel(v: unknown): v is ScaleLevel {
  return v === 1 || v === 2 || v === 3 || v === 4 || v === 5;
}

function isValidFinalePreference(v: unknown): v is FinalePreference {
  return (
    v === 'both_together' ||
    v === 'take_turns_both' ||
    v === 'auto_matched' ||
    v === 'choose_at_finale'
  );
}

function migrateSavedLimits(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const obj = raw as {
    partnerComfort?: unknown[];
    finalePreference?: unknown;
  };

  const defaultScales = createDefaultScaleSettings();
  const defaultFinalePref = createDefaultFinalePreference();

  const migratedComfort = Array.isArray(obj.partnerComfort)
    ? obj.partnerComfort.map((c, idx) => {
        if (!c || typeof c !== 'object') return c;
        const comfortObj = c as {
          enabledCategories?: Record<string, unknown>;
          enabledSubThemes?: Record<string, unknown>;
          scales?: Partial<Record<keyof typeof defaultScales, unknown>>;
          preferredMatchCategory?: unknown;
          preferredSubThemeId?: unknown;
          roomMatchPreferences?: Record<string, unknown>;
        };

        const rawScales = comfortObj.scales ?? {};
        const nextScales = {
          impactStrikes: isValidScaleLevel(rawScales.impactStrikes)
            ? rawScales.impactStrikes
            : defaultScales.impactStrikes,
        };

        const rawSubs = comfortObj.enabledSubThemes ?? {};
        const nextSubs: Record<string, boolean> = {};
        const impactCatOn = Boolean(comfortObj.enabledCategories?.impact);

        for (const st of SUB_THEMES) {
          const existing = rawSubs[st.id];
          if (typeof existing === 'boolean') {
            nextSubs[st.id] = existing;
            continue;
          }

          if (
            (st.id === 'riding_crop_impact' ||
              st.id === 'belt_impact' ||
              st.id === 'cane_impact') &&
            typeof rawSubs.crop_belt_cane === 'boolean'
          ) {
            nextSubs[st.id] = rawSubs.crop_belt_cane;
          } else if (
            (st.id === 'controlled_biting' || st.id === 'hair_pulling') &&
            typeof rawSubs.biting_hair_pull === 'boolean'
          ) {
            nextSubs[st.id] = rawSubs.biting_hair_pull;
          } else if (
            (st.id === 'leather_paddle_impact' ||
              st.id === 'padded_paddle_impact') &&
            typeof rawSubs.paddle_impact === 'boolean'
          ) {
            nextSubs[st.id] = rawSubs.paddle_impact;
          } else if (st.id.startsWith('impact_pos_')) {
            nextSubs[st.id] = impactCatOn;
          } else {
            nextSubs[st.id] = st.defaultEnabled;
          }
        }

        const rawPrefCat = comfortObj.preferredMatchCategory;
        const validPrefCat =
          typeof rawPrefCat === 'string' &&
          rawPrefCat !== 'aftercare' &&
          CATEGORIES.some((cat) => cat.id === rawPrefCat)
            ? (rawPrefCat as CategoryId)
            : null;

        const rawPrefSub = comfortObj.preferredSubThemeId;
        const matchedPrefSub =
          validPrefCat && typeof rawPrefSub === 'string'
            ? SUB_THEMES.find(
                (st) => st.id === rawPrefSub && st.category === validPrefCat
              )
            : undefined;
        const validPrefSub = matchedPrefSub ? matchedPrefSub.id : null;

        const enabledCatsBool = CATEGORIES.reduce(
          (acc, cat) => {
            acc[cat.id] = Boolean(comfortObj.enabledCategories?.[cat.id]);
            return acc;
          },
          {} as Record<CategoryId, boolean>
        );
        const defaultRooms = createDefaultRoomMatchPreferences(
          enabledCatsBool,
          idx === 1 ? 1 : 0
        );
        const rawRooms = comfortObj.roomMatchPreferences;
        const nextRooms: Record<IntensityTier, CategoryId | null> = {
          1: null,
          2: null,
          3: null,
          4: null,
        };
        for (const stage of [1, 2, 3, 4] as IntensityTier[]) {
          if (
            rawRooms &&
            typeof rawRooms === 'object' &&
            Object.prototype.hasOwnProperty.call(rawRooms, String(stage))
          ) {
            const rawVal = rawRooms[String(stage)];
            nextRooms[stage] =
              typeof rawVal === 'string' &&
              rawVal !== 'aftercare' &&
              CATEGORIES.some((cat) => cat.id === rawVal)
                ? (rawVal as CategoryId)
                : null;
          } else if (validPrefCat) {
            nextRooms[stage] = validPrefCat;
          } else {
            nextRooms[stage] = defaultRooms[stage];
          }
        }

        return {
          ...comfortObj,
          enabledSubThemes: nextSubs,
          scales: nextScales,
          pacing: normalizePacingPreferences(
            (comfortObj as { pacing?: Record<string, unknown> }).pacing as
              | Parameters<typeof normalizePacingPreferences>[0]
              | undefined
          ),
          preferredMatchCategory: validPrefCat,
          preferredSubThemeId: validPrefSub,
          roomMatchPreferences: nextRooms,
        };
      })
    : obj.partnerComfort;

  const rawItems =
    typeof (obj as { availableItems?: Record<string, unknown> }).availableItems ===
    'object'
      ? (obj as { availableItems?: Record<string, unknown> }).availableItems ?? {}
      : {};
  const mergedItems = EQUIP_ITEMS.reduce(
    (acc, it) => {
      acc[it.id] =
        typeof rawItems[it.id] === 'boolean'
          ? (rawItems[it.id] as boolean)
          : it.defaultAvailable;
      return acc;
    },
    {} as Record<string, boolean>
  );

  return {
    ...obj,
    availableItems: mergedItems,
    finalePreference: isValidFinalePreference(obj.finalePreference)
      ? obj.finalePreference
      : defaultFinalePref,
    partnerComfort: migratedComfort,
  };
}

function isValidLimits(limits: unknown): limits is SessionLimits {
  if (!limits || typeof limits !== 'object') return false;
  const l = limits as SessionLimits;
  if (
    !l.enabledCategories ||
    !l.availableItems ||
    !Array.isArray(l.partnerComfort) ||
    l.partnerComfort.length !== 2 ||
    !isValidFinalePreference(l.finalePreference)
  ) {
    return false;
  }
  const hasAllCategories = CATEGORIES.every(
    (cat) => typeof l.enabledCategories[cat.id] === 'boolean'
  );
  const hasAllItems = EQUIP_ITEMS.every(
    (it) => typeof l.availableItems[it.id] === 'boolean'
  );
  const hasBothComfort = l.partnerComfort.every(
    (c) =>
      c &&
      typeof c.maxIntensity === 'number' &&
      c.enabledCategories &&
      CATEGORIES.every(
        (cat) => typeof c.enabledCategories[cat.id] === 'boolean'
      ) &&
      c.enabledSubThemes &&
      SUB_THEMES.every((st) => typeof c.enabledSubThemes[st.id] === 'boolean') &&
      c.scales &&
      isValidScaleLevel(c.scales.impactStrikes)
  );
  return hasAllCategories && hasAllItems && hasBothComfort;
}

function isValidPartners(
  partners: unknown
): partners is [PartnerProfile, PartnerProfile] {
  if (!Array.isArray(partners) || partners.length !== 2) return false;
  return partners.every(
    (p) =>
      p &&
      typeof p.name === 'string' &&
      (p.gender === 'male' || p.gender === 'female')
  );
}

function loadSavedPrefs(): SavedPrefs {
  const fallback: SavedPrefs = {
    partners: [
      { name: 'Partner A', gender: 'male' },
      { name: 'Partner B', gender: 'female' },
    ],
    pace: 'standard',
    limits: createDefaultLimits(),
  };

  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
    const normalizedLimits = migrateSavedLimits(parsed.limits);
    if (!isValidPartners(parsed.partners) || !isValidLimits(normalizedLimits)) {
      return fallback;
    }
    const normalizedPace: SessionPace =
      parsed.pace === 'extended' ? 'extended' : 'standard';
    return {
      partners: parsed.partners,
      pace: normalizedPace,
      limits: syncLimitsSummary(normalizedLimits),
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [session, setSession] = useState<GameSession | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as GameSession;
      const normalizedLimits = migrateSavedLimits(parsed?.limits);
      if (
        !parsed ||
        !parsed.vault ||
        typeof parsed.vault.turnStage !== 'string' ||
        typeof parsed.vault.streakSteps !== 'number' ||
        !Array.isArray(parsed.vault.currentChoices) ||
        !Array.isArray(parsed.vault.partnerProgress) ||
        parsed.vault.partnerProgress.length !== 2 ||
        !isValidPartners(parsed.partners) ||
        !Array.isArray(parsed.partnerStates) ||
        parsed.partnerStates.length !== 2 ||
        !isValidLimits(normalizedLimits)
      ) {
        return null;
      }
      const synced = syncLimitsSummary(normalizedLimits);
      const board = sanitizeBoardConfig(synced.boardConfig, synced);
      const activePace: SessionPace =
        (parsed.pace as string) === 'extended' ? 'extended' : 'standard';
      const maxPos = getRouteLength(board.layout, activePace);
      const hydrateProgress = (
        p: GameSession['vault']['partnerProgress'][0],
        isActiveLead: boolean
      ): GameSession['vault']['partnerProgress'][0] => {
        const spentTolls = Array.isArray(p.completedRoomIds)
          ? p.completedRoomIds.reduce(
              (sum, id) => sum + (parsed.vault.nodes?.[id]?.lockTarget ?? 0),
              0
            )
          : 0;
        return {
          ...p,
          position: Math.max(0, Math.min(maxPos, p.position)),
          totalKeysReceived:
            typeof p.totalKeysReceived === 'number'
              ? p.totalKeysReceived
              : Math.max(0, (p.keys ?? 1) - 1 + spentTolls),
          unbankedKeys:
          typeof p.unbankedKeys === 'number'
            ? p.unbankedKeys
            : isActiveLead
            ? parsed.vault.unbankedKeys ?? 0
            : 0,
        streakCount:
          typeof p.streakCount === 'number'
            ? p.streakCount
            : isActiveLead
            ? parsed.vault.streakCount ?? 0
            : 0,
        streakSteps:
          typeof p.streakSteps === 'number'
            ? p.streakSteps
            : isActiveLead
            ? parsed.vault.streakSteps ?? 0
            : 0,
        alarmsInStreak:
          typeof p.alarmsInStreak === 'number'
            ? p.alarmsInStreak
            : isActiveLead
            ? parsed.vault.alarmsInStreak ?? 0
            : 0,
        activeTrap:
          p.activeTrap !== undefined
            ? p.activeTrap
            : isActiveLead
            ? parsed.vault.activeTrap ?? null
            : null,
        peekedToken:
          p.peekedToken !== undefined
            ? p.peekedToken
            : isActiveLead
            ? parsed.vault.peekedToken ?? null
            : null,
        freeSwapsLeft:
          typeof p.freeSwapsLeft === 'number'
            ? p.freeSwapsLeft
            : isActiveLead
            ? parsed.vault.freeSwapsLeftInTurn ?? 1
            : 1,
        };
      };

      const safeProgress: [
        GameSession['vault']['partnerProgress'][0],
        GameSession['vault']['partnerProgress'][1]
      ] = [
        hydrateProgress(parsed.vault.partnerProgress[0], parsed.activePartnerIndex === 0),
        hydrateProgress(parsed.vault.partnerProgress[1], parsed.activePartnerIndex === 1),
      ];
      const hydrateChoice = (
        c: GameSession['vault']['currentChoices'][0]
      ): GameSession['vault']['currentChoices'][0] => {
        const tier = c.role === 'safe_step' ? 1 : c.card.intensity;
        const isSafe = c.role === 'safe_step';
        return {
          ...c,
          dieFaces:
            !isSafe && Array.isArray(c.dieFaces)
              ? c.dieFaces
              : getChoiceDieFaces(c.role, tier),
          dieRangeLabel:
            !isSafe && typeof c.dieRangeLabel === 'string'
              ? c.dieRangeLabel
              : getChoiceDieRangeLabel(c.role, tier),
        };
      };

      const canonicalStageById: Record<string, 1 | 2 | 3 | 4> = {
        s1_foyer: 1,
        s2_left: 2,
        s2_right: 2,
        s3_left: 3,
        s3_right: 3,
        s4_vault: 4,
      };
      const normalizedNodes = Object.fromEntries(
        Object.entries(parsed.vault.nodes ?? {}).map(([id, node]) => [
          id,
          {
            ...node,
            stage: canonicalStageById[id] ?? node.stage,
          },
        ])
      );

      const hydratePartnerState = (
        rawState: unknown,
        partnerProfile?: PartnerProfile
      ): PartnerSceneState => {
        const defaultClothes = getInitialClothesOn(synced, partnerProfile);
        const s = (rawState ?? {}) as Partial<PartnerSceneState> & {
          silentRule?: boolean;
          pacifierIn?: boolean;
        };
        const rawWrists = s.wristsBound as string | null | undefined;
        const wristsBound: WristRestraintKind =
          rawWrists === 'front' ||
          rawWrists === 'back' ||
          rawWrists === 'overhead' ||
          rawWrists === 'mitts'
            ? rawWrists
            : rawWrists === 'spread'
            ? 'overhead'
            : 'none';
        const isMuted = Boolean(s.isMuted ?? s.silentRule);
        const hasPacifier = Boolean(s.hasPacifier ?? s.pacifierIn);
        const clothesOn = Array.isArray(s.clothesOn)
          ? s.clothesOn.filter((id) => (id as string) !== 'cloth_socks')
          : [...defaultClothes];
        return {
          wristsBound,
          anklesBound: Boolean(s.anklesBound),
          blindfolded: Boolean(s.blindfolded),
          earplugs: Boolean(s.earplugs),
          collared: Boolean(s.collared),
          clampsOn: Boolean(s.clampsOn),
          isMuted,
          muteTurnsRemaining:
            typeof s.muteTurnsRemaining === 'number'
              ? s.muteTurnsRemaining
              : isMuted
              ? 2
              : 0,
          hasPacifier,
          pacifierTurnsRemaining:
            typeof s.pacifierTurnsRemaining === 'number'
              ? s.pacifierTurnsRemaining
              : hasPacifier
              ? 2
              : 0,
          diapered: s.diapered ?? null,
          diaperWet: Boolean(s.diaperWet),
          diaperOpen: Boolean(s.diaperOpen),
          onesieOn: Boolean(s.onesieOn),
          plasticPantsOn: Boolean(s.plasticPantsOn),
          chestHarnessOn: Boolean(s.chestHarnessOn),
          buttPlugOn: Boolean(s.buttPlugOn),
          posture: s.posture ?? 'free',
          clothing:
            s.clothing ??
            (clothesOn.length === 0
              ? 'nude'
              : clothesOn.length <= 2
              ? 'partial'
              : 'clothed'),
          clothesOn,
        };
      };

      const hydratedStates: [
        GameSession['partnerStates'][0],
        GameSession['partnerStates'][1]
      ] = [
        hydratePartnerState(parsed.partnerStates[0], parsed.partners[0]),
        hydratePartnerState(parsed.partnerStates[1], parsed.partners[1]),
      ];

      return {
        ...parsed,
        pace: activePace,
        partnerStates: hydratedStates,
        limits: synced,
        vault: {
          ...parsed.vault,
          nodes: normalizedNodes,
          partnerProgress: safeProgress,
          currentChoices: Array.isArray(parsed.vault.currentChoices)
            ? parsed.vault.currentChoices.map(hydrateChoice)
            : [],
          activeChoice: parsed.vault.activeChoice
            ? hydrateChoice(parsed.vault.activeChoice)
            : null,
          firstToFinishPartnerIndex:
            parsed.vault.firstToFinishPartnerIndex ??
            parsed.vault.winnerPartnerIndex ??
            null,
          winnerPartnerIndex: parsed.vault.winnerPartnerIndex ?? null,
          freeSwapsLeftInTurn:
            typeof parsed.vault.freeSwapsLeftInTurn === 'number'
              ? parsed.vault.freeSwapsLeftInTurn
              : 1,
          triggeredBoardSpaces: Array.isArray(parsed.vault.triggeredBoardSpaces)
            ? parsed.vault.triggeredBoardSpaces
            : [],
          lastBoardEvent: parsed.vault.lastBoardEvent ?? null,
          pendingGateUndress: parsed.vault.pendingGateUndress ?? null,
          pendingPacifierNotice: parsed.vault.pendingPacifierNotice ?? null,
          shownCardIds: Array.isArray(parsed.vault.shownCardIds)
            ? parsed.vault.shownCardIds
            : undefined,
          lastMoveAnimation: null,
          lastDieRoll: null,
          lastRelicTriggers: [],
          lastTrapCleared: null,
        },
      };
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<TableTab>('table');
  const [setupSubView, setSetupSubView] = useState<
    'setup' | 'rules' | 'settings'
  >('setup');
  const [uiSettings, setUiSettings] = useState<UiSettings>(() =>
    loadUiSettings()
  );

  useEffect(() => {
    applyColorTheme(uiSettings.colorTheme);
    saveUiSettings(uiSettings);
  }, [uiSettings]);

  const [initialPrefs] = useState<SavedPrefs>(() => loadSavedPrefs());
  const [savedPartners, setSavedPartners] = useState<
    [PartnerProfile, PartnerProfile]
  >(initialPrefs.partners);
  const [savedPace, setSavedPace] = useState<SessionPace>(initialPrefs.pace);
  const [savedLimits, setSavedLimits] = useState<SessionLimits>(
    initialPrefs.limits
  );

  const persistPrefs = useCallback((prefs: SavedPrefs) => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  // ── Interactive Spotlight Tutorial State ─────────────────────────
  const [tutorialStorage, setTutorialStorage] = useState<TutorialStorageState>(
    () => loadTutorialStorage()
  );
  const [activeTutorialChapter, setActiveTutorialChapter] =
    useState<TutorialChapterId | null>(null);
  const [activeTutorialStepIndex, setActiveTutorialStepIndex] = useState(0);
  const [tutorialTabRequest, setTutorialTabRequest] = useState<{
    tab: TutorialSetupTab;
    seq: number;
  } | null>(null);
  const [tutorialMobilePaneRequest, setTutorialMobilePaneRequest] = useState<{
    pane: 'cards' | 'board';
    seq: number;
  } | null>(null);

  useEffect(() => {
    saveTutorialStorage(tutorialStorage);
  }, [tutorialStorage]);

  const currentPartnersForTutorial: [PartnerProfile, PartnerProfile] = session
    ? session.partners
    : savedPartners;

  const activeChapterSteps = activeTutorialChapter
    ? TUTORIAL_STEPS.filter((s) => {
        if (s.chapter !== activeTutorialChapter) return false;
        return !s.shouldSkip?.({ partners: currentPartnersForTutorial });
      })
    : [];

  const clampedTutorialIndex =
    activeChapterSteps.length > 0
      ? Math.min(activeTutorialStepIndex, activeChapterSteps.length - 1)
      : 0;
  const activeTutorialStep = activeChapterSteps[clampedTutorialIndex] ?? null;

  const currentScreenChapter: TutorialChapterId | null = !session
    ? setupSubView === 'setup'
      ? 'setup'
      : null
    : session.phase === 'WAGERS'
    ? 'wagers'
    : session.phase === 'PLAYING' && activeTab === 'table'
    ? 'table'
    : null;

  // Auto-start each chapter once for first-time players (unless dismissed globally)
  useEffect(() => {
    if (!currentScreenChapter) {
      setActiveTutorialChapter(null);
      return;
    }
    if (tutorialStorage.dismissed) return;
    if (tutorialStorage.completedChapters[currentScreenChapter]) return;
    if (activeTutorialChapter === currentScreenChapter) return;

    setActiveTutorialChapter(currentScreenChapter);
    setActiveTutorialStepIndex(0);
    if (!tutorialStorage.autoStartDone) {
      setTutorialStorage((prev) => ({ ...prev, autoStartDone: true }));
    }
  }, [
    currentScreenChapter,
    tutorialStorage.dismissed,
    tutorialStorage.completedChapters,
    tutorialStorage.autoStartDone,
    activeTutorialChapter,
  ]);

  // Keep SetupView tab & TableView mobile pane synchronized with the current step
  useEffect(() => {
    if (!activeTutorialStep) return;
    if (activeTutorialStep.requiredSetupTab) {
      setTutorialTabRequest((prev) => ({
        tab: activeTutorialStep.requiredSetupTab!,
        seq: (prev?.seq ?? 0) + 1,
      }));
    }
    if (activeTutorialStep.preferredMobilePane) {
      setTutorialMobilePaneRequest((prev) => ({
        pane: activeTutorialStep.preferredMobilePane!,
        seq: (prev?.seq ?? 0) + 1,
      }));
    }
  }, [activeTutorialStep?.id]);

  const handleTutorialNext = useCallback(() => {
    if (!activeTutorialChapter) return;
    if (clampedTutorialIndex < activeChapterSteps.length - 1) {
      setActiveTutorialStepIndex(clampedTutorialIndex + 1);
      return;
    }
    const finished = activeTutorialChapter;
    setActiveTutorialChapter(null);
    setActiveTutorialStepIndex(0);
    setTutorialStorage((prev) => ({
      ...prev,
      autoStartDone: true,
      completedChapters: {
        ...prev.completedChapters,
        [finished]: true,
      },
    }));
  }, [activeTutorialChapter, clampedTutorialIndex, activeChapterSteps.length]);

  const handleTutorialBack = useCallback(() => {
    setActiveTutorialStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleTutorialSkip = useCallback(() => {
    setActiveTutorialChapter(null);
    setActiveTutorialStepIndex(0);
    setTutorialStorage((prev) => ({
      ...prev,
      autoStartDone: true,
      dismissed: true,
    }));
  }, []);

  const handleReplayTutorial = useCallback(() => {
    const targetChapter: TutorialChapterId = !session
      ? 'setup'
      : session.phase === 'WAGERS'
      ? 'wagers'
      : 'table';

    if (!session) {
      setSetupSubView('setup');
      setTutorialTabRequest((prev) => ({
        tab: 'session',
        seq: (prev?.seq ?? 0) + 1,
      }));
    } else if (session.phase === 'PLAYING') {
      setActiveTab('table');
    }

    setTutorialStorage({
      autoStartDone: true,
      dismissed: false,
      completedChapters: {
        setup: false,
        wagers: false,
        table: false,
      },
      seenSpecialTiles: [],
      seenContextualTips: [],
    });
    setActiveTutorialChapter(targetChapter);
    setActiveTutorialStepIndex(0);
  }, [session]);

  const handleMarkSpecialTileSeen = useCallback((kind: BoardSpecialTileKind) => {
    setTutorialStorage((prev) => {
      if (prev.seenSpecialTiles.includes(kind)) return prev;
      return {
        ...prev,
        seenSpecialTiles: [...prev.seenSpecialTiles, kind],
      };
    });
  }, []);

  const handleMarkContextualTipSeen = useCallback(
    (tipId: ContextualTutorialTipId) => {
      setTutorialStorage((prev) => {
        if (prev.seenContextualTips.includes(tipId)) return prev;
        return {
          ...prev,
          seenContextualTips: [...prev.seenContextualTips, tipId],
        };
      });
    },
    []
  );

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [session]);

  const handleSavePrefsFromSetup = useCallback(
    (config: SavedPrefs) => {
      setSavedPartners(config.partners);
      setSavedPace(config.pace);
      setSavedLimits(config.limits);
      persistPrefs(config);
    },
    [persistPrefs]
  );

  const handleSelectTheme = (colorTheme: ColorThemeId) => {
    setUiSettings((prev) => ({ ...prev, colorTheme }));
    soundEngine.playCardFlick(uiSettings.soundEnabled);
  };

  const handleStartGame = (config: {
    partners: [PartnerProfile, PartnerProfile];
    pace: SessionPace;
    limits: SessionLimits;
  }) => {
    const synced = syncLimitsSummary(config.limits);
    handleSavePrefsFromSetup({
      partners: config.partners,
      pace: config.pace,
      limits: synced,
    });
    const created = createInitialSession({
      partners: config.partners,
      pace: config.pace,
      limits: synced,
      soundEnabled: uiSettings.soundEnabled,
    });
    setSession(created);
    setActiveTab('table');
    setSetupSubView('setup');
    soundEngine.playCardFlick(uiSettings.soundEnabled);
  };

  const handleResetToSetup = () => {
    if (session) {
      handleSavePrefsFromSetup({
        partners: session.partners,
        pace: session.pace,
        limits: session.limits,
      });
    }
    setSession(null);
    setActiveTab('table');
    setSetupSubView('setup');
  };

  const handleSelectChoice = (choiceUid: string) => {
    if (!session) return;
    soundEngine.playCardFlick(session.soundEnabled);
    setSession(selectVaultChoice(session, choiceUid));
  };

  const handleSwapSingleChoice = (choiceUid: string) => {
    if (!session) return;
    soundEngine.playCardFlick(session.soundEnabled);
    setSession(swapSingleVaultChoice(session, choiceUid));
  };

  const handlePassChoice = () => {
    if (!session) return;
    soundEngine.playCardFlick(session.soundEnabled);
    setSession(passVaultChoiceToSelect(session));
  };

  const handleDealFreshChoices = () => {
    if (!session) return;
    soundEngine.playCardFlick(session.soundEnabled);
    setSession(dealFreshVaultChoices(session));
  };

  const handleCompleteAction = (opts?: { trapCleared?: boolean }) => {
    if (!session) return;
    const next = completeVaultAction(session, opts);
    if (next.phase === 'FINALE_UNLOCKED') {
      soundEngine.playFinaleUnlock(session.soundEnabled);
    } else if (next.vault.bustedThisTurn) {
      soundEngine.playCardFlick(session.soundEnabled);
    } else {
      soundEngine.playCompleteAction(session.soundEnabled);
    }
    setSession(next);
  };

  const handleBankKeys = () => {
    if (!session) return;
    const next = bankVaultKeys(session);
    if (next.phase === 'FINALE_UNLOCKED') {
      soundEngine.playFinaleUnlock(session.soundEnabled);
    } else {
      soundEngine.playMarketBuy(session.soundEnabled);
    }
    setSession(next);
  };

  const handlePushDeeper = () => {
    if (!session) return;
    soundEngine.playCardFlick(session.soundEnabled);
    setSession(pushVaultDeeper(session));
  };

  const handleUnlockGate = () => {
    if (!session) return;
    const next = unlockVaultGate(session);
    if (next.phase === 'FINALE_UNLOCKED') {
      soundEngine.playFinaleUnlock(session.soundEnabled);
    } else {
      soundEngine.playMarketBuy(session.soundEnabled);
    }
    setSession(next);
  };

  const handlePeekToken = () => {
    if (!session) return;
    soundEngine.playComboChime(session.soundEnabled);
    setSession(peekVaultToken(session));
  };

  const handleAdvanceRoom = (
    nextRoomId: string,
    chosenRelicId?: VaultRelicId
  ) => {
    if (!session) return;
    soundEngine.playMarketBuy(session.soundEnabled);
    setSession(advanceVaultRoom(session, nextRoomId, chosenRelicId));
  };

  const handleApplyLimits = (newLimits: SessionLimits) => {
    if (!session) return;
    const synced = syncLimitsSummary(newLimits);
    handleSavePrefsFromSetup({
      partners: session.partners,
      pace: session.pace,
      limits: synced,
    });
    setSession(reconcileLimitsMidSession(session, synced));
  };

  const handleSwitchLead = () => {
    if (!session) return;
    setSession(switchVaultLead(session));
  };

  const handleToggleSound = () => {
    const nextSound = !uiSettings.soundEnabled;
    setUiSettings((prev) => ({
      ...prev,
      soundEnabled: nextSound,
    }));
    if (nextSound) {
      soundEngine.playComboChime(true);
    }
    setSession((prev) =>
      prev
        ? {
            ...prev,
            soundEnabled: nextSound,
          }
        : prev
    );
  };

  const handleClearSceneCondition = (
    partnerIndex: 0 | 1,
    key: SceneConditionKey
  ) => {
    if (!session) return;
    setSession(clearSceneCondition(session, partnerIndex, key));
  };

  const handleDismissGateUndress = () => {
    if (!session) return;
    setSession(dismissGateUndressNotice(session));
  };

  const handleDismissRestraintSkip = () => {
    if (!session) return;
    setSession(dismissRestraintSkipNotice(session));
  };

  const handleDismissPacifierNotice = () => {
    if (!session) return;
    setSession(dismissPacifierNotice(session));
  };

  const handleLockWagers = (wagers: SessionWagers) => {
    if (!session) return;
    soundEngine.playMarketBuy(session.soundEnabled);
    setSession({
      ...session,
      phase: 'PLAYING',
      wagers,
      startedAt: Date.now(),
    });
  };

  const handleCompleteFinale = () => {
    if (!session) return;
    if (session.finaleCard) {
      recordRecentFinaleId(session.finaleCard.id);
    }
    soundEngine.playCompleteAction(session.soundEnabled);
    setSession({
      ...session,
      phase: 'AFTERCARE_SUMMARY',
      endedAt: Date.now(),
    });
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-transparent text-[var(--theme-text)] flex flex-col">
      <TopBar
        phase={session ? session.phase : 'SETUP'}
        activeTab={activeTab}
        setupSubView={setupSubView}
        onSelectTab={(tab) => {
          if (!session) {
            if (tab === 'rules') setSetupSubView('rules');
            else if (tab === 'settings') setSetupSubView('settings');
            else setSetupSubView('setup');
            return;
          }
          setActiveTab(tab);
        }}
        onStartNewSession={handleResetToSetup}
        onReplayTutorial={handleReplayTutorial}
      />

      {!session && setupSubView === 'rules' && (
        <RulesView
          onBack={() => setSetupSubView('setup')}
          backLabel="Back to Setup"
          onReplayTutorial={handleReplayTutorial}
        />
      )}

      {!session && setupSubView === 'settings' && (
        <SettingsView
          colorTheme={uiSettings.colorTheme}
          soundEnabled={uiSettings.soundEnabled}
          onSelectTheme={handleSelectTheme}
          onToggleSound={handleToggleSound}
          onReplayTutorial={handleReplayTutorial}
          onBack={() => setSetupSubView('setup')}
          backLabel="Back to Setup"
        />
      )}

      {!session && setupSubView === 'setup' && (
        <SetupView
          initialPartners={savedPartners}
          initialPace={savedPace}
          initialLimits={savedLimits}
          colorTheme={uiSettings.colorTheme}
          tutorialTabRequest={tutorialTabRequest}
          onSavePrefs={handleSavePrefsFromSetup}
          onStartGame={handleStartGame}
        />
      )}

      {session && session.phase === 'WAGERS' && (
        <WagersView
          session={session}
          onLockWagers={handleLockWagers}
          onBackToSetup={handleResetToSetup}
        />
      )}

      {session &&
        (session.phase === 'FINALE_UNLOCKED' ||
          session.phase === 'AFTERCARE_SUMMARY') &&
        activeTab === 'table' && (
          <FinaleView
            session={session}
            onSelectFinaleCard={(card: ActionCard) => {
              recordRecentFinaleId(card.id);
              setSession((prev) =>
                prev ? { ...prev, finaleCard: card } : prev
              );
            }}
            onCompleteFinale={handleCompleteFinale}
            onPlayAgain={handleResetToSetup}
            onDismissGateUndress={handleDismissGateUndress}
          />
        )}

      {session && session.phase === 'PLAYING' && activeTab === 'table' && (
        <TableView
          session={{ ...session, soundEnabled: uiSettings.soundEnabled }}
          onSelectChoice={handleSelectChoice}
          onSwapSingleChoice={handleSwapSingleChoice}
          onPassChoice={handlePassChoice}
          onDealFreshChoices={handleDealFreshChoices}
          onCompleteAction={handleCompleteAction}
          onBankKeys={handleBankKeys}
          onPushDeeper={handlePushDeeper}
          onUnlockGate={handleUnlockGate}
          onPeekToken={handlePeekToken}
          onAdvanceRoom={handleAdvanceRoom}
          onSwitchLead={handleSwitchLead}
          onToggleSound={handleToggleSound}
          onOpenTab={setActiveTab}
          onClearSceneCondition={handleClearSceneCondition}
          onDismissGateUndress={handleDismissGateUndress}
          onDismissRestraintSkip={handleDismissRestraintSkip}
          onDismissPacifierNotice={handleDismissPacifierNotice}
          seenSpecialTiles={tutorialStorage.seenSpecialTiles}
          onMarkSpecialTileSeen={handleMarkSpecialTileSeen}
          seenContextualTips={tutorialStorage.seenContextualTips}
          onMarkContextualTipSeen={handleMarkContextualTipSeen}
          tutorialDismissed={tutorialStorage.dismissed}
          tutorialOverlayActive={Boolean(activeTutorialStep)}
          tutorialMobilePaneRequest={tutorialMobilePaneRequest}
        />
      )}

      {session && activeTab === 'limits' && (
        <LimitsView
          partners={session.partners}
          limits={session.limits}
          onApplyLimits={handleApplyLimits}
          onBackToTable={() => setActiveTab('table')}
        />
      )}

      {session && activeTab === 'rules' && (
        <RulesView
          onBack={() => setActiveTab('table')}
          backLabel="Back to Vault Table"
          onReplayTutorial={handleReplayTutorial}
        />
      )}

      {session && activeTab === 'settings' && (
        <SettingsView
          colorTheme={uiSettings.colorTheme}
          soundEnabled={uiSettings.soundEnabled}
          onSelectTheme={handleSelectTheme}
          onToggleSound={handleToggleSound}
          onReplayTutorial={handleReplayTutorial}
          onBack={() => setActiveTab('table')}
          backLabel="Back to Vault Table"
        />
      )}

      <TutorialOverlay
        step={activeTutorialStep}
        stepIndex={clampedTutorialIndex}
        totalSteps={activeChapterSteps.length}
        hintStatus={
          activeTutorialStep?.getHintStatus
            ? activeTutorialStep.getHintStatus({
                partners: currentPartnersForTutorial,
              })
            : null
        }
        onNext={handleTutorialNext}
        onBack={handleTutorialBack}
        onSkip={handleTutorialSkip}
      />
    </div>
  );
}
