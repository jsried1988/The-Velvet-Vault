import React, { useMemo, useState } from 'react';
import { KeyRound, RotateCcw } from 'lucide-react';
import {
  INTENSITY_TIERS,
  MAIN_CATEGORIES,
  MARKET_CARDS,
} from '../data/cards';
import {
  createDefaultRoomMatchPreferences,
  createDefaultScaleSettings,
  IMPACT_SCALE_LABELS,
  isPartnerComfortableWithCard,
  SUB_THEMES_BY_CATEGORY,
} from '../data/comfort';
import {
  CategoryId,
  EquipId,
  IntensityTier,
  PartnerComfortProfile,
  PartnerProfile,
  PartnerScaleSettings,
  ScaleLevel,
  SubThemeId,
} from '../types/game';
import { CATEGORY_VISUALS } from '../utils/cardArt';
import {
  getCategoryLabel,
  getValidMatchCategoriesForPartner,
  hasRequiredItemsAvailable,
} from '../utils/engine';
import { VAULT_SLOT_MODIFIERS } from '../utils/vault';
import { CategoryArtwork } from './CategoryArtwork';

interface PartnerComfortPanelProps {
  partnerIndex?: 0 | 1;
  partner: PartnerProfile;
  otherPartner: PartnerProfile;
  comfort: PartnerComfortProfile;
  otherComfort: PartnerComfortProfile;
  availableItems: Record<EquipId, boolean>;
  blockedCardIds: string[];
  onChange: (nextComfort: PartnerComfortProfile) => void;
  onCopyFromOther: () => void;
}

const SCALE_LEVELS: ScaleLevel[] = [1, 2, 3, 4, 5];

const ROOM_STAGES: Array<{
  stage: IntensityTier;
  label: string;
  toll: number;
}> = [
  { stage: 1, label: 'Room 1 · Entrance', toll: 4 },
  { stage: 2, label: 'Room 2 · Escalation', toll: 5 },
  { stage: 3, label: 'Room 3 · Peak Desire', toll: 6 },
  { stage: 4, label: 'Room 4 · Inner Vault', toll: 8 },
];

export const PartnerComfortPanel: React.FC<PartnerComfortPanelProps> = ({
  partnerIndex = 0,
  partner,
  otherPartner,
  comfort,
  availableItems,
  blockedCardIds,
  onChange,
  onCopyFromOther,
}) => {
  const [expandedDisabledCats, setExpandedDisabledCats] = useState<
    Record<string, boolean>
  >({});
  const [confirmCopyOpen, setConfirmCopyOpen] = useState(false);

  const partnerName = partner.name.trim() || 'Partner';
  const otherName = otherPartner.name.trim() || 'Other Partner';
  const scales = comfort.scales ?? createDefaultScaleSettings();

  const cardCountsByCategory = useMemo(() => {
    const counts = {} as Record<CategoryId, number>;
    for (const cat of MAIN_CATEGORIES) counts[cat.id] = 0;

    for (const card of MARKET_CARDS) {
      if (card.category === 'aftercare') continue;
      if (blockedCardIds.includes(card.id)) continue;
      if (!hasRequiredItemsAvailable(card, availableItems)) {
        continue;
      }
      if (isPartnerComfortableWithCard(card, comfort)) {
        counts[card.category] = (counts[card.category] ?? 0) + 1;
      }
    }
    return counts;
  }, [comfort, availableItems, blockedCardIds]);

  const validMatchCategories = useMemo(
    () =>
      getValidMatchCategoriesForPartner(
        comfort,
        availableItems,
        blockedCardIds
      ),
    [comfort, availableItems, blockedCardIds]
  );

  const autoFirstEnabledCategory: CategoryId | null =
    validMatchCategories[0] ?? null;

  const currentRoomMatchPreferences = useMemo(() => {
    const fallback = createDefaultRoomMatchPreferences(
      comfort.enabledCategories,
      partnerIndex
    );
    const source = comfort.roomMatchPreferences;
    const resolved: Record<IntensityTier, CategoryId | null> = {
      1: null,
      2: null,
      3: null,
      4: null,
    };
    for (const { stage } of ROOM_STAGES) {
      const raw =
        source && Object.prototype.hasOwnProperty.call(source, stage)
          ? source[stage]
          : fallback[stage];
      resolved[stage] =
        raw && validMatchCategories.includes(raw) ? raw : null;
    }
    return resolved;
  }, [
    comfort.roomMatchPreferences,
    comfort.enabledCategories,
    partnerIndex,
    validMatchCategories,
  ]);

  const setMaxIntensity = (tier: IntensityTier) => {
    onChange({
      ...comfort,
      maxIntensity: tier,
    });
  };

  const setRoomMatchCategory = (
    stage: IntensityTier,
    nextCat: CategoryId | null
  ) => {
    onChange({
      ...comfort,
      roomMatchPreferences: {
        ...currentRoomMatchPreferences,
        [stage]: nextCat,
      },
      preferredMatchCategory:
        stage === 1 ? nextCat : comfort.preferredMatchCategory ?? null,
    });
  };

  const resetRoomMatchDefaults = () => {
    const defaults = createDefaultRoomMatchPreferences(
      comfort.enabledCategories,
      partnerIndex
    );
    onChange({
      ...comfort,
      roomMatchPreferences: defaults,
      preferredMatchCategory: defaults[1],
      preferredSubThemeId: null,
    });
  };

  const clearCategoryFromRoomPrefs = (
    catId: CategoryId
  ): Record<IntensityTier, CategoryId | null> => {
    const next = { ...currentRoomMatchPreferences };
    for (const { stage } of ROOM_STAGES) {
      if (next[stage] === catId) {
        next[stage] = null;
      }
    }
    return next;
  };

  const updateScale = (
    field: keyof PartnerScaleSettings,
    level: ScaleLevel
  ) => {
    onChange({
      ...comfort,
      scales: {
        ...scales,
        [field]: level,
      },
    });
  };

  const toggleCategory = (catId: CategoryId) => {
    const currentlyOn = comfort.enabledCategories[catId];
    const nextEnabled = !currentlyOn;
    const catSubThemes = SUB_THEMES_BY_CATEGORY[catId];
    const nextSubThemes = { ...comfort.enabledSubThemes };

    if (
      nextEnabled &&
      catSubThemes.length > 0 &&
      catSubThemes.every((st) => nextSubThemes[st.id] === false)
    ) {
      for (const st of catSubThemes) {
        nextSubThemes[st.id] = true;
      }
    }

    const clearingPref = !nextEnabled && comfort.preferredMatchCategory === catId;

    onChange({
      ...comfort,
      enabledCategories: {
        ...comfort.enabledCategories,
        [catId]: nextEnabled,
      },
      enabledSubThemes: nextSubThemes,
      ...(!nextEnabled
        ? { roomMatchPreferences: clearCategoryFromRoomPrefs(catId) }
        : {}),
      ...(clearingPref
        ? { preferredMatchCategory: null, preferredSubThemeId: null }
        : {}),
    });
  };

  const toggleSubTheme = (catId: CategoryId, subId: SubThemeId) => {
    const nextVal = comfort.enabledSubThemes[subId] === false;
    const nextSubThemes = {
      ...comfort.enabledSubThemes,
      [subId]: nextVal,
    };

    const catSubThemes = SUB_THEMES_BY_CATEGORY[catId];
    const anySubOn = catSubThemes.some((st) => nextSubThemes[st.id] !== false);
    const nextCatOn = nextVal ? true : anySubOn;

    const clearCatPref = !nextCatOn && comfort.preferredMatchCategory === catId;
    const clearSubPref = !nextVal && comfort.preferredSubThemeId === subId;

    onChange({
      ...comfort,
      enabledCategories: {
        ...comfort.enabledCategories,
        [catId]: nextCatOn,
      },
      enabledSubThemes: nextSubThemes,
      ...(!nextCatOn
        ? { roomMatchPreferences: clearCategoryFromRoomPrefs(catId) }
        : {}),
      ...(clearCatPref
        ? { preferredMatchCategory: null, preferredSubThemeId: null }
        : clearSubPref
        ? { preferredSubThemeId: null }
        : {}),
    });
  };

  const setAllSubThemesForCategory = (catId: CategoryId, value: boolean) => {
    const nextSubThemes = { ...comfort.enabledSubThemes };
    for (const st of SUB_THEMES_BY_CATEGORY[catId]) {
      nextSubThemes[st.id] = value;
    }
    const clearingPref = !value && comfort.preferredMatchCategory === catId;
    onChange({
      ...comfort,
      enabledCategories: {
        ...comfort.enabledCategories,
        [catId]: value,
      },
      enabledSubThemes: nextSubThemes,
      ...(!value
        ? { roomMatchPreferences: clearCategoryFromRoomPrefs(catId) }
        : {}),
      ...(clearingPref
        ? { preferredMatchCategory: null, preferredSubThemeId: null }
        : {}),
    });
  };

  const scaleControls: Array<{
    field: keyof PartnerScaleSettings;
    title: string;
    subtitle: string;
    labels: Record<ScaleLevel, { short: string; detail: string }>;
  }> = [
    {
      field: 'impactStrikes',
      title: 'Impact Strikes & Spanks',
      subtitle:
        'Prompts will use smaller or larger strike counts based on your preferences.',
      labels: IMPACT_SCALE_LABELS,
    },
  ];

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Header & Copy Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)]">
            {partnerName}&apos;s Comfort &amp; Boundaries
          </h2>
          <p className="text-xs text-[var(--theme-text-muted)] mt-1">
            Everything turned on here can be performed on {partnerName} (and
            mutual actions require both partners to allow them). Turn individual
            sub-themes on or off independently of {otherName}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmCopyOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-accent-text)] transition-colors max-w-full text-left sm:whitespace-nowrap"
        >
          Copy Settings from {otherName}
        </button>
      </div>

      {/* Intensity Ceiling */}
      <div data-tutorial="comfort-tier">
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-[var(--theme-accent-text)]">
            {partnerName}&apos;s Max Intensity Tier
          </span>
          <span className="text-xs text-[var(--theme-text-soft)]">
            Tier {comfort.maxIntensity} ceiling
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {INTENSITY_TIERS.map((tierObj) => {
            const selected = comfort.maxIntensity === tierObj.tier;
            const included = tierObj.tier <= comfort.maxIntensity;
            return (
              <button
                key={tierObj.tier}
                type="button"
                onClick={() => setMaxIntensity(tierObj.tier)}
                className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                  selected
                    ? 'bg-[var(--theme-card-active-bg)] border-[#FB7185] text-[var(--theme-text)] shadow-md'
                    : included
                    ? 'bg-[var(--theme-card-active-bg)]/60 border-[#FB923C]/65 text-[var(--theme-text)]'
                    : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-soft)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-semibold">{tierObj.label}</span>
                  <span
                    className={`text-[11px] font-mono-tabular font-semibold ${
                      selected
                        ? 'text-[var(--theme-rose-text)]'
                        : included
                        ? 'text-[var(--theme-copper-text)]'
                        : 'text-[var(--theme-text-soft)]'
                    }`}
                  >
                    {selected ? 'Max' : included ? 'On' : 'Off'}
                  </span>
                </div>
                <p className="text-[11px] leading-snug opacity-90">
                  {tierObj.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Granular Categories & Sub-Themes */}
      <div
        data-tutorial="comfort-categories-list"
        className="flex flex-col gap-3"
      >
        <div className="text-xs font-semibold text-[var(--theme-accent-text)]">
          Categories &amp; Specific Activities for {partnerName}
        </div>
        {MAIN_CATEGORIES.map((cat) => {
          const catEnabled = comfort.enabledCategories[cat.id];
          const subThemes = SUB_THEMES_BY_CATEGORY[cat.id];
          const enabledSubCount = subThemes.filter(
            (st) => comfort.enabledSubThemes[st.id] !== false
          ).length;
          const showSubs =
            catEnabled || Boolean(expandedDisabledCats[cat.id]);
          const activeCards = cardCountsByCategory[cat.id] ?? 0;
          const catTheme = CATEGORY_VISUALS[cat.id];

          return (
            <div
              key={cat.id}
              className={`rounded-xl overflow-hidden border transition-colors ${
                catEnabled
                  ? 'bg-[var(--theme-card-active-bg)] border-[#FB923C]/55'
                  : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)]'
              }`}
            >
              <div
                className={`h-1 w-full bg-gradient-to-r ${catTheme.ribbonBg} ${
                  catEnabled ? 'opacity-100' : 'opacity-35'
                }`}
                aria-hidden="true"
              />

              {/* Category Header Row */}
              <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0 w-full sm:w-auto sm:min-w-[220px]">
                  <CategoryArtwork
                    category={cat.id}
                    dimmed={!catEnabled}
                    compact
                    className="w-12 h-12 rounded-lg border border-[var(--theme-border)] shrink-0"
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={catEnabled}
                    onClick={() => toggleCategory(cat.id)}
                    className="flex-1 min-w-0 text-left group"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span
                        className={`text-sm font-semibold ${
                          catEnabled
                            ? 'text-[var(--theme-text)]'
                            : 'text-[var(--theme-text-soft)]'
                        }`}
                      >
                        {cat.label}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          catEnabled
                            ? 'text-[var(--theme-copper-text)]'
                            : 'text-[var(--theme-text-soft)]'
                        }`}
                      >
                        {catEnabled
                          ? `On · ${activeCards} cards (${enabledSubCount}/${subThemes.length} themes)`
                          : 'Off'}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--theme-text-muted)] leading-snug">
                      {cat.description}
                    </p>
                  </button>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!catEnabled && subThemes.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedDisabledCats((prev) => ({
                          ...prev,
                          [cat.id]: !prev[cat.id],
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-btn-muted-bg)] hover:bg-[var(--theme-btn-muted-hover)] text-[11px] font-medium text-[var(--theme-text)] whitespace-nowrap"
                    >
                      {showSubs ? 'Hide Specifics' : 'Pick Specifics'}
                    </button>
                  )}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={catEnabled}
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      catEnabled
                        ? 'bg-[#C86428] text-white shadow-sm'
                        : 'bg-[var(--theme-btn-muted-bg)] text-[var(--theme-text-soft)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {catEnabled ? 'Category On' : 'Category Off'}
                  </button>
                </div>
              </div>

              {/* Nested Granular Sub-Themes */}
              {showSubs && subThemes.length > 0 && (
                <div className="border-t border-[var(--theme-divider)] px-3.5 py-3 bg-[var(--theme-tab-bar-bg)]/65">
                  {cat.id === 'impact' && (
                    <div
                      data-tutorial="comfort-categories"
                      className="mb-3.5 flex flex-col gap-2.5"
                    >
                      {scaleControls.map((ctrl) => {
                        const currentLevel = scales[ctrl.field];
                        return (
                          <div
                            key={ctrl.field}
                            className="rounded-xl felt-inset border border-[var(--theme-border)] p-3 flex flex-col gap-2"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-semibold text-[var(--theme-text)]">
                                {ctrl.title}
                              </span>
                              <span className="text-[11px] font-mono-tabular font-semibold text-[var(--theme-gold-text)] whitespace-nowrap shrink-0">
                                {ctrl.labels[currentLevel].short} (
                                {ctrl.labels[currentLevel].detail})
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--theme-text-muted)] leading-snug">
                              {ctrl.subtitle}
                            </p>
                            <div
                              role="group"
                              aria-label={`${ctrl.title} for ${partnerName}`}
                              className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
                            >
                              {SCALE_LEVELS.map((lvl) => {
                                const active = currentLevel === lvl;
                                const meta = ctrl.labels[lvl];
                                return (
                                  <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => updateScale(ctrl.field, lvl)}
                                    className={`px-2 py-1.5 rounded-lg border text-center transition-colors min-w-0 ${
                                      active
                                        ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-text)] ring-1 ring-[#F4C653]/50'
                                        : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-soft)] hover:border-[var(--theme-border-strong)] hover:text-[var(--theme-text)]'
                                    }`}
                                  >
                                    <div className="text-[11px] font-semibold truncate">
                                      {meta.short}
                                    </div>
                                    <div className="text-[10px] opacity-85 truncate">
                                      {meta.detail}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-medium text-[var(--theme-text-muted)]">
                      Granular Activities inside {cat.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAllSubThemesForCategory(cat.id, true)}
                        className="text-[11px] font-semibold text-[var(--theme-accent-text)] hover:underline whitespace-nowrap"
                      >
                        All On
                      </button>
                      <span className="text-[var(--theme-text-soft)]">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAllSubThemesForCategory(cat.id, false)
                        }
                        className="text-[11px] text-[var(--theme-text-soft)] hover:text-[var(--theme-text)] whitespace-nowrap"
                      >
                        All Off
                      </button>
                    </div>
                  </div>
                  {(() => {
                    const renderSubThemeButton = (
                      st: (typeof subThemes)[number]
                    ) => {
                      const stOn =
                        catEnabled && comfort.enabledSubThemes[st.id] !== false;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          role="switch"
                          aria-checked={stOn}
                          onClick={() => toggleSubTheme(cat.id, st.id)}
                          className={`text-left p-2.5 rounded-lg border transition-colors ${
                            stOn
                              ? 'bg-[var(--theme-card-active-bg)] border-[#FB923C]/65 text-[var(--theme-text)]'
                              : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-soft)] hover:border-[var(--theme-border-strong)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-semibold">
                              {st.label}
                            </span>
                            <span
                              className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                                stOn
                                  ? 'text-[var(--theme-copper-text)]'
                                  : 'text-[var(--theme-text-soft)]'
                              }`}
                            >
                              {stOn ? 'Ok' : 'No'}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug opacity-85">
                            {st.description}
                          </p>
                        </button>
                      );
                    };

                    const hasGroups = subThemes.some((st) => Boolean(st.group));
                    if (!hasGroups) {
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {subThemes.map(renderSubThemeButton)}
                        </div>
                      );
                    }

                    const groupOrder: string[] = [];
                    const grouped = new Map<string, typeof subThemes>();
                    for (const st of subThemes) {
                      const gName = st.group || 'Activities';
                      if (!grouped.has(gName)) {
                        groupOrder.push(gName);
                        grouped.set(gName, []);
                      }
                      grouped.get(gName)!.push(st);
                    }

                    return (
                      <div className="flex flex-col gap-3.5">
                        {groupOrder.map((gName) => (
                          <div key={gName}>
                            <div className="text-[11px] font-semibold text-[var(--theme-accent-text)] mb-2 mt-1">
                              {gName}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {(grouped.get(gName) ?? []).map(
                                renderSubThemeButton
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Per-Player 4 Room Match Settings */}
      <div
        data-tutorial="comfort-room-match"
        className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-4 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[var(--theme-accent-text)]">
              {partnerName}&apos;s 4 Room Match Settings (When {partnerName} Is Receiving)
            </span>
            <p className="text-[11px] text-[var(--theme-text-muted)] leading-snug mt-1">
              Set {partnerName}&apos;s preferred Match category for each of the 4 rooms. When {otherName} deals cards for {partnerName} in that room, the {VAULT_SLOT_MODIFIERS.room_match.shortName} slot prioritizes {partnerName}&apos;s room pick below while respecting all boundaries, items, and scene constraints.
            </p>
          </div>
          <button
            type="button"
            onClick={resetRoomMatchDefaults}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-heading)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Room Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ROOM_STAGES.map((roomInfo) => {
            const selectedCat = currentRoomMatchPreferences[roomInfo.stage];
            const previewCat =
              selectedCat ?? autoFirstEnabledCategory ?? 'connection';
            return (
              <div
                key={roomInfo.stage}
                className="rounded-xl border border-[var(--theme-border-strong)] bg-[var(--theme-card-bg)] p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-w-0 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-lg overflow-hidden border border-[var(--theme-border-strong)] bg-[#2E161C] shrink-0">
                    <CategoryArtwork
                      category={previewCat}
                      compact
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--theme-accent-text)] truncate">
                      {roomInfo.label}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-[var(--theme-text-muted)] inline-flex items-center gap-1 mt-0.5">
                      <KeyRound className="w-3 h-3 text-[var(--theme-gold-text)] shrink-0" />
                      Gate Toll: {roomInfo.toll} Keys
                    </div>
                  </div>
                </div>

                <select
                  aria-label={`${partnerName} ${roomInfo.label} match category`}
                  value={selectedCat ?? ''}
                  onChange={(e) =>
                    setRoomMatchCategory(
                      roomInfo.stage,
                      e.target.value ? (e.target.value as CategoryId) : null
                    )
                  }
                  className="w-full sm:w-auto sm:max-w-[190px] px-2.5 py-1.5 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border-strong)] text-xs font-semibold text-[var(--theme-text)] focus:outline-none focus:border-[#F4C653]"
                >
                  <option value="">
                    Auto / First Enabled
                    {autoFirstEnabledCategory
                      ? ` (${getCategoryLabel(autoFirstEnabledCategory)})`
                      : ''}
                  </option>
                  {validMatchCategories.map((catId) => (
                    <option key={catId} value={catId}>
                      {getCategoryLabel(catId)} (
                      {cardCountsByCategory[catId] ?? 0} cards)
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      {/* Confirmation Dialog for Copy Settings */}
      {confirmCopyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmCopyOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl game-board-panel border-2 border-[#F4C653] p-5 sm:p-6 shadow-2xl flex flex-col gap-4"
          >
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--theme-heading)]">
                Copy Settings from {otherName}?
              </h3>
              <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-2 leading-relaxed">
                Are you sure? This will replace {partnerName}&apos;s current intensity tier, activity preferences, categories, and room match settings with {otherName}&apos;s settings.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmCopyOpen(false)}
                className="px-4 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmCopyOpen(false);
                  onCopyFromOther();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md"
              >
                Yes, Copy Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
