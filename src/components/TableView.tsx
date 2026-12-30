import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Flame,
  KeyRound,
  Layers,
  Map as MapIcon,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  computeWagerRequirement,
  formatWagerDescriptionForRecipient,
  WAGER_CATEGORY_META,
} from '../data/wagers';
import {
  CONTEXTUAL_TUTORIAL_TIPS,
  ContextualTutorialTipId,
  SPECIAL_TILE_FIRST_TIME_TIPS,
} from '../data/tutorial';
import {
  BoardSpecialTileKind,
  GameSession,
  SpecialTileLandingNotice,
  TableTab,
  TriggeredRelicNotice,
  VaultRelicId,
  VaultTokenKind,
} from '../types/game';
import { CATEGORY_VISUALS } from '../utils/cardArt';
import {
  evaluateVaultChoiceStatus,
  formatDuration,
  getCategoryLabel,
  isPartnerRestrained,
  isVaultChoiceUnplayable,
  resolvePlayerMatchPreference,
} from '../utils/engine';
import {
  describePartnerSceneState,
  SceneConditionKey,
} from '../utils/personalize';
import { soundEngine } from '../utils/sound';
import {
  BIG_HAUL_BONUS_KEYS,
  BIG_HAUL_THRESHOLD,
  computeVaultVictorySummary,
  FIRST_TO_FINISH_BONUS,
  getBoardLayoutSpec,
  getRoomCardTier,
  getRoomGatePosition,
  getStreakBonusKeys,
  RESTRAINT_SKIP_PATIENCE_KEY,
  sanitizeBoardConfig,
  SECOND_TO_FINISH_BONUS,
  SPECIAL_TILE_META,
  VAULT_RELIC_BY_ID,
  VAULT_SWAP_COSTS,
} from '../utils/vault';
import { CategoryArtwork } from './CategoryArtwork';
import { DieRollStage } from './DieRollStage';
import { GameBoardView } from './GameBoardView';
import { PawnPiece } from './PawnPiece';
import { PlayingCard } from './PlayingCard';

interface TableViewProps {
  session: GameSession;
  onSelectChoice: (choiceUid: string) => void;
  onSwapSingleChoice: (choiceUid: string) => void;
  onPassChoice: () => void;
  onDealFreshChoices: () => void;
  onCompleteAction: (opts?: { trapCleared?: boolean }) => void;
  onBankKeys: () => void;
  onPushDeeper: () => void;
  onUnlockGate: () => void;
  onPeekToken: () => void;
  onAdvanceRoom: (nextRoomId: string, chosenRelicId?: VaultRelicId) => void;
  onSwitchLead: () => void;
  onToggleSound: () => void;
  onOpenTab: (tab: TableTab) => void;
  onClearSceneCondition: (
    partnerIndex: 0 | 1,
    key: SceneConditionKey
  ) => void;
  onDismissGateUndress: () => void;
  onDismissRestraintSkip: () => void;
  onDismissPacifierNotice: () => void;
  seenSpecialTiles?: BoardSpecialTileKind[];
  onMarkSpecialTileSeen?: (kind: BoardSpecialTileKind) => void;
  seenContextualTips?: ContextualTutorialTipId[];
  onMarkContextualTipSeen?: (tipId: ContextualTutorialTipId) => void;
  tutorialDismissed?: boolean;
  tutorialOverlayActive?: boolean;
  tutorialMobilePaneRequest?: { pane: 'cards' | 'board'; seq: number } | null;
}

type TableModalId = 'board' | 'pouch' | 'memory' | 'stakes' | null;

const STREAK_LADDER = [
  { step: 1, bonus: 0 },
  { step: 2, bonus: 1 },
  { step: 3, bonus: 1 },
  { step: 4, bonus: 2 },
  { step: 5, bonus: 3 },
];

const TokenMedallion: React.FC<{ kind: VaultTokenKind }> = ({ kind }) => {
  const palette: Record<
    VaultTokenKind,
    { outer: string; inner: string; stroke: string; glow: string }
  > = {
    key_surge: {
      outer: 'from-[#FFE58F] to-[#D99B26]',
      inner: 'bg-[#38250B]',
      stroke: 'text-[#FFE89E]',
      glow: 'shadow-[0_14px_32px_-6px_rgba(244,198,83,0.8)]',
    },
    streak_spark: {
      outer: 'from-[#FDBA74] to-[#EA580C]',
      inner: 'bg-[#3B1707]',
      stroke: 'text-[#FED7AA]',
      glow: 'shadow-[0_14px_32px_-6px_rgba(249,115,22,0.75)]',
    },
    trap_wire: {
      outer: 'from-[#D8B4FE] to-[#7E22CE]',
      inner: 'bg-[#290F42]',
      stroke: 'text-[#F3E8FF]',
      glow: 'shadow-[0_14px_32px_-6px_rgba(168,85,247,0.75)]',
    },
    calm_breath: {
      outer: 'from-[#FBCFE8] to-[#DB2777]',
      inner: 'bg-[#3D0D26]',
      stroke: 'text-[#FCE7F3]',
      glow: 'shadow-[0_14px_32px_-6px_rgba(244,114,182,0.75)]',
    },
    alarm: {
      outer: 'from-[#FDA4AF] to-[#E11D48]',
      inner: 'bg-[#450A19]',
      stroke: 'text-[#FFE4E6]',
      glow: 'shadow-[0_14px_32px_-6px_rgba(225,29,72,0.85)]',
    },
  };

  const p = palette[kind];

  return (
    <div
      className={`token-reveal w-20 h-20 rounded-full p-1.5 bg-gradient-to-b ${p.outer} ${p.glow} shrink-0`}
    >
      <div
        className={`w-full h-full rounded-full ${p.inner} border-2 border-white/25 flex items-center justify-center`}
      >
        {kind === 'key_surge' && (
          <KeyRound className={`w-8 h-8 ${p.stroke}`} />
        )}
        {kind === 'streak_spark' && (
          <Flame className={`w-8 h-8 ${p.stroke}`} />
        )}
        {kind === 'trap_wire' && (
          <AlertTriangle className={`w-8 h-8 ${p.stroke}`} />
        )}
        {kind === 'calm_breath' && <Wind className={`w-8 h-8 ${p.stroke}`} />}
        {kind === 'alarm' && (
          <ShieldAlert className={`w-8 h-8 ${p.stroke}`} />
        )}
      </div>
    </div>
  );
};

export const TableView: React.FC<TableViewProps> = ({
  session,
  onSelectChoice,
  onSwapSingleChoice,
  onPassChoice,
  onDealFreshChoices,
  onCompleteAction,
  onBankKeys,
  onPushDeeper,
  onUnlockGate,
  onPeekToken,
  onAdvanceRoom,
  onSwitchLead,
  onToggleSound,
  onOpenTab,
  onClearSceneCondition,
  onDismissGateUndress,
  onDismissRestraintSkip,
  onDismissPacifierNotice,
  seenSpecialTiles = [],
  onMarkSpecialTileSeen,
  seenContextualTips = [],
  onMarkContextualTipSeen,
  tutorialDismissed = false,
  tutorialOverlayActive = false,
  tutorialMobilePaneRequest,
}) => {
  const vault = session.vault;
  const leadIndex: 0 | 1 = session.activePartnerIndex;
  const receiverIndex: 0 | 1 = leadIndex === 0 ? 1 : 0;
  const leadPartner = session.partners[leadIndex];
  const receiverPartner = session.partners[receiverIndex];
  const leadState = session.partnerStates[leadIndex];
  const recState = session.partnerStates[receiverIndex];
  const recIsRestrained = isPartnerRestrained(recState);
  const willSkipRestrainedTurn =
    recIsRestrained && !isPartnerRestrained(leadState);
  const receiverScales = session.limits.partnerComfort[receiverIndex]?.scales;
  const leadPacing = session.limits.partnerComfort[leadIndex]?.pacing;
  const recPacing = session.limits.partnerComfort[receiverIndex]?.pacing;

  const progA = vault.partnerProgress[0];
  const progB = vault.partnerProgress[1];
  const leadProg = vault.partnerProgress[leadIndex];
  const currentRoom =
    vault.nodes[leadProg.currentRoomId] ?? vault.nodes[vault.currentRoomId];
  const receiverMaxTier =
    session.limits.partnerComfort[receiverIndex]?.maxIntensity ??
    session.limits.maxIntensity;
  const roomCardTier = currentRoom
    ? getRoomCardTier(currentRoom.stage, receiverMaxTier)
    : 1;

  const board = sanitizeBoardConfig(session.limits.boardConfig, session.limits);
  const spec = getBoardLayoutSpec(board.layout, session.pace);
  const leadPawn = leadIndex === 0 ? board.pawnA : board.pawnB;

  const partner0Conditions = describePartnerSceneState(
    session.partnerStates[0]
  );
  const partner1Conditions = describePartnerSceneState(
    session.partnerStates[1]
  );
  const totalSceneConditions =
    partner0Conditions.length + partner1Conditions.length;

  const [openModal, setOpenModal] = useState<TableModalId>(null);
  const [mobilePane, setMobilePane] = useState<'cards' | 'board'>('cards');
  const [boardHighlight, setBoardHighlight] = useState(false);
  const [revealPhase, setRevealPhase] = useState<
    | 'idle'
    | 'die_rolling'
    | 'moving_die'
    | 'ready_to_pull'
    | 'pulling'
    | 'revealed'
  >(vault.turnStage === 'RESOLVE_TOKEN' ? 'revealed' : 'idle');
  const [leapStage, setLeapStage] = useState<
    'idle' | 'waiting' | 'animating' | 'done'
  >('idle');
  const [trapConfirmOpen, setTrapConfirmOpen] = useState(false);
  const [relicPopupQueue, setRelicPopupQueue] = useState<
    TriggeredRelicNotice[]
  >([]);
  const [specialTileQueue, setSpecialTileQueue] = useState<
    SpecialTileLandingNotice[]
  >([]);
  const seenRelicTriggerIdsRef = useRef<Set<string>>(new Set());
  const seenSpecialTileIdsRef = useRef<Set<string>>(new Set());
  const pendingMovePopupRef = useRef<{
    moveTimestamp: number | null;
    events: SpecialTileLandingNotice[];
    isLeapMove?: boolean;
  } | null>(null);
  const movePopupFallbackRef = useRef<number | null>(null);
  const drawTimerRef = useRef<number | null>(null);
  const boardHighlightTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const leapTimerRef = useRef<number | null>(null);

  const [selectedRelic, setSelectedRelic] = useState<VaultRelicId | undefined>(
    vault.pendingBreach?.offeredRelicIds[0]
  );

  useEffect(() => {
    setSelectedRelic(vault.pendingBreach?.offeredRelicIds[0]);
  }, [vault.pendingBreach?.clearedRoomName, leadProg.currentRoomId]);

  useEffect(() => {
    if (vault.turnStage === 'CHOOSE_CARD') {
      setMobilePane('cards');
      setBoardHighlight(false);
      setRevealPhase('idle');
      setLeapStage('idle');
      setTrapConfirmOpen(false);
    } else if (vault.turnStage === 'PERFORMING_CARD') {
      setRevealPhase('idle');
      setLeapStage('idle');
    }
  }, [session.turn, vault.turnStage]);

  useEffect(() => {
    if (!tutorialMobilePaneRequest) return;
    setMobilePane(tutorialMobilePaneRequest.pane);
  }, [tutorialMobilePaneRequest?.seq, tutorialMobilePaneRequest?.pane]);

  useEffect(() => {
    const triggers = vault.lastRelicTriggers ?? [];
    if (triggers.length === 0) return;

    const waitingForReveal =
      vault.turnStage === 'RESOLVE_TOKEN' && revealPhase !== 'revealed';
    if (waitingForReveal) return;

    const unseen = triggers.filter(
      (t) => !seenRelicTriggerIdsRef.current.has(t.id)
    );
    if (unseen.length === 0) return;

    unseen.forEach((t) => seenRelicTriggerIdsRef.current.add(t.id));
    setRelicPopupQueue((prev) => [...prev, ...unseen]);
  }, [vault.lastRelicTriggers, vault.turnStage, revealPhase]);

  const continueAfterSpecialTile = () => {
    const dismissed = specialTileQueue[0];
    if (dismissed) {
      onMarkSpecialTileSeen?.(dismissed.tileKind);
    }
    setSpecialTileQueue((prev) => {
      const next = prev.slice(1);
      if (
        next.length === 0 &&
        vault.turnStage === 'RESOLVE_TOKEN' &&
        revealPhase !== 'revealed'
      ) {
        const isDesktop =
          typeof window !== 'undefined' && window.innerWidth >= 1024;
        if (isDesktop) {
          startTokenPullOnly();
        } else {
          setRevealPhase('ready_to_pull');
          setMobilePane('board');
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (
      !openModal &&
      !trapConfirmOpen &&
      relicPopupQueue.length === 0 &&
      specialTileQueue.length === 0 &&
      !vault.pendingGateUndress &&
      !vault.pendingRestraintSkip &&
      !vault.pendingPacifierNotice
    )
      return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (vault.pendingRestraintSkip) onDismissRestraintSkip();
        else if (vault.pendingGateUndress) onDismissGateUndress();
        else if (vault.pendingPacifierNotice) onDismissPacifierNotice();
        else if (specialTileQueue.length > 0) continueAfterSpecialTile();
        else if (trapConfirmOpen) setTrapConfirmOpen(false);
        else if (relicPopupQueue.length > 0) setRelicPopupQueue([]);
        else setOpenModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    openModal,
    trapConfirmOpen,
    relicPopupQueue.length,
    specialTileQueue.length,
    vault.pendingGateUndress,
    vault.pendingRestraintSkip,
    vault.pendingPacifierNotice,
    onDismissGateUndress,
    onDismissRestraintSkip,
    onDismissPacifierNotice,
  ]);

  const activeDuration = vault.activeChoice?.card.durationSec ?? 0;
  const [secondsLeft, setSecondsLeft] = useState<number>(activeDuration);
  const [timerMax, setTimerMax] = useState<number>(activeDuration);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    setSecondsLeft(activeDuration);
    setTimerMax(activeDuration);
    setTimerRunning(false);
    setTrapConfirmOpen(false);
  }, [vault.activeChoice?.uid, activeDuration]);

  useEffect(() => {
    return () => {
      if (drawTimerRef.current !== null) {
        window.clearTimeout(drawTimerRef.current);
      }
      if (boardHighlightTimerRef.current !== null) {
        window.clearTimeout(boardHighlightTimerRef.current);
      }
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
      if (leapTimerRef.current !== null) {
        window.clearTimeout(leapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          soundEngine.playTimerDone(session.soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft, session.soundEnabled]);

  const startTokenPullOnly = () => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    setRevealPhase('pulling');
    soundEngine.playCardFlick(session.soundEnabled);
    revealTimerRef.current = window.setTimeout(() => {
      setRevealPhase('revealed');
    }, 680);
  };

  const flushPendingAfterMove = () => {
    if (movePopupFallbackRef.current !== null) {
      window.clearTimeout(movePopupFallbackRef.current);
      movePopupFallbackRef.current = null;
    }
    const pending = pendingMovePopupRef.current;
    pendingMovePopupRef.current = null;

    if (pending?.isLeapMove) {
      setLeapStage('done');
      if (pending.events.length > 0) {
        soundEngine.playComboChime(session.soundEnabled);
        setSpecialTileQueue(pending.events);
      }
      return;
    }

    if (pending && pending.events.length > 0) {
      soundEngine.playComboChime(session.soundEnabled);
      setSpecialTileQueue(pending.events);
      setRevealPhase('ready_to_pull');
      return;
    }

    const isDesktop =
      typeof window !== 'undefined' && window.innerWidth >= 1024;
    if (isDesktop) {
      startTokenPullOnly();
    } else {
      setRevealPhase('ready_to_pull');
      setMobilePane('board');
    }
  };

  const handleMoveAnimationComplete = (completedTimestamp: number) => {
    const pending = pendingMovePopupRef.current;
    if (!pending) return;
    if (
      pending.moveTimestamp !== null &&
      pending.moveTimestamp !== completedTimestamp
    ) {
      return;
    }
    flushPendingAfterMove();
  };

  const handleDieRollComplete = () => {
    setBoardHighlight(true);
    if (boardHighlightTimerRef.current !== null) {
      window.clearTimeout(boardHighlightTimerRef.current);
    }
    boardHighlightTimerRef.current = window.setTimeout(() => {
      setBoardHighlight(false);
    }, 3400);

    const unseenTiles = (vault.lastSpecialTileEvents ?? []).filter(
      (ev) => !seenSpecialTileIdsRef.current.has(ev.id)
    );
    unseenTiles.forEach((ev) => seenSpecialTileIdsRef.current.add(ev.id));

    const moveAnim = vault.lastMoveAnimation;
    const willAnimateMove = Boolean(
      moveAnim && moveAnim.toPosition !== moveAnim.fromPosition
    );

    const isDesktop =
      typeof window !== 'undefined' && window.innerWidth >= 1024;

    if (willAnimateMove && moveAnim) {
      pendingMovePopupRef.current = {
        moveTimestamp: moveAnim.timestamp,
        events: unseenTiles,
      };
      setRevealPhase('moving_die');
      if (!isDesktop) {
        setMobilePane('board');
      }
      if (movePopupFallbackRef.current !== null) {
        window.clearTimeout(movePopupFallbackRef.current);
      }
      const steps = Math.max(1, Math.abs(moveAnim.toPosition - moveAnim.fromPosition));
      movePopupFallbackRef.current = window.setTimeout(() => {
        flushPendingAfterMove();
      }, steps * 360 + 1800);
      return;
    }

    if (unseenTiles.length > 0) {
      soundEngine.playComboChime(session.soundEnabled);
      setSpecialTileQueue(unseenTiles);
      setRevealPhase('ready_to_pull');
      return;
    }

    if (isDesktop) {
      startTokenPullOnly();
    } else {
      setRevealPhase('ready_to_pull');
      setMobilePane('board');
    }
  };

  // Stage 2 of Passion Leap: once the token reveal shows "Passion Leap + Streak",
  // briefly pause so the player reads it, then animate the +1 extra move on the board!
  useEffect(() => {
    const leapAnim = vault.postTokenMoveAnimation;
    if (
      vault.turnStage !== 'RESOLVE_TOKEN' ||
      revealPhase !== 'revealed' ||
      !leapAnim ||
      leapAnim.toPosition === leapAnim.fromPosition ||
      leapStage !== 'waiting'
    ) {
      return;
    }

    if (leapTimerRef.current !== null) {
      window.clearTimeout(leapTimerRef.current);
    }
    leapTimerRef.current = window.setTimeout(() => {
      const unseenLeapTiles = (vault.postTokenSpecialTileEvents ?? []).filter(
        (ev) => !seenSpecialTileIdsRef.current.has(ev.id)
      );
      unseenLeapTiles.forEach((ev) => seenSpecialTileIdsRef.current.add(ev.id));

      pendingMovePopupRef.current = {
        moveTimestamp: leapAnim.timestamp,
        events: unseenLeapTiles,
        isLeapMove: true,
      };
      setBoardHighlight(true);
      if (boardHighlightTimerRef.current !== null) {
        window.clearTimeout(boardHighlightTimerRef.current);
      }
      boardHighlightTimerRef.current = window.setTimeout(() => {
        setBoardHighlight(false);
      }, 2600);
      setLeapStage('animating');
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setMobilePane('board');
      }
      if (movePopupFallbackRef.current !== null) {
        window.clearTimeout(movePopupFallbackRef.current);
      }
      const steps = Math.max(1, Math.abs(leapAnim.toPosition - leapAnim.fromPosition));
      movePopupFallbackRef.current = window.setTimeout(() => {
        flushPendingAfterMove();
      }, steps * 360 + 1800);
    }, 950);

    return () => {
      if (leapTimerRef.current !== null) {
        window.clearTimeout(leapTimerRef.current);
      }
    };
  }, [
    vault.turnStage,
    revealPhase,
    vault.postTokenMoveAnimation,
    vault.postTokenSpecialTileEvents,
    leapStage,
  ]);

  const handleOpenTokenFromBoard = () => {
    if (
      vault.turnStage === 'RESOLVE_TOKEN' &&
      (revealPhase === 'ready_to_pull' || revealPhase === 'idle')
    ) {
      setRevealPhase('pulling');
      setMobilePane('cards');
      startTokenPullOnly();
      return;
    }
    setMobilePane('cards');
  };

  const executeTokenPull = (trapCleared?: boolean) => {
    setTrapConfirmOpen(false);
    setRevealPhase('die_rolling');
    setLeapStage('waiting');
    onCompleteAction(
      typeof trapCleared === 'boolean' ? { trapCleared } : undefined
    );
    setMobilePane('cards');
  };

  const handleInteractiveTokenPull = () => {
    if (vault.activeTrap) {
      setTrapConfirmOpen(true);
      return;
    }
    executeTokenPull();
  };

  const streakBonus = getStreakBonusKeys(vault.streakSteps);
  const potTotal = vault.unbankedKeys + streakBonus;
  const bigHaulThreshold = leadProg.relics.includes('master_keychain')
    ? BIG_HAUL_THRESHOLD - 1
    : BIG_HAUL_THRESHOLD;
  const isBigHaul = potTotal >= bigHaulThreshold;
  const bankTotalWithBonus =
    vault.unbankedKeys > 0
      ? potTotal + (isBigHaul ? BIG_HAUL_BONUS_KEYS : 0)
      : 0;

  const gateSpace = getRoomGatePosition(currentRoom?.stage ?? 1, session.pace);
  const atGate = leadProg.position >= gateSpace;
  const gateToll = currentRoom?.lockTarget ?? 4;
  const effectiveKeysForGate = leadProg.keys + vault.unbankedKeys;
  const canUnlockGate = atGate && effectiveKeysForGate >= gateToll;
  const keysNeededForGate = Math.max(0, gateToll - effectiveKeysForGate);

  const nextStepBonus = getStreakBonusKeys(vault.streakSteps + 1);
  const totalKeysAvailable = leadProg.keys + vault.unbankedKeys;
  const freeSwaps = vault.freeSwapsLeftInTurn ?? 0;
  const anyCardPlayable = vault.currentChoices.some(
    (c) => !isVaultChoiceUnplayable(c, session)
  );
  const redealCost = !anyCardPlayable
    ? 0
    : freeSwaps > 0
    ? VAULT_SWAP_COSTS.redealWithFreeSwapKeys
    : VAULT_SWAP_COSTS.redealWithoutFreeSwapKeys;
  const canRedealAll = redealCost === 0 || totalKeysAvailable >= redealCost;
  const matchChoice = vault.currentChoices.find(
    (c) => c.role === 'room_match'
  );
  const resolvedMatchPref = resolvePlayerMatchPreference({
    limits: session.limits,
    receiverIndex,
    roomStage: currentRoom?.stage,
    partners: session.partners,
    leadState,
    recState,
    activeTrap: vault.activeTrap,
  });
  const activeMatchOwner =
    matchChoice?.matchOwnerName ?? resolvedMatchPref.ownerName;
  const activeMatchCategoryId =
    matchChoice?.matchCategory ?? resolvedMatchPref.effectiveCategory;
  const activeMatchIsAuto =
    matchChoice?.matchIsAuto ?? resolvedMatchPref.isAuto;
  const activeMatchLabel = activeMatchCategoryId
    ? `${getCategoryLabel(activeMatchCategoryId)}${
        activeMatchIsAuto ? ' (Auto)' : ''
      }`
    : 'Custom Blend';
  const roomMatchFallbackReason =
    matchChoice?.roomMatchFallbackReason ?? null;

  const alarmCount = vault.tokenBag.filter((t) => t === 'alarm').length;
  const trapCount = vault.tokenBag.filter((t) => t === 'trap_wire').length;
  const keySurgeCount = vault.tokenBag.filter((t) => t === 'key_surge').length;
  const sparkCount = vault.tokenBag.filter((t) => t === 'streak_spark').length;
  const breathCount = vault.tokenBag.filter((t) => t === 'calm_breath').length;
  const hasSkeletonKey = leadProg.relics.includes('skeleton_key');

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const timerProgress =
    timerMax > 0 ? Math.max(0, Math.min(1, secondsLeft / timerMax)) : 0;
  const ringOffset = ringCircumference * (1 - timerProgress);

  const stageBgImage =
    vault.turnStage === 'RESOLVE_TOKEN'
      ? './src/assets/images/velvet_token_pouch_1795709234606.jpg'
      : vault.turnStage === 'ROOM_BREACHED'
      ? './src/assets/images/card_art_passion_1795711603901.jpg'
      : './src/assets/images/tabletop_velvet_surface_1795551572498.jpg';

  return (
    <main className="max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-2.5 flex flex-col gap-2.5 lg:h-[calc(100dvh-64px)] lg:overflow-hidden">
      {/* 1. COMPACT COMPETITIVE HUD & CLICK-TO-OPEN OVERLAY BUTTONS */}
      <section
        aria-label="Competitive Race HUD and Controls"
        data-tutorial="table-hud"
        className="shrink-0 rounded-xl mahogany-tray border border-[var(--theme-border-strong)] px-3 py-2 flex flex-wrap items-center justify-between gap-2"
      >
        {/* Active Partner Turn + Swap Lead */}
        <div className="flex items-center gap-2">
          <PawnPiece
            icon={leadPawn.icon}
            color={leadPawn.color}
            label={`${leadPartner.name}'s turn`}
            size="sm"
            active
          />
          <div className="leading-tight">
            <div className="text-[11px] text-[var(--theme-text-muted)]">
              Turn{' '}
              <span className="font-mono-tabular text-[var(--theme-gold-text)] font-semibold">
                {session.turn}
              </span>{' '}
              · {currentRoom?.name}
            </div>
            <div className="font-display text-sm font-semibold text-[var(--theme-heading)] flex items-center gap-1.5">
              <span>{leadPartner.name}</span>
              <span className="text-[11px] font-sans text-[var(--theme-gold-text)]">
                →
              </span>
              <span className="text-[var(--theme-pink-text)]">
                {receiverPartner.name}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onSwitchLead}
            className="ml-1 px-2 py-1 rounded-md bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap"
          >
            Swap Lead
          </button>
        </div>

        {/* Competitive Race Scoreboard */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(() => {
            const hudSummary = computeVaultVictorySummary(session);
            return [
              {
                idx: 0 as const,
                name: session.partners[0].name,
                pawn: board.pawnA,
                prog: progA,
                textTint: 'text-[var(--theme-sky-text)]',
              },
              {
                idx: 1 as const,
                name: session.partners[1].name,
                pawn: board.pawnB,
                prog: progB,
                textTint: 'text-[var(--theme-pink-text)]',
              },
            ].map((p) => {
              const isLead = leadIndex === p.idx;
              const pScore = hudSummary.scores[p.idx].totalScore;
              const pUnbanked = isLead ? vault.unbankedKeys : p.prog.unbankedKeys ?? 0;
              return (
                <div
                  key={p.idx}
                  className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border ${
                    isLead
                      ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653]/85'
                      : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)]'
                  }`}
                >
                  <PawnPiece
                    icon={p.pawn.icon}
                    color={p.pawn.color}
                    size="sm"
                    active={isLead}
                  />
                  <span className={`font-semibold ${p.textTint}`}>{p.name}</span>
                  <span className="font-mono-tabular font-semibold text-[var(--theme-gold-text)]">
                    Score {pScore}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--theme-copper-text)] inline-flex items-center gap-1">
                    <KeyRound className="w-3 h-3" />
                    {pUnbanked} to bank
                  </span>
                </div>
              );
            });
          })()}
        </div>

        {/* Click-to-Open Overlay Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {session.wagers?.enabled && (
            <button
              type="button"
              onClick={() => setOpenModal('stakes')}
              className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-gold-text)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
              <span>Stakes</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpenModal('pouch')}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-text)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
            <span>Pouch &amp; Relics</span>
          </button>

          <button
            type="button"
            onClick={() => setOpenModal('memory')}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
              totalSceneConditions > 0
                ? 'bg-[#881337] border-[#FB7185] text-[#FFF1F2] hover:bg-[#9F1239]'
                : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Memory ({totalSceneConditions})</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('limits')}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap"
          >
            Limits
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={
              session.soundEnabled ? 'Mute sound cues' : 'Enable sound cues'
            }
            className="p-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[#F4C653] text-[var(--theme-text)] transition-colors"
          >
            {session.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </section>

      {/* Mobile Pane Switcher (Single-Screen on Mobile without Scrolling) */}
      <div className="lg:hidden grid grid-cols-2 gap-2 shrink-0">
        <button
          type="button"
          onClick={handleOpenTokenFromBoard}
          className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
            mobilePane === 'cards'
              ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-heading)]'
              : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)]'
          }`}
        >
          Current Turn
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('board')}
          className={`py-2 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
            mobilePane === 'board'
              ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-heading)]'
              : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)]'
          }`}
        >
          <MapIcon className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
          <span>2D Game Board</span>
        </button>
      </div>

      {/* 2. SINGLE-SCREEN 2-COLUMN DESKTOP TABLETOP: LEFT 2D BOARD | RIGHT TURN STAGE */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* LEFT COLUMN: FULL 2D ILLUSTRATED GAME BOARD (ALWAYS VISIBLE ON DESKTOP) */}
        <section
          aria-label="Live 2D Game Board"
          data-tutorial="table-board"
          className={`lg:col-span-5 rounded-2xl game-board-panel border-2 p-2.5 sm:p-3 flex flex-col gap-2 min-h-0 transition-all duration-300 ${
            boardHighlight
              ? 'border-[#F4C653] ring-2 ring-[#F4C653]/60 shadow-[0_0_28px_rgba(244,198,83,0.45)]'
              : 'border-[var(--theme-border-strong)]'
          } ${mobilePane === 'board' ? 'flex' : 'hidden lg:flex'}`}
        >
          <GameBoardView
            session={session}
            compactHeader
            deferMoveAnimation={
              revealPhase === 'die_rolling' ||
              (leapStage === 'waiting' && Boolean(vault.postTokenMoveAnimation))
            }
            overrideMoveAnimation={
              leapStage === 'animating'
                ? vault.postTokenMoveAnimation ?? null
                : vault.lastMoveAnimation ?? null
            }
            holdPartnerPosition={
              vault.postTokenMoveAnimation && leapStage === 'waiting' && revealPhase !== 'die_rolling' && revealPhase !== 'moving_die'
                ? {
                    partnerIndex: vault.postTokenMoveAnimation.partnerIndex,
                    position: vault.postTokenMoveAnimation.fromPosition,
                  }
                : null
            }
            onMoveAnimationComplete={handleMoveAnimationComplete}
            onOpenFullBoard={() => setOpenModal('board')}
          />

          {vault.turnStage === 'RESOLVE_TOKEN' && (
            <div className="lg:hidden shrink-0 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] px-3 py-2 flex items-center justify-between gap-2 shadow-xl">
              <div className="min-w-0 text-xs text-[var(--theme-text)]">
                <div className="font-semibold text-[var(--theme-gold-text)] truncate">
                  {revealPhase !== 'revealed'
                    ? `Moved to Space #${
                        vault.postTokenMoveAnimation && leapStage !== 'done'
                          ? vault.postTokenMoveAnimation.fromPosition
                          : leadProg.position
                      }/${spec.routeLength}`
                    : vault.bustedThisTurn
                    ? 'Alarm Limit Hit — Busted'
                    : vault.lastDrawnToken?.label ?? 'Token Ready'}
                </div>
                <div className="text-[11px] text-[var(--theme-text-muted)] truncate">
                  {revealPhase !== 'revealed'
                    ? 'Mystery Token awaits in the Velvet Pouch'
                    : `Space #${leadProg.position}/${spec.routeLength} · Pot ${potTotal}K`}
                </div>
              </div>
              <button
                type="button"
                onClick={handleOpenTokenFromBoard}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#E5A93B] to-[#F4C653] text-xs font-bold text-[#231412] inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                <span>
                  {revealPhase !== 'revealed'
                    ? 'Open Token & Pass'
                    : 'View Draw'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: TURN CARDS / ACTIVE PLAY / TOKEN / GATE UNLOCK */}
        <section
          aria-label="Current Turn Stage"
          data-tutorial="table-choices"
          className={`lg:col-span-7 relative rounded-2xl overflow-hidden game-board-panel border-2 border-[var(--theme-border-strong)] flex-col min-h-0 ${
            mobilePane === 'cards' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <img
            src={stageBgImage}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--theme-panel-from)]/92 via-[var(--theme-panel-mid)]/86 to-[var(--theme-panel-to)]/94 pointer-events-none" />

          <div className="relative z-10 p-3 sm:p-4 flex-1 min-h-0 flex flex-col justify-between gap-2.5 overflow-y-auto">
            {/* Compact Gate Notice (when waiting on Gate Keys) */}
            {atGate && !canUnlockGate && (
              <div className="shrink-0 rounded-lg bg-[var(--theme-card-bg)]/95 border border-[var(--theme-border-strong)] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-[var(--theme-gold-text)] font-semibold inline-flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
                  At Room {currentRoom.stage} Gate (#{gateSpace}) — need{' '}
                  {keysNeededForGate} more Key
                  {keysNeededForGate > 1 ? 's' : ''}
                </span>
              </div>
            )}

            {/* Visible Owned Relics Strip for Current Player */}
            {leadProg.relics.length > 0 && (
              <div className="shrink-0 rounded-xl bg-[var(--theme-card-bg)]/95 border border-[var(--theme-border-strong)] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[var(--theme-gold-text)] inline-flex items-center gap-1 mr-1">
                    <Award className="w-3.5 h-3.5" />
                    {leadPartner.name}&apos;s Relics:
                  </span>
                  {leadProg.relics.map((relicId) => {
                    const relic = VAULT_RELIC_BY_ID[relicId];
                    return (
                      <button
                        key={relicId}
                        type="button"
                        onClick={() => setOpenModal('pouch')}
                        title={relic.description}
                        className="px-2 py-0.5 rounded-md bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-heading)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        <Sparkles className="w-3 h-3 text-[var(--theme-gold-text)]" />
                        <span>{relic.name}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal('pouch')}
                  className="text-[10px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-accent-text)] whitespace-nowrap"
                >
                  Details
                </button>
              </div>
            )}

            {/* STAGE 1: CHOOSE 1 OF 3 HORIZONTAL CARDS (NO SCROLL NEEDED) */}
            {vault.turnStage === 'CHOOSE_CARD' && (
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5">
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--theme-divider)] pb-2">
                  <div className="min-w-0">
                    <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--theme-heading)] leading-tight">
                      {leadPartner.name}&apos;s Turn · Pick Difficulty &amp; Distance
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {vault.unbankedKeys > 0 && (
                      <button
                        type="button"
                        onClick={onBankKeys}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-copper-text)] whitespace-nowrap"
                      >
                        Bank +{bankTotalWithBonus} &amp; Pass
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!canRedealAll}
                      onClick={onDealFreshChoices}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        canRedealAll
                          ? 'bg-[var(--theme-card-bg)] border-[var(--theme-border-strong)] hover:bg-[var(--theme-card-active-bg)] text-[var(--theme-text)]'
                          : 'bg-[var(--theme-btn-muted-bg)] border-[var(--theme-border)] text-[var(--theme-text-soft)] cursor-not-allowed'
                      }`}
                    >
                      <RefreshCw className="w-3 h-3 text-[var(--theme-gold-text)]" />
                      {redealCost === 0
                        ? 'Free Re-deal'
                        : `Re-deal (-${redealCost}K)`}
                    </button>
                  </div>
                </div>

                {roomMatchFallbackReason && (
                  <div className="shrink-0 rounded-xl bg-[var(--theme-card-bg)]/95 border border-[var(--theme-border-strong)] px-3.5 py-2 text-xs text-[var(--theme-text)] leading-snug flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--theme-gold-text)] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[var(--theme-gold-text)]">
                        Match Adjusted:
                      </strong>{' '}
                      {roomMatchFallbackReason}
                    </span>
                  </div>
                )}

                {/* Preserved Streak Banner & Inline Skeleton Key Token Peek */}
                {(vault.unbankedKeys > 0 || hasSkeletonKey) && (
                  <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--theme-card-bg)]/95 border border-[var(--theme-border-strong)] px-3 py-2 text-xs">
                    {vault.unbankedKeys > 0 ? (
                      <div className="text-[var(--theme-gold-text)] font-medium">
                        Saved Streak:{' '}
                        <strong className="font-mono-tabular">
                          {vault.unbankedKeys} Hold Key
                          {vault.unbankedKeys > 1 ? 's' : ''}
                        </strong>{' '}
                        + Step {vault.streakSteps} (+{streakBonus} Bonus)
                        {vault.alarmsInStreak > 0 && (
                          <span className="text-[var(--theme-rose-text)]">
                            {' '}
                            · {vault.alarmsInStreak}/{currentRoom?.alarmLimit}{' '}
                            Alarms
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="text-[var(--theme-text-muted)]">
                        Skeleton Key Relic active in {currentRoom?.name}
                      </div>
                    )}

                    {hasSkeletonKey && (
                      <div className="flex items-center gap-2">
                        {vault.peekedToken ? (
                          <div className="rounded-lg bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] px-2.5 py-1 text-[11px] text-[var(--theme-text)] inline-flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-[var(--theme-gold-text)] shrink-0" />
                            <span>
                              <strong className="text-[var(--theme-gold-text)]">
                                Next Token: {vault.peekedToken.label}
                              </strong>{' '}
                              — {vault.peekedToken.detail}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={leadProg.peekUsedInRoom}
                            onClick={onPeekToken}
                            className="px-2.5 py-1 rounded-lg bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] disabled:opacity-45 text-[11px] font-semibold text-[var(--theme-heading)] inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
                            {leadProg.peekUsedInRoom
                              ? 'Skeleton Key Used'
                              : 'Skeleton Key: Peek Next Token'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {vault.currentChoices.length > 0 ? (
                  <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5">
                    {vault.currentChoices.map((choice, idx) => {
                      const {
                        comfortCheck,
                        compat,
                        isBlocked,
                        sceneConflict,
                        isUnplayable: isCardUnplayable,
                      } = evaluateVaultChoiceStatus(choice, session);
                      const canSwapCard =
                        isCardUnplayable ||
                        freeSwaps > 0 ||
                        totalKeysAvailable >= VAULT_SWAP_COSTS.paidSingleSwapKeys;

                      const swapLabel = isCardUnplayable
                        ? 'Swap (Free)'
                        : freeSwaps > 0
                        ? 'Swap (Free)'
                        : totalKeysAvailable >= VAULT_SWAP_COSTS.paidSingleSwapKeys
                        ? `Swap (-${VAULT_SWAP_COSTS.paidSingleSwapKeys}K)`
                        : 'Swap (0K)';

                      return (
                        <PlayingCard
                          key={choice.uid}
                          card={choice.card}
                          leadPartner={leadPartner}
                          receiverPartner={receiverPartner}
                          receiverScales={receiverScales}
                          leadPacing={leadPacing}
                          recPacing={recPacing}
                          availableItems={session.limits.availableItems}
                          variant="row"
                          dealIndex={idx}
                          choiceMeta={choice}
                          recSceneState={recState}
                          leadSceneState={leadState}
                          compatibilityHint={
                            sceneConflict ? compat.reason : null
                          }
                          comfortConflictHint={
                            comfortCheck.allowed ? null : comfortCheck.reason
                          }
                          disabled={isCardUnplayable}
                          onSelect={() => onSelectChoice(choice.uid)}
                          primaryLabel={
                            isBlocked
                              ? 'Blocked'
                              : sceneConflict
                              ? 'Conflict'
                              : 'Open Card'
                          }
                          onSecondaryAction={() => onSwapSingleChoice(choice.uid)}
                          secondaryLabel={swapLabel}
                          secondaryDisabled={!canSwapCard}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border)] p-6 text-center my-auto">
                    <p className="text-sm text-[var(--theme-text-muted)] mb-3">
                      No cards matched {receiverPartner.name}&apos;s current limits
                      and scene state.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenTab('limits')}
                      className="px-4 py-2 rounded-lg bg-[#F4C653] text-xs font-semibold text-[#231412]"
                    >
                      Open Limits &amp; Gear
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STAGE 2: ACTIVE CARD + POCKET-WATCH TIMER + VELVET POUCH */}
            {vault.turnStage === 'PERFORMING_CARD' && vault.activeChoice && (
              <div className="my-auto grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-center">
                <div className="xl:col-span-8 flex flex-col gap-2.5">
                  {vault.activeTrap && (
                    <div className="rounded-xl bg-[#4A1723] border-2 border-[#FB7185]/80 px-3.5 py-2.5 text-xs text-[#FDF8F0] flex items-start gap-2.5 shadow-lg">
                      <AlertTriangle className="w-4 h-4 text-[#FDA4AF] shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-[#FFE4E6]">
                            Required Trap: {vault.activeTrap.title}
                          </strong>
                          <span className="text-[11px] font-bold text-[#FDE68A]">
                            +{vault.activeTrap.bonusKeysOnClear} Bonus Hold Key
                            {vault.activeTrap.bonusKeysOnClear > 1 ? 's' : ''}
                          </span>
                        </div>
                        <p className="text-[#FBCFE8] mt-0.5">
                          {vault.activeTrap.description}
                        </p>
                      </div>
                    </div>
                  )}

                  <PlayingCard
                    card={vault.activeChoice.card}
                    leadPartner={leadPartner}
                    receiverPartner={receiverPartner}
                    receiverScales={receiverScales}
                    leadPacing={leadPacing}
                    recPacing={recPacing}
                    availableItems={session.limits.availableItems}
                    variant="active"
                    choiceMeta={vault.activeChoice}
                    recSceneState={recState}
                    leadSceneState={leadState}
                    onSelect={handleInteractiveTokenPull}
                    primaryLabel={
                      vault.activeChoice.safeDraw
                        ? 'Complete & Draw Token (Safe)'
                        : 'Complete & Draw Token'
                    }
                    onSecondaryAction={onPassChoice}
                    secondaryLabel="Back to Hand"
                  />
                </div>

                <div className="xl:col-span-4 flex flex-col gap-3">
                  <aside className="rounded-2xl mahogany-tray border border-[var(--theme-border-strong)] p-3.5 flex flex-col items-center text-center gap-2.5">
                    <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                      Pocket-Watch Timer
                    </div>

                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-full h-full -rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          fill="none"
                          stroke="var(--theme-border)"
                          strokeWidth="6"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r={ringRadius}
                          fill="none"
                          stroke="var(--theme-gold-text)"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                          className="transition-[stroke-dashoffset] duration-300"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono-tabular text-lg font-semibold text-[var(--theme-heading)]">
                          {formatDuration(secondsLeft)}
                        </span>
                        <span className="text-[9px] text-[var(--theme-text-soft)]">
                          {secondsLeft === 0 ? 'Done' : 'Guide'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 w-full">
                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-[#F4C653] hover:bg-[#FAD36E] text-xs font-semibold text-[#231412] inline-flex items-center justify-center gap-1 whitespace-nowrap"
                      >
                        {timerRunning ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            Start
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSecondsLeft((s) => s + 30);
                          setTimerMax((m) => Math.max(m, secondsLeft + 30));
                        }}
                        className="py-1.5 px-2 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)] inline-flex items-center gap-0.5 whitespace-nowrap"
                      >
                        <Plus className="w-3 h-3 text-[var(--theme-gold-text)]" />
                        30s
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          setSecondsLeft(activeDuration);
                          setTimerMax(activeDuration);
                        }}
                        aria-label="Reset timer"
                        className="p-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[#F4C653] text-[var(--theme-text)]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </aside>
                </div>
              </div>
            )}

            {/* STAGE 3: DIE ROLL -> PAWN MOVE -> BAG-PULL ANIMATION -> TOKEN MEDALLION REVEAL (+ OPTIONAL PASSION LEAP) */}
            {vault.turnStage === 'RESOLVE_TOKEN' && (
              revealPhase === 'die_rolling' && vault.lastDieRoll ? (
                <DieRollStage
                  key={vault.lastDieRoll.timestamp}
                  dieRoll={vault.lastDieRoll}
                  partnerName={leadPartner.name}
                  soundEnabled={session.soundEnabled}
                  onComplete={handleDieRollComplete}
                />
              ) : revealPhase === 'pulling' ? (
                <div
                  onClick={() => setRevealPhase('revealed')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setRevealPhase('revealed');
                    }
                  }}
                  className="my-auto rounded-2xl game-board-panel border-2 border-[#F4C653]/70 p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 shadow-2xl cursor-pointer select-none"
                >
                  <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                    {leadPartner.name}&apos;s Velvet Pouch Draw · Space #
                    {vault.postTokenMoveAnimation
                      ? vault.postTokenMoveAnimation.fromPosition
                      : leadProg.position}
                    /{spec.routeLength}
                  </div>
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-[#F4C653]/75 shadow-2xl pouch-shake">
                      <img
                        src="./src/assets/images/velvet_token_pouch_1795709234606.jpg"
                        alt="Velvet token pouch"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="pouch-draw-rise absolute -top-3 w-16 h-16 rounded-full p-1 bg-gradient-to-b from-[#FFE58F] to-[#D99B26] shadow-[0_14px_30px_rgba(244,198,83,0.85)]">
                      <div className="w-full h-full rounded-full bg-[#2B1908] border-2 border-white/30 flex items-center justify-center">
                        <Sparkles className="w-7 h-7 text-[#FFE89E]" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
                      Drawing Token From Bag...
                    </h2>
                    <p className="text-xs text-[var(--theme-text-muted)] mt-1">
                      Tap anywhere to flip immediately
                    </p>
                  </div>
                </div>
              ) : revealPhase !== 'revealed' ? (
                <div className="my-auto rounded-2xl game-board-panel border-2 border-[#F4C653]/60 p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 shadow-2xl">
                  <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                    {leadPartner.name}&apos;s Turn · Moving on the Board
                  </div>
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-[#F4C653]/60 shadow-xl">
                    <img
                      src="./src/assets/images/velvet_token_pouch_1795709234606.jpg"
                      alt="Velvet token pouch"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
                      {revealPhase === 'moving_die'
                        ? 'Moving Pawn...'
                        : 'Velvet Pouch Ready'}
                    </h2>
                    <p className="text-xs text-[var(--theme-text-muted)] mt-1">
                      {revealPhase === 'moving_die'
                        ? 'Watch your pawn move on the board before drawing from the bag.'
                        : 'Tap below to draw a mystery token from the bag.'}
                    </p>
                  </div>
                  {revealPhase === 'ready_to_pull' && (
                    <button
                      type="button"
                      onClick={startTokenPullOnly}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E5A93B] to-[#F4C653] text-sm font-bold text-[#231412] shadow-lg"
                    >
                      Draw Token From Bag
                    </button>
                  )}
                </div>
              ) : (
              <div className="my-auto rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
                {vault.lastTrapCleared && (
                  <div className="rounded-xl bg-gradient-to-r from-[#4A2018] to-[#6B2F1D] border border-[#FDBA74]/80 px-3.5 py-2.5 flex items-center justify-between gap-3 shadow-md">
                    <div className="flex items-center gap-2 text-xs text-[#FFF7ED]">
                      <CheckCircle2 className="w-4 h-4 text-[#FDBA74] shrink-0" />
                      <span>
                        <strong className="text-white">
                          Trap Cleared ({vault.lastTrapCleared.title})!
                        </strong>{' '}
                        Added{' '}
                        <strong className="text-[#FDE68A]">
                          +{vault.lastTrapCleared.bonusKeys} Bonus Hold Key
                          {vault.lastTrapCleared.bonusKeys > 1 ? 's' : ''}
                        </strong>{' '}
                        to your Pot.
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-[#29110D] border border-[#FDBA74]/50 text-[#FED7AA] shrink-0">
                      +{vault.lastTrapCleared.bonusKeys}K
                    </span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3 shrink-0">
                    {vault.lastDrawnToken && (
                      <TokenMedallion kind={vault.lastDrawnToken.kind} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[var(--theme-gold-text)] mb-0.5 flex flex-wrap items-center gap-1.5">
                      <span>
                        {leadPartner.name}&apos;s Draw · Space #{leadProg.position}/
                        {spec.routeLength}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
                      {vault.bustedThisTurn
                        ? 'Alarm Limit Hit — Streak Busted!'
                        : vault.lastDrawnToken?.label ?? 'Mystery Token Pulled'}
                    </h2>
                    <p className="text-xs text-[var(--theme-text-muted)] mt-1">
                      {vault.lastDrawnToken?.detail}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 rounded-xl felt-inset border border-[var(--theme-border)] p-3 text-center">
                  <div>
                    <div className="text-[11px] text-[var(--theme-text-soft)]">
                      {leadPartner.name}&apos;s Keys
                    </div>
                    <div className="font-mono-tabular text-base font-semibold text-[var(--theme-text)]">
                      {leadProg.keys}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--theme-text-soft)]">
                      Hold Pot
                    </div>
                    <div className="font-mono-tabular text-base font-semibold text-[var(--theme-gold-text)]">
                      {potTotal}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--theme-text-soft)]">
                      Alarms
                    </div>
                    <div
                      className={`font-mono-tabular text-base font-semibold ${
                        vault.alarmsInStreak > 0
                          ? 'text-[var(--theme-rose-text)]'
                          : 'text-[var(--theme-text)]'
                      }`}
                    >
                      {vault.alarmsInStreak} / {currentRoom?.alarmLimit}
                    </div>
                  </div>
                </div>

                {hasSkeletonKey && !vault.bustedThisTurn && (
                  <div className="rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {vault.peekedToken ? (
                      <div className="text-[var(--theme-text)] inline-flex items-center gap-2">
                        <Eye className="w-4 h-4 text-[var(--theme-gold-text)] shrink-0" />
                        <span>
                          <strong className="text-[var(--theme-gold-text)]">
                            Skeleton Key Peek — Next Token:{' '}
                            {vault.peekedToken.label}
                          </strong>{' '}
                          ({vault.peekedToken.detail})
                        </span>
                      </div>
                    ) : (
                      <>
                        <span className="text-[var(--theme-gold-text)] inline-flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-[var(--theme-gold-text)]" />
                          Skeleton Key Relic: Peek at the next Token before choosing!
                        </span>
                        <button
                          type="button"
                          disabled={leadProg.peekUsedInRoom}
                          onClick={onPeekToken}
                          className="px-3 py-1.5 rounded-lg bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] disabled:opacity-45 text-xs font-semibold text-[var(--theme-heading)] whitespace-nowrap"
                        >
                          {leadProg.peekUsedInRoom
                            ? 'Peeked This Room'
                            : 'Peek Next Token'}
                        </button>
                      </>
                    )}
                  </div>
                )}

                {vault.bustedThisTurn ? (
                  <button
                    type="button"
                    onClick={onPushDeeper}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#BE2542] to-[#E13B57] hover:from-[#9E1C35] hover:to-[#C72B46] text-sm font-semibold text-white transition-all shadow-lg"
                  >
                    {willSkipRestrainedTurn
                      ? `End Turn · ${leadPartner.name} Plays Next (${receiverPartner.name} Restrained)`
                      : `End Turn → Pass to ${receiverPartner.name}`}
                  </button>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {canUnlockGate && (
                      <button
                        type="button"
                        onClick={onUnlockGate}
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#E5A93B] to-[#F4C653] hover:from-[#D19528] hover:to-[#E5B842] text-sm font-bold text-[#231412] shadow-lg transition-all"
                      >
                        Spend {gateToll} Keys &amp; Unlock Room{' '}
                        {currentRoom.stage} Gate!
                      </button>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={vault.unbankedKeys <= 0}
                        onClick={onBankKeys}
                        className={`p-3.5 rounded-xl text-left transition-all ${
                          vault.unbankedKeys <= 0
                            ? 'bg-[var(--theme-btn-muted-bg)] border border-[var(--theme-border)] text-[var(--theme-text-soft)] cursor-not-allowed'
                            : isBigHaul
                            ? 'bg-gradient-to-br from-[#C2592B] to-[#DE743D] border border-[#FED7AA]/75 hover:from-[#A84A21] hover:to-[#C86428] text-white shadow-lg'
                            : 'bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[var(--theme-text)]'
                        }`}
                      >
                        <div className="text-sm font-semibold">
                          {isBigHaul
                            ? `Big Haul! Bank ${bankTotalWithBonus} Keys${
                                willSkipRestrainedTurn ? ' & Continue' : ''
                              }`
                            : `Bank ${bankTotalWithBonus} Keys${
                                willSkipRestrainedTurn ? ' & Continue' : ''
                              }`}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            vault.unbankedKeys > 0 && isBigHaul
                              ? 'text-[#FFF7ED]'
                              : 'text-[var(--theme-text-muted)]'
                          }`}
                        >
                          {isBigHaul
                            ? `Hits ${bigHaulThreshold}+ Pot Keys: +${BIG_HAUL_BONUS_KEYS} Bonus Keys & 0 Alarm!${
                                willSkipRestrainedTurn
                                  ? ` Skips restrained ${receiverPartner.name} for 1 prompt.`
                                  : ''
                              }`
                            : `Saves Keys safely.${
                                willSkipRestrainedTurn
                                  ? ` Skips restrained ${receiverPartner.name} for 1 prompt.`
                                  : ''
                              }`}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={onPushDeeper}
                        className="p-3.5 rounded-xl bg-gradient-to-r from-[#BE2542] to-[#E13B57] hover:from-[#9E1C35] hover:to-[#C72B46] text-left text-white transition-all shadow-lg"
                      >
                        <div className="text-sm font-semibold">
                          Keep {potTotal} Keys
                          {willSkipRestrainedTurn ? ' · Next Prompt' : ''}
                        </div>
                        <div className="text-[11px] text-[#FFE4E6] mt-0.5">
                          {willSkipRestrainedTurn
                            ? `${receiverPartner.name} is restrained — ${leadPartner.name} takes the next prompt (auto-untie after).`
                            : vault.alarmsInStreak > 0
                            ? `Keep your Pot (${vault.alarmsInStreak}/${currentRoom?.alarmLimit} Alarms!) for your next turn.`
                            : `Keep your ${potTotal} Pot Keys toward +${nextStepBonus} Bonus.`}
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              )
            )}

            {/* STAGE 4: ROOM GATE UNLOCKED */}
            {vault.turnStage === 'ROOM_BREACHED' && vault.pendingBreach && (
              <div className="my-auto rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
                <div className="border-b border-[var(--theme-divider)] pb-2.5">
                  <div className="text-xs font-semibold text-[var(--theme-copper-text)]">
                    {leadPartner.name} Paid the Gate Toll!
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
                    {vault.pendingBreach.clearedRoomName} Gate Unlocked!
                  </h2>
                </div>

                {vault.pendingBreach.offeredRelicIds.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-[var(--theme-gold-text)] mb-2">
                      1. Claim 1 Personal Relic
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {vault.pendingBreach.offeredRelicIds.map((relicId) => {
                        const relic = VAULT_RELIC_BY_ID[relicId];
                        const active = selectedRelic === relicId;
                        return (
                          <button
                            key={relicId}
                            type="button"
                            onClick={() => setSelectedRelic(relicId)}
                            className={`text-left rounded-xl border p-3 transition-all ${
                              active
                                ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] ring-2 ring-[#F4C653]/40 text-[var(--theme-text)]'
                                : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-0.5">
                              <span className="text-sm font-semibold text-[var(--theme-heading)] flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
                                {relic.name}
                              </span>
                              <span className="text-[11px] font-semibold text-[var(--theme-gold-text)]">
                                {active ? 'Selected' : 'Select'}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--theme-text-muted)]">
                              {relic.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <div className="text-xs font-semibold text-[var(--theme-heading)] mb-2">
                    {vault.pendingBreach.offeredRelicIds.length > 0
                      ? willSkipRestrainedTurn
                        ? `2. Choose Wing / Next Room (${receiverPartner.name} Restrained — ${leadPartner.name} Plays Next)`
                        : '2. Choose Wing / Next Room (Passes Turn to Partner)'
                      : willSkipRestrainedTurn
                      ? `Enter Next Room (${receiverPartner.name} Restrained — ${leadPartner.name} Plays Next)`
                      : 'Enter Next Room (Passes Turn to Partner)'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {vault.pendingBreach.nextRoomIds.map((nextId) => {
                      const nextRoom = vault.nodes[nextId];
                      if (!nextRoom) return null;
                      return (
                        <button
                          key={nextId}
                          type="button"
                          onClick={() => onAdvanceRoom(nextId, selectedRelic)}
                          className="group relative overflow-hidden text-left rounded-xl border-2 border-[#F4C653]/65 hover:border-[#F4C653] text-[#FDF8F0] p-3.5 flex items-center justify-between gap-3 shadow-xl"
                        >
                          <CategoryArtwork
                            category={nextRoom.themeCategory}
                            className="absolute inset-0 w-full h-full opacity-60 group-hover:opacity-75 transition-opacity"
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0D12]/90 via-[#1E1418]/75 to-[#1A0D12]/55 pointer-events-none" />
                          <div className="relative z-10">
                            <div className="text-base font-display font-semibold text-[#FDF8F0]">
                              Enter {nextRoom.name}
                            </div>
                            <div className="text-xs text-[#FDE68A] font-medium">
                              Stage {nextRoom.stage} · Next Gate:{' '}
                              {nextRoom.lockTarget} Keys
                            </div>
                          </div>
                          <ArrowRight className="relative z-10 w-5 h-5 text-[#F4C653] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* CLICK-TO-OPEN / EASY-TO-CLOSE OVERLAY MODALS */}
      {openModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpenModal(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] shadow-2xl flex flex-col"
          >
            <div className="sticky top-0 z-20 px-5 py-3.5 bg-[var(--theme-surface-elevated)]/95 border-b border-[var(--theme-border-strong)] flex items-center justify-between gap-3">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[var(--theme-heading)]">
                {openModal === 'board' && `${spec.label} · ${spec.spacesLabel}`}
                {openModal === 'pouch' &&
                  'Velvet Token Pouch, Streak Ladder & Relics'}
                {openModal === 'memory' && 'Active Scene Memory'}
                {openModal === 'stakes' && 'Tonight’s Race Wagers & Stakes'}
              </h2>
              <button
                type="button"
                onClick={() => setOpenModal(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)]"
              >
                <X className="w-4 h-4 text-[var(--theme-gold-text)]" />
                <span>Close</span>
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {openModal === 'board' && <GameBoardView session={session} expanded />}

              {openModal === 'stakes' && session.wagers && (
                <div className="flex flex-col gap-4">
                  <div className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-4 text-xs text-[var(--theme-text-muted)] leading-relaxed">
                    Victory combines arriving at the Inner Vault first (+{FIRST_TO_FINISH_BONUS} pts; +{SECOND_TO_FINISH_BONUS} pts if rival also reaches Final Gate) and
                    Banked Keys (+1 pt per Key; unbanked keys are worth 0 pts).{' '}
                    {session.wagers.scaleByMargin
                      ? 'Margin penalty is ON: win by 0–9 pts = Base · win by 10–20 pts = Base + 1× Penalty · win by 21+ pts = Base + 2× Penalty.'
                      : 'Margin penalty is OFF: fixed Base duration applies regardless of final point margin.'}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        loser: session.partners[0].name,
                        winner: session.partners[1].name,
                        wager: session.wagers.owedByPartnerA,
                      },
                      {
                        loser: session.partners[1].name,
                        winner: session.partners[0].name,
                        wager: session.wagers.owedByPartnerB,
                      },
                    ].map((entry, idx) => {
                      const catMeta = entry.wager
                        ? WAGER_CATEGORY_META[entry.wager.category]
                        : null;
                      const req = entry.wager
                        ? computeWagerRequirement(
                            entry.wager,
                            0,
                            session.wagers!.scaleByMargin
                          )
                        : null;
                      return (
                        <div
                          key={idx}
                          className="rounded-xl felt-inset border border-[var(--theme-border)] p-4 flex flex-col gap-2"
                        >
                          <div className="text-[11px] font-semibold text-[var(--theme-gold-text)]">
                            {entry.wager?.category === 'sexual' &&
                            entry.wager.recipient === 'winner'
                              ? `If ${entry.loser} wins (from ${entry.winner}):`
                              : `If ${entry.loser} loses to ${entry.winner}:`}
                          </div>
                          {entry.wager && catMeta && req ? (
                            <>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-display text-base font-semibold text-[var(--theme-heading)]">
                                  {entry.wager.title}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${catMeta.badgeBg} ${catMeta.badgeBorder} ${catMeta.badgeText}`}
                                >
                                  {catMeta.shortLabel}
                                  {entry.wager.category === 'sexual' &&
                                  entry.wager.recipient === 'winner'
                                    ? ' · Winner Gets'
                                    : ''}{' '}
                                  · Base {req.baseText}
                                </span>
                              </div>
                              <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                                {formatWagerDescriptionForRecipient(entry.wager)}
                              </p>
                              {session.wagers?.scaleByMargin && (
                                <div className="pt-2 border-t border-[var(--theme-divider)] text-[11px] font-mono-tabular text-[var(--theme-gold-text)] flex flex-col gap-0.5">
                                  <span>
                                    0–9 pt win: {req.baseText}
                                  </span>
                                  <span>
                                    10–20 pt win: {req.tierOneTotalText}
                                  </span>
                                  <span>
                                    21+ pt win: {req.tierTwoTotalText}
                                  </span>
                                </div>
                              )}
                            </>
                          ) : (
                            <p className="text-xs text-[var(--theme-text-soft)]">
                              No stake set.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {openModal === 'pouch' && (
                <div className="flex flex-col gap-5">
                  <div className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-4 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--theme-gold-text)]">
                        Remaining Tokens in Pouch
                      </span>
                      {hasSkeletonKey && vault.turnStage !== 'ROOM_BREACHED' && (
                        <button
                          type="button"
                          disabled={leadProg.peekUsedInRoom}
                          onClick={onPeekToken}
                          className="px-3 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] disabled:opacity-45 text-xs font-semibold text-[var(--theme-text)] inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
                          {leadProg.peekUsedInRoom
                            ? 'Peeked This Room'
                            : 'Peek Next Token'}
                        </button>
                      )}
                    </div>

                    {vault.peekedToken && (
                      <div className="rounded-lg bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] px-3 py-2 text-xs text-[var(--theme-text)]">
                        <strong className="text-[var(--theme-gold-text)]">
                          Peeked:
                        </strong>{' '}
                        {vault.peekedToken.label} — {vault.peekedToken.detail}
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-mono-tabular">
                      <div className="rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] p-2.5 flex items-center justify-between">
                        <span className="text-[var(--theme-gold-text)]">
                          Key Surge
                        </span>
                        <strong className="text-[var(--theme-text)]">
                          {keySurgeCount}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] p-2.5 flex items-center justify-between">
                        <span className="text-[var(--theme-copper-text)]">
                          Passion Leap
                        </span>
                        <strong className="text-[var(--theme-text)]">
                          {sparkCount}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] p-2.5 flex items-center justify-between">
                        <span className="text-[var(--theme-pink-text)]">
                          Calm Breath
                        </span>
                        <strong className="text-[var(--theme-text)]">
                          {breathCount}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] p-2.5 flex items-center justify-between">
                        <span className="text-[var(--theme-violet-text)]">
                          Trap Wire
                        </span>
                        <strong className="text-[var(--theme-text)]">
                          {trapCount}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] p-2.5 flex items-center justify-between">
                        <span className="text-[var(--theme-rose-text)]">
                          Alarm
                        </span>
                        <strong className="text-[var(--theme-text)]">
                          {alarmCount}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-4 flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--theme-heading)]">
                        Streak Track &amp; Big Haul Bonus
                      </span>
                      <span className="text-[var(--theme-gold-text)] font-semibold">
                        Bank {bigHaulThreshold}+ Pot Keys = +{BIG_HAUL_BONUS_KEYS} Bonus Keys &amp; 0
                        Alarms!
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2 text-center text-xs font-mono-tabular">
                      {STREAK_LADDER.map((tier) => (
                        <div
                          key={tier.step}
                          className={`rounded-lg py-2 border ${
                            vault.streakSteps >= tier.step
                              ? 'bg-[#F4C653] text-[#231412] border-[#F4C653] font-bold'
                              : 'bg-[var(--theme-card-bg)] text-[var(--theme-text-muted)] border-[var(--theme-border)]'
                          }`}
                        >
                          Step {tier.step}: +{tier.bonus}K
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: session.partners[0].name, relics: progA.relics },
                      { name: session.partners[1].name, relics: progB.relics },
                    ].map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl felt-inset border border-[var(--theme-border)] p-4"
                      >
                        <div className="text-xs font-semibold text-[var(--theme-gold-text)] mb-2">
                          {p.name}&apos;s Relics ({p.relics.length})
                        </div>
                        {p.relics.length === 0 ? (
                          <p className="text-xs text-[var(--theme-text-soft)]">
                            Unlock a Room Gate to claim your first Relic.
                          </p>
                        ) : (
                          <ul className="flex flex-col gap-2 text-xs">
                            {p.relics.map((id) => {
                              const r = VAULT_RELIC_BY_ID[id];
                              return (
                                <li
                                  key={id}
                                  className="text-[var(--theme-heading)]"
                                >
                                  <strong>{r.name}:</strong>{' '}
                                  <span className="text-[var(--theme-text-muted)]">
                                    {r.description}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {openModal === 'memory' && (
                <div className="flex flex-col gap-4">
                  <p className="text-xs text-[var(--theme-text-muted)]">
                    Active restraints, blindfolds, diapers, and postures stay
                    tracked across turns. Click any tag below to manually
                    release it.
                  </p>
                  {totalSceneConditions === 0 ? (
                    <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-6 text-center text-xs text-[var(--theme-text-soft)]">
                      No active restraints or scene conditions right now.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[0, 1].map((idx) => {
                        const pIdx = idx as 0 | 1;
                        const items =
                          pIdx === 0 ? partner0Conditions : partner1Conditions;
                        return (
                          <div
                            key={pIdx}
                            className="rounded-xl felt-inset border border-[var(--theme-border)] p-4 flex flex-col gap-2.5"
                          >
                            <div className="text-xs font-semibold text-[var(--theme-heading)]">
                              {session.partners[pIdx].name}
                            </div>
                            {items.length === 0 ? (
                              <span className="text-xs text-[var(--theme-text-soft)]">
                                No active conditions
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-2">
                                {items.map((cond) => (
                                  <button
                                    key={cond.key}
                                    type="button"
                                    onClick={() =>
                                      onClearSceneCondition(pIdx, cond.key)
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-card-active-bg)] hover:border-[#F4C653] border border-[var(--theme-border-strong)] text-xs text-[var(--theme-text)]"
                                  >
                                    <span>{cond.label}</span>
                                    <X className="w-3.5 h-3.5 text-[var(--theme-gold-text)]" />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* PRE-DRAW ACTIVE TRAP CONFIRMATION POPUP */}
      {trapConfirmOpen && vault.activeTrap && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setTrapConfirmOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#FB7185]/80 p-5 sm:p-6 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#4E1624] border border-[#FB7185]/60 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#FDA4AF]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--theme-rose-text)]">
                  Required Trap Check Before Drawing
                </div>
                <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)]">
                  Confirm &ldquo;{vault.activeTrap.title}&rdquo; Completed
                </h2>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--theme-card-bg)] border border-[#FB7185]/50 p-3.5 text-xs text-[var(--theme-text)] leading-relaxed">
              {vault.activeTrap.description}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => executeTokenPull(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#C2592B] to-[#DE743D] hover:from-[#A84A21] hover:to-[#C86428] text-xs sm:text-sm font-bold text-white shadow-lg inline-flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Trap Completed — Draw Token &amp; Claim +
                  {vault.activeTrap.bonusKeysOnClear} Hold Key
                  {vault.activeTrap.bonusKeysOnClear > 1 ? 's' : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTrapConfirmOpen(false)}
                className="w-full py-2 px-3 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)]"
              >
                Not Yet — Back to Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RELIC ACTIVATION CELEBRATION POPUP */}
      {relicPopupQueue.length > 0 && !trapConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setRelicPopupQueue([])}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#F4C653] p-5 sm:p-6 shadow-[0_0_45px_rgba(244,198,83,0.45)] flex flex-col gap-4 text-center"
          >
            <div className="mx-auto w-14 h-14 rounded-full p-1 bg-gradient-to-b from-[#FFE58F] to-[#D99B26] shadow-lg">
              <div className="w-full h-full rounded-full bg-[#2D1D0E] border-2 border-white/25 flex items-center justify-center">
                {relicPopupQueue[0].relicId === 'velvet_glove' ? (
                  <ShieldCheck className="w-7 h-7 text-[#FDBA74]" />
                ) : (
                  <Sparkles className="w-7 h-7 text-[#FFE89E]" />
                )}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                Relic Activated · {relicPopupQueue[0].relicName}
              </div>
              <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mt-0.5">
                {relicPopupQueue[0].headline}
              </h2>
              <p className="text-xs text-[var(--theme-text-muted)] mt-1.5 leading-relaxed">
                {relicPopupQueue[0].detail}
              </p>
            </div>

            {relicPopupQueue.length > 1 && (
              <div className="flex flex-col gap-2 text-left">
                {relicPopupQueue.slice(1).map((extra) => (
                  <div
                    key={extra.id}
                    className="rounded-xl felt-inset border border-[var(--theme-border-strong)] px-3 py-2 text-xs text-[var(--theme-text)]"
                  >
                    <strong className="text-[var(--theme-gold-text)]">
                      {extra.relicName}:
                    </strong>{' '}
                    {extra.headline} — {extra.detail}
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setRelicPopupQueue([])}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#E5A93B] to-[#F4C653] hover:from-[#D19528] hover:to-[#E5B842] text-sm font-bold text-[#231412] shadow-lg"
            >
              Awesome, Continue
            </button>
          </div>
        </div>
      )}

      {/* GATE UNDRESSING POPUP */}
      {vault.pendingGateUndress && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#F4C653] p-5 sm:p-6 shadow-[0_0_45px_rgba(244,198,83,0.45)] flex flex-col gap-4 text-center"
          >
            <div className="mx-auto w-14 h-14 rounded-full p-1 bg-gradient-to-b from-[#FFE58F] to-[#D99B26] shadow-lg">
              <div className="w-full h-full rounded-full bg-[#2D1D0E] border-2 border-white/25 flex items-center justify-center">
                <KeyRound className="w-7 h-7 text-[#FFE89E]" />
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                {vault.pendingGateUndress.roomName} Gate Unlocked
              </div>
              <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mt-0.5">
                Gate Toll: Remove 1 Garment
              </h2>
              <p className="text-sm text-[var(--theme-text-muted)] mt-2 leading-relaxed">
                Before entering,{' '}
                <strong className="text-[var(--theme-accent-text)]">
                  {vault.pendingGateUndress.partnerName}
                </strong>{' '}
                must remove their{' '}
                <strong className="text-[var(--theme-gold-text)]">
                  {vault.pendingGateUndress.garmentLabel}
                </strong>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissGateUndress}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#E5A93B] to-[#F4C653] hover:from-[#D19528] hover:to-[#E5B842] text-sm font-bold text-[#231412] shadow-lg"
            >
              Garment Removed — Continue
            </button>
          </div>
        </div>
      )}

      {/* RESTRAINED TURN-SKIP POPUP */}
      {vault.pendingRestraintSkip && !vault.pendingGateUndress && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={onDismissRestraintSkip}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#FB7185]/85 p-5 sm:p-6 shadow-[0_0_45px_rgba(251,113,133,0.38)] flex flex-col gap-4 text-center"
          >
            <div className="mx-auto w-14 h-14 rounded-full p-1 bg-gradient-to-b from-[#FDA4AF] to-[#E11D48] shadow-lg">
              <div className="w-full h-full rounded-full bg-[#3A0C18] border-2 border-white/25 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-[#FFE4E6]" />
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-[var(--theme-rose-text)]">
                Active Restraint · Turn Skipped
              </div>
              <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mt-0.5">
                {vault.pendingRestraintSkip.skippedPartnerName} Is Restrained
              </h2>
              <p className="text-sm text-[var(--theme-text-muted)] mt-2 leading-relaxed">
                Because{' '}
                <strong className="text-[var(--theme-accent-text)]">
                  {vault.pendingRestraintSkip.skippedPartnerName}
                </strong>{' '}
                still has{' '}
                <strong className="text-[var(--theme-rose-text)]">
                  {vault.pendingRestraintSkip.restraintReason}
                </strong>{' '}
                on,{' '}
                <strong className="text-[var(--theme-accent-text)]">
                  {vault.pendingRestraintSkip.actingPartnerName}
                </strong>{' '}
                takes the next prompt while{' '}
                {vault.pendingRestraintSkip.skippedPartnerName} stays bound (+
                {RESTRAINT_SKIP_PATIENCE_KEY} Patience Key awarded)—and
                restraints release automatically once that prompt finishes.
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissRestraintSkip}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#FB7185] hover:from-[#BE123C] hover:to-[#F43F5E] text-sm font-bold text-white shadow-lg"
            >
              Got It — Draw {vault.pendingRestraintSkip.actingPartnerName}&apos;s Prompt
            </button>
          </div>
        </div>
      )}

      {/* PACIFIER ACTIVE / SILENT-ONLY TURN POPUP */}
      {vault.pendingPacifierNotice &&
        !vault.pendingGateUndress &&
        !vault.pendingRestraintSkip && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={onDismissPacifierNotice}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#D8B4FE]/85 p-5 sm:p-6 shadow-[0_0_45px_rgba(192,132,252,0.35)] flex flex-col gap-4 text-center"
            >
              <div className="mx-auto w-14 h-14 rounded-full p-1 bg-gradient-to-b from-[#E9D5FF] to-[#9333EA] shadow-lg">
                <div className="w-full h-full rounded-full bg-[#2A113F] border-2 border-white/25 flex items-center justify-center">
                  <VolumeX className="w-7 h-7 text-[#F3E8FF]" />
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--theme-violet-text)]">
                  Adult Pacifier Active · Stay Silent
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mt-0.5">
                  {vault.pendingPacifierNotice.partnerName} Must Stay Silent
                </h2>
                <p className="text-sm text-[var(--theme-text-muted)] mt-2 leading-relaxed">
                  <strong className="text-[var(--theme-accent-text)]">
                    {vault.pendingPacifierNotice.partnerName}
                  </strong>{' '}
                  has an adult pacifier in their mouth{' '}
                  {vault.pendingPacifierNotice.turnsRemaining === 1
                    ? 'for this turn'
                    : `for ${vault.pendingPacifierNotice.turnsRemaining} turns`}{' '}
                  and cannot speak—only quiet, non-verbal prompts for them are
                  dealt until it comes out.
                </p>
              </div>
              <button
                type="button"
                onClick={onDismissPacifierNotice}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7E22CE] to-[#A855F7] hover:from-[#6B21A8] hover:to-[#9333EA] text-sm font-bold text-white shadow-lg"
              >
                Got It — Continue Silently
              </button>
            </div>
          </div>
        )}

      {/* SPECIAL BOARD TILE LANDING POP-UP (SKIPPED FOR PLAIN NUMBERED SPACES) */}
      {specialTileQueue.length > 0 && (() => {
        const notice = specialTileQueue[0];
        const tileMeta = SPECIAL_TILE_META[notice.tileKind];
        return (
          <div
            role="dialog"
            aria-modal="true"
            onClick={continueAfterSpecialTile}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl game-board-panel border-2 ${tileMeta.tileBorder} p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-center`}
            >
              <div
                className={`mx-auto w-20 h-20 rounded-2xl overflow-hidden border-2 ${tileMeta.tileBorder} ${tileMeta.tileBg} flex items-center justify-center shadow-lg`}
              >
                {tileMeta.imageSrc ? (
                  <img
                    src={tileMeta.imageSrc}
                    alt={notice.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : notice.tileKind === 'spark' ? (
                  <Flame className={`w-10 h-10 ${tileMeta.textColor}`} />
                ) : notice.tileKind === 'swap_fountain' ? (
                  <RefreshCw className={`w-10 h-10 ${tileMeta.textColor}`} />
                ) : (
                  <Sparkles className={`w-10 h-10 ${tileMeta.textColor}`} />
                )}
              </div>
              <div>
                <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                  Space #{notice.globalSpace} · {leadPartner.name}
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mt-0.5">
                  {notice.label}
                </h2>
                <div
                  className={`inline-block mt-2 px-3 py-1 rounded-lg border ${tileMeta.tileBorder} ${tileMeta.tileBg} text-sm font-bold ${tileMeta.textColor}`}
                >
                  {notice.effectText}
                </div>
                <p className="text-sm text-[var(--theme-text-muted)] mt-2.5 leading-relaxed">
                  {notice.detailText}
                </p>
                {!seenSpecialTiles.includes(notice.tileKind) && (
                    <div className="mt-3 pt-3 border-t border-[var(--theme-divider)] text-left rounded-xl bg-[var(--theme-input-bg)]/85 px-3.5 py-2.5">
                      <div className="text-[11px] font-semibold text-[var(--theme-gold-text)] mb-0.5">
                        First time landing here
                      </div>
                      <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                        {SPECIAL_TILE_FIRST_TIME_TIPS[notice.tileKind]}
                      </p>
                    </div>
                  )}
              </div>
              <button
                type="button"
                onClick={continueAfterSpecialTile}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#F4C653] to-[#D99B26] hover:from-[#FDE08D] hover:to-[#E5A931] text-sm font-bold text-[#241304] shadow-lg"
              >
                {specialTileQueue.length > 1
                  ? `Next Tile Event (${specialTileQueue.length - 1} left)`
                  : 'Continue'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* FIRST-TIME CONTEXTUAL TUTORIAL POP-UPS (Bank/Keep, Gate Arrival, Relics) */}
      {(() => {
        const anyRevealOrLeapActive =
          revealPhase === 'die_rolling' ||
          revealPhase === 'moving_die' ||
          revealPhase === 'ready_to_pull' ||
          revealPhase === 'pulling' ||
          (Boolean(vault.postTokenMoveAnimation) && leapStage !== 'done');
        if (
          tutorialDismissed ||
          tutorialOverlayActive ||
          openModal !== null ||
          trapConfirmOpen ||
          specialTileQueue.length > 0 ||
          relicPopupQueue.length > 0 ||
          anyRevealOrLeapActive ||
          vault.pendingGateUndress ||
          vault.pendingRestraintSkip ||
          vault.pendingPacifierNotice
        ) {
          return null;
        }
        let tipId: ContextualTutorialTipId | null = null;
        if (
          vault.turnStage === 'ROOM_BREACHED' &&
          vault.pendingBreach &&
          vault.pendingBreach.offeredRelicIds.length > 0 &&
          !seenContextualTips.includes('first_gate_unlocked')
        ) {
          tipId = 'first_gate_unlocked';
        } else if (
          vault.turnStage === 'RESOLVE_TOKEN' &&
          revealPhase === 'revealed' &&
          vault.bustedThisTurn &&
          !seenContextualTips.includes('first_alarm_bust')
        ) {
          tipId = 'first_alarm_bust';
        } else if (
          atGate &&
          !vault.bustedThisTurn &&
          vault.turnStage === 'RESOLVE_TOKEN' &&
          revealPhase === 'revealed' &&
          !seenContextualTips.includes('first_gate_arrival')
        ) {
          tipId = 'first_gate_arrival';
        } else if (
          vault.turnStage === 'RESOLVE_TOKEN' &&
          revealPhase === 'revealed' &&
          !vault.bustedThisTurn &&
          !seenContextualTips.includes('first_bank_keep')
        ) {
          tipId = 'first_bank_keep';
        }
        if (!tipId) return null;
        const tip = CONTEXTUAL_TUTORIAL_TIPS[tipId];
        return (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => onMarkContextualTipSeen?.(tipId!)}
            className="fixed inset-0 z-[65] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#F4C653]/85 p-5 sm:p-6 shadow-2xl flex flex-col gap-3.5 text-left vault-card-enter"
            >
              <div className="text-xs font-semibold text-[var(--theme-gold-text)]">
                Quick Game Tip
              </div>
              <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] leading-snug">
                {tip.title}
              </h2>
              <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
                {tip.body}
              </p>
              <button
                type="button"
                onClick={() => onMarkContextualTipSeen?.(tipId!)}
                className="w-full mt-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#F4C653] to-[#D99B26] hover:from-[#FDE08D] hover:to-[#E5A931] text-sm font-bold text-[#241304] shadow-lg"
              >
                Got It
              </button>
            </div>
          </div>
        );
      })()}
    </main>
  );
};
