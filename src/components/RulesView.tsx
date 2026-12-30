import React from 'react';
import {
  AlertTriangle,
  Compass,
  KeyRound,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  BIG_HAUL_BONUS_KEYS,
  BIG_HAUL_THRESHOLD,
  RESTRAINT_SKIP_PATIENCE_KEY,
  VAULT_SLOT_MODIFIERS,
  VAULT_SWAP_COSTS,
} from '../utils/vault';

interface RulesViewProps {
  onBack: () => void;
  backLabel: string;
  onReplayTutorial?: () => void;
}

export const RulesView: React.FC<RulesViewProps> = ({
  onBack,
  backLabel,
  onReplayTutorial,
}) => {
  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-7">
      {/* Header */}
      <section className="relative rounded-2xl overflow-hidden game-board-panel border-2 border-[var(--theme-border-strong)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xl">
        <img
          src="./src/assets/images/velvet_token_pouch_1795709234606.jpg"
          alt="Velvet token pouch with gold coins and keys on a warm tabletop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-panel-from)]/94 via-[var(--theme-panel-mid)]/88 to-[var(--theme-panel-to)]/86 pointer-events-none" />

        <div className="relative z-10">
          <p className="text-xs font-semibold text-[var(--theme-accent-text)] mb-1">
            Quick Guide
          </p>
          <h1 className="font-display text-3xl font-semibold text-[var(--theme-heading)] mb-1.5">
            How to Play
          </h1>
          <p className="text-sm text-[var(--theme-text-muted)] max-w-[54ch]">
            Take turns, play cards, collect Keys, and race through 4 rooms to
            reach the Inner Vault first.
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
          {onReplayTutorial && (
            <button
              type="button"
              onClick={onReplayTutorial}
              className="px-4 py-2.5 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-gold-text)] transition-colors whitespace-nowrap"
            >
              Replay Tutorial
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md whitespace-nowrap"
          >
            {backLabel}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#B47D1E] to-[#F4C653]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[var(--theme-gold-text)] shrink-0" />
              <span>1. Pick a Card on Your Turn</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              Each turn gives you 3 cards from the same room level.{' '}
              <strong className="text-[var(--theme-text)]">
                {VAULT_SLOT_MODIFIERS.safe_step.shortName}:
              </strong>{' '}
              {VAULT_SLOT_MODIFIERS.safe_step.summary}{' '}
              <strong className="text-[var(--theme-text)]">
                {VAULT_SLOT_MODIFIERS.room_match.shortName}:
              </strong>{' '}
              {VAULT_SLOT_MODIFIERS.room_match.summary}{' '}
              <strong className="text-[var(--theme-accent-text)]">
                {VAULT_SLOT_MODIFIERS.bold_push.shortName}:
              </strong>{' '}
              {VAULT_SLOT_MODIFIERS.bold_push.summary} You get{' '}
              <strong className="text-[var(--theme-text)]">
                {VAULT_SWAP_COSTS.freeSingleSwapsPerTurn} free swap
              </strong>{' '}
              each turn (extra swaps cost {VAULT_SWAP_COSTS.paidSingleSwapKeys}{' '}
              Key; re-dealing all costs{' '}
              {VAULT_SWAP_COSTS.redealWithFreeSwapKeys}–
              {VAULT_SWAP_COSTS.redealWithoutFreeSwapKeys} Keys).
            </p>
          </div>
        </section>

        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#C2592B] to-[#FB923C]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[var(--theme-copper-text)] shrink-0" />
              <span>2. Save Your Keys</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              After each card, you earn Hold Keys and draw from the bag. Keep
              going to grow a bigger pile, or hit{' '}
              <strong className="text-[var(--theme-text)]">Bank</strong> to lock
              your Keys away so they are safe. Saving{' '}
              <strong className="text-[var(--theme-copper-text)]">
                {BIG_HAUL_THRESHOLD} or more Keys at once
              </strong>{' '}
              gives you +{BIG_HAUL_BONUS_KEYS} extra Keys!
            </p>
          </div>
        </section>

        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#9E1F32] to-[#FB7185]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[var(--theme-rose-text)] shrink-0" />
              <span>3. Watch Out for Alarms &amp; Traps</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              If you pull{' '}
              <strong className="text-[var(--theme-rose-text)]">2 Alarms</strong>{' '}
              in a row, you bust and lose your Hold Keys. Your banked Keys stay
              safe! If you get a{' '}
              <strong className="text-[var(--theme-rose-text)]">Trap</strong>,
              you must follow it on your next card—and you get bonus Keys when
              you finish it.
            </p>
          </div>
        </section>

        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--theme-sky-text)] shrink-0" />
              <span>4. Open Gates &amp; Win</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              When you reach a Room Gate, spend Keys to open the next room.
              Special spaces on the map give bonuses or surprises. Race to the
              Inner Vault at the end! At the finish, only banked and spent Keys
              count. Unbanked Keys are worth 0. The player with the highest
              score wins their favor!
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--theme-copper-text)] shrink-0" />
          <span>Your Rules &amp; Comfort Come First</span>
        </h2>
        <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
          Every card matches what both players say is okay, the items you have,
          and what you are wearing right now. The game also remembers active
          things like blindfolds, diapers, pacifiers, or ties. If a player is
          tied up, they skip their next turn and earn +{RESTRAINT_SKIP_PATIENCE_KEY}{' '}
          extra Key, then get untied after. If a pacifier is in, a pop-up lets
          you know and the next card keeps that player quiet. You can swap or
          pass any card with no penalty, and change your settings anytime.
        </p>
      </section>
    </main>
  );
};
