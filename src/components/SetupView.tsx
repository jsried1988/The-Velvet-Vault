import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Flame, KeyRound, ShieldCheck } from 'lucide-react';
import {
  INTENSITY_TIERS,
  MAIN_CATEGORIES,
  MARKET_CARDS,
} from '../data/cards';
import {
  createDefaultFinalePreference,
  createDefaultScaleSettings,
  FINALE_PREFERENCE_OPTIONS,
} from '../data/comfort';
import { EQUIP_ITEMS } from '../data/items';
import {
  CategoryId,
  Gender,
  IntensityTier,
  PartnerComfortProfile,
  PartnerProfile,
  SessionLimits,
  SessionPace,
  WarmUpCurve,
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
  getRoomSpaceCounts,
  getWarmUpCurve,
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
    return MARKET_CARDS.filter((card) => {
      if (card.category === 'aftercare') return false;
      if (!syncedLimits.enabledCategories[card.category]) return false;
      if (card.intensity > syncedLimits.maxIntensity) return false;
      if (
        card.requiredItems?.some(
          (id) => syncedLimits.availableItems[id] === false
        )
      ) {
        return false;
      }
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
        {/* Left 7 cols: Full-Color Board Game Artwork + Title */}
        <div className="lg:col-span-7 min-w-0 relative rounded-2xl overflow-hidden border-2 border-[#F4C653]/55 min-h-[300px] sm:min-h-[320px] flex flex-col justify-end p-5 sm:p-8 shadow-[0_24px_54px_-20px_rgba(0,0,0,0.85)]">
          <img
            src="/src/assets/images/game_board_hero_1795711601742.jpg"
            alt="Colorful emerald felt Velvet Vault tabletop board game with golden keys, ruby gems, velvet pouch, and illustrated cards"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08211A] via-[#0A2920]/70 to-black/20 pointer-events-none" />

          <div className="relative z-10 max-w-xl">
            <p className="text-xs font-semibold text-[#F4C653] tracking-wide mb-1.5 drop-shadow-sm">
              4-Room Push-Your-Luck Game for Two
            </p>
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-semibold text-[#FDF8F0] leading-[1.08] text-balance mb-3 drop-shadow">
              Unlock four colorful rooms—and push your luck together.
            </h1>
            <p className="text-xs sm:text-sm text-[#E9F3EE] leading-relaxed max-w-[56ch] mb-5">
              Pick illustrated tactical cards, shake the Velvet Pouch for keys
              and surprises, wager playful favors, and crack the Inner Vault
              tailored strictly to each partner&apos;s boundaries.
            </p>
          </div>

          <div className="relative z-10 border-t border-[#F4C653]/35 pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="min-w-0">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F4C653]">
                {allowedCardsCount}
              </div>
              <div className="text-xs text-[#D6EBE3]">Deck cards ready</div>
            </div>
            <div className="min-w-0">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#6EE7B7]">
                {activeItemsCount}/{EQUIP_ITEMS.length}
              </div>
              <div className="text-xs text-[#D6EBE3]">Saved items</div>
            </div>
            <div className="col-span-2 sm:col-span-1 min-w-0">
              <div className="font-mono-tabular text-lg sm:text-2xl font-bold text-[#FDA4AF] truncate">
                {PACE_TARGETS[pace].label}
              </div>
              <div className="text-xs text-[#D6EBE3] truncate">
                {PACE_TARGETS[pace].summary}
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Warm Player Crests & Quick Launch */}
        <aside className="lg:col-span-5 min-w-0 rounded-2xl game-board-panel border-2 border-[#F4C653]/40 p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
          <div className="flex items-start gap-4">
            <div className="w-20 h-28 rounded-xl overflow-hidden shrink-0 border-2 border-[#F4C653]/60 bg-[#1B1312] shadow-lg">
              <img
                src="/src/assets/images/card_back_emblem_1795551572632.jpg"
                alt="Embossed gold-foil Velvet Vault card back"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#F4C653] mb-1">
                Tonight&apos;s Players
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FDF8F0] leading-snug break-words">
                {nameA} &amp; {nameB}
              </h2>
              <p className="text-xs text-[#CFE2DA] mt-1 leading-relaxed">
                Themes enabled for only one partner appear strictly when that
                partner is receiving.
              </p>
            </div>
          </div>

          {/* Colorful Player Crests + Customized Pawns */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('comfort_a')}
              className="min-w-0 rounded-xl felt-inset border border-[#60A5FA]/45 hover:border-[#60A5FA] p-2.5 sm:p-3 text-left transition-colors"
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
                <span className="text-xs font-semibold text-[#FDF8F0] truncate">
                  {nameA}
                </span>
              </div>
              <div className="text-[11px] text-[#93C5FD] truncate">
                Max Tier {syncedLimits.partnerComfort[0].maxIntensity} · Edit
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('comfort_b')}
              className="min-w-0 rounded-xl felt-inset border border-[#F472B6]/45 hover:border-[#F472B6] p-2.5 sm:p-3 text-left transition-colors"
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
                <span className="text-xs font-semibold text-[#FDF8F0] truncate">
                  {nameB}
                </span>
              </div>
              <div className="text-[11px] text-[#F9A8D4] truncate">
                Max Tier {syncedLimits.partnerComfort[1].maxIntensity} · Edit
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className="min-w-0 rounded-xl felt-inset border border-[#F4C653]/35 hover:border-[#F4C653] px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 text-xs transition-colors"
          >
            <span className="text-[#B9D1C7] shrink-0">Game Board</span>
            <span className="font-semibold text-[#F4C653] truncate">
              {
                getBoardLayoutOptions(pace, getWarmUpCurve(syncedLimits)).find(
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
            className="w-full py-3.5 px-4 sm:px-5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] disabled:opacity-45 text-xs sm:text-sm font-bold text-[#231412] inline-flex items-center justify-center gap-2 transition-all shadow-[0_12px_28px_-10px_rgba(244,198,83,0.75)]"
          >
            <span>Set Wagers &amp; Start Game</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </aside>
      </section>

      {/* Main Mahogany & Emerald Tabbed Ledger */}
      <form
        onSubmit={handleSubmit}
        className="w-full min-w-0 rounded-2xl game-board-panel border-2 border-[#E5B85C]/35 flex flex-col overflow-hidden"
      >
        <div
          role="tablist"
          aria-label="Session setup tabs"
          className="flex flex-wrap items-center gap-1.5 sm:gap-1 border-b border-[#F4C653]/25 px-3 sm:px-7 py-2.5 sm:pt-3 sm:pb-0 bg-[#211311]"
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
                    ? 'bg-[#36221E] sm:bg-transparent sm:border-[#F4C653] text-[#FDF8F0] ring-1 ring-[#F4C653]/60 sm:ring-0'
                    : 'border-transparent text-[#C7B6AC] hover:text-[#FDF8F0]'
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
                <h2 className="font-display text-2xl font-semibold text-[#FDF8F0] mb-1">
                  Partners
                </h2>
                <p className="text-xs sm:text-sm text-[#CFE2DA] mb-5">
                  Personalize names and gender so every card addresses both of
                  you cleanly.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Partner A */}
                  <div className="rounded-xl felt-inset border border-[#60A5FA]/35 p-4 sm:p-5 flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="text-xs font-semibold text-[#93C5FD]">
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
                        className="px-3.5 py-2.5 rounded-lg bg-[#09211A] border border-white/20 text-[#FDF8F0] text-sm focus:outline-none focus:border-[#F4C653]"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#B9D1C7]">Gender</span>
                      <div
                        role="group"
                        aria-label="First partner gender"
                        className="inline-flex rounded-lg bg-[#09211A] border border-white/15 p-0.5"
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
                                  : 'text-[#B9D1C7] hover:text-[#FDF8F0]'
                              }`}
                            >
                              {getGenderShortLabel(g)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Partner B */}
                  <div className="rounded-xl felt-inset border border-[#F472B6]/35 p-4 sm:p-5 flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="text-xs font-semibold text-[#F9A8D4]">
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
                        className="px-3.5 py-2.5 rounded-lg bg-[#09211A] border border-white/20 text-[#FDF8F0] text-sm focus:outline-none focus:border-[#F4C653]"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#B9D1C7]">Gender</span>
                      <div
                        role="group"
                        aria-label="Second partner gender"
                        className="inline-flex rounded-lg bg-[#09211A] border border-white/15 p-0.5"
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
                                  : 'text-[#B9D1C7] hover:text-[#FDF8F0]'
                              }`}
                            >
                              {getGenderShortLabel(g)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colorful Pace Cards */}
              <div className="border-t border-white/12 pt-6">
                <h2 className="font-display text-2xl font-semibold text-[#FDF8F0] mb-3">
                  Session Pace
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {(
                    [
                      {
                        key: 'quick' as const,
                        icon: ShieldCheck,
                        accent: 'border-[#34D399] bg-[#124234]',
                        iconColor: 'text-[#6EE7B7]',
                      },
                      {
                        key: 'standard' as const,
                        icon: KeyRound,
                        accent: 'border-[#F4C653] bg-[#362717]',
                        iconColor: 'text-[#F4C653]',
                      },
                      {
                        key: 'extended' as const,
                        icon: Flame,
                        accent: 'border-[#FB7185] bg-[#3B1822]',
                        iconColor: 'text-[#FDA4AF]',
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
                            ? `${accent} text-[#FDF8F0] shadow-lg`
                            : 'bg-[#0C2A21] border-white/15 text-[#CFE2DA] hover:border-white/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-sm font-semibold whitespace-nowrap">
                            {item.label}
                          </span>
                          <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                        </div>
                        <div className="text-xs font-semibold text-[#F4C653] mb-1.5">
                          {item.summary}
                        </div>
                        <div className="text-xs leading-relaxed opacity-90">
                          {item.description}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Warm-Up Curve */}
                <div className="mt-4 rounded-xl felt-inset border border-white/15 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#FDF8F0]">
                      Room Warm-Up Curve
                    </div>
                    <div className="text-xs text-[#CFE2DA] mt-0.5">
                      Choose whether early warm-up rooms fly by or linger before the deep finale.
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 shrink-0">
                    {(
                      [
                        {
                          id: 'quicker' as WarmUpCurve,
                          label: 'Quicker Warm-Up',
                          subtitle: 'Shorter early rooms, deeper Vault stretch',
                        },
                        {
                          id: 'longer' as WarmUpCurve,
                          label: 'Longer Warm-Up',
                          subtitle: 'Extended sensual buildup, swift Vault sprint',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = getWarmUpCurve(syncedLimits) === opt.id;
                      const counts = getRoomSpaceCounts(pace, opt.id).join(' · ');
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setLimits((prev) => ({
                              ...prev,
                              boardConfig: {
                                ...sanitizeBoardConfig(prev.boardConfig, prev),
                                warmUpCurve: opt.id,
                              },
                            }))
                          }
                          className={`text-left px-3.5 py-2.5 rounded-xl border-2 transition-all ${
                            active
                              ? 'bg-[#362717] border-[#F4C653] text-[#FDF8F0] shadow-md'
                              : 'bg-[#09211A] border-white/15 text-[#CFE2DA] hover:border-white/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold whitespace-nowrap">
                              {opt.label}
                            </span>
                            <span className="font-mono-tabular text-[11px] font-bold text-[#F4C653] whitespace-nowrap">
                              {counts}
                            </span>
                          </div>
                          <div className="text-[11px] opacity-85 mt-0.5 leading-snug">
                            {opt.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Final Cooperative Objective Style */}
              <div className="border-t border-white/12 pt-6">
                <div className="mb-3.5">
                  <h2 className="font-display text-2xl font-semibold text-[#FDF8F0]">
                    Final Cooperative Objective
                  </h2>
                  <p className="text-xs sm:text-sm text-[#CFE2DA] mt-1">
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
                            ? 'bg-[#174638] border-[#F4C653] text-[#FDF8F0] shadow-md'
                            : 'bg-[#0C2A21] border-white/15 text-[#CFE2DA] hover:border-white/35'
                        }`}
                      >
                        <div className="text-sm font-semibold mb-1">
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
              <div className="border-t border-white/12 pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('board')}
                  className="text-left p-4 rounded-xl bg-[#0C2A21] border border-[#34D399]/40 hover:border-[#34D399] transition-colors"
                >
                  <div className="text-xs font-semibold text-[#6EE7B7] mb-1">
                    Game Board &amp; Pawns
                  </div>
                  <p className="text-xs text-[#CFE2DA] leading-relaxed">
                    Design the board layout, room themes, special tiles, and
                    both partner pieces.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('items')}
                  className="text-left p-4 rounded-xl bg-[#0C2A21] border border-[#F4C653]/30 hover:border-[#F4C653] transition-colors"
                >
                  <div className="text-xs font-semibold text-[#F4C653] mb-1">
                    Available Items ({activeItemsCount}/{EQUIP_ITEMS.length})
                  </div>
                  <p className="text-xs text-[#CFE2DA] leading-relaxed">
                    Toggle every individual toy, restraint, and prop once
                    (auto-saved).
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('comfort_a')}
                  className="text-left p-4 rounded-xl bg-[#0C2A21] border border-[#60A5FA]/35 hover:border-[#60A5FA] transition-colors"
                >
                  <div className="text-xs font-semibold text-[#93C5FD] mb-1">
                    {nameA}&apos;s Comfort · Tier{' '}
                    {syncedLimits.partnerComfort[0].maxIntensity}
                  </div>
                  <p className="text-xs text-[#CFE2DA] leading-relaxed">
                    Customize themes and sub-activities {nameA} enjoys.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('comfort_b')}
                  className="text-left p-4 rounded-xl bg-[#0C2A21] border border-[#F472B6]/35 hover:border-[#F472B6] transition-colors"
                >
                  <div className="text-xs font-semibold text-[#F9A8D4] mb-1">
                    {nameB}&apos;s Comfort · Tier{' '}
                    {syncedLimits.partnerComfort[1].maxIntensity}
                  </div>
                  <p className="text-xs text-[#CFE2DA] leading-relaxed">
                    Customize themes and sub-activities {nameB} enjoys.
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
              persistentHint
            />
          )}

          {activeTab === 'comfort_a' && (
            <PartnerComfortPanel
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
                })
              }
            />
          )}

          {activeTab === 'comfort_b' && (
            <PartnerComfortPanel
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
                })
              }
            />
          )}

          {(activeTab === 'comfort_a' || activeTab === 'comfort_b') && (
            <div className="border-t border-white/12 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#CFE2DA]">
                  Want to block or inspect specific individual cards?
                </span>
                <button
                  type="button"
                  onClick={() => setShowCardInspector((v) => !v)}
                  className="text-xs font-semibold text-[#F4C653] hover:underline text-left"
                >
                  {showCardInspector
                    ? 'Hide Card Inspector'
                    : `Inspect & Block Individual Cards (${syncedLimits.blockedCardIds.length} blocked)`}
                </button>
              </div>

              {showCardInspector && (
                <div className="mt-4 p-4 rounded-xl felt-inset border border-white/15">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-medium text-[#E4ECE8]">
                      Showing{' '}
                      <span className="font-mono-tabular text-[#FDF8F0]">
                        {Math.min(inspectorLimit, inspectableCards.length)}
                      </span>{' '}
                      of{' '}
                      <span className="font-mono-tabular text-[#FDF8F0]">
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
                        className="px-2.5 py-1.5 rounded-md bg-[#09211A] border border-white/20 text-xs text-[#FDF8F0]"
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
                        className="px-2.5 py-1.5 rounded-md bg-[#09211A] border border-white/20 text-xs text-[#FDF8F0]"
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
                        className="px-3 py-1.5 rounded-md bg-[#09211A] border border-white/20 text-xs text-[#FDF8F0] focus:outline-none focus:border-[#F4C653]"
                      />
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-white/10 pr-1">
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
                            <div className="text-sm font-medium text-[#FDF8F0]">
                              {card.title}{' '}
                              <span className="text-xs text-[#A8C4BA] font-normal">
                                · {getCategoryLabel(card.category)} · Tier{' '}
                                {card.intensity}
                              </span>
                            </div>
                            <p className="text-xs text-[#CFE2DA] line-clamp-2 mt-0.5">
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
                                ? 'bg-[#E11D48]/25 text-[#FDA4AF] border border-[#FB7185]/50'
                                : 'bg-white/12 text-[#FDF8F0] hover:bg-white/20'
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
                          className="px-4 py-1.5 rounded-md bg-white/12 hover:bg-white/20 text-xs font-medium text-[#FDF8F0]"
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
        <div className="border-t border-[#F4C653]/25 px-5 sm:px-8 py-4 bg-[#211311] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-[#D6C7BD]">
            {allowedCardsCount < 5 ? (
              <span className="text-[#FDBA74]">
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
