import React, { useMemo, useState } from 'react';
import {
  INTENSITY_TIERS,
  MAIN_CATEGORIES,
  MARKET_CARDS,
} from '../data/cards';
import {
  ANAL_COUNT_SCALE_LABELS,
  createDefaultScaleSettings,
  IMPACT_SCALE_LABELS,
  isPartnerComfortableWithCard,
  PENETRATIVE_COUNT_SCALE_LABELS,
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
import { CategoryArtwork } from './CategoryArtwork';

interface PartnerComfortPanelProps {
  partner: PartnerProfile;
  otherPartner: PartnerProfile;
  comfort: PartnerComfortProfile;
  otherComfort: PartnerComfortProfile;
  availableItems: Record<EquipId, boolean>;
  blockedCardIds: string[];
  onChange: (nextComfort: PartnerComfortProfile) => void;
  onCopyFromOther: () => void;
}

const SCALE_LEVELS: ScaleLevel[] = [1, 2, 3, 4];

export const PartnerComfortPanel: React.FC<PartnerComfortPanelProps> = ({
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

  const partnerName = partner.name.trim() || 'Partner';
  const otherName = otherPartner.name.trim() || 'Other Partner';
  const scales = comfort.scales ?? createDefaultScaleSettings();

  const cardCountsByCategory = useMemo(() => {
    const counts = {} as Record<CategoryId, number>;
    for (const cat of MAIN_CATEGORIES) counts[cat.id] = 0;

    for (const card of MARKET_CARDS) {
      if (card.category === 'aftercare') continue;
      if (blockedCardIds.includes(card.id)) continue;
      if (card.requiredItems?.some((id) => availableItems[id] === false)) {
        continue;
      }
      if (isPartnerComfortableWithCard(card, comfort)) {
        counts[card.category] = (counts[card.category] ?? 0) + 1;
      }
    }
    return counts;
  }, [comfort, availableItems, blockedCardIds]);

  const setMaxIntensity = (tier: IntensityTier) => {
    onChange({
      ...comfort,
      maxIntensity: tier,
    });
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

    onChange({
      ...comfort,
      enabledCategories: {
        ...comfort.enabledCategories,
        [catId]: nextEnabled,
      },
      enabledSubThemes: nextSubThemes,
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

    onChange({
      ...comfort,
      enabledCategories: {
        ...comfort.enabledCategories,
        [catId]: nextVal ? true : anySubOn,
      },
      enabledSubThemes: nextSubThemes,
    });
  };

  const setAllSubThemesForCategory = (catId: CategoryId, value: boolean) => {
    const nextSubThemes = { ...comfort.enabledSubThemes };
    for (const st of SUB_THEMES_BY_CATEGORY[catId]) {
      nextSubThemes[st.id] = value;
    }
    onChange({
      ...comfort,
      enabledCategories: {
        ...comfort.enabledCategories,
        [catId]: value,
      },
      enabledSubThemes: nextSubThemes,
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
        'Scales open-hand spanks, paddle strikes, flogger sweeps, and crop taps.',
      labels: IMPACT_SCALE_LABELS,
    },
    {
      field: 'analPenetrationCount',
      title: 'Anal Penetration Strokes',
      subtitle: 'Scales thrust and stroke counts in anal penetration prompts.',
      labels: ANAL_COUNT_SCALE_LABELS,
    },
    {
      field: 'penetrativeThrustCount',
      title: 'Vaginal Thrust Count',
      subtitle: 'Scales stroke and thrust counts during penetrative positions.',
      labels: PENETRATIVE_COUNT_SCALE_LABELS,
    },
  ];

  return (
    <div className="flex flex-col gap-6 min-w-0">
      {/* Header & Copy Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-[#FDF8F0]">
            {partnerName}&apos;s Comfort &amp; Boundaries
          </h2>
          <p className="text-xs text-[#CFE2DA] mt-1">
            Everything turned on here can be performed on {partnerName} (and
            mutual actions require both partners to allow them). Turn individual
            sub-themes on or off independently of {otherName}.
          </p>
        </div>
        <button
          type="button"
          onClick={onCopyFromOther}
          className="px-3.5 py-2 rounded-xl bg-[#0C2A21] border border-[#F4C653]/40 hover:border-[#F4C653] text-xs font-semibold text-[#F4C653] transition-colors max-w-full text-left sm:whitespace-nowrap"
        >
          Copy Settings from {otherName}
        </button>
      </div>

      {/* Intensity Ceiling */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-[#F4C653]">
            {partnerName}&apos;s Max Intensity Tier
          </span>
          <span className="text-xs text-[#A8C4BA]">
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
                    ? 'bg-[#3B1822] border-[#FB7185] text-[#FDF8F0] shadow-md'
                    : included
                    ? 'bg-[#124234] border-[#34D399]/50 text-[#E5F6EE]'
                    : 'bg-[#09211A] border-white/12 text-[#8FB0A3] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-semibold">{tierObj.label}</span>
                  <span
                    className={`text-[11px] font-mono-tabular font-semibold ${
                      selected
                        ? 'text-[#FDA4AF]'
                        : included
                        ? 'text-[#6EE7B7]'
                        : 'text-[#8FB0A3]'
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

      {/* Granular Activity Intensity */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-[#F4C653]">
            Activity Intensity for {partnerName}
          </span>
          <span className="text-xs text-[#A8C4BA]">
            Dynamically adjusts strike &amp; thrust counts
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {scaleControls.map((ctrl) => {
            const currentLevel = scales[ctrl.field];
            return (
              <div
                key={ctrl.field}
                className="rounded-xl felt-inset border border-white/15 p-3.5 flex flex-col gap-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[#FDF8F0]">
                    {ctrl.title}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-[#F4C653] whitespace-nowrap shrink-0">
                    {ctrl.labels[currentLevel].short} (
                    {ctrl.labels[currentLevel].detail})
                  </span>
                </div>
                <p className="text-[11px] text-[#B9D1C7] leading-snug">
                  {ctrl.subtitle}
                </p>
                <div
                  role="group"
                  aria-label={`${ctrl.title} for ${partnerName}`}
                  className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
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
                            ? 'bg-[#362717] border-[#F4C653] text-[#FDF8F0]'
                            : 'bg-[#09211A] border-white/12 text-[#A8C4BA] hover:border-white/30 hover:text-[#FDF8F0]'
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
      </div>

      {/* Granular Categories & Sub-Themes */}
      <div className="flex flex-col gap-3">
        <div className="text-xs font-semibold text-[#F4C653]">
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
                  ? 'bg-[#0F382C] border-[#34D399]/45'
                  : 'bg-[#0A241C] border-white/12'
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
                    className="w-12 h-11 rounded-lg border border-white/20 shrink-0"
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
                          catEnabled ? 'text-[#FDF8F0]' : 'text-[#9AB5AA]'
                        }`}
                      >
                        {cat.label}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          catEnabled ? 'text-[#6EE7B7]' : 'text-[#89A69B]'
                        }`}
                      >
                        {catEnabled
                          ? `On · ${activeCards} cards (${enabledSubCount}/${subThemes.length} themes)`
                          : 'Off'}
                      </span>
                    </div>
                    <p className="text-xs text-[#B9D1C7] leading-snug">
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
                      className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-[11px] font-medium text-[#CFE2DA] whitespace-nowrap"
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
                        ? 'bg-[#10986E] text-white shadow-sm'
                        : 'bg-white/10 text-[#A8C4BA] hover:text-[#FDF8F0]'
                    }`}
                  >
                    {catEnabled ? 'Category On' : 'Category Off'}
                  </button>
                </div>
              </div>

              {/* Nested Granular Sub-Themes */}
              {showSubs && subThemes.length > 0 && (
                <div className="border-t border-white/10 px-3.5 py-3 bg-[#09211A]/80">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-medium text-[#CFE2DA]">
                      Granular Activities inside {cat.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAllSubThemesForCategory(cat.id, true)}
                        className="text-[11px] font-semibold text-[#F4C653] hover:underline whitespace-nowrap"
                      >
                        All On
                      </button>
                      <span className="text-white/25">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAllSubThemesForCategory(cat.id, false)
                        }
                        className="text-[11px] text-[#A8C4BA] hover:text-[#FDF8F0] whitespace-nowrap"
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
                              ? 'bg-[#124234] border-[#34D399]/50 text-[#FDF8F0]'
                              : 'bg-[#081C16] border-white/10 text-[#89A69B] hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-semibold">
                              {st.label}
                            </span>
                            <span
                              className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                                stOn ? 'text-[#6EE7B7]' : 'text-[#89A69B]'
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
                            <div className="text-[11px] font-semibold text-[#F4C653] mb-2 mt-1">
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
    </div>
  );
};
