import React from 'react';
import {
  ArrowLeft,
  Check,
  Compass,
  Palette,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ColorThemeId } from '../types/game';
import { COLOR_THEMES } from '../utils/theme';

interface SettingsViewProps {
  colorTheme: ColorThemeId;
  soundEnabled: boolean;
  onSelectTheme: (theme: ColorThemeId) => void;
  onToggleSound: () => void;
  onReplayTutorial?: () => void;
  onBack: () => void;
  backLabel: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  colorTheme,
  soundEnabled,
  onSelectTheme,
  onToggleSound,
  onReplayTutorial,
  onBack,
  backLabel,
}) => {
  return (
    <main className="w-full max-w-[960px] mx-auto px-4 sm:px-6 py-7 sm:py-10 flex flex-col gap-6 sm:gap-7">
      {/* Header Card */}
      <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--theme-accent-text)] mb-1">
            Preferences &amp; Tabletop Mood
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--theme-heading)] mb-1.5">
            Settings
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] max-w-[54ch]">
            Choose your preferred color palette and toggle tabletop sound
            effects. Changes apply immediately and stay saved on this device.
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D99B26] to-[#F4C653] hover:from-[#C08519] hover:to-[#E5B842] text-xs font-bold text-[#231412] transition-all shadow-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </button>
      </section>

      {/* Color Scheme Selector */}
      <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] p-5 sm:p-7 flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl felt-inset border border-[var(--theme-border-strong)] flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5 text-[var(--theme-accent-text)]" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--theme-heading)]">
              Color Scheme
            </h2>
            <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-0.5">
              Pick the mood and contrast that fits tonight&apos;s session best.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLOR_THEMES.map((theme) => {
            const active = colorTheme === theme.id;
            const previewBodyHex = theme.isDark
              ? '#EAD4C6'
              : theme.id === 'blush_plum'
              ? '#5C284D'
              : '#622639';
            const previewBorderHex = theme.isDark
              ? 'rgba(255, 155, 113, 0.35)'
              : theme.id === 'blush_plum'
              ? 'rgba(59, 22, 50, 0.18)'
              : 'rgba(158, 25, 70, 0.22)';

            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTheme(theme.id)}
                className={`text-left rounded-2xl border-2 p-4 flex flex-col justify-between gap-4 transition-all ${
                  active
                    ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] ring-2 ring-[#F4C653]/45 shadow-lg'
                    : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] hover:border-[var(--theme-border-strong)]'
                }`}
              >
                <div className="flex flex-col gap-3">
                  {/* Live Miniature Palette Preview */}
                  <div
                    style={{
                      backgroundColor: theme.backgroundHex,
                      borderColor: previewBorderHex,
                    }}
                    className="rounded-xl border p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: theme.headingHex }}
                        className="font-display text-sm font-semibold leading-tight"
                      >
                        The Velvet Vault
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          style={{ backgroundColor: theme.backgroundHex }}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          aria-hidden="true"
                        />
                        <span
                          style={{ backgroundColor: theme.headingHex }}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                    <div
                      style={{
                        backgroundColor: theme.surfaceHex,
                        borderColor: previewBorderHex,
                      }}
                      className="rounded-lg border px-2.5 py-2"
                    >
                      <div
                        style={{ color: theme.headingHex }}
                        className="text-xs font-semibold"
                      >
                        {theme.name}
                      </div>
                      <div
                        style={{ color: previewBodyHex }}
                        className="text-[11px] leading-snug mt-0.5"
                      >
                        {theme.modeLabel} Theme
                      </div>
                    </div>
                  </div>

                  {/* Theme Heading */}
                  <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--theme-heading)] leading-snug">
                    {theme.tagline}
                  </h3>
                </div>

                {/* Selection Status */}
                <div className="pt-2.5 border-t border-[var(--theme-divider)] flex items-center justify-between text-xs font-semibold">
                  <span className="text-[11px] text-[var(--theme-text-soft)]">
                    {theme.modeLabel}
                  </span>
                  {active ? (
                    <span className="inline-flex items-center gap-1 text-[var(--theme-heading)]">
                      <Check className="w-4 h-4 text-[#D99B26] shrink-0" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="text-[var(--theme-text-muted)]">
                      Select
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sound On / Off Section */}
      <section className="rounded-2xl game-board-panel border-2 border-[var(--theme-border)] p-5 sm:p-7 flex flex-col gap-4">
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--theme-heading)]">
          Audio &amp; Sound Effects
        </h2>

        <div className="rounded-xl felt-inset border border-[var(--theme-border)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] flex items-center justify-center shrink-0">
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[var(--theme-accent-text)]" />
              ) : (
                <VolumeX className="w-5 h-5 text-[var(--theme-text-soft)]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--theme-text)]">
                Tabletop Sound Cues{' '}
                <span className="text-xs font-mono-tabular text-[var(--theme-accent-text)] ml-1">
                  ({soundEnabled ? 'On' : 'Off'})
                </span>
              </div>
              <p className="text-xs text-[var(--theme-text-muted)] mt-0.5 leading-relaxed">
                Play subtle audio cues when dealing cards, rolling the movement
                die, drawing tokens, finishing timers, and unlocking the Inner
                Vault.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Toggle sound effects"
            onClick={onToggleSound}
            className="inline-flex items-center gap-3 self-start sm:self-center shrink-0 px-3.5 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] transition-colors"
          >
            <div
              className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                soundEnabled ? 'bg-[#D99B26]' : 'bg-[var(--theme-border-strong)]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
            <span className="text-xs font-semibold text-[var(--theme-text)] whitespace-nowrap min-w-[3.2rem] text-left">
              {soundEnabled ? 'Sound On' : 'Sound Off'}
            </span>
          </button>
        </div>

        {onReplayTutorial && (
          <div className="pt-5 border-t border-[var(--theme-divider)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl felt-inset border border-[var(--theme-border-strong)] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-[var(--theme-gold-text)]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[var(--theme-heading)]">
                  Interactive Tutorial
                </div>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5 leading-relaxed">
                  Restart the guided pop-ups for Setup, Wagers, and the Vault
                  Table, and reset first-time special board space tips.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onReplayTutorial}
              className="px-4 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-xs font-semibold text-[var(--theme-gold-text)] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              Replay Tutorial
            </button>
          </div>
        )}
      </section>
    </main>
  );
};
