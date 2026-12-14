import React, { useMemo, useState } from 'react';
import {
  Dices,
  Flame,
  KeyRound,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  BoardConfig,
  BoardLayoutStyle,
  BoardSpecialTileKind,
  PartnerProfile,
  SessionLimits,
  SessionPace,
} from '../types/game';
import {
  buildVaultMap,
  createDefaultBoardConfig,
  getBoardLayoutOptions,
  getBoardLayoutSpec,
  PACE_LOCK_TARGETS,
  PAWN_COLOR_OPTIONS,
  PAWN_ICON_OPTIONS,
  randomizeBoardSpecialTiles,
  sanitizeBoardConfig,
  SPECIAL_TILE_CYCLE,
  SPECIAL_TILE_META,
} from '../utils/vault';
import { GameBoardView } from './GameBoardView';
import { PawnPiece } from './PawnPiece';

interface BoardSetupPanelProps {
  partnerA: PartnerProfile;
  partnerB: PartnerProfile;
  pace: SessionPace;
  limits: SessionLimits;
  onChangeBoard: (nextBoard: BoardConfig) => void;
}

type BrushMode = 'cycle' | BoardSpecialTileKind;

export const BoardSetupPanel: React.FC<BoardSetupPanelProps> = ({
  partnerA,
  partnerB,
  pace,
  limits,
  onChangeBoard,
}) => {
  const board = sanitizeBoardConfig(limits.boardConfig, limits);
  const [brush, setBrush] = useState<BrushMode>('cycle');

  const lockTargets = PACE_LOCK_TARGETS[pace];
  const spec = getBoardLayoutSpec(board.layout, pace);
  const layoutOptions = getBoardLayoutOptions(pace);

  const previewNodes = useMemo(
    () => buildVaultMap({ ...limits, boardConfig: board }, pace),
    [limits, board, pace]
  );

  const nameA = partnerA.name.trim() || 'Partner A';
  const nameB = partnerB.name.trim() || 'Partner B';

  const setLayout = (layout: BoardLayoutStyle) => {
    onChangeBoard({ ...board, layout });
  };

  const handleSpaceClick = (roomId: string, space: number) => {
    const slot = board.rooms[roomId];
    if (!slot) return;
    const current = slot.specialTiles[space] ?? 'none';
    let nextKind: BoardSpecialTileKind;
    if (brush === 'cycle') {
      const idx = SPECIAL_TILE_CYCLE.indexOf(current);
      nextKind = SPECIAL_TILE_CYCLE[(idx + 1) % SPECIAL_TILE_CYCLE.length];
    } else {
      nextKind = current === brush ? 'none' : brush;
    }

    onChangeBoard({
      ...board,
      rooms: {
        ...board.rooms,
        [roomId]: {
          ...slot,
          specialTiles: {
            ...slot.specialTiles,
            [space]: nextKind,
          },
        },
      },
    });
  };

  const gateStages = [
    { stage: 1, label: 'Room 1 · Entrance', toll: lockTargets[0] },
    { stage: 2, label: 'Room 2 · Escalation', toll: lockTargets[1] },
    { stage: 3, label: 'Room 3 · Peak Desire', toll: lockTargets[2] },
    { stage: 4, label: 'Room 4 · Inner Vault', toll: lockTargets[3] },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Quick Randomizers */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
            Build Your Game Board &amp; Pawns
          </h2>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1">
            Pick between three distinct illustrated boards scaled by your Session Pace ({spec.spacesLabel} currently),
            customize each partner&apos;s piece, and stamp sensual tiles directly onto the map.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeBoard(randomizeBoardSpecialTiles(board))}
            className="px-3 py-2 rounded-xl bg-[var(--theme-card-active-bg)] border border-[#FB923C]/60 hover:border-[#FB923C] text-xs font-semibold text-[var(--theme-copper-text)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" />
            Shuffle Tiles
          </button>
          <button
            type="button"
            onClick={() => onChangeBoard(createDefaultBoardConfig(limits))}
            className="px-3 py-2 rounded-xl bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] text-xs font-medium text-[var(--theme-text-muted)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Board
          </button>
        </div>
      </div>

      {/* 1. Distinct Illustrated Board Layout Picker */}
      <div>
        <div className="text-xs font-semibold text-[var(--theme-accent-text)] mb-2.5 flex items-center gap-1.5">
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>1. Choose Board Map &amp; Space Count</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {layoutOptions.map((opt) => {
            const active = board.layout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLayout(opt.id)}
                className={`group relative text-left rounded-2xl overflow-hidden border-2 transition-all flex items-stretch min-h-[112px] ${
                  active
                    ? 'border-[#F4C653] ring-2 ring-[#F4C653]/45 shadow-xl'
                    : 'border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] opacity-90 hover:opacity-100'
                }`}
              >
                <div className="w-24 shrink-0 relative overflow-hidden bg-[#140A0E]">
                  <img
                    src={opt.mapImage}
                    alt={opt.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/35" />
                </div>
                <div
                  className={`flex-1 p-3.5 flex flex-col justify-between ${
                    active
                      ? 'bg-[var(--theme-card-active-bg)]'
                      : 'bg-[var(--theme-card-bg)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display text-sm font-semibold text-[var(--theme-heading)]">
                        {opt.label}
                      </span>
                      <span className="font-mono-tabular text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--theme-input-bg)] border border-[var(--theme-border-strong)] text-[var(--theme-gold-text)] whitespace-nowrap shrink-0">
                        {opt.spacesLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--theme-text-muted)] leading-snug">
                      {opt.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Partner Pawn Customizer */}
      <div>
        <div className="text-xs font-semibold text-[var(--theme-accent-text)] mb-2.5">
          2. Customize Partner Pawns
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              key: 'pawnA' as const,
              name: nameA,
              pawn: board.pawnA,
              accent: 'border-[#60A5FA]/55',
              labelColor: 'text-[var(--theme-sky-text)]',
            },
            {
              key: 'pawnB' as const,
              name: nameB,
              pawn: board.pawnB,
              accent: 'border-[#F472B6]/55',
              labelColor: 'text-[var(--theme-pink-text)]',
            },
          ].map((p) => (
            <div
              key={p.key}
              className={`rounded-xl felt-inset border ${p.accent} p-4 flex flex-col gap-3`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className={`text-xs font-semibold ${p.labelColor}`}>
                    {p.name}&apos;s Board Piece
                  </div>
                  <div className="text-[11px] text-[var(--theme-text-muted)]">
                    Pick token icon and enamel color
                  </div>
                </div>
                <PawnPiece
                  icon={p.pawn.icon}
                  color={p.pawn.color}
                  size="lg"
                  active
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PAWN_ICON_OPTIONS.map((ic) => {
                  const active = p.pawn.icon === ic.id;
                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() =>
                        onChangeBoard({
                          ...board,
                          [p.key]: { ...p.pawn, icon: ic.id },
                        })
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        active
                          ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-gold-text)]'
                          : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
                      }`}
                    >
                      {ic.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {PAWN_COLOR_OPTIONS.map((col) => {
                  const active = p.pawn.color === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      aria-label={`${p.name} ${col.label} pawn color`}
                      title={col.label}
                      onClick={() =>
                        onChangeBoard({
                          ...board,
                          [p.key]: { ...p.pawn, color: col.id },
                        })
                      }
                      className={`w-7 h-7 rounded-full ${col.bgClass} border-2 transition-transform ${
                        active
                          ? 'border-white scale-110 ring-2 ring-[#F4C653]'
                          : 'border-white/40 opacity-85 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Tile Brush Palette */}
      <div className="rounded-xl felt-inset border border-[var(--theme-border-strong)] p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--theme-accent-text)]">
            3. Tile Painter — Pick a Sensual Tile &amp; Click Stepping Stones on the Map
          </span>
          <span className="text-[11px] text-[var(--theme-text-muted)]">
            {brush === 'cycle'
              ? 'Tap spaces on the map to cycle through tiles'
              : `Painting: ${SPECIAL_TILE_META[brush].label}`}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBrush('cycle')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              brush === 'cycle'
                ? 'bg-[var(--theme-card-active-bg)] border-[#F4C653] text-[var(--theme-gold-text)]'
                : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-border-strong)]'
            }`}
          >
            Tap to Cycle
          </button>
          {SPECIAL_TILE_CYCLE.map((kind) => {
            const meta = SPECIAL_TILE_META[kind];
            const active = brush === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setBrush(kind)}
                title={meta.description}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                  active
                    ? `${meta.tileBg} border-[#F4C653] ring-1 ring-[#F4C653] text-[#FDF8F0]`
                    : `${meta.tileBg} ${meta.tileBorder} text-[#EFE0D4] opacity-85 hover:opacity-100`
                }`}
              >
                {meta.imageSrc ? (
                  <img
                    src={meta.imageSrc}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded object-cover shrink-0"
                  />
                ) : kind === 'swap_fountain' ? (
                  <RefreshCw className="w-3.5 h-3.5 text-[#BAE6FD] shrink-0" />
                ) : kind === 'spark' ? (
                  <Flame className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#C2A699] shrink-0" />
                )}
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Live Interactive 2D Illustrated Board Preview & Gate Tolls */}
      <div>
        <div className="text-xs font-semibold text-[var(--theme-accent-text)] mb-1.5">
          4. Live Board Preview &amp; Gate Tolls
        </div>
        <p className="text-[11px] text-[var(--theme-text-muted)] mb-3">
          Room match categories are now configured per partner inside {nameA}&apos;s and {nameB}&apos;s Comfort &amp; Boundaries tabs so each player keeps their own room lineup.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
          {gateStages.map((item) => (
            <div
              key={item.stage}
              className="rounded-xl border border-[var(--theme-border-strong)] bg-[var(--theme-card-bg)] px-3 py-2.5 flex flex-col gap-0.5 shadow-sm"
            >
              <div className="text-xs font-semibold text-[var(--theme-accent-text)] truncate">
                {item.label}
              </div>
              <div className="font-mono-tabular text-[11px] text-[var(--theme-text)] inline-flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-[var(--theme-gold-text)] shrink-0" />
                Gate Toll: {item.toll} Keys
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto rounded-2xl game-board-panel border-2 border-[var(--theme-border-strong)] p-3.5 sm:p-4">
          <GameBoardView
            previewBoard={board}
            previewNodes={previewNodes}
            previewPartners={[partnerA, partnerB]}
            pace={pace}
            onEditSpace={handleSpaceClick}
          />
          <p className="text-[11px] text-[var(--theme-text-muted)] text-center mt-2">
            Click any numbered or illustrated stepping stone on the {spec.label} map to paint tiles.
          </p>
        </div>
      </div>
    </div>
  );
};
