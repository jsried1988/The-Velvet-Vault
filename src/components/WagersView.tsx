import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Flame,
  Gavel,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  computeWagerRequirement,
  formatWagerDescriptionForRecipient,
  formatWagerUnitAmount,
  presetToPartnerWager,
  WAGER_CATEGORY_META,
  WAGER_PRESETS,
} from '../data/wagers';
import {
  GameSession,
  PartnerWager,
  SessionWagers,
  WagerCategory,
  WagerDurationUnit,
  WagerRecipient,
} from '../types/game';
import { PawnPiece } from './PawnPiece';
import { sanitizeBoardConfig } from '../utils/vault';

interface WagersViewProps {
  session: GameSession;
  onLockWagers: (wagers: SessionWagers) => void;
  onBackToSetup: () => void;
}

type CategoryFilter = 'all' | WagerCategory;

export const WagersView: React.FC<WagersViewProps> = ({
  session,
  onLockWagers,
  onBackToSetup,
}) => {
  const nameA = session.partners[0].name;
  const nameB = session.partners[1].name;
  const board = sanitizeBoardConfig(session.limits.boardConfig, session.limits);

  const [editingPartnerIndex, setEditingPartnerIndex] = useState<0 | 1>(0);
  const [filterCat, setFilterCat] = useState<CategoryFilter>('all');

  const [scaleByMargin, setScaleByMargin] = useState<boolean>(
    session.wagers?.scaleByMargin ?? true
  );
  const [owedByA, setOwedByA] = useState<PartnerWager | null>(
    session.wagers?.owedByPartnerA ?? presetToPartnerWager(WAGER_PRESETS[6])
  );
  const [owedByB, setOwedByB] = useState<PartnerWager | null>(
    session.wagers?.owedByPartnerB ?? presetToPartnerWager(WAGER_PRESETS[2])
  );

  // Custom wager inputs for the active partner tab
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<WagerCategory>('sexual');
  const [customAmount, setCustomAmount] = useState<number>(24);
  const [customUnit, setCustomUnit] = useState<WagerDurationUnit>('hours');
  const [customPenalty, setCustomPenalty] = useState<number>(12);
  const [customDetails, setCustomDetails] = useState('');
  const [customRecipient, setCustomRecipient] = useState<WagerRecipient>('loser');
  const [kinkRecipient, setKinkRecipient] = useState<WagerRecipient>('loser');

  const filteredPresets = useMemo(() => {
    if (filterCat === 'all') return WAGER_PRESETS;
    return WAGER_PRESETS.filter((p) => p.category === filterCat);
  }, [filterCat]);

  const currentSelection = editingPartnerIndex === 0 ? owedByA : owedByB;
  const setCurrentSelection = (wager: PartnerWager) => {
    if (editingPartnerIndex === 0) {
      setOwedByA(wager);
    } else {
      setOwedByB(wager);
    }
  };

  const applyCustomWager = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const baseNum = Math.max(1, Number(customAmount) || 1);
    const penNum = Math.max(0, Number(customPenalty) || 0);
    const baseText = formatWagerUnitAmount(baseNum, customUnit, undefined, true);
    const stepText = formatWagerUnitAmount(penNum, customUnit, undefined, false);
    const doubleStepText = formatWagerUnitAmount(
      penNum * 2,
      customUnit,
      undefined,
      false
    );
    setCurrentSelection({
      presetId: null,
      category: customCategory,
      title: customTitle.trim(),
      description:
        customDetails.trim() ||
        'Custom favor or penalty agreed between both partners before entering the board.',
      baseDurationText: baseText,
      scaledText:
        penNum > 0
          ? `+${stepText} (10–20 pts) · +${doubleStepText} (21+ pts)`
          : 'Fixed stakes',
      durationSpec: {
        baseAmount: baseNum,
        penaltyPerTier: penNum,
        unit: customUnit,
      },
      recipient: customCategory === 'sexual' ? customRecipient : 'loser',
    });
    setCustomTitle('');
    setCustomDetails('');
    setCustomOpen(false);
  };

  const copySelectedToBoth = () => {
    if (!currentSelection) return;
    setOwedByA({ ...currentSelection });
    setOwedByB({ ...currentSelection });
  };

  const handleConfirm = (enabled: boolean) => {
    onLockWagers({
      enabled,
      scaleByMargin,
      owedByPartnerA: owedByA,
      owedByPartnerB: owedByB,
    });
  };

  const targetLoserName = editingPartnerIndex === 0 ? nameA : nameB;
  const targetWinnerName = editingPartnerIndex === 0 ? nameB : nameA;

  return (
    <main className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col gap-6 overflow-x-hidden">
      {/* Header Card */}
      <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] p-5 sm:p-7 flex flex-col gap-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--theme-accent-text)] mb-1.5">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Pre-Board Race Wagers &amp; Favors</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--theme-heading)] leading-tight">
              Set the Stakes Before Opening the Board
            </h1>
            <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-[66ch] leading-relaxed">
              Choose a sexual favor, household chore, or strict punishment each
              partner owes if they lose.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToSetup}
            className="px-3.5 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-text)] inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Setup</span>
          </button>
        </div>

        {/* Summary Cards for Both Partners' Active Stakes */}
        <div
          data-tutorial="wagers-stakes"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {[
            {
              idx: 0 as const,
              loserName: nameA,
              winnerName: nameB,
              pawn: board.pawnA,
              wager: owedByA,
              ring: 'border-[#60A5FA]/70',
              labelColor: 'text-[var(--theme-sky-text)]',
            },
            {
              idx: 1 as const,
              loserName: nameB,
              winnerName: nameA,
              pawn: board.pawnB,
              wager: owedByB,
              ring: 'border-[#F472B6]/70',
              labelColor: 'text-[var(--theme-pink-text)]',
            },
          ].map((slot) => {
            const active = editingPartnerIndex === slot.idx;
            const catMeta = slot.wager
              ? WAGER_CATEGORY_META[slot.wager.category]
              : null;
            return (
              <button
                key={slot.idx}
                type="button"
                onClick={() => {
                  setEditingPartnerIndex(slot.idx);
                  setKinkRecipient(slot.wager?.recipient ?? 'loser');
                }}
                className={`text-left rounded-2xl p-4 border-2 transition-all flex flex-col gap-2 min-w-0 ${
                  active
                    ? `bg-[var(--theme-card-active-bg)] ${slot.ring} ring-2 ring-[#F4C653]/60 shadow-lg`
                    : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PawnPiece
                      icon={slot.pawn.icon}
                      color={slot.pawn.color}
                      size="sm"
                      active={active}
                    />
                    <span
                      className={`text-xs font-semibold truncate ${slot.labelColor}`}
                    >
                      {slot.wager?.category === 'sexual' &&
                      slot.wager.recipient === 'winner'
                        ? `If ${slot.loserName} Wins (from ${slot.winnerName})`
                        : `If ${slot.loserName} Loses to ${slot.winnerName}`}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--theme-input-bg)] border border-[var(--theme-border-strong)] text-[var(--theme-accent-text)] whitespace-nowrap shrink-0">
                    {active ? 'Editing Now' : 'Tap to Edit'}
                  </span>
                </div>

                {slot.wager && catMeta ? (
                  (() => {
                    const req = computeWagerRequirement(
                      slot.wager,
                      0,
                      scaleByMargin
                    );
                    const isWinnerReward =
                      slot.wager.category === 'sexual' &&
                      slot.wager.recipient === 'winner';
                    return (
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-display text-base font-semibold text-[var(--theme-heading)]">
                            {slot.wager.title}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${catMeta.badgeBg} ${catMeta.badgeBorder} ${catMeta.badgeText} whitespace-nowrap`}
                          >
                            {catMeta.shortLabel}
                            {isWinnerReward ? ' · Winner Gets' : ''} · Base{' '}
                            {req.baseText}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--theme-text-muted)] leading-snug line-clamp-2">
                          {formatWagerDescriptionForRecipient(slot.wager)}
                        </p>
                        {scaleByMargin && (
                          <p className="text-[11px] font-mono-tabular text-[var(--theme-gold-text)] font-semibold mt-1.5">
                            {isWinnerReward
                              ? `If ${slot.loserName} wins by 10–20 pts: ${req.tierOneTotalText} · 21+ pts: ${req.tierTwoTotalText}`
                              : `If beaten by 10–20 pts: ${req.tierOneTotalText} · 21+ pts: ${req.tierTwoTotalText}`}
                          </p>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-xs text-[var(--theme-text-soft)]">
                    No wager chosen yet — pick a favor below.
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Margin Scaling Toggle + Mirror Button */}
        <div
          data-tutorial="wagers-margin"
          className="rounded-xl felt-inset border border-[var(--theme-border)] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <button
            type="button"
            role="switch"
            aria-checked={scaleByMargin}
            onClick={() => setScaleByMargin((v) => !v)}
            className="flex items-start sm:items-center gap-3 text-left min-w-0"
          >
            <div
              className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                scaleByMargin ? 'bg-[#C86428]' : 'bg-[var(--theme-border-strong)]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  scaleByMargin ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-[var(--theme-text)]">
                Add Score-Margin Penalty
              </div>
              <div className="text-[11px] text-[var(--theme-text-muted)] leading-snug">
                0–9 pt win = Base only · Win by 10–20 pts = Base + 1× Penalty ·
                Win by 21+ pts = Base + 2× Penalty (exact total calculated at
                end)
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={copySelectedToBoth}
            className="px-3 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-accent-text)] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Use Same Stake for Both</span>
          </button>
        </div>
      </section>

      {/* Preset Library + Custom Wager Editor */}
      <section
        data-tutorial="wagers-library"
        className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] p-5 sm:p-7 flex flex-col gap-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)]">
              Pick Favor {targetLoserName} Owes {targetWinnerName}
            </h2>
            <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
              Mix kinky dares, multi-day chores, or classic punishments—or write
              your own terms.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-[var(--theme-card-active-bg)] border border-[#F4C653]/65 hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-gold-text)] inline-flex items-center justify-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <Gavel className="w-3.5 h-3.5" />
            <span>{customOpen ? 'Close Custom Box' : 'Write Custom Wager'}</span>
          </button>
        </div>

        {/* Custom Write-In Form */}
        {customOpen && (
          <form
            onSubmit={applyCustomWager}
            className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-4 flex flex-col gap-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="sm:col-span-2 flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--theme-accent-text)]">
                  Custom Wager Title
                </span>
                <input
                  type="text"
                  maxLength={60}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g. Wear a diaper all Sunday & wash dishes"
                  className="px-3 py-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-xs focus:outline-none focus:border-[#F4C653]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--theme-accent-text)]">
                  Category
                </span>
                <select
                  value={customCategory}
                  onChange={(e) =>
                    setCustomCategory(e.target.value as WagerCategory)
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-xs focus:outline-none focus:border-[#F4C653]"
                >
                  <option value="sexual">Sexual &amp; Kink</option>
                  <option value="chore">Chores &amp; Service</option>
                  <option value="punishment">Strict Punishments</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--theme-text-muted)]">
                  Base Amount
                </span>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={customAmount}
                  onChange={(e) =>
                    setCustomAmount(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-xs font-mono-tabular focus:outline-none focus:border-[#F4C653]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--theme-text-muted)]">
                  Unit
                </span>
                <select
                  value={customUnit}
                  onChange={(e) =>
                    setCustomUnit(e.target.value as WagerDurationUnit)
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-xs focus:outline-none focus:border-[#F4C653]"
                >
                  <option value="minutes">Minutes</option>
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                  <option value="seconds">Seconds</option>
                  <option value="evenings">Evenings</option>
                  <option value="times">Times / Reps</option>
                  <option value="swats">Swats</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-[var(--theme-rose-text)]">
                  +Penalty per Margin Tier
                </span>
                <input
                  type="number"
                  min={0}
                  max={365}
                  value={customPenalty}
                  onChange={(e) =>
                    setCustomPenalty(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="px-3 py-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-xs font-mono-tabular focus:outline-none focus:border-[#F4C653]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-[var(--theme-text-muted)]">
                Exact Rules / Details
              </span>
              <input
                type="text"
                maxLength={140}
                value={customDetails}
                onChange={(e) => setCustomDetails(e.target.value)}
                placeholder="Describe exactly what the loser has to do..."
                className="px-3 py-2 rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] text-xs focus:outline-none focus:border-[#F4C653]"
              />
            </label>

            {customCategory === 'sexual' && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs font-semibold text-[var(--theme-text-muted)]">
                  Who receives this Sexual &amp; Kink favor?
                </span>
                <div className="inline-flex rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5">
                  {([
                    ['loser', 'Loser receives'],
                    ['winner', 'Winner receives'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCustomRecipient(val)}
                      className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        customRecipient === val
                          ? 'bg-[#C86428] text-white'
                          : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!customTitle.trim()}
                className="px-4 py-2 rounded-lg bg-[#F4C653] hover:bg-[#FAD36E] disabled:opacity-45 text-xs font-bold text-[#231412]"
              >
                Set Custom Wager for {targetLoserName}
              </button>
            </div>
          </form>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all' as const, label: `All Stakes (${WAGER_PRESETS.length})` },
              {
                id: 'sexual' as const,
                label: `Sexual & Kink (${
                  WAGER_PRESETS.filter((p) => p.category === 'sexual').length
                })`,
              },
              {
                id: 'chore' as const,
                label: `Chores & Service (${
                  WAGER_PRESETS.filter((p) => p.category === 'chore').length
                })`,
              },
              {
                id: 'punishment' as const,
                label: `Strict Punishments (${
                  WAGER_PRESETS.filter((p) => p.category === 'punishment').length
                })`,
              },
            ] as const
          ).map((tab) => {
            const active = filterCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterCat(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-heading)]'
                    : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Winner / Loser Recipient Toggle for Sexual & Kink Category */}
        {(filterCat === 'all' || filterCat === 'sexual') && (
          <div className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--theme-heading)]">
                Sexual &amp; Kink Favor Recipient
              </div>
              <p className="text-[11px] text-[var(--theme-text-muted)] leading-snug">
                Choose whether the <strong>Loser</strong> receives it as a penalty or the <strong>Winner</strong> receives it from the loser.
              </p>
            </div>
            <div
              role="group"
              aria-label="Sexual and kink favor recipient"
              className="inline-flex rounded-lg bg-[var(--theme-input-bg)] border border-[var(--theme-border)] p-0.5 shrink-0 self-start sm:self-center"
            >
              {([
                ['loser', 'Loser'],
                ['winner', 'Winner'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setKinkRecipient(val);
                    if (currentSelection?.category === 'sexual') {
                      setCurrentSelection({
                        ...currentSelection,
                        recipient: val,
                      });
                    }
                  }}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    kinkRecipient === val
                      ? 'bg-[#C86428] text-white'
                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Wager Preset Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredPresets.map((preset) => {
            const selected = currentSelection?.presetId === preset.id;
            const catMeta = WAGER_CATEGORY_META[preset.category];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  setCurrentSelection(
                    presetToPartnerWager(
                      preset,
                      preset.category === 'sexual' ? kinkRecipient : 'loser'
                    )
                  )
                }
                className={`text-left rounded-xl p-4 border-2 transition-all flex flex-col justify-between gap-2.5 ${
                  selected
                    ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] ring-2 ring-[#F4C653]/40 text-[var(--theme-text)] shadow-lg'
                    : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${catMeta.badgeBg} ${catMeta.badgeBorder} ${catMeta.badgeText}`}
                    >
                      {catMeta.label}
                    </span>
                    {selected && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--theme-gold-text)]">
                        <Check className="w-3.5 h-3.5" />
                        Picked
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-semibold text-[var(--theme-heading)] leading-snug mb-1">
                    {preset.title}
                  </h3>
                  <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                    {preset.category === 'sexual'
                      ? formatWagerDescriptionForRecipient(
                          presetToPartnerWager(preset, kinkRecipient)
                        )
                      : preset.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--theme-divider)] flex flex-col gap-1 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular font-semibold text-[var(--theme-gold-text)]">
                      Base (0–9 pts): {preset.baseDurationText}
                    </span>
                  </div>
                  {scaleByMargin && (
                    <span className="text-[var(--theme-rose-text)] inline-flex items-center gap-1 font-mono-tabular font-medium">
                      <Flame className="w-3 h-3 shrink-0" />
                      <span>{preset.scaledText}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Confirmation Bar */}
        <div
          data-tutorial="wagers-launch"
          className="border-t border-[var(--theme-border)] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <button
            type="button"
            onClick={() => handleConfirm(false)}
            className="px-4 py-2.5 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] text-xs font-semibold text-[var(--theme-text-muted)] transition-colors"
          >
            Skip Wagers &amp; Play Casual
          </button>

          <button
            type="button"
            onClick={() => handleConfirm(true)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-sm font-bold text-[#231412] inline-flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_rgba(244,198,83,0.65)] transition-all"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Lock In Wagers &amp; Enter the Board</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </section>
    </main>
  );
};
