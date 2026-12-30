import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  HeartHandshake,
  KeyRound,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  computeWagerOutcome,
  formatWagerDescriptionForRecipient,
  getWagerRoleText,
  WAGER_CATEGORY_META,
} from '../data/wagers';
import { ActionCard, GameSession } from '../types/game';
import { CATEGORY_VISUALS } from '../utils/cardArt';
import {
  getAllowedAftercareCards,
  getAllowedFinaleCards,
  getCategoryLabel,
} from '../utils/engine';
import {
  applyPacingTailoringToPrompt,
  applySceneStateToPrompt,
  personalizePrompt,
} from '../utils/personalize';
import {
  computeVaultVictorySummary,
  FIRST_TO_FINISH_BONUS,
  SECOND_TO_FINISH_BONUS,
} from '../utils/vault';
import { CategoryArtwork } from './CategoryArtwork';

interface FinaleViewProps {
  session: GameSession;
  onSelectFinaleCard: (card: ActionCard) => void;
  onCompleteFinale: () => void;
  onPlayAgain: () => void;
  onDismissGateUndress: () => void;
}

export const FinaleView: React.FC<FinaleViewProps> = ({
  session,
  onSelectFinaleCard,
  onCompleteFinale,
  onPlayAgain,
  onDismissGateUndress,
}) => {
  const leadPartner = session.partners[session.activePartnerIndex];
  const receiverIndex: 0 | 1 = session.activePartnerIndex === 0 ? 1 : 0;
  const receiverPartner = session.partners[receiverIndex];
  const receiverScales = session.limits.partnerComfort[receiverIndex]?.scales;

  const totalKeysEarned = session.playHistory.reduce(
    (sum, h) => sum + h.keysEarned,
    0
  );
  const roomsClearedCount = session.vault.completedRoomIds.length;
  const fallbackDurationSec = useMemo(
    () =>
      session.playHistory.reduce(
        (sum, h) => sum + (h.passed ? 0 : h.card.durationSec),
        0
      ),
    [session.playHistory]
  );
  const fallbackEndRef = useRef<number>(session.endedAt ?? Date.now());
  const timeSpentLabel = useMemo(() => {
    const endMs = session.endedAt ?? fallbackEndRef.current;
    const totalSec =
      session.startedAt && endMs >= session.startedAt
        ? Math.max(0, Math.round((endMs - session.startedAt) / 1000))
        : Math.max(0, Math.round(fallbackDurationSec));
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hours > 0) return `${hours}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  }, [session.startedAt, session.endedAt, fallbackDurationSec]);

  const allowedFinales = useMemo(
    () => getAllowedFinaleCards(session.limits),
    [session.limits]
  );

  const aftercareDeck = useMemo(
    () => getAllowedAftercareCards(session.limits),
    [session.limits]
  );
  const [aftercareIndex, setAftercareIndex] = useState<number>(() =>
    Math.floor(Math.random() * Math.max(1, aftercareDeck.length))
  );
  const [aftercareLeadSwap, setAftercareLeadSwap] = useState(false);

  const [pickerOpen, setPickerOpen] = useState(
    () => session.limits.finalePreference === 'choose_at_finale'
  );

  const wagerOutcome = useMemo(() => computeWagerOutcome(session), [session]);
  const victorySummary = useMemo(
    () => computeVaultVictorySummary(session),
    [session]
  );

  const renderCombinedVictoryScoreboard = () => {
    if (victorySummary.firstToFinishIndex === null) return null;
    const winner = victorySummary.scores[victorySummary.winnerIndex];
    const loser = victorySummary.scores[victorySummary.loserIndex];
    const upsetOnKeys =
      !victorySummary.isTie && !winner.arrivedFirst && loser.arrivedFirst;
    const firstFinisher = victorySummary.scores[victorySummary.firstToFinishIndex];
    const secondFinisher =
      victorySummary.secondToFinishIndex !== null
        ? victorySummary.scores[victorySummary.secondToFinishIndex]
        : null;

    return (
      <section
        aria-label="Combined Victory Scorecard"
        className="w-full max-w-xl rounded-2xl felt-inset border border-[var(--theme-border-strong)] p-3.5 sm:p-5 text-left flex flex-col gap-3 shadow-lg min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--theme-divider)] pb-2.5 min-w-0">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--theme-gold-text)] flex items-start sm:items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 shrink-0 mt-0.5 sm:mt-0" />
              <span className="break-words">
                {victorySummary.isTie
                  ? `Combined Victory Tie (${winner.totalScore}–${loser.totalScore}) · ${firstFinisher.name} Wins Tiebreak`
                  : `${winner.name} Wins ${winner.totalScore} to ${loser.totalScore}`}
              </span>
            </div>
            {(victorySummary.isTie || upsetOnKeys) && (
              <p className="text-[11px] text-[var(--theme-text-muted)] mt-0.5 break-words">
                {victorySummary.isTie
                  ? `Both finished tied at ${winner.totalScore} pts—${firstFinisher.name} takes the tiebreak for unlocking the Inner Vault first!`
                  : `${loser.name} reached the Inner Vault first (+${FIRST_TO_FINISH_BONUS} pts), but ${winner.name} claimed victory on total Keys!`}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {victorySummary.scores.map((sc) => {
            const isWinner = sc.partnerIndex === victorySummary.winnerIndex;
            const bonusLabel = sc.arrivedFirst
              ? `1st to Inner Vault`
              : sc.arrivedSecond
              ? `Reached Final Gate`
              : `Arrival Bonus`;
            return (
              <div
                key={sc.partnerIndex}
                className={`rounded-xl p-3 border min-w-0 ${
                  isWinner
                    ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653]'
                    : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                  <span className="font-display text-base font-semibold text-[var(--theme-heading)] truncate">
                    {sc.name}
                  </span>
                  <span
                    className={`font-mono-tabular text-sm font-bold whitespace-nowrap shrink-0 ${
                      isWinner
                        ? 'text-[var(--theme-gold-text)]'
                        : 'text-[var(--theme-text-muted)]'
                    }`}
                  >
                    {sc.totalScore} pts
                  </span>
                </div>
                <div className="space-y-1 text-xs text-[var(--theme-text-muted)]">
                  <div className="flex items-center justify-between gap-2">
                    <span>{bonusLabel}</span>
                    <span className="font-mono-tabular font-semibold text-[var(--theme-gold-text)] whitespace-nowrap">
                      +{sc.finishBonus} pts
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Banked / Received Keys</span>
                    <span className="font-mono-tabular font-semibold text-[var(--theme-copper-text)] whitespace-nowrap">
                      +{sc.keysReceived} pts
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--theme-text-soft)] flex items-center justify-between gap-2 pl-2">
                    <span>Spent at Gates · Purse Left</span>
                    <span className="font-mono-tabular whitespace-nowrap">
                      {sc.keysSpentOnGates}K · {sc.remainingPersonalKeys}K
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-[var(--theme-divider)] text-xs text-[var(--theme-text-muted)]">
                    <span>
                      {sc.bustedAtEnd
                        ? 'Unbanked Keys (Busted)'
                        : 'Unbanked Keys (Not Banked)'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--theme-text-soft)] whitespace-nowrap">
                      0 pts{sc.unbankedHoldKeys > 0 ? ` (${sc.unbankedHoldKeys}K lost)` : ''}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderWagerSettlementCard = () => {
    if (!wagerOutcome) return null;
    const catMeta = WAGER_CATEGORY_META[wagerOutcome.owedWager.category];
    return (
      <section
        aria-label="Race Wager Settlement"
        className="w-full max-w-xl rounded-2xl felt-inset border-2 border-[var(--theme-border-strong)] p-3.5 sm:p-5 text-left shadow-xl flex flex-col gap-3 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <span className="flex items-start sm:items-center gap-1.5 text-xs font-bold text-[var(--theme-gold-text)] min-w-0">
            <Trophy className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            <span className="break-words">
              {getWagerRoleText(
                wagerOutcome.owedWager,
                wagerOutcome.winnerName,
                wagerOutcome.loserName
              )}
            </span>
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${catMeta.badgeBg} ${catMeta.badgeBorder} ${catMeta.badgeText} whitespace-nowrap`}
          >
            {catMeta.label}
          </span>
        </div>

        <h3 className="font-display text-lg sm:text-xl font-semibold text-[var(--theme-heading)] break-words">
          {wagerOutcome.owedWager.title}
        </h3>
        <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] leading-relaxed break-words">
          {formatWagerDescriptionForRecipient(wagerOutcome.owedWager)}
        </p>

        {/* Unambiguous Base + Penalty = Total Required Breakdown */}
        <div className="rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] p-3.5 flex flex-col gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="flex flex-col">
              <span className="text-[11px] text-[var(--theme-text-soft)]">
                Base Stake
              </span>
              <span className="font-mono-tabular font-semibold text-[var(--theme-text)]">
                {wagerOutcome.baseRequiredText}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-[var(--theme-text-soft)]">
                Margin Penalty ({wagerOutcome.scoreMargin} pt lead)
              </span>
              <span className="font-mono-tabular font-semibold text-[var(--theme-rose-text)]">
                {wagerOutcome.penaltyAddedText}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-[var(--theme-gold-text)] font-semibold">
                Total Required
              </span>
              <span className="font-mono-tabular text-sm font-bold text-[var(--theme-gold-text)]">
                {wagerOutcome.finalRequiredText}
              </span>
            </div>
          </div>
          <div className="pt-1.5 border-t border-[var(--theme-divider)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--theme-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[var(--theme-rose-text)] shrink-0" />
              <span>{wagerOutcome.severityLabel}</span>
            </span>
            <span className="font-mono-tabular">
              Final Score: {wagerOutcome.winnerScore}–{wagerOutcome.loserScore}{' '}
              pts
            </span>
          </div>
        </div>
      </section>
    );
  };

  if (session.phase === 'FINALE_UNLOCKED' && session.finaleCard) {
    const finale = session.finaleCard;
    const catTheme = CATEGORY_VISUALS[finale.category];
    const personalizedFinalePrompt = applyPacingTailoringToPrompt({
      text: applySceneStateToPrompt(
        personalizePrompt(
          finale.prompt,
          leadPartner,
          receiverPartner,
          receiverScales
        ),
        finale,
        receiverPartner,
        session.partnerStates[receiverIndex],
        leadPartner,
        session.partnerStates[session.activePartnerIndex]
      ),
      card: finale,
      lead: leadPartner,
      receiver: receiverPartner,
      leadPacing: session.limits.partnerComfort[session.activePartnerIndex]?.pacing,
      recPacing: session.limits.partnerComfort[receiverIndex]?.pacing,
      availableItems: session.limits.availableItems,
    });

    return (
      <main className="w-full max-w-[980px] mx-auto px-3 sm:px-6 py-4 sm:py-10 min-w-0">
        <div className="relative w-full rounded-2xl overflow-hidden game-board-panel border-2 border-[var(--theme-border-strong)] p-4 sm:p-10 text-center flex flex-col items-center gap-4 sm:gap-6 shadow-2xl min-w-0">
          <img
            src="./src/assets/images/card_art_passion_1795711603901.jpg"
            alt="Crossed golden keys before the ruby Inner Vault door and emerald drapes"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--theme-panel-from)]/90 via-[var(--theme-panel-mid)]/86 to-[var(--theme-panel-to)]/94 pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center gap-4 sm:gap-5 w-full min-w-0">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[#F4C653] shadow-[0_12px_32px_-6px_rgba(244,198,83,0.45)] shrink-0">
              <img
                src="./src/assets/images/finale_objective_seal_1795551573103.jpg"
                alt="Gold and crimson cooperative finale seal"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="w-full min-w-0">
              <p className="inline-flex items-center justify-center flex-wrap gap-1.5 text-xs font-semibold text-[var(--theme-gold-text)] mb-1.5">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span className="break-words">
                  {session.vault.winnerPartnerIndex !== null
                    ? victorySummary.isTie
                      ? `Tied at ${victorySummary.scores[victorySummary.winnerIndex].totalScore}–${victorySummary.scores[victorySummary.loserIndex].totalScore} · ${victorySummary.scores[victorySummary.winnerIndex].name} Won Tiebreak!`
                      : `${victorySummary.scores[victorySummary.winnerIndex].name} Won the Combined Vault Score (${victorySummary.scores[victorySummary.winnerIndex].totalScore}–${victorySummary.scores[victorySummary.loserIndex].totalScore})!`
                    : `Inner Vault Cracked · ${roomsClearedCount} of 4 Rooms Breached`}
                </span>
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[var(--theme-heading)] text-balance">
                Final Cooperative Objective Unlocked
              </h1>
            </div>

            {/* Combined Arrival + Keys Received Breakdown */}
            {renderCombinedVictoryScoreboard()}

            {/* Settled Wager & Favor Payout */}
            {renderWagerSettlementCard()}

            {/* Illustrated Ivory Card Stock for Finale */}
            <article className="w-full max-w-xl rounded-2xl overflow-hidden velvet-card-stock text-[#17131A] text-left ring-2 ring-[#F4C653] shadow-[0_26px_54px_-16px_rgba(0,0,0,0.85)] min-w-0">
              <div className="relative h-32 sm:h-44 w-full overflow-hidden bg-[#261318]">
                <CategoryArtwork
                  category={finale.category}
                  className="w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 sm:px-5 sm:py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                  <span className="font-semibold drop-shadow-sm">
                    {getCategoryLabel(finale.category)} · Tier {finale.intensity} ·
                    Cooperative Finale
                  </span>
                  {allowedFinales.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPickerOpen((v) => !v)}
                      className="text-xs font-semibold text-[#F4C653] hover:underline whitespace-nowrap shrink-0"
                    >
                      {pickerOpen
                        ? 'Hide Finale Options'
                        : 'Switch Finale Option'}
                    </button>
                  )}
                </div>
              </div>

              <div
                className={`h-1.5 w-full bg-gradient-to-r ${catTheme.ribbonBg}`}
                aria-hidden="true"
              />

              <div className="p-4 sm:p-7">
                <h2 className="font-display text-xl sm:text-[1.8rem] font-semibold text-[#17131A] mb-1.5 break-words">
                  {finale.title}
                </h2>
                <p
                  className={`text-xs font-semibold tracking-wide mb-3 sm:mb-4 ${catTheme.labelColor}`}
                >
                  {finale.tags.join(' · ')}
                </p>
                <p className="text-sm sm:text-base text-[#2C242E] leading-relaxed mb-5 sm:mb-6 break-words">
                  {personalizedFinalePrompt}
                </p>
                <div className="pt-4 border-t border-[#E5D8C3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs text-[#594E5C]">
                    Crafted for both {session.partners[0].name} and{' '}
                    {session.partners[1].name} to finish together.
                  </span>
                  <button
                    type="button"
                    onClick={onCompleteFinale}
                    className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BE2542] to-[#E13B57] hover:from-[#9E1C35] hover:to-[#C72B46] text-xs font-bold text-white transition-all shadow-md inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Finish &amp; Enter Aftercare</span>
                  </button>
                </div>
              </div>
            </article>

            {pickerOpen && allowedFinales.length > 1 && (
              <section
                aria-label="Choose Finale Objective"
                className="w-full max-w-2xl rounded-2xl felt-inset border border-[var(--theme-border-strong)] p-3.5 sm:p-5 text-left min-w-0"
              >
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="font-display text-lg font-semibold text-[var(--theme-heading)]">
                    Choose Tonight&apos;s Finale Together
                  </h2>
                  <span className="text-xs text-[var(--theme-text-muted)]">
                    {allowedFinales.length} matching options
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allowedFinales.map((cand) => {
                    const selected = cand.id === finale.id;
                    const candTheme = CATEGORY_VISUALS[cand.category];
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => onSelectFinaleCard(cand)}
                        className={`text-left rounded-xl overflow-hidden border-2 transition-all ${
                          selected
                            ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-text)] shadow-lg'
                            : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                        }`}
                      >
                        <div
                          className={`h-1 w-full bg-gradient-to-r ${candTheme.ribbonBg}`}
                          aria-hidden="true"
                        />
                        <div className="p-3.5">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-semibold text-[var(--theme-heading)]">
                              {cand.title}
                            </span>
                            <span className="text-[11px] font-mono-tabular text-[var(--theme-gold-text)] whitespace-nowrap shrink-0">
                              {selected
                                ? 'Active'
                                : getCategoryLabel(cand.category)}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug opacity-90 line-clamp-2">
                            {personalizePrompt(
                              cand.prompt,
                              leadPartner,
                              receiverPartner,
                              receiverScales
                            )}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* GATE UNDRESSING POPUP */}
        {session.vault.pendingGateUndress && (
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
                  {session.vault.pendingGateUndress.roomName} Gate Unlocked
                </div>
                <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)] mt-0.5">
                  Gate Toll: Remove 1 Garment
                </h2>
                <p className="text-sm text-[var(--theme-text-muted)] mt-2 leading-relaxed">
                  Before claiming the Finale,{' '}
                  <strong className="text-[var(--theme-accent-text)]">
                    {session.vault.pendingGateUndress.partnerName}
                  </strong>{' '}
                  must remove their{' '}
                  <strong className="text-[var(--theme-gold-text)]">
                    {session.vault.pendingGateUndress.garmentLabel}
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
      </main>
    );
  }

  return (
    <main className="w-full max-w-[960px] mx-auto px-3 sm:px-6 py-4 sm:py-10 flex flex-col gap-5 sm:gap-8 min-w-0">
      <section className="w-full rounded-2xl overflow-hidden game-board-panel border-2 border-[var(--theme-border-strong)] shadow-2xl min-w-0">
        {/* Warm Illustrated Header Banner */}
        <div className="relative p-4 sm:p-10 border-b border-[var(--theme-border)]">
          <img
            src="./src/assets/images/card_art_romance_1795711602758.jpg"
            alt="Candlelit emerald room with rose petals and warm lantern glow"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[78%_center] opacity-35 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#241016]/95 via-[#2C141A]/82 to-[#1D1210]/70 pointer-events-none" />

          <div className="relative z-10 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4C653] mb-1.5 sm:mb-2">
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>Heist Complete · Aftercare &amp; Reflection</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#FDF8F0] mb-2 sm:mb-3 text-balance">
              Tonight&apos;s Shared Story
            </h1>
            <p className="text-xs sm:text-sm text-[#F3E6DA] max-w-[58ch] leading-relaxed">
              Grab water, stay close, and take a slow minute to check in with
              each other. Here is the route {session.partners[0].name} and{' '}
              {session.partners[1].name} unlocked together tonight.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-10 flex flex-col gap-5 sm:gap-6 min-w-0">
          {/* Colorful Jewel-Toned Run Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
            <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--theme-copper-text)]">
                {session.playHistory.length}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                Cards completed
              </div>
            </div>
            <div className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--theme-gold-text)]">
                {timeSpentLabel}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                Time spent
              </div>
            </div>
            <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--theme-sky-text)]">
                {totalKeysEarned}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                Base card Hold Keys
              </div>
            </div>
            <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--theme-rose-text)]">
                {session.vault.relics.length}
              </div>
              <div className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                Relics claimed
              </div>
            </div>
          </div>

          {/* Combined Victory Scoreboard + Wager Payout in Aftercare */}
          <div className="flex flex-col items-center gap-4 w-full min-w-0">
            {renderCombinedVictoryScoreboard()}
            {wagerOutcome && renderWagerSettlementCard()}
          </div>

          {aftercareDeck.length > 0 && (() => {
            const card =
              aftercareDeck[aftercareIndex % aftercareDeck.length] ??
              aftercareDeck[0];
            const acLeadIdx = aftercareLeadSwap ? receiverIndex : session.activePartnerIndex;
            const acRecIdx: 0 | 1 = acLeadIdx === 0 ? 1 : 0;
            const acLead = session.partners[acLeadIdx];
            const acRec = session.partners[acRecIdx];
            const acPrompt = personalizePrompt(
              card.prompt,
              acLead,
              acRec,
              session.limits.partnerComfort[acRecIdx]?.scales
            );
            return (
              <div className="rounded-2xl velvet-card-stock text-[#17131A] border-2 border-[#F4C653]/65 p-4 sm:p-6 shadow-xl flex flex-col gap-3 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <HeartHandshake className="w-4 h-4 text-[#C2592B] shrink-0" />
                    <span className="text-xs font-bold text-[#C2592B]">
                      Post-Game Aftercare Card · Tier {card.intensity}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setAftercareLeadSwap((v) => !v)}
                      className="flex-1 sm:flex-initial justify-center px-2.5 py-2 sm:py-1.5 rounded-lg bg-[#EFE4D1] hover:bg-[#E5D6BE] text-[11px] font-semibold text-[#342B38] transition-colors max-w-full truncate"
                    >
                      Swap ({acLead.name} → {acRec.name})
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAftercareIndex(
                          (idx) =>
                            (idx + 1 + Math.floor(Math.random() * 5)) %
                            aftercareDeck.length
                        )
                      }
                      className="flex-1 sm:flex-initial justify-center px-3 py-2 sm:py-1.5 rounded-lg bg-[#C2592B] hover:bg-[#A84A21] text-[11px] font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <RefreshCw className="w-3 h-3 shrink-0" />
                      <span>Draw Another Card</span>
                    </button>
                  </div>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#17131A] break-words">
                  {card.title}
                </h2>
                <p className="text-sm sm:text-base text-[#2C242E] leading-relaxed break-words">
                  {acPrompt}
                </p>
              </div>
            );
          })()}

          <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-4 sm:p-5">
            <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--theme-heading)] mb-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--theme-gold-text)] shrink-0" />
              <span>Gentle Aftercare Check-In</span>
            </h2>
            <ul className="text-xs sm:text-sm text-[var(--theme-text-muted)] space-y-2 list-disc list-inside">
              <li>Bring water or a warm towel within reach.</li>
              <li>
                Share one specific card or room from tonight you want to revisit
                next time.
              </li>
              <li>
                Rest skin-to-skin with steady, unhurried breathing before
                getting up.
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-3 border-t border-[var(--theme-divider)]">
            <span className="inline-flex items-center gap-2 text-xs text-[var(--theme-text-muted)] min-w-0">
              <KeyRound className="w-3.5 h-3.5 text-[var(--theme-gold-text)] shrink-0" />
              <span className="truncate">
                Finale: {session.finaleCard?.title ?? 'Completed'}
              </span>
            </span>
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full sm:w-auto justify-center px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md whitespace-nowrap"
            >
              Main Menu
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
