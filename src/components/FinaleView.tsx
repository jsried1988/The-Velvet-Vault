import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  HeartHandshake,
  KeyRound,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { computeWagerOutcome, WAGER_CATEGORY_META } from '../data/wagers';
import { ActionCard, GameSession } from '../types/game';
import { CATEGORY_VISUALS } from '../utils/cardArt';
import {
  getAllowedAftercareCards,
  getAllowedFinaleCards,
  getCategoryLabel,
} from '../utils/engine';
import {
  applySceneStateToPrompt,
  personalizePrompt,
} from '../utils/personalize';
import {
  computeVaultVictorySummary,
  FIRST_TO_FINISH_BONUS,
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
    const upsetOnKeys = !winner.arrivedFirst && loser.arrivedFirst;

    return (
      <section
        aria-label="Combined Victory Scorecard"
        className="w-full max-w-xl rounded-2xl felt-inset border border-[#F4C653]/50 p-3.5 sm:p-5 text-left flex flex-col gap-3 shadow-lg min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 min-w-0">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#F4C653] flex items-start sm:items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 shrink-0 mt-0.5 sm:mt-0" />
              <span className="break-words">
                Combined Victory Score · {winner.name} Wins{' '}
                {winner.totalScore} to {loser.totalScore}
              </span>
            </div>
            <p className="text-[11px] text-[#CFE2DA] mt-0.5 break-words">
              {upsetOnKeys
                ? `${loser.name} reached the Inner Vault first (+${FIRST_TO_FINISH_BONUS} pts), but ${winner.name} claimed victory on total Keys!`
                : `Finish First (+${FIRST_TO_FINISH_BONUS} pts) + Banked/Gate-Used Keys (+1 pt each) + Unbanked Hold Keys (if unbusted, +1 pt each).`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {victorySummary.scores.map((sc) => {
            const isWinner = sc.partnerIndex === victorySummary.winnerIndex;
            return (
              <div
                key={sc.partnerIndex}
                className={`rounded-xl p-3 border min-w-0 ${
                  isWinner
                    ? 'bg-[#174638]/90 border-[#F4C653]'
                    : 'bg-[#0C241C]/85 border-white/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                  <span className="font-display text-base font-semibold text-[#FDF8F0] truncate">
                    {sc.name}
                  </span>
                  <span
                    className={`font-mono-tabular text-sm font-bold whitespace-nowrap shrink-0 ${
                      isWinner ? 'text-[#F4C653]' : 'text-[#CFE2DA]'
                    }`}
                  >
                    {sc.totalScore} pts
                  </span>
                </div>
                <div className="space-y-1 text-xs text-[#D6EBE3]">
                  <div className="flex items-center justify-between gap-2">
                    <span>Finish First Bonus</span>
                    <span className="font-mono-tabular font-semibold text-[#FDE68A] whitespace-nowrap">
                      +{sc.finishBonus} pts
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Banked / Received Keys</span>
                    <span className="font-mono-tabular font-semibold text-[#6EE7B7] whitespace-nowrap">
                      +{sc.keysReceived} pts
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9CC0B3] flex items-center justify-between gap-2 pl-2">
                    <span>Spent at Gates · Purse Left</span>
                    <span className="font-mono-tabular whitespace-nowrap">
                      {sc.keysSpentOnGates}K · {sc.remainingPersonalKeys}K
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-white/10 text-xs text-[#D6EBE3]">
                    <span>Unbanked Hold Keys</span>
                    <span className="font-mono-tabular font-semibold text-[#FDE68A] whitespace-nowrap">
                      +{sc.unbankedHoldKeys} pts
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
        className="w-full max-w-xl rounded-2xl felt-inset border-2 border-[#F4C653]/70 p-3.5 sm:p-5 text-left shadow-xl flex flex-col gap-3 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <span className="flex items-start sm:items-center gap-1.5 text-xs font-bold text-[#F4C653] min-w-0">
            <Trophy className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            <span className="break-words">
              Wager Won by {wagerOutcome.winnerName} · Owed by{' '}
              {wagerOutcome.loserName}
            </span>
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${catMeta.badgeBg} ${catMeta.badgeBorder} ${catMeta.badgeText} whitespace-nowrap`}
          >
            {catMeta.label}
          </span>
        </div>

        <h3 className="font-display text-lg sm:text-xl font-semibold text-[#FDF8F0] break-words">
          {wagerOutcome.owedWager.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#D6EBE3] leading-relaxed break-words">
          {wagerOutcome.owedWager.description}
        </p>

        {/* Unambiguous Base + Penalty = Total Required Breakdown */}
        <div className="rounded-xl bg-[#081F18]/90 border border-[#F4C653]/40 p-3.5 flex flex-col gap-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="flex flex-col">
              <span className="text-[11px] text-[#A8C4BA]">Base Stake</span>
              <span className="font-mono-tabular font-semibold text-[#E5F2EC]">
                {wagerOutcome.baseRequiredText}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-[#A8C4BA]">
                Margin Penalty ({wagerOutcome.scoreMargin} pt lead)
              </span>
              <span className="font-mono-tabular font-semibold text-[#FDA4AF]">
                {wagerOutcome.penaltyAddedText}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-[#F4C653] font-semibold">
                Total Required
              </span>
              <span className="font-mono-tabular text-sm font-bold text-[#F4C653]">
                {wagerOutcome.finalRequiredText}
              </span>
            </div>
          </div>
          <div className="pt-1.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#CFE2DA]">
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#FDA4AF] shrink-0" />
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
    const personalizedFinalePrompt = applySceneStateToPrompt(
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
    );

    return (
      <main className="w-full max-w-[980px] mx-auto px-3 sm:px-6 py-4 sm:py-10 min-w-0">
        <div className="relative w-full rounded-2xl overflow-hidden game-board-panel border-2 border-[#F4C653]/65 p-4 sm:p-10 text-center flex flex-col items-center gap-4 sm:gap-6 shadow-2xl min-w-0">
          <img
            src="/src/assets/images/card_art_passion_1795711603901.jpg"
            alt="Crossed golden keys before the ruby Inner Vault door and emerald drapes"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A261E]/70 via-[#152420]/82 to-[#1D1210]/94 pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center gap-4 sm:gap-5 w-full min-w-0">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[#F4C653] shadow-[0_12px_32px_-6px_rgba(244,198,83,0.65)] shrink-0">
              <img
                src="/src/assets/images/finale_objective_seal_1795551573103.jpg"
                alt="Gold and crimson cooperative finale seal"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="w-full min-w-0">
              <p className="inline-flex items-center justify-center flex-wrap gap-1.5 text-xs font-semibold text-[#F4C653] mb-1.5">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span className="break-words">
                  {session.vault.winnerPartnerIndex !== null
                    ? `${victorySummary.scores[victorySummary.winnerIndex].name} Won the Combined Vault Score (${victorySummary.scores[victorySummary.winnerIndex].totalScore}–${victorySummary.scores[victorySummary.loserIndex].totalScore})!`
                    : `Inner Vault Cracked · ${roomsClearedCount} of 4 Rooms Breached`}
                </span>
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#FDF8F0] text-balance drop-shadow">
                Final Cooperative Objective Unlocked
              </h1>
            </div>

            {/* Combined Arrival + Keys Received Breakdown */}
            {renderCombinedVictoryScoreboard()}

            {/* Settled Wager & Favor Payout */}
            {renderWagerSettlementCard()}

            {/* Illustrated Ivory Card Stock for Finale */}
            <article className="w-full max-w-xl rounded-2xl overflow-hidden velvet-card-stock text-[#17131A] text-left ring-2 ring-[#F4C653] shadow-[0_26px_54px_-16px_rgba(0,0,0,0.85)] min-w-0">
              <div className="relative h-32 sm:h-44 w-full overflow-hidden bg-[#1D2824]">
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
                className="w-full max-w-2xl rounded-2xl felt-inset border border-[#F4C653]/35 p-3.5 sm:p-5 text-left min-w-0"
              >
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="font-display text-lg font-semibold text-[#FDF8F0]">
                    Choose Tonight&apos;s Finale Together
                  </h2>
                  <span className="text-xs text-[#CFE2DA]">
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
                            ? 'bg-[#174638] border-[#F4C653] text-[#FDF8F0] shadow-lg'
                            : 'bg-[#0C2A21] border-white/15 text-[#CFE2DA] hover:border-white/35'
                        }`}
                      >
                        <div
                          className={`h-1 w-full bg-gradient-to-r ${candTheme.ribbonBg}`}
                          aria-hidden="true"
                        />
                        <div className="p-3.5">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-semibold text-[#FDF8F0]">
                              {cand.title}
                            </span>
                            <span className="text-[11px] font-mono-tabular text-[#F4C653] whitespace-nowrap shrink-0">
                              {selected
                                ? 'Active'
                                : getCategoryLabel(cand.category)}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug opacity-85 line-clamp-2">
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
                <div className="text-xs font-semibold text-[#F4C653]">
                  {session.vault.pendingGateUndress.roomName} Gate Unlocked
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#FDF8F0] mt-0.5">
                  Gate Toll: Remove 1 Garment
                </h2>
                <p className="text-sm text-[#E4ECE8] mt-2 leading-relaxed">
                  Before claiming the Finale,{' '}
                  <strong className="text-[#FDE68A]">
                    {session.vault.pendingGateUndress.partnerName}
                  </strong>{' '}
                  must remove their{' '}
                  <strong className="text-[#F4C653]">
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
      <section className="w-full rounded-2xl overflow-hidden game-board-panel border-2 border-[#F4C653]/45 shadow-2xl min-w-0">
        {/* Warm Illustrated Header Banner */}
        <div className="relative p-4 sm:p-10 border-b border-[#F4C653]/25">
          <img
            src="/src/assets/images/card_art_romance_1795711602758.jpg"
            alt="Candlelit emerald room with rose petals and warm lantern glow"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[78%_center] opacity-30 pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2920]/95 via-[#0E3126]/82 to-[#1D1210]/70 pointer-events-none" />

          <div className="relative z-10 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4C653] mb-1.5 sm:mb-2">
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>Heist Complete · Aftercare &amp; Reflection</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#FDF8F0] mb-2 sm:mb-3 text-balance">
              Tonight&apos;s Shared Story
            </h1>
            <p className="text-xs sm:text-sm text-[#E5F2EC] max-w-[58ch] leading-relaxed">
              Grab water, stay close, and take a slow minute to check in with
              each other. Here is the route {session.partners[0].name} and{' '}
              {session.partners[1].name} unlocked together tonight.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-10 flex flex-col gap-5 sm:gap-6 min-w-0">
          {/* Colorful Jewel-Toned Run Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
            <div className="rounded-xl felt-inset border border-[#34D399]/35 p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#6EE7B7]">
                {session.playHistory.length}
              </div>
              <div className="text-xs text-[#CFE2DA] mt-0.5">
                Cards completed
              </div>
            </div>
            <div className="rounded-xl felt-inset border border-[#F4C653]/45 p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#F4C653]">
                {roomsClearedCount} / 4
              </div>
              <div className="text-xs text-[#CFE2DA] mt-0.5">
                Rooms unlocked
              </div>
            </div>
            <div className="rounded-xl felt-inset border border-[#38BDF8]/35 p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#7DD3FC]">
                {totalKeysEarned}
              </div>
              <div className="text-xs text-[#CFE2DA] mt-0.5">
                Base card Hold Keys
              </div>
            </div>
            <div className="rounded-xl felt-inset border border-[#FB7185]/35 p-3 sm:p-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#FDA4AF]">
                {session.vault.relics.length}
              </div>
              <div className="text-xs text-[#CFE2DA] mt-0.5">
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
                    <HeartHandshake className="w-4 h-4 text-[#10986E] shrink-0" />
                    <span className="text-xs font-bold text-[#10986E]">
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
                      className="flex-1 sm:flex-initial justify-center px-3 py-2 sm:py-1.5 rounded-lg bg-[#10986E] hover:bg-[#0D7D5A] text-[11px] font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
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

          <div className="rounded-xl felt-inset border border-[#34D399]/25 p-4 sm:p-5">
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#FDF8F0] mb-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F4C653] shrink-0" />
              <span>Gentle Aftercare Check-In</span>
            </h2>
            <ul className="text-xs sm:text-sm text-[#D6EBE3] space-y-2 list-disc list-inside">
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

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-3 border-t border-white/12">
            <span className="inline-flex items-center gap-2 text-xs text-[#CFE2DA] min-w-0">
              <KeyRound className="w-3.5 h-3.5 text-[#F4C653] shrink-0" />
              <span className="truncate">
                Finale: {session.finaleCard?.title ?? 'Completed'}
              </span>
            </span>
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full sm:w-auto justify-center px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md whitespace-nowrap"
            >
              Play Again
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
