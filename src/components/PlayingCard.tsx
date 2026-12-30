import React from 'react';
import { Flame, History, KeyRound, ShieldCheck } from 'lucide-react';
import {
  ActionCard,
  PartnerPacingPreferences,
  PartnerProfile,
  PartnerScaleSettings,
  PartnerSceneState,
  VaultTurnChoice,
} from '../types/game';
import { CATEGORY_VISUALS } from '../utils/cardArt';
import { formatDuration, getCategoryLabel } from '../utils/engine';
import {
  applyPacingTailoringToPrompt,
  applySceneStateToPrompt,
  personalizePrompt,
} from '../utils/personalize';
import { CategoryArtwork } from './CategoryArtwork';

interface PlayingCardProps {
  card: ActionCard;
  leadPartner: PartnerProfile;
  receiverPartner: PartnerProfile;
  receiverScales?: PartnerScaleSettings;
  leadPacing?: PartnerPacingPreferences;
  recPacing?: PartnerPacingPreferences;
  availableItems?: Record<string, boolean>;
  variant?: 'hand' | 'active' | 'compact' | 'row';
  choiceMeta?: Pick<
    VaultTurnChoice,
    | 'role'
    | 'roleLabel'
    | 'roleHint'
    | 'previouslyShown'
    | 'slotDeltaBadge'
    | 'extraAlarmRisk'
  > | null;
  recSceneState?: PartnerSceneState;
  leadSceneState?: PartnerSceneState;
  compatibilityHint?: string | null;
  comfortConflictHint?: string | null;
  onSelect?: () => void;
  onSecondaryAction?: () => void;
  secondaryLabel?: string;
  secondaryDisabled?: boolean;
  primaryLabel?: string;
  disabled?: boolean;
  dealIndex?: number;
}

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  leadPartner,
  receiverPartner,
  receiverScales,
  leadPacing,
  recPacing,
  availableItems,
  variant = 'hand',
  choiceMeta,
  recSceneState,
  leadSceneState,
  compatibilityHint,
  comfortConflictHint,
  onSelect,
  onSecondaryAction,
  secondaryLabel,
  secondaryDisabled = false,
  primaryLabel,
  disabled = false,
  dealIndex = 0,
}) => {
  const isCompact = variant === 'compact';
  const isRow = variant === 'row';
  const renderedPrompt = applyPacingTailoringToPrompt({
    text: applySceneStateToPrompt(
      personalizePrompt(card.prompt, leadPartner, receiverPartner, receiverScales),
      card,
      receiverPartner,
      recSceneState,
      leadPartner,
      leadSceneState
    ),
    card,
    lead: leadPartner,
    receiver: receiverPartner,
    leadPacing,
    recPacing,
    availableItems,
  });

  const isRoomMatch = choiceMeta?.role === 'room_match';
  const isSafeStep = choiceMeta?.role === 'safe_step';
  const catTheme = CATEGORY_VISUALS[card.category];

  const outerFrame = isRoomMatch
    ? 'ring-2 ring-[#F4C653] shadow-[0_14px_30px_-12px_rgba(244,198,83,0.45)]'
    : isSafeStep
    ? 'ring-2 ring-[#FB923C]/85 shadow-[0_14px_30px_-12px_rgba(234,88,12,0.34)]'
    : choiceMeta
    ? 'ring-2 ring-[#FB7185]/85 shadow-[0_14px_30px_-12px_rgba(225,29,72,0.35)]'
    : 'border border-[#E5D5BA] shadow-[0_18px_36px_-14px_rgba(0,0,0,0.65)]';

  const roleTextColor = isRoomMatch
    ? 'text-[#FDE68A]'
    : isSafeStep
    ? 'text-[#FED7AA]'
    : 'text-[#FECDD3]';

  const rowRoleBadge = isRoomMatch
    ? 'bg-[#B47D1E]/15 text-[#85540A] border-[#D99B26]/50'
    : isSafeStep
    ? 'bg-[#C2592B]/15 text-[#9A3412] border-[#EA580C]/45'
    : 'bg-[#BE2542]/15 text-[#9F1239] border-[#E13B57]/45';

  const RoleIcon = isRoomMatch
    ? KeyRound
    : isSafeStep
    ? ShieldCheck
    : Flame;

  if (isRow) {
    const canOpenCard = Boolean(onSelect && !disabled);
    return (
      <article
        style={{ animationDelay: `${dealIndex * 50}ms` }}
        role={onSelect ? 'button' : undefined}
        tabIndex={canOpenCard ? 0 : undefined}
        aria-disabled={onSelect ? Boolean(disabled) : undefined}
        onClick={canOpenCard ? onSelect : undefined}
        onKeyDown={
          canOpenCard
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect?.();
                }
              }
            : undefined
        }
        className={`vault-card-enter relative flex flex-row items-stretch rounded-xl overflow-hidden velvet-card-stock text-[#1A161D] transition-transform duration-150 ${outerFrame} ${
          canOpenCard
            ? 'cursor-pointer hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4C653]'
            : disabled
            ? 'opacity-80 cursor-not-allowed'
            : ''
        }`}
      >
        {/* Left Category-Specific Artwork Thumbnail */}
        <div className="relative w-20 sm:w-28 min-h-[92px] shrink-0 overflow-hidden bg-[#261318]">
          <CategoryArtwork
            category={card.category}
            compact
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 p-1.5 text-[10px] font-semibold text-white leading-tight">
            <div className="truncate">{getCategoryLabel(card.category)}</div>
            <div className="font-mono-tabular text-[#FDE68A]">
              Tier {card.intensity} · {formatDuration(card.durationSec)}
            </div>
          </div>
        </div>

        {/* Slim Vertical Accent Bar */}
        <div
          className={`w-1 shrink-0 bg-gradient-to-b ${catTheme.ribbonBg}`}
          aria-hidden="true"
        />

        {/* Center Content */}
        <div className="flex-1 min-w-0 p-2.5 sm:p-3 flex flex-col justify-between gap-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h3 className="font-display text-sm sm:text-[15px] font-semibold text-[#17131A] leading-tight truncate">
              {card.title}
            </h3>
            <div className="flex items-center gap-1.5 shrink-0">
              {choiceMeta?.previouslyShown && (
                <span
                  title="This prompt appeared earlier in this session"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#7C6F80]/40 bg-[#EFE8DC] text-[#5B4F5E] text-[10px] font-semibold whitespace-nowrap shrink-0"
                >
                  <History className="w-3 h-3 shrink-0" />
                  <span>Previously Shown</span>
                </span>
              )}
              {choiceMeta && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap shrink-0 ${rowRoleBadge}`}
                >
                  <RoleIcon className="w-3 h-3 shrink-0" />
                  <span>{choiceMeta.roleLabel}</span>
                </span>
              )}
            </div>
          </div>

          {choiceMeta?.slotDeltaBadge && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-mono-tabular font-bold whitespace-nowrap ${
                  isRoomMatch
                    ? 'bg-[#FFF6DA] text-[#7A4D05] border-[#D99B26]/55'
                    : isSafeStep
                    ? 'bg-[#FFF0E6] text-[#9A3412] border-[#EA580C]/45'
                    : 'bg-[#FFE4E6] text-[#9F1239] border-[#E11D48]/50'
                }`}
              >
                {choiceMeta.slotDeltaBadge}
              </span>
            </div>
          )}

          <p className="text-xs text-[#2C242E] leading-snug line-clamp-2 sm:line-clamp-3">
            {renderedPrompt}
          </p>

          {(comfortConflictHint || compatibilityHint) && (
            <div className="text-[10px] leading-tight truncate">
              {comfortConflictHint ? (
                <span className="font-semibold text-[#9F1239]">
                  Boundary: {comfortConflictHint}
                </span>
              ) : (
                <span className="font-semibold text-[#9F1239]">
                  Scene conflict: {compatibilityHint}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Right Compact Action Column (Swap Only — Entire Card Opens) */}
        {(onSecondaryAction || (disabled && primaryLabel)) && (
          <div
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="w-24 sm:w-28 shrink-0 p-2 border-l border-[#E5D8C3] bg-[#F7EFE2] flex flex-col justify-center gap-1.5"
          >
            {disabled && primaryLabel && (
              <div className="text-center text-[10px] font-bold text-[#9F1239] leading-tight">
                {primaryLabel}
              </div>
            )}
            {onSecondaryAction && secondaryLabel && (
              <button
                type="button"
                disabled={secondaryDisabled}
                onClick={(e) => {
                  e.stopPropagation();
                  onSecondaryAction();
                }}
                className={`w-full py-2 px-2 rounded-lg text-[10px] font-semibold border transition-colors whitespace-nowrap ${
                  secondaryDisabled
                    ? 'border-[#DFD4C4] text-[#9E949E] bg-[#EFE8DC] cursor-not-allowed'
                    : 'border-[#D4C4AC] text-[#4C4350] hover:bg-[#EAE0CE]'
                }`}
              >
                {secondaryLabel}
              </button>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <article
      style={
        variant === 'hand'
          ? { animationDelay: `${dealIndex * 60}ms` }
          : undefined
      }
      className={`vault-card-enter relative flex flex-col justify-between rounded-2xl overflow-hidden velvet-card-stock text-[#1A161D] transition-transform duration-200 ${outerFrame} ${
        variant === 'hand' && !disabled
          ? 'hover:-translate-y-2 cursor-pointer'
          : ''
      }`}
    >
      {/* Top Illustrated Category Artwork Window */}
      <div
        className={`relative w-full overflow-hidden bg-[#261318] shrink-0 ${
          variant === 'active'
            ? 'h-28 sm:h-32'
            : isCompact
            ? 'h-20'
            : 'h-24'
        }`}
      >
        <CategoryArtwork category={card.category} className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />

        {/* Role & Category Metadata Overlay inside Scrim */}
        <div className="absolute inset-x-0 bottom-0 px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] text-white">
          <span className="truncate font-semibold drop-shadow-sm">
            {getCategoryLabel(card.category)} · Tier {card.intensity} ·{' '}
            <span className="font-mono-tabular">
              {formatDuration(card.durationSec)}
            </span>
          </span>
          {choiceMeta && (
            <span
              className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 drop-shadow-sm ${roleTextColor}`}
            >
              <RoleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{choiceMeta.roleLabel}</span>
            </span>
          )}
        </div>
      </div>

      {/* Vivid Category Accent Ribbon */}
      <div
        className={`h-1 w-full bg-gradient-to-r ${catTheme.ribbonBg}`}
        aria-hidden="true"
      />

      {/* Card Body */}
      <div
        className={`flex-1 flex flex-col justify-between ${
          isCompact ? 'p-3.5' : 'p-3.5 sm:p-4'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
            <h3
              className={`font-display font-semibold text-[#17131A] leading-snug text-balance ${
                variant === 'active'
                  ? 'text-xl sm:text-2xl'
                  : isCompact
                  ? 'text-base'
                  : 'text-lg'
              }`}
            >
              {card.title}
            </h3>
            {choiceMeta?.previouslyShown && (
              <span
                title="This prompt appeared earlier in this session"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#7C6F80]/40 bg-[#EFE8DC] text-[#5B4F5E] text-[10px] font-semibold whitespace-nowrap shrink-0 mt-0.5"
              >
                <History className="w-3 h-3 shrink-0" />
                <span>Previously Shown</span>
              </span>
            )}
          </div>

          {choiceMeta?.slotDeltaBadge && (
            <div className="mb-1.5">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-mono-tabular font-bold whitespace-nowrap ${
                  isRoomMatch
                    ? 'bg-[#FFF6DA] text-[#7A4D05] border-[#D99B26]/55'
                    : isSafeStep
                    ? 'bg-[#FFF0E6] text-[#9A3412] border-[#EA580C]/45'
                    : 'bg-[#FFE4E6] text-[#9F1239] border-[#E11D48]/50'
                }`}
              >
                {choiceMeta.slotDeltaBadge}
              </span>
            </div>
          )}

          <p
            className={`text-[11px] font-semibold tracking-wide mb-2 ${catTheme.labelColor}`}
          >
            {card.tags.join(' · ')}
          </p>

          <p
            className={`text-[#2C242E] leading-relaxed ${
              variant === 'active'
                ? 'text-sm sm:text-base mb-3'
                : isCompact
                ? 'text-xs line-clamp-3 mb-2.5'
                : 'text-[13px] mb-2.5'
            }`}
          >
            {renderedPrompt}
          </p>

          {comfortConflictHint && !isCompact && (
            <div className="rounded-lg p-2 mb-2 text-[11px] leading-snug border border-[#E11D48]/40 bg-[#FFE4E6] text-[#9F1239]">
              Boundary notice: {comfortConflictHint} — swap card or lead.
            </div>
          )}

          {compatibilityHint && !isCompact && (
            <div className="rounded-lg p-2 mb-2 text-[11px] leading-snug border border-[#E11D48]/40 bg-[#FFE4E6] text-[#9F1239]">
              Scene conflict: {compatibilityHint} — swap card or release tag.
            </div>
          )}
        </div>

        {/* Footer Action Buttons */}
        <div className="pt-2.5 border-t border-[#E5D8C3] flex flex-col gap-2">
          {(onSelect || onSecondaryAction) && (
            <div className="flex items-center gap-2 pt-0.5">
              {onSelect && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onSelect}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shadow-sm ${
                    disabled
                      ? 'bg-[#E2D8C8] text-[#7D7480] cursor-not-allowed'
                      : isRoomMatch
                      ? 'bg-gradient-to-r from-[#B47D1E] to-[#D99B26] hover:from-[#9A6814] hover:to-[#C08519] text-white'
                      : isSafeStep
                      ? 'bg-gradient-to-r from-[#C2592B] to-[#DE743D] hover:from-[#A84A21] hover:to-[#C86428] text-white'
                      : 'bg-gradient-to-r from-[#BE2542] to-[#E13B57] hover:from-[#9E1C35] hover:to-[#C72B46] text-white'
                  }`}
                >
                  {primaryLabel || 'Choose This Card'}
                </button>
              )}
              {onSecondaryAction && secondaryLabel && (
                <button
                  type="button"
                  disabled={secondaryDisabled}
                  onClick={onSecondaryAction}
                  className={`py-2.5 px-3.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    secondaryDisabled
                      ? 'border-[#DFD4C4] text-[#9E949E] bg-[#F2ECE1] cursor-not-allowed'
                      : 'border-[#D4C4AC] text-[#4C4350] hover:bg-[#EFE4D3]'
                  }`}
                >
                  {secondaryLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
