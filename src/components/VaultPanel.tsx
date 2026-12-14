import React from 'react';
import {
  AlertTriangle,
  Eye,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { GameSession } from '../types/game';
import { CATEGORY_VISUALS } from '../utils/cardArt';
import {
  BANK_MIN_KEYS,
  BIG_HAUL_BONUS_KEYS,
  BIG_HAUL_THRESHOLD,
  getStreakBonusKeys,
  VAULT_RELIC_BY_ID,
} from '../utils/vault';
import { GameBoardView } from './GameBoardView';

interface VaultPanelProps {
  session: GameSession;
  onBankKeys: () => void;
  onPeekToken: () => void;
}

const STREAK_LADDER = [
  { step: 1, bonus: 0 },
  { step: 2, bonus: 1 },
  { step: 3, bonus: 1 },
  { step: 4, bonus: 2 },
  { step: 5, bonus: 3 },
];

export const VaultPanel: React.FC<VaultPanelProps> = ({
  session,
  onBankKeys,
  onPeekToken,
}) => {
  const vault = session.vault;
  const leadProg = vault.partnerProgress[session.activePartnerIndex];
  const currentRoom =
    vault.nodes[leadProg?.currentRoomId ?? vault.currentRoomId] ??
    vault.nodes[vault.currentRoomId];

  if (!currentRoom || !leadProg) return null;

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
  const wouldCrackDoor =
    leadProg.keys + bankTotalWithBonus >= currentRoom.lockTarget;
  const canBank =
    vault.unbankedKeys > 0 && (potTotal >= BANK_MIN_KEYS || wouldCrackDoor);

  const alarmCount = vault.tokenBag.filter((t) => t === 'alarm').length;
  const trapCount = vault.tokenBag.filter((t) => t === 'trap_wire').length;
  const keySurgeCount = vault.tokenBag.filter((t) => t === 'key_surge').length;
  const sparkCount = vault.tokenBag.filter((t) => t === 'streak_spark').length;
  const breathCount = vault.tokenBag.filter((t) => t === 'calm_breath').length;
  const hasSkeletonKey = leadProg.relics.includes('skeleton_key');

  const tumblerIndices = Array.from(
    { length: currentRoom.lockTarget },
    (_, i) => i
  );
  const previewEndIndex = Math.min(
    currentRoom.lockTarget,
    leadProg.keys + bankTotalWithBonus
  );

  const currentRoomTheme = CATEGORY_VISUALS[currentRoom.themeCategory];

  return (
    <section
      aria-label="Velvet Vault Game Board and Lock Status"
      className="relative rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] overflow-hidden"
    >
      <div className="p-4 sm:p-6 flex flex-col gap-5">
        {/* Top Treasure Board: Room Artwork Card + Tumbler Pin Lock + Pouch Chips */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Illustrated Current Room Badge (4 cols) */}
          <div className="lg:col-span-4 relative rounded-xl overflow-hidden border border-[#F4C653]/40 min-h-[140px] flex flex-col justify-end p-4 shadow-lg">
            <img
              src={currentRoomTheme.imageSrc}
              alt={currentRoom.name}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover ${currentRoomTheme.objectPos}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A0D12] via-[#261218]/75 to-black/25 pointer-events-none" />
            <div className="relative z-10">
              <div className="text-xs font-semibold text-[#F4C653] mb-0.5">
                Stage {currentRoom.stage} of 4 · Gate Toll: {currentRoom.lockTarget} Keys
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#FDF8F0] leading-tight">
                {currentRoom.name}
              </h2>
              <p className="text-xs text-[#F3E6DA] mt-1 leading-snug">
                {currentRoom.flavor}
              </p>
            </div>
          </div>

          {/* Brass Tumbler Pin Array, Streak Ladder, & Colored Pouch Chips (5 cols) */}
          <div className="lg:col-span-5 rounded-xl felt-inset border border-[var(--theme-border-strong)] p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--theme-heading)] inline-flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[var(--theme-gold-text)]" />
                Vault Tumblers:{' '}
                <span className="font-mono-tabular text-[var(--theme-gold-text)] text-sm">
                  {leadProg.keys} / {currentRoom.lockTarget}
                </span>
              </span>
              {bankTotalWithBonus > 0 ? (
                <span className="font-mono-tabular text-[var(--theme-copper-text)] font-semibold">
                  +{bankTotalWithBonus} if banked
                </span>
              ) : (
                <span className="text-xs text-[var(--theme-text-muted)]">
                  Hold Pot: {potTotal} Keys
                </span>
              )}
            </div>

            {/* Individual Glowing Gold Tumbler Pins */}
            <div
              className="flex items-center gap-1"
              role="img"
              aria-label={`${leadProg.keys} of ${currentRoom.lockTarget} lock tumblers engaged`}
            >
              {tumblerIndices.map((idx) => {
                const isLocked = idx < leadProg.keys;
                const isPending =
                  !isLocked && idx < previewEndIndex && bankTotalWithBonus > 0;
                return (
                  <span
                    key={idx}
                    className={`h-4 flex-1 rounded-[3px] transition-all duration-200 ${
                      isLocked
                        ? 'bg-gradient-to-b from-[#FFE58F] to-[#D99B26] shadow-[0_0_10px_rgba(244,198,83,0.5)]'
                        : isPending
                        ? 'bg-[#FB923C]/45 border border-[#EA580C]'
                        : 'bg-[var(--theme-card-bg)] border border-[var(--theme-border)]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Streak Bonus Ladder + Alarm Lamps */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--theme-divider)] text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--theme-text-muted)]">Streak:</span>
                {STREAK_LADDER.map((tier) => {
                  const reached = vault.streakSteps >= tier.step;
                  const isCurrent =
                    vault.streakSteps === tier.step ||
                    (tier.step === 5 && vault.streakSteps >= 5);
                  return (
                    <span
                      key={tier.step}
                      title={`Streak Step ${tier.step}: +${tier.bonus} Bonus Keys`}
                      className={`px-1.5 py-0.5 rounded font-mono-tabular transition-colors ${
                        isCurrent
                          ? 'bg-[#F4C653] text-[#231412] font-bold shadow-sm'
                          : reached
                          ? 'bg-[var(--theme-card-active-bg)] text-[var(--theme-gold-text)] border border-[var(--theme-border-strong)]'
                          : 'bg-[var(--theme-btn-muted-bg)] text-[var(--theme-text-soft)]'
                      }`}
                    >
                      +{tier.bonus}
                    </span>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[var(--theme-text-muted)]">Alarms:</span>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: currentRoom.alarmLimit }, (_, i) => {
                    const lit = i < vault.alarmsInStreak;
                    return (
                      <span
                        key={i}
                        className={`w-3.5 h-3.5 rounded-full border transition-all ${
                          lit
                            ? 'bg-[#F43F5E] border-[#FFE4E6] shadow-[0_0_12px_rgba(244,63,94,0.85)]'
                            : 'bg-[var(--theme-card-bg)] border-[var(--theme-border-strong)]'
                        }`}
                      />
                    );
                  })}
                </div>
                <span
                  className={`font-mono-tabular font-semibold ${
                    vault.alarmsInStreak > 0
                      ? 'text-[var(--theme-rose-text)]'
                      : 'text-[var(--theme-text-muted)]'
                  }`}
                >
                  {vault.alarmsInStreak}/{currentRoom.alarmLimit}
                </span>
              </div>
            </div>

            {/* Colorful Visual Pouch Token Tray */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-[var(--theme-divider)]">
              <span className="text-[var(--theme-text-muted)]">
                Pot:{' '}
                <strong className="font-mono-tabular text-[var(--theme-gold-text)]">
                  {vault.unbankedKeys} + {streakBonus} = {potTotal}
                </strong>
              </span>
              <div className="flex items-center gap-2 font-mono-tabular text-[var(--theme-text)]">
                <span title="Key Surge tokens in pouch" className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F4C653]" />
                  {keySurgeCount}
                </span>
                <span title="Streak Spark tokens in pouch" className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FB923C]" />
                  {sparkCount}
                </span>
                <span title="Calm Breath tokens in pouch" className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F472B6]" />
                  {breathCount}
                </span>
                <span title="Trap Wire tokens in pouch" className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7]" />
                  {trapCount}
                </span>
                <span title="Alarm tokens in pouch" className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
                  {alarmCount}
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls: Skeleton Key Peek + Bank (3 cols) */}
          <div className="lg:col-span-3 flex flex-col justify-center gap-2.5">
            {hasSkeletonKey && vault.turnStage !== 'ROOM_BREACHED' && (
              <button
                type="button"
                disabled={leadProg.peekUsedInRoom}
                onClick={onPeekToken}
                className="px-4 py-2.5 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] disabled:opacity-45 text-xs font-semibold text-[var(--theme-text)] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Eye className="w-4 h-4 text-[var(--theme-gold-text)]" />
                {leadProg.peekUsedInRoom ? 'Peeked This Room' : 'Peek Next Token'}
              </button>
            )}
            {vault.turnStage === 'CHOOSE_CARD' && vault.unbankedKeys > 0 ? (
              <button
                type="button"
                disabled={!canBank}
                onClick={onBankKeys}
                className={`px-4 py-3 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  canBank
                    ? isBigHaul
                      ? 'bg-gradient-to-r from-[#E5A93B] to-[#F4C653] hover:from-[#D19528] hover:to-[#E5B842] text-[#231412] shadow-[0_10px_24px_-8px_rgba(244,198,83,0.7)]'
                      : 'bg-[var(--theme-card-active-bg)] border border-[#F4C653]/70 hover:border-[#F4C653] text-[var(--theme-text)]'
                    : 'bg-[var(--theme-btn-muted-bg)] text-[var(--theme-text-soft)] border border-[var(--theme-border)] cursor-not-allowed'
                }`}
              >
                {canBank
                  ? isBigHaul
                    ? `Big Haul · Bank +${bankTotalWithBonus}`
                    : `Small Bank +${bankTotalWithBonus} (+1 Alarm)`
                  : `Need ${BANK_MIN_KEYS}+ Pot Keys to Bank`}
              </button>
            ) : (
              <div className="rounded-xl felt-inset border border-[var(--theme-border)] px-4 py-3 text-center">
                <div className="text-[11px] text-[var(--theme-text-muted)]">
                  Big Haul Bonus at {bigHaulThreshold}+ Pot Keys
                </div>
                <div className="text-xs font-semibold text-[var(--theme-gold-text)] mt-0.5">
                  +{BIG_HAUL_BONUS_KEYS} Bonus Keys &amp; 0 Alarm Penalty
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Peeked Token Preview */}
        {vault.peekedToken && (
          <div className="rounded-xl bg-[var(--theme-card-active-bg)] border border-[var(--theme-border-strong)] px-4 py-2.5 text-xs text-[var(--theme-text)] flex items-center gap-2.5 shadow-md">
            <Eye className="w-4 h-4 text-[var(--theme-gold-text)] shrink-0" />
            <span>
              <strong className="text-[var(--theme-gold-text)]">
                Skeleton Key Peek:
              </strong>{' '}
              Next token in pouch is{' '}
              <strong>{vault.peekedToken.label}</strong> —{' '}
              {vault.peekedToken.detail}
            </span>
          </div>
        )}

        {/* Living Visual Game Board */}
        <GameBoardView session={session} />

        {/* Active Trap Plate */}
        {vault.activeTrap && vault.turnStage !== 'ROOM_BREACHED' && (
          <div className="rounded-xl bg-[#451722] border border-[#FB7185]/70 px-4 py-3 flex items-start gap-3 text-xs shadow-md">
            <AlertTriangle className="w-4 h-4 text-[#FDA4AF] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#FDF8F0]">
                Active Trap: {vault.activeTrap.title} (+
                {vault.activeTrap.bonusKeysOnClear} Hold Keys on clear)
              </span>
              <span className="text-[#FFE4E6] block mt-0.5">
                {vault.activeTrap.description}
              </span>
            </div>
          </div>
        )}

        {/* Equipped Relics */}
        {leadProg.relics.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--theme-text-muted)] border-t border-[var(--theme-divider)] pt-3">
            <span className="font-semibold text-[var(--theme-gold-text)] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Equipped Relics:
            </span>
            {leadProg.relics.map((id) => {
              const relic = VAULT_RELIC_BY_ID[id];
              return (
                <span
                  key={id}
                  title={relic.description}
                  className="text-[var(--theme-text)]"
                >
                  {relic.name}{' '}
                  <span className="text-[var(--theme-text-soft)]">
                    — {relic.description}
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
