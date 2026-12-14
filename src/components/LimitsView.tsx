import React, { useMemo, useState } from 'react';
import { MAIN_CATEGORIES, MARKET_CARDS } from '../data/cards';
import {
  createDefaultFinalePreference,
  createDefaultScaleSettings,
  FINALE_PREFERENCE_OPTIONS,
} from '../data/comfort';
import {
  CategoryId,
  PartnerComfortProfile,
  PartnerProfile,
  SessionLimits,
} from '../types/game';
import {
  filterAllowedPlayableCards,
  getCategoryLabel,
  hasRequiredItemsAvailable,
  syncLimitsSummary,
} from '../utils/engine';
import { personalizePrompt } from '../utils/personalize';
import { AvailableItemsPanel } from './AvailableItemsPanel';
import { PartnerComfortPanel } from './PartnerComfortPanel';

type LimitsTab = 'comfort_a' | 'comfort_b' | 'items' | 'finale' | 'cards';

interface LimitsViewProps {
  partners: [PartnerProfile, PartnerProfile];
  limits: SessionLimits;
  onApplyLimits: (newLimits: SessionLimits) => void;
  onBackToTable: () => void;
}

export const LimitsView: React.FC<LimitsViewProps> = ({
  partners,
  limits,
  onApplyLimits,
  onBackToTable,
}) => {
  const [activeTab, setActiveTab] = useState<LimitsTab>('comfort_a');
  const [draft, setDraft] = useState<SessionLimits>(() =>
    syncLimitsSummary(limits)
  );
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<CategoryId | 'all'>('all');
  const [visibleLimit, setVisibleLimit] = useState(30);
  const [savedNotice, setSavedNotice] = useState(false);

  const syncedDraft = useMemo(() => syncLimitsSummary(draft), [draft]);

  const allowedCount = useMemo(
    () => filterAllowedPlayableCards(syncedDraft).length,
    [syncedDraft]
  );

  const updatePartnerComfort = (
    index: 0 | 1,
    nextComfort: PartnerComfortProfile
  ) => {
    setSavedNotice(false);
    setDraft((prev) => {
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

  const toggleBlockCard = (cardId: string) => {
    setSavedNotice(false);
    setDraft((prev) => {
      const exists = prev.blockedCardIds.includes(cardId);
      return {
        ...prev,
        blockedCardIds: exists
          ? prev.blockedCardIds.filter((id) => id !== cardId)
          : [...prev.blockedCardIds, cardId],
      };
    });
  };

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MARKET_CARDS.filter((c) => {
      if (c.category === 'aftercare') return false;
      if (!syncedDraft.enabledCategories[c.category]) return false;
      if (c.intensity > syncedDraft.maxIntensity) return false;
      if (!hasRequiredItemsAvailable(c, syncedDraft.availableItems)) {
        return false;
      }
      if (filterCat !== 'all' && c.category !== filterCat) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        personalizePrompt(
          c.prompt,
          partners[0],
          partners[1],
          syncedDraft.partnerComfort[1].scales
        )
          .toLowerCase()
          .includes(q)
      );
    });
  }, [syncedDraft, search, filterCat, partners]);

  const handleSave = () => {
    onApplyLimits(syncedDraft);
    setSavedNotice(true);
  };

  const nameA = partners[0].name.trim() || 'Partner A';
  const nameB = partners[1].name.trim() || 'Partner B';

  return (
    <main className="w-full max-w-[1180px] mx-auto px-3 sm:px-6 py-6 sm:py-8 flex flex-col gap-6 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--theme-border)] pb-5">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--theme-heading)] mb-1">
            Mid-Session Limits &amp; Gear
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)]">
            Adjust either partner&apos;s comfort boundaries or available gear at
            any moment. Disabling an activity or prop immediately removes
            matching cards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md whitespace-nowrap"
          >
            Apply Changes ({allowedCount} cards active)
          </button>
          <button
            type="button"
            onClick={onBackToTable}
            className="px-4 py-2.5 rounded-xl bg-[#9E1F32] hover:bg-[#BE2542] text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            Back to Table
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-xl bg-[var(--theme-card-active-bg)] border border-[#FB923C]/65 px-4 py-3 text-sm text-[var(--theme-text)]">
          Limits updated. Upcoming card deals, future rooms, and saved gear are
          synchronized.
        </div>
      )}

      {/* Adaptive Tabbed Folio */}
      <div className="w-full min-w-0 rounded-2xl game-board-panel border-2 border-[var(--theme-border)] flex flex-col overflow-hidden">
        <div
          role="tablist"
          aria-label="Mid-session limit tabs"
          className="flex flex-wrap items-center gap-1.5 sm:gap-1 border-b border-[var(--theme-border)] px-3 sm:px-6 py-2.5 sm:pt-3 sm:pb-0 bg-[var(--theme-tab-bar-bg)]"
        >
          {[
            { id: 'comfort_a' as const, label: `${nameA}’s Comfort`, dot: 'bg-[#3B82F6]' },
            { id: 'comfort_b' as const, label: `${nameB}’s Comfort`, dot: 'bg-[#EC4899]' },
            { id: 'items' as const, label: 'Available Items', dot: 'bg-[#F4C653]' },
            { id: 'finale' as const, label: 'Finale Objective', dot: 'bg-[#FB923C]' },
            {
              id: 'cards' as const,
              label: `Individual Cards (${draft.blockedCardIds.length} blocked)`,
              dot: 'bg-[#FB7185]',
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 sm:px-3.5 py-2 sm:py-3 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-none sm:border-b-2 transition-colors inline-flex items-center gap-2 ${
                  active
                    ? 'bg-[var(--theme-card-active-bg)] sm:bg-transparent sm:border-[#F4C653] text-[var(--theme-heading)] ring-1 ring-[#F4C653]/60 sm:ring-0'
                    : 'border-transparent text-[var(--theme-text-muted)] hover:text-[var(--theme-heading)]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${tab.dot} shrink-0`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-7 min-w-0">
          {activeTab === 'comfort_a' && (
            <PartnerComfortPanel
              partnerIndex={0}
              partner={partners[0]}
              otherPartner={partners[1]}
              comfort={syncedDraft.partnerComfort[0]}
              otherComfort={syncedDraft.partnerComfort[1]}
              availableItems={syncedDraft.availableItems}
              blockedCardIds={syncedDraft.blockedCardIds}
              onChange={(next) => updatePartnerComfort(0, next)}
              onCopyFromOther={() =>
                updatePartnerComfort(0, {
                  maxIntensity: syncedDraft.partnerComfort[1].maxIntensity,
                  enabledCategories: {
                    ...syncedDraft.partnerComfort[1].enabledCategories,
                  },
                  enabledSubThemes: {
                    ...syncedDraft.partnerComfort[1].enabledSubThemes,
                  },
                  scales: {
                    ...(syncedDraft.partnerComfort[1].scales ??
                      createDefaultScaleSettings()),
                  },
                  preferredMatchCategory:
                    syncedDraft.partnerComfort[1].preferredMatchCategory ??
                    null,
                  preferredSubThemeId:
                    syncedDraft.partnerComfort[1].preferredSubThemeId ?? null,
                  roomMatchPreferences: syncedDraft.partnerComfort[1]
                    .roomMatchPreferences
                    ? { ...syncedDraft.partnerComfort[1].roomMatchPreferences }
                    : undefined,
                })
              }
            />
          )}

          {activeTab === 'comfort_b' && (
            <PartnerComfortPanel
              partnerIndex={1}
              partner={partners[1]}
              otherPartner={partners[0]}
              comfort={syncedDraft.partnerComfort[1]}
              otherComfort={syncedDraft.partnerComfort[0]}
              availableItems={syncedDraft.availableItems}
              blockedCardIds={syncedDraft.blockedCardIds}
              onChange={(next) => updatePartnerComfort(1, next)}
              onCopyFromOther={() =>
                updatePartnerComfort(1, {
                  maxIntensity: syncedDraft.partnerComfort[0].maxIntensity,
                  enabledCategories: {
                    ...syncedDraft.partnerComfort[0].enabledCategories,
                  },
                  enabledSubThemes: {
                    ...syncedDraft.partnerComfort[0].enabledSubThemes,
                  },
                  scales: {
                    ...(syncedDraft.partnerComfort[0].scales ??
                      createDefaultScaleSettings()),
                  },
                  preferredMatchCategory:
                    syncedDraft.partnerComfort[0].preferredMatchCategory ??
                    null,
                  preferredSubThemeId:
                    syncedDraft.partnerComfort[0].preferredSubThemeId ?? null,
                  roomMatchPreferences: syncedDraft.partnerComfort[0]
                    .roomMatchPreferences
                    ? { ...syncedDraft.partnerComfort[0].roomMatchPreferences }
                    : undefined,
                })
              }
            />
          )}

          {activeTab === 'items' && (
            <AvailableItemsPanel
              availableItems={syncedDraft.availableItems}
              onChange={(nextItems) => {
                setSavedNotice(false);
                setDraft((prev) => ({ ...prev, availableItems: nextItems }));
              }}
            />
          )}

          {activeTab === 'finale' && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-1">
                  Final Cooperative Objective
                </h2>
                <p className="text-xs text-[var(--theme-text-muted)]">
                  Choose how the finale is selected once you crack the Inner
                  Vault.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {FINALE_PREFERENCE_OPTIONS.map((opt) => {
                  const currentPref =
                    syncedDraft.finalePreference ??
                    createDefaultFinalePreference();
                  const active = currentPref === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSavedNotice(false);
                        setDraft((prev) => ({
                          ...prev,
                          finalePreference: opt.id,
                        }));
                      }}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        active
                          ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-text)] shadow-md'
                          : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                      }`}
                    >
                      <div className="text-sm font-semibold mb-1">
                        {opt.label}
                      </div>
                      <div className="text-xs leading-snug opacity-90">
                        {opt.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'cards' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)]">
                    Individual Card Filter
                  </h2>
                  <p className="text-xs text-[var(--theme-text-muted)]">
                    Showing {Math.min(visibleLimit, filteredCards.length)} of{' '}
                    {filteredCards.length} allowed cards (
                    {draft.blockedCardIds.length} blocked).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={filterCat}
                    onChange={(e) => {
                      setFilterCat(e.target.value as CategoryId | 'all');
                      setVisibleLimit(30);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-xs text-[var(--theme-text)]"
                  >
                    <option value="all">All Allowed Categories</option>
                    {MAIN_CATEGORIES.filter(
                      (c) => syncedDraft.enabledCategories[c.id]
                    ).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setVisibleLimit(30);
                    }}
                    placeholder="Search card titles..."
                    className="px-3 py-1.5 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-xs text-[var(--theme-text)] focus:outline-none focus:border-[#F4C653]"
                  />
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto rounded-xl felt-inset border border-[var(--theme-border)] px-4 divide-y divide-[var(--theme-divider)]">
                {filteredCards.slice(0, visibleLimit).map((c) => {
                  const blocked = draft.blockedCardIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className="py-3 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[var(--theme-text)]">
                          {c.title}{' '}
                          <span className="text-xs font-normal text-[var(--theme-text-soft)]">
                            · {getCategoryLabel(c.category)} · Tier{' '}
                            {c.intensity}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                          {personalizePrompt(
                            c.prompt,
                            partners[0],
                            partners[1],
                            syncedDraft.partnerComfort[1].scales
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBlockCard(c.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          blocked
                            ? 'bg-[#E11D48]/20 text-[var(--theme-rose-text)] border border-[#FB7185]/60'
                            : 'bg-[var(--theme-btn-muted-bg)] text-[var(--theme-text)] hover:bg-[var(--theme-btn-muted-hover)]'
                        }`}
                      >
                        {blocked ? 'Blocked' : 'Allowed'}
                      </button>
                    </div>
                  );
                })}
                {filteredCards.length > visibleLimit && (
                  <div className="py-3 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((n) => n + 30)}
                      className="px-4 py-1.5 rounded-lg bg-[var(--theme-btn-muted-bg)] hover:bg-[var(--theme-btn-muted-hover)] text-xs font-medium text-[var(--theme-text)]"
                    >
                      Show 30 More ({filteredCards.length - visibleLimit}{' '}
                      remaining)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
