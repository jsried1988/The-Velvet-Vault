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
  FIRST_TO_FINISH_BONUS,
  RESTRAINT_SKIP_PATIENCE_KEY,
  SECOND_TO_FINISH_BONUS,
} from '../utils/vault';

interface RulesViewProps {
  onBack: () => void;
  backLabel: string;
}

export const RulesView: React.FC<RulesViewProps> = ({ onBack, backLabel }) => {
  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-7">
      {/* Illustrated Tabletop Header */}
      <section className="relative rounded-2xl overflow-hidden game-board-panel border-2 border-[var(--theme-border-strong)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xl">
        <img
          src="/src/assets/images/velvet_token_pouch_1795709234606.jpg"
          alt="Velvet token pouch with gold coins and keys on a warm tabletop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-panel-from)]/94 via-[var(--theme-panel-mid)]/88 to-[var(--theme-panel-to)]/86 pointer-events-none" />

        <div className="relative z-10">
          <p className="text-xs font-semibold text-[var(--theme-accent-text)] mb-1">
            Tabletop Field Guide
          </p>
          <h1 className="font-display text-3xl font-semibold text-[var(--theme-heading)] mb-1.5">
            How The Velvet Vault Plays
          </h1>
          <p className="text-sm text-[var(--theme-text-muted)] max-w-[54ch]">
            A competitive race across 4 locked boudoir rooms on 16-, 28-, or
            52-step routes scaled by Session Pace—take higher-tier cards to
            move faster, bank Keys, and unlock the Finale first.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="relative z-10 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          {backLabel}
        </button>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#B47D1E] to-[#F4C653]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[var(--theme-gold-text)] shrink-0" />
              <span>01. Higher-Tier Cards Advance Faster</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              Each turn deals 3 cards trading difficulty for progress and Keys:
              Steady Step (gentler tier, steady 1–2 Spaces, Alarm-free),
              Player Match (matches the receiving partner&apos;s preferred category for 1–5 Spaces &amp; +2 Hold Keys), and{' '}
              <strong className="text-[var(--theme-accent-text)]">Bold Challenge</strong>{' '}
              (demanding higher-tier pace, up to 2–6 Spaces &amp; extra Hold Keys).
              You get <strong className="text-[var(--theme-text)]">1 Free Card Swap</strong>{' '}
              each turn; extra swaps cost Keys.
            </p>
          </div>
        </section>

        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#C2592B] to-[#FB923C]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[var(--theme-copper-text)] shrink-0" />
              <span>02. Bank Personal Keys &amp; Push Your Luck</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              Partners alternate turns back and forth. Each partner keeps their
              own safe Key purse plus their live Hold Pot &amp; Streak across
              turns—Bank to lock Keys in safely, or keep your Hold Pot &amp;
              Streak warm to grow +1 / +1 / +2 / +3 bonuses on your next turn.
              Banking a{' '}
              <strong className="text-[var(--theme-copper-text)]">
                Big Haul ({BIG_HAUL_THRESHOLD}+ Pot Keys)
              </strong>{' '}
              adds +{BIG_HAUL_BONUS_KEYS} Bonus Keys cleanly with zero Alarm added.
            </p>
          </div>
        </section>

        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#9E1F32] to-[#FB7185]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[var(--theme-rose-text)] shrink-0" />
              <span>03. Required Traps &amp; Room Gates</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              Traps drawn from the pouch or board tiles are{' '}
              <strong className="text-[var(--theme-rose-text)]">required</strong> on your next
              card and award Bonus Hold Keys when confirmed (vision prompts are
              filtered out while blindfolded). Reach a Gate and{' '}
              <strong className="text-[var(--theme-gold-text)]">
                spend your Personal or Hold Keys
              </strong>{' '}
              to unlock the next room—remaining Hold Keys and your active Streak
              carry safely across the gate until you choose to Bank or hit 2
              Alarms and Bust!
            </p>
          </div>
        </section>

        <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8]" />
          <div className="p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--theme-sky-text)] shrink-0" />
              <span>04. Sensual Board Tiles &amp; Combined Victory</span>
            </h2>
            <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
              Choose between the Serpentine Estate, Twin-Wing Manor, or Grand
              Spiral Sanctum (16 steps on Quick, 28 on Standard, or 52 on
              Extended). Stepping stones trigger Elixir Key Caches, Rose
              Blindfold Havens, Silk Cuffs
              Traps, Desire Fountains, and Passion Leaps. Unlocking the Final
              Vault awards{' '}
              <strong className="text-[var(--theme-gold-text)]">
                +{FIRST_TO_FINISH_BONUS} Finish Bonus
              </strong>{' '}
              (plus +{SECOND_TO_FINISH_BONUS} if the second partner also reaches
              the Final Gate)—added to each partner&apos;s{' '}
              <strong className="text-[var(--theme-copper-text)]">
                Banked &amp; Gate-Used Keys
              </strong>{' '}
              (+1 pt each, plus any unbanked Hold Keys if unbusted) to crown
              the overall winner!
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--theme-heading)] mb-2 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--theme-copper-text)] shrink-0" />
          <span>Zero-Penalty Consent &amp; Scene Memory</span>
        </h2>
        <p className="text-sm text-[var(--theme-text-muted)] leading-relaxed">
          Every card honors each partner&apos;s individual comfort profile,
          available items, clothing layers, and active Scene Memory
          (restraints, blindfolds, diapers). When a partner has active limb
          restraints, their Lead turn is skipped (+{RESTRAINT_SKIP_PATIENCE_KEY} Patience Key
          awarded) so the other partner plays the next prompt—then restraints
          automatically untie upon completion. Trailing partners also receive
          modest catch-up boosts when falling behind on rooms, position, or
          Keys. You can deal 3 fresh cards or pass an active card anytime with
          zero penalty, or adjust Limits &amp; Gear mid-session.
        </p>
      </section>
    </main>
  );
};
