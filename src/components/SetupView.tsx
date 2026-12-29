import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Flame, KeyRound, ShieldCheck } from 'lucide-react';
import {
  INTENSITY_TIERS,
  MAIN_CATEGORIES,
} from '../data/cards';
import {
  createDefaultFinalePreference,
  createDefaultScaleSettings,
  FINALE_PREFERENCE_OPTIONS,
} from '../data/comfort';
import { EQUIP_ITEMS } from '../data/items';
import {
  CategoryId,
  ColorThemeId,
  Gender,
  IntensityTier,
  PartnerComfortProfile,
  PartnerProfile,
  SessionLimits,
  SessionPace,
} from '../types/game';
import {
  filterAllowedPlayableCards,
  getCategoryLabel,
  PACE_TARGETS,
  syncLimitsSummary,
} from '../utils/engine';
import { getGenderShortLabel, personalizePrompt } from '../utils/personalize';
import {
  getBoardLayoutOptions,
  sanitizeBoardConfig,
} from '../utils/vault';
import { AvailableItemsPanel } from './AvailableItemsPanel';
import { BoardSetupPanel } from './BoardSetupPanel';
import { PartnerComfortPanel } from './PartnerComfortPanel';
import { PawnPiece } from './PawnPiece';

type SetupTab = 'session' | 'board' | 'items' | 'comfort_a' | 'comfort_b';

interface SetupViewProps {
  initialPartners: [PartnerProfile, PartnerProfile];
  initialPace: SessionPace;
  initialLimits: SessionLimits;
  colorTheme?: ColorThemeId;
  onSavePrefs?: (config: {
    partners: [PartnerProfile, PartnerProfile];
    pace: SessionPace;
    limits: SessionLimits;
  }) => void;
  onStartGame: (config: {
    partners: [PartnerProfile, PartnerProfile];
    pace: SessionPace;
    limits: SessionLimits;
  }) => void;
}

const GENDER_OPTIONS: Gender[] = ['male', 'female'];

export const SetupView: React.FC<SetupViewProps> = ({
  initialPartners,
  initialPace,
  initialLimits,
  colorTheme = 'cocoa_apricot',
  onSavePrefs,
  onStartGame,
}) => {
  const [activeTab, setActiveTab] = useState<SetupTab>('session');
  const [partnerA, setPartnerA] = useState<PartnerProfile>({
    name: initialPartners[0].name,
    gender: initialPartners[0].gender ?? 'male',
  });
  const [partnerB, setPartnerB] = useState<PartnerProfile>({
    name: initialPartners[1].name,
    gender: initialPartners[1].gender ?? 'female',
  });
  const [pace, setPace] = useState<SessionPace>(initialPace);
  const [limits, setLimits] = useState<SessionLimits>(() =>
    syncLimitsSummary(initialLimits)
  );

  const [showCardInspector, setShowCardInspector] = useState(false);
  const [inspectorSearch, setInspectorSearch] = useState('');
  const [inspectorCat, setInspectorCat] = useState<CategoryId | 'all'>('all');
  const [inspectorTier, setInspectorTier] = useState<IntensityTier | 'all'>(
    'all'
  );
  const [inspectorLimit, setInspectorLimit] = useState(30);

  // Auto-save configuration preferences so Available Items & Comfort stay saved across visits
  useEffect(() => {
    onSavePrefs?.({
      partners: [partnerA, partnerB],
      pace,
      limits: syncLimitsSummary(limits),
    });
  }, [partnerA, partnerB, pace, limits, onSavePrefs]);

  const syncedLimits = useMemo(() => syncLimitsSummary(limits), [limits]);

  const allowedCardsCount = useMemo(
    () => filterAllowedPlayableCards(syncedLimits).length,
    [syncedLimits]
  );

  const activeItemsCount = useMemo(
    () =>
      EQUIP_ITEMS.filter((it) => syncedLimits.availableItems[it.id] !== false)
        .length,
    [syncedLimits.availableItems]
  );

  const updatePartnerComfort = (
    index: 0 | 1,
    nextComfort: PartnerComfortProfile
  ) => {
    setLimits((prev) => {
      const nextPair: [PartnerComfortProfile, PartnerComfortProfile] =
        index === 0
          ? [nextComfort, prev.partnerComfort[1]]
          : [prev.partnerComfort[0], nextComfort];
      return syncLimitsSummary({
        ...prev,
        partnerComfort: nextPair,
      });
    });
  };

  const toggleBlockedCard = (cardId: string) => {
    setLimits((prev) => {
      const exists = prev.blockedCardIds.includes(cardId);
      return {
        ...prev,
        blockedCardIds: exists
          ? prev.blockedCardIds.filter((id) => id !== cardId)
          : [...prev.blockedCardIds, cardId],
      };
    });
  };

  const activeInspectorScales =
    activeTab === 'comfort_a'
      ? syncedLimits.partnerComfort[0].scales
      : syncedLimits.partnerComfort[1].scales;

  const inspectableCards = useMemo(() => {
    const q = inspectorSearch.trim().toLowerCase();
    const availableCards = filterAllowedPlayableCards({
      ...syncedLimits,
      blockedCardIds: [],
    });
    return availableCards.filter((card) => {
      if (inspectorCat !== 'all' && card.category !== inspectorCat) return false;
      if (inspectorTier !== 'all' && card.intensity !== inspectorTier) {
        return false;
      }
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        personalizePrompt(card.prompt, partnerA, partnerB, activeInspectorScales)
          .toLowerCase()
          .includes(q) ||
        getCategoryLabel(card.category).toLowerCase().includes(q)
      );
    });
  }, [
    syncedLimits,
    inspectorSearch,
    inspectorCat,
    inspectorTier,
    partnerA,
    partnerB,
    activeInspectorScales,
  ]);

  const handleLaunch = () => {
    if (allowedCardsCount === 0) return;
    onStartGame({
      partners: [partnerA, partnerB],
      pace,
      limits: syncedLimits,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLaunch();
  };

  const nameA = partnerA.name.trim() || 'Partner A';
  const nameB = partnerB.name.trim() || 'Partner B';

  return (
    <main className="w-full max-w-[1320px] mx-auto px-3 sm:px-6 py-5 sm:py-8 flex flex-col gap-6 sm:gap-7 overflow-x-hidden">
      {/* Bright Inviting Board Game Cover Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Left 7 cols: Full-Color Framed Board Game Artwork + Session Stats */}
        <div className="lg:col-span-7 min-w-0 rounded-2xl overflow-hidden game-board-panel border-2 border-[var(--theme-border-strong)] shadow-xl flex flex-col justify-between">
          <h1 className="sr-only">
            Unlock four colorful rooms—and push your luck together.
          </h1>
          <div
            className={`w-full aspect-video overflow-hidden ${
              colorTheme === 'blush_plum'
                ? 'bg-[#F6D6DF]'
                : colorTheme === 'cream_berry'
                ? 'bg-[#FBF3D5]'
                : 'bg-[#112319]'
            }`}
          >
            <img
              src={
                colorTheme === 'blush_plum'
                  ? './assets/aistudio/Gemini_Generated_Image_4hg5cg4hg5cg4hg5_940e3c37.jpeg'
                  : colorTheme === 'cream_berry'
                  ? './assets/aistudio/Gemini_Generated_Image_yymq7nyymq7nyymq_4296983d.jpeg'
                  : './assets/aistudio/Gemini_Generated_Image_3fwpu03fwpu03fwp_81d25aa2.jpeg'
              }
              alt="Unlock four colorful rooms—and push your luck together. Pick tactical cards, shake the velvet pouch for keys and surprises, wager playful favors, and crack the Inner Vault tailored strictly to each partner's boundaries."
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover block pointer-events-none select-none"
            />
          </div>

          <div className="border-t border-[var(--theme-border)] px-5 sm:px-6 py-3.5 sm:py-4 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="min-w-0">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--theme-gold-text)]">
                {allowedCardsCount}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)]">
                Deck cards ready
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--theme-copper-text)]">
                {activeItemsCount}/{EQUIP_ITEMS.length}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)]">
                Saved items
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 min-w-0">
              <div className="font-mono-tabular text-lg sm:text-2xl font-bold text-[var(--theme-rose-text)] truncate">
                {PACE_TARGETS[pace].label}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)] truncate">
                {PACE_TARGETS[pace].summary}
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Player Crests & Quick Launch */}
        <aside className="lg:col-span-5 min-w-0 rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--theme-accent-text)] mb-1">
              Tonight&apos;s Players
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--theme-heading)] leading-snug break-words">
              {nameA} &amp; {nameB}
            </h2>
          </div>

          {/* Player Crests + Customized Pawns */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('comfort_a')}
              className="min-w-0 rounded-xl felt-inset border border-[#60A5FA]/50 hover:border-[#3B82F6] p-2.5 sm:p-3 text-left transition-colors"
            >
              <div className="flex items-center gap-2 mb-1 min-w-0">
                <PawnPiece
                  icon={
                    sanitizeBoardConfig(syncedLimits.boardConfig, syncedLimits)
                      .pawnA.icon
                  }
                  color={
                    sanitizeBoardConfig(syncedLimits.boardConfig, syncedLimits)
                      .pawnA.color
                  }
                  size="sm"
                />
                <span className="text-xs font-semibold text-[var(--theme-text)] truncate">
                  {nameA}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-[var(--theme-sky-text)] truncate">
                Max Tier {syncedLimits.partnerComfort[0].maxIntensity} · Edit
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('comfort_b')}
              className="min-w-0 rounded-xl felt-inset border border-[#F472B6]/50 hover:border-[#EC4899] p-2.5 sm:p-3 text-left transition-colors"
            >
              <div className="flex items-center gap-2 mb-1 min-w-0">
                <PawnPiece
                  icon={
                    sanitizeBoardConfig(syncedLimits.boardConfig, syncedLimits)
                      .pawnB.icon
                  }
                  color={
                    sanitizeBoardConfig(syncedLimits.boardConfig, syncedLimits)
                      .pawnB.color
                  }
                  size="sm"
                />
                <span className="text-xs font-semibold text-[var(--theme-text)] truncate">
                  {nameB}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-[var(--theme-pink-text)] truncate">
                Max Tier {syncedLimits.partnerComfort[1].maxIntensity} · Edit
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className="min-w-0 rounded-xl felt-inset border border-[var(--theme-border-strong)] hover:border-[#F4C653] px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-xs transition-colors"
          >
            <span className="text-[var(--theme-text-muted)] shrink-0">
              Game Board
            </span>
            <span className="font-semibold text-[var(--theme-accent-text)] truncate">
              {
                getBoardLayoutOptions(pace).find(
                  (b) =>
                    b.id ===
                    sanitizeBoardConfig(syncedLimits.boardConfig, syncedLimits)
                      .layout
                )?.label
              }{' '}
              · Customize
            </span>
          </button>

          <button
            type="button"
            disabled={allowedCardsCount === 0}
            onClick={handleLaunch}
            className="w-full py-3.5 px-4 sm:px-5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] disabled:opacity-45 text-xs sm:text-sm font-bold text-[#231412] inline-flex items-center justify-center gap-2 transition-all shadow-[0_12px_28px_-10px_rgba(244,198,83,0.65)]"
          >
            <span>Set Wagers &amp; Start Game</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </aside>
      </section>

      {/* Main Adaptive Tabbed Ledger */}
      <form
        onSubmit={handleSubmit}
        className="w-full min-w-0 rounded-2xl game-board-panel border-2 border-[var(--theme-border)] flex flex-col overflow-hidden"
      >
        <div
          role="tablist"
          aria-label="Session setup tabs"
          className="flex flex-wrap items-center gap-1.5 sm:gap-1 border-b border-[var(--theme-border)] px-3 sm:px-7 py-2.5 sm:pt-3 sm:pb-0 bg-[var(--theme-tab-bar-bg)]"
        >
          {[
            { id: 'session' as const, label: 'Session & Partners' },
            { id: 'board' as const, label: 'Game Board & Pawns' },
            {
              id: 'items' as const,
              label: `Available Items (${activeItemsCount})`,
            },
            { id: 'comfort_a' as const, label: `${nameA}’s Comfort` },
            { id: 'comfort_b' as const, label: `${nameB}’s Comfort` },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-none sm:border-b-2 transition-colors ${
                  active
                    ? 'bg-[var(--theme-card-active-bg)] sm:bg-transparent sm:border-[#F4C653] text-[var(--theme-heading)] ring-1 ring-[#F4C653]/60 sm:ring-0'
                    : 'border-transparent text-[var(--theme-text-muted)] hover:text-[var(--theme-heading)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-8 flex flex-col gap-7 sm:gap-8 min-w-0">
          {activeTab === 'session' && (
            <>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mb-1">
                  Partners
                </h2>
                <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mb-5">
                  Personalize names and gender so every card addresses both of
                  you cleanly.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Partner A */}
                  <div className="rounded-xl felt-inset border border-[#60A5FA]/45 p-4 sm:p-5 flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="text-xs font-semibold text-[var(--theme-sky-text)]">
                        First Partner
                      </span>
                      <input
                        type="text"
                        maxLength={24}
                        value={partnerA.name}
                        onChange={(e) =>
                          setPartnerA((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Partner A"
                        className="px-3.5 py-2.5 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-sm focus:outline-none focus:border-[#F4C653]"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--theme-text-muted)]">
                        Gender
                      </span>
                      <div
                        role="group"
                        aria-label="First partner gender"
                        className="inline-flex rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5"
                      >
                        {GENDER_OPTIONS.map((g) => {
                          const active = partnerA.gender === g;
                          return (
                            <button
                              key={g}
                              type="button"
                              onClick={() =>
                                setPartnerA((prev) => ({
                                  ...prev,
                                  gender: g,
                                }))
                              }
                              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-[#3B82F6] text-white'
                                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                              }`}
                            >
                              {getGenderShortLabel(g)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="pt-2.5 border-t border-[var(--theme-divider)] flex flex-col gap-2">
                      {partnerA.gender === 'male' ? (
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-[var(--theme-text-muted)]">
                            Finish Sensitivity
                          </span>
                          <div
                            role="group"
                            aria-label="First partner finish sensitivity"
                            className="grid grid-cols-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 gap-0.5"
                          >
                            {([
                              ['standard', 'Standard'],
                              ['quick_finish', 'Quick-Finish'],
                            ] as const).map(([val, label]) => {
                              const current =
                                limits.partnerComfort[0].pacing?.finishSensitivity ??
                                'standard';
                              const active = current === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    updatePartnerComfort(0, {
                                      ...limits.partnerComfort[0],
                                      pacing: {
                                        finishSensitivity: val,
                                        climaxPathway:
                                          limits.partnerComfort[0].pacing?.climaxPathway ??
                                          'piv_friendly',
                                        edgingPace:
                                          limits.partnerComfort[0].pacing?.edgingPace ??
                                          'standard',
                                      },
                                    })
                                  }
                                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-[#3B82F6] text-white'
                                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-[var(--theme-text-muted)]">
                            Climax Pathway
                          </span>
                          <div
                            role="group"
                            aria-label="First partner climax pathway"
                            className="grid grid-cols-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 gap-0.5"
                          >
                            {([
                              ['piv_friendly', 'PIV-Friendly'],
                              ['clitoral_focus', 'Clitoral Focus'],
                            ] as const).map(([val, label]) => {
                              const current =
                                limits.partnerComfort[0].pacing?.climaxPathway ??
                                'piv_friendly';
                              const active = current === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    updatePartnerComfort(0, {
                                      ...limits.partnerComfort[0],
                                      pacing: {
                                        finishSensitivity:
                                          limits.partnerComfort[0].pacing?.finishSensitivity ??
                                          'standard',
                                        climaxPathway: val,
                                        edgingPace:
                                          limits.partnerComfort[0].pacing?.edgingPace ??
                                          'standard',
                                      },
                                    })
                                  }
                                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-[#3B82F6] text-white'
                                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <div className="flex flex-col gap-1">
                        <span className="text-[11px] font-semibold text-[var(--theme-text-muted)]">
                          Edging Pace
                        </span>
                        <div
                          role="group"
                          aria-label="First partner edging pace"
                          className="grid grid-cols-3 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 gap-0.5"
                        >
                          {([
                            ['off', 'Off'],
                            ['slow_build', 'Slow Build'],
                            ['standard', 'Standard'],
                          ] as const).map(([val, label]) => {
                            const current =
                              limits.partnerComfort[0].pacing?.edgingPace ??
                              'standard';
                            const active = current === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() =>
                                  updatePartnerComfort(0, {
                                    ...limits.partnerComfort[0],
                                    pacing: {
                                      finishSensitivity:
                                        limits.partnerComfort[0].pacing?.finishSensitivity ??
                                        'standard',
                                      climaxPathway:
                                        limits.partnerComfort[0].pacing?.climaxPathway ??
                                        'piv_friendly',
                                      edgingPace: val,
                                    },
                                  })
                                }
                                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                  active
                                    ? 'bg-[#3B82F6] text-white'
                                    : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Partner B */}
                  <div className="rounded-xl felt-inset border border-[#F472B6]/45 p-4 sm:p-5 flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="text-xs font-semibold text-[var(--theme-pink-text)]">
                        Second Partner
                      </span>
                      <input
                        type="text"
                        maxLength={24}
                        value={partnerB.name}
                        onChange={(e) =>
                          setPartnerB((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Partner B"
                        className="px-3.5 py-2.5 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-sm focus:outline-none focus:border-[#F4C653]"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--theme-text-muted)]">
                        Gender
                      </span>
                      <div
                        role="group"
                        aria-label="Second partner gender"
                        className="inline-flex rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5"
                      >
                        {GENDER_OPTIONS.map((g) => {
                          const active = partnerB.gender === g;
                          return (
                            <button
                              key={g}
                              type="button"
                              onClick={() =>
                                setPartnerB((prev) => ({
                                  ...prev,
                                  gender: g,
                                }))
                              }
                              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-[#EC4899] text-white'
                                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                              }`}
                            >
                              {getGenderShortLabel(g)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="pt-2.5 border-t border-[var(--theme-divider)] flex flex-col gap-2">
                      {partnerB.gender === 'male' ? (
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-[var(--theme-text-muted)]">
                            Finish Sensitivity
                          </span>
                          <div
                            role="group"
                            aria-label="Second partner finish sensitivity"
                            className="grid grid-cols-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 gap-0.5"
                          >
                            {([
                              ['standard', 'Standard'],
                              ['quick_finish', 'Quick-Finish'],
                            ] as const).map(([val, label]) => {
                              const current =
                                limits.partnerComfort[1].pacing?.finishSensitivity ??
                                'standard';
                              const active = current === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    updatePartnerComfort(1, {
                                      ...limits.partnerComfort[1],
                                      pacing: {
                                        finishSensitivity: val,
                                        climaxPathway:
                                          limits.partnerComfort[1].pacing?.climaxPathway ??
                                          'piv_friendly',
                                        edgingPace:
                                          limits.partnerComfort[1].pacing?.edgingPace ??
                                          'standard',
                                      },
                                    })
                                  }
                                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-[#EC4899] text-white'
                                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-[var(--theme-text-muted)]">
                            Climax Pathway
                          </span>
                          <div
                            role="group"
                            aria-label="Second partner climax pathway"
                            className="grid grid-cols-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 gap-0.5"
                          >
                            {([
                              ['piv_friendly', 'PIV-Friendly'],
                              ['clitoral_focus', 'Clitoral Focus'],
                            ] as const).map(([val, label]) => {
                              const current =
                                limits.partnerComfort[1].pacing?.climaxPathway ??
                                'piv_friendly';
                              const active = current === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    updatePartnerComfort(1, {
                                      ...limits.partnerComfort[1],
                                      pacing: {
                                        finishSensitivity:
                                          limits.partnerComfort[1].pacing?.finishSensitivity ??
                                          'standard',
                                        climaxPathway: val,
                                        edgingPace:
                                          limits.partnerComfort[1].pacing?.edgingPace ??
                                          'standard',
                                      },
                                    })
                                  }
                                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-[#EC4899] text-white'
                                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <div className="flex flex-col gap-1">
                        <span className="text-[11px] font-semibold text-[var(--theme-text-muted)]">
                          Edging Pace
                        </span>
                        <div
                          role="group"
                          aria-label="Second partner edging pace"
                          className="grid grid-cols-3 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 gap-0.5"
                        >
                          {([
                            ['off', 'Off'],
                            ['slow_build', 'Slow Build'],
                            ['standard', 'Standard'],
                          ] as const).map(([val, label]) => {
                            const current =
                              limits.partnerComfort[1].pacing?.edgingPace ??
                              'standard';
                            const active = current === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() =>
                                  updatePartnerComfort(1, {
                                    ...limits.partnerComfort[1],
                                    pacing: {
                                      finishSensitivity:
                                        limits.partnerComfort[1].pacing?.finishSensitivity ??
                                        'standard',
                                      climaxPathway:
                                        limits.partnerComfort[1].pacing?.climaxPathway ??
                                        'piv_friendly',
                                      edgingPace: val,
                                    },
                                  })
                                }
                                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                  active
                                    ? 'bg-[#EC4899] text-white'
                                    : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pace Cards */}
              <div className="border-t border-[var(--theme-divider)] pt-6">
                <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mb-3">
                  Session Pace
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {(
                    [
                      {
                        key: 'quick' as const,
                        icon: ShieldCheck,
                        accent: 'border-[#FB923C]',
                        iconColor: 'text-[var(--theme-copper-text)]',
                      },
                      {
                        key: 'standard' as const,
                        icon: KeyRound,
                        accent: 'border-[#F4C653]',
                        iconColor: 'text-[var(--theme-gold-text)]',
                      },
                      {
                        key: 'extended' as const,
                        icon: Flame,
                        accent: 'border-[#FB7185]',
                        iconColor: 'text-[var(--theme-rose-text)]',
                      },
                    ] as const
                  ).map(({ key, icon: Icon, accent, iconColor }) => {
                    const item = PACE_TARGETS[key];
                    const active = pace === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPace(key)}
                        className={`text-left p-4 rounded-xl border-2 transition-all ${
                          active
                            ? `bg-[var(--theme-card-active-bg)] ${accent} text-[var(--theme-text)] shadow-md`
                            : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-semibold text-[var(--theme-heading)] whitespace-nowrap">
                            {item.label}
                          </span>
                          <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                        </div>
                        <div className="text-xs font-semibold text-[var(--theme-gold-text)] mb-1.5">
                          {item.summary}
                        </div>
                        <div className="text-xs leading-relaxed opacity-90">
                          {item.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Final Cooperative Objective Style */}
              <div className="border-t border-[var(--theme-divider)] pt-6">
                <div className="mb-3.5">
                  <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
                    Final Cooperative Objective
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1">
                    Choose how the Inner Vault finale guides both partners to
                    finish—you can also switch finale cards once unlocked.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {FINALE_PREFERENCE_OPTIONS.map((opt) => {
                    const currentPref =
                      syncedLimits.finalePreference ??
                      createDefaultFinalePreference();
                    const active = currentPref === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setLimits((prev) => ({
                            ...prev,
                            finalePreference: opt.id,
                          }))
                        }
                        className={`text-left p-4 rounded-xl border-2 transition-all ${
                          active
                            ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-text)] shadow-md'
                            : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[var(--theme-heading)] mb-1">
                          {opt.label}
                        </div>
                        <div className="text-xs leading-relaxed opacity-90">
                          {opt.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Links to Board, Gear & Comfort */}
              <div className="border-t border-[var(--theme-divider)] pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('board')}
                  className="text-left p-4 rounded-xl bg-[var(--theme-card-bg)] border border-[#FB923C]/50 hover:border-[#FB923C] transition-colors"
                >
                  <div className="text-xs font-semibold text-[var(--theme-copper-text)] mb-1">
                    Game Board &amp; Pawns
                  </div>
                  <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                    Design the board layout, special tiles, and both partner
                    pieces.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('items')}
                  className="text-left p-4 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] transition-colors"
                >
                  <div className="text-xs font-semibold text-[var(--theme-gold-text)] mb-1">
                    Available Items ({activeItemsCount}/{EQUIP_ITEMS.length})
                  </div>
                  <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                    Toggle every individual toy, restraint, and prop once
                    (auto-saved).
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('comfort_a')}
                  className="text-left p-4 rounded-xl bg-[var(--theme-card-bg)] border border-[#60A5FA]/45 hover:border-[#3B82F6] transition-colors"
                >
                  <div className="text-xs font-semibold text-[var(--theme-sky-text)] mb-1">
                    {nameA}&apos;s Comfort · Tier{' '}
                    {syncedLimits.partnerComfort[0].maxIntensity}
                  </div>
                  <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                    Customize room match themes and activities {nameA} enjoys.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('comfort_b')}
                  className="text-left p-4 rounded-xl bg-[var(--theme-card-bg)] border border-[#F472B6]/45 hover:border-[#EC4899] transition-colors"
                >
                  <div className="text-xs font-semibold text-[var(--theme-pink-text)] mb-1">
                    {nameB}&apos;s Comfort · Tier{' '}
                    {syncedLimits.partnerComfort[1].maxIntensity}
                  </div>
                  <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                    Customize room match themes and activities {nameB} enjoys.
                  </p>
                </button>
              </div>
            </>
          )}

          {activeTab === 'board' && (
            <BoardSetupPanel
              partnerA={partnerA}
              partnerB={partnerB}
              pace={pace}
              limits={syncedLimits}
              onChangeBoard={(nextBoard) =>
                setLimits((prev) => ({
                  ...prev,
                  boardConfig: nextBoard,
                }))
              }
            />
          )}

          {activeTab === 'items' && (
            <AvailableItemsPanel
              availableItems={syncedLimits.availableItems}
              onChange={(nextItems) =>
                setLimits((prev) => ({
                  ...prev,
                  availableItems: nextItems,
                }))
              }
            />
          )}

          {activeTab === 'comfort_a' && (
            <PartnerComfortPanel
              partnerIndex={0}
              partner={partnerA}
              otherPartner={partnerB}
              comfort={syncedLimits.partnerComfort[0]}
              otherComfort={syncedLimits.partnerComfort[1]}
              availableItems={syncedLimits.availableItems}
              blockedCardIds={syncedLimits.blockedCardIds}
              onChange={(nextComfort) => updatePartnerComfort(0, nextComfort)}
              onCopyFromOther={() =>
                updatePartnerComfort(0, {
                  maxIntensity: syncedLimits.partnerComfort[1].maxIntensity,
                  enabledCategories: {
                    ...syncedLimits.partnerComfort[1].enabledCategories,
                  },
                  enabledSubThemes: {
                    ...syncedLimits.partnerComfort[1].enabledSubThemes,
                  },
                  scales: {
                    ...(syncedLimits.partnerComfort[1].scales ??
                      createDefaultScaleSettings()),
                  },
                  preferredMatchCategory:
                    syncedLimits.partnerComfort[1].preferredMatchCategory ??
                    null,
                  preferredSubThemeId:
                    syncedLimits.partnerComfort[1].preferredSubThemeId ?? null,
                  roomMatchPreferences: syncedLimits.partnerComfort[1]
                    .roomMatchPreferences
                    ? { ...syncedLimits.partnerComfort[1].roomMatchPreferences }
                    : undefined,
                })
              }
            />
          )}

          {activeTab === 'comfort_b' && (
            <PartnerComfortPanel
              partnerIndex={1}
              partner={partnerB}
              otherPartner={partnerA}
              comfort={syncedLimits.partnerComfort[1]}
              otherComfort={syncedLimits.partnerComfort[0]}
              availableItems={syncedLimits.availableItems}
              blockedCardIds={syncedLimits.blockedCardIds}
              onChange={(nextComfort) => updatePartnerComfort(1, nextComfort)}
              onCopyFromOther={() =>
                updatePartnerComfort(1, {
                  maxIntensity: syncedLimits.partnerComfort[0].maxIntensity,
                  enabledCategories: {
                    ...syncedLimits.partnerComfort[0].enabledCategories,
                  },
                  enabledSubThemes: {
                    ...syncedLimits.partnerComfort[0].enabledSubThemes,
                  },
                  scales: {
                    ...(syncedLimits.partnerComfort[0].scales ??
                      createDefaultScaleSettings()),
                  },
                  preferredMatchCategory:
                    syncedLimits.partnerComfort[0].preferredMatchCategory ??
                    null,
                  preferredSubThemeId:
                    syncedLimits.partnerComfort[0].preferredSubThemeId ?? null,
                  roomMatchPreferences: syncedLimits.partnerComfort[0]
                    .roomMatchPreferences
                    ? { ...syncedLimits.partnerComfort[0].roomMatchPreferences }
                    : undefined,
                })
              }
            />
          )}

          {(activeTab === 'comfort_a' || activeTab === 'comfort_b') && (
            <div className="border-t border-[var(--theme-divider)] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--theme-text-muted)]">
                  Want to block or inspect specific individual cards?
                </span>
                <button
                  type="button"
                  onClick={() => setShowCardInspector((v) => !v)}
                  className="text-xs font-semibold text-[var(--theme-accent-text)] hover:underline text-left"
                >
                  {showCardInspector
                    ? 'Hide Card Inspector'
                    : `Inspect & Block Individual Cards (${syncedLimits.blockedCardIds.length} blocked)`}
                </button>
              </div>

              {showCardInspector && (
                <div className="mt-4 p-4 rounded-xl felt-inset border border-[var(--theme-border)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-medium text-[var(--theme-text-muted)]">
                      Showing{' '}
                      <span className="font-mono-tabular text-[var(--theme-text)] font-semibold">
                        {Math.min(inspectorLimit, inspectableCards.length)}
                      </span>{' '}
                      of{' '}
                      <span className="font-mono-tabular text-[var(--theme-text)] font-semibold">
                        {inspectableCards.length}
                      </span>{' '}
                      cards
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={inspectorCat}
                        onChange={(e) => {
                          setInspectorCat(
                            e.target.value as CategoryId | 'all'
                          );
                          setInspectorLimit(30);
                        }}
                        className="px-2.5 py-1.5 rounded-md bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-xs text-[var(--theme-text)]"
                      >
                        <option value="all">All Categories</option>
                        {MAIN_CATEGORIES.filter(
                          (c) => syncedLimits.enabledCategories[c.id]
                        ).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={inspectorTier}
                        onChange={(e) => {
                          const v = e.target.value;
                          setInspectorTier(
                            v === 'all'
                              ? 'all'
                              : (Number(v) as IntensityTier)
                          );
                          setInspectorLimit(30);
                        }}
                        className="px-2.5 py-1.5 rounded-md bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-xs text-[var(--theme-text)]"
                      >
                        <option value="all">All Allowed Tiers</option>
                        {INTENSITY_TIERS.filter(
                          (t) => t.tier <= syncedLimits.maxIntensity
                        ).map((t) => (
                          <option key={t.tier} value={t.tier}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={inspectorSearch}
                        onChange={(e) => {
                          setInspectorSearch(e.target.value);
                          setInspectorLimit(30);
                        }}
                        placeholder="Search text..."
                        className="px-3 py-1.5 rounded-md bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-xs text-[var(--theme-text)] focus:outline-none focus:border-[#F4C653]"
                      />
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--theme-divider)] pr-1">
                    {inspectableCards.slice(0, inspectorLimit).map((card) => {
                      const isBlocked = syncedLimits.blockedCardIds.includes(
                        card.id
                      );
                      return (
                        <div
                          key={card.id}
                          className="py-2.5 flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[var(--theme-text)]">
                              {card.title}{' '}
                              <span className="text-xs text-[var(--theme-text-soft)] font-normal">
                                · {getCategoryLabel(card.category)} · Tier{' '}
                                {card.intensity}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--theme-text-muted)] line-clamp-2 mt-0.5">
                              {personalizePrompt(
                                card.prompt,
                                activeTab === 'comfort_a' ? partnerB : partnerA,
                                activeTab === 'comfort_a' ? partnerA : partnerB,
                                activeInspectorScales
                              )}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleBlockedCard(card.id)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                              isBlocked
                                ? 'bg-[#E11D48]/20 text-[var(--theme-rose-text)] border border-[#FB7185]/60'
                                : 'bg-[var(--theme-btn-muted-bg)] text-[var(--theme-text)] hover:bg-[var(--theme-btn-muted-hover)]'
                            }`}
                          >
                            {isBlocked ? 'Blocked' : 'Allowed'}
                          </button>
                        </div>
                      );
                    })}
                    {inspectableCards.length > inspectorLimit && (
                      <div className="pt-3 text-center">
                        <button
                          type="button"
                          onClick={() => setInspectorLimit((n) => n + 30)}
                          className="px-4 py-1.5 rounded-md bg-[var(--theme-btn-muted-bg)] hover:bg-[var(--theme-btn-muted-hover)] text-xs font-medium text-[var(--theme-text)]"
                        >
                          Show 30 More (
                          {inspectableCards.length - inspectorLimit} remaining)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Launch Bar */}
        <div className="border-t border-[var(--theme-border)] px-5 sm:px-8 py-4 bg-[var(--theme-tab-bar-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-[var(--theme-text-muted)]">
            {allowedCardsCount < 5 ? (
              <span className="text-[var(--theme-copper-text)] font-semibold">
                Enable at least 5 cards for full room variety (currently{' '}
                {allowedCardsCount}).
              </span>
            ) : (
              <span>
                Ready with {allowedCardsCount} cards tailored to your saved
                gear and individual boundaries.
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={allowedCardsCount === 0}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] disabled:opacity-50 text-sm font-bold text-[#231412] transition-all whitespace-nowrap shrink-0 shadow-md"
          >
            Set Wagers &amp; Start
          </button>
        </div>
      </form>
    </main>
  );
};
