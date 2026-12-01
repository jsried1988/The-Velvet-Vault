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
import { MAIN_CATEGORIES } from '../data/cards';
import {
  BoardConfig,
  BoardLayoutStyle,
  BoardSpecialTileKind,
  CategoryId,
  PartnerProfile,
  SessionLimits,
  SessionPace,
  WarmUpCurve,
} from '../types/game';
import {
  buildVaultMap,
  createDefaultBoardConfig,
  getBoardLayoutOptions,
  getBoardLayoutSpec,
  getRoomSpaceCounts,
  getWarmUpCurve,
  PACE_LOCK_TARGETS,
  PAWN_COLOR_OPTIONS,
  PAWN_ICON_OPTIONS,
  randomizeBoardSpecialTiles,
  randomizeBoardThemes,
  sanitizeBoardConfig,
  SPECIAL_TILE_CYCLE,
  SPECIAL_TILE_META,
} from '../utils/vault';
import { CategoryArtwork } from './CategoryArtwork';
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

  const enabledCats = MAIN_CATEGORIES.filter((c) => limits.enabledCategories[c.id]);
  const lockTargets = PACE_LOCK_TARGETS[pace];
  const warmUpCurve = getWarmUpCurve({ ...limits, boardConfig: board });
  const roomCounts = getRoomSpaceCounts(pace, warmUpCurve);
  const spec = getBoardLayoutSpec(board.layout, pace, warmUpCurve);
  const layoutOptions = getBoardLayoutOptions(pace, warmUpCurve);

  const previewNodes = useMemo(
    () => buildVaultMap({ ...limits, boardConfig: board }, pace),
    [limits, board, pace]
  );

  const nameA = partnerA.name.trim() || 'Partner A';
  const nameB = partnerB.name.trim() || 'Partner B';

  const setLayout = (layout: BoardLayoutStyle) => {
    onChangeBoard({ ...board, layout });
  };

  const setWarmUpCurve = (nextCurve: WarmUpCurve) => {
    onChangeBoard({ ...board, warmUpCurve: nextCurve });
  };

  const setRoomTheme = (roomId: string, themeCategory: CategoryId) => {
    const slot = board.rooms[roomId];
    if (!slot) return;
    onChangeBoard({
      ...board,
      rooms: {
        ...board.rooms,
        [roomId]: {
          ...slot,
          themeCategory,
        },
      },
    });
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

  const activeRoomList =
    board.layout === 'twin_wings'
      ? [
          {
            roomId: 's1_foyer',
            label: 'Stage 1 · Grand Foyer',
            toll: lockTargets[0],
            spaces: roomCounts[0],
          },
          {
            roomId: 's2_left',
            label: 'Stage 2 · Crimson Wing',
            toll: lockTargets[1],
            spaces: roomCounts[1],
          },
          {
            roomId: 's2_right',
            label: 'Stage 2 · Golden Wing',
            toll: lockTargets[1],
            spaces: roomCounts[1],
          },
          {
            roomId: 's3_left',
            label: 'Stage 3 · Crimson Suite',
            toll: lockTargets[2],
            spaces: roomCounts[2],
          },
          {
            roomId: 's3_right',
            label: 'Stage 3 · Golden Suite',
            toll: lockTargets[2],
            spaces: roomCounts[2],
          },
          {
            roomId: 's4_vault',
            label: 'Stage 4 · Inner Vault',
            toll: lockTargets[3],
            spaces: roomCounts[3],
          },
        ]
      : [
          {
            roomId: 's1_foyer',
            label: 'Room 1 · Entrance',
            toll: lockTargets[0],
            spaces: roomCounts[0],
          },
          {
            roomId: 's2_left',
            label: 'Room 2 · Escalation',
            toll: lockTargets[1],
            spaces: roomCounts[1],
          },
          {
            roomId: 's3_left',
            label: 'Room 3 · Peak Desire',
            toll: lockTargets[2],
            spaces: roomCounts[2],
          },
          {
            roomId: 's4_vault',
            label: 'Room 4 · Inner Vault',
            toll: lockTargets[3],
            spaces: roomCounts[3],
          },
        ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Quick Randomizers */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#FDF8F0]">
            Build Your Game Board &amp; Pawns
          </h2>
          <p className="text-xs sm:text-sm text-[#CFE2DA] mt-1">
            Pick between three distinct illustrated boards scaled by your Session Pace ({spec.spacesLabel} currently),
            customize each partner&apos;s piece, set room themes, and stamp sensual tiles directly onto the map.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeBoard(randomizeBoardSpecialTiles(board))}
            className="px-3 py-2 rounded-xl bg-[#124234] border border-[#34D399]/50 hover:bg-[#175442] text-xs font-semibold text-[#6EE7B7] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" />
            Shuffle Tiles
          </button>
          <button
            type="button"
            onClick={() => onChangeBoard(randomizeBoardThemes(board, limits))}
            className="px-3 py-2 rounded-xl bg-[#362717] border border-[#F4C653]/50 hover:bg-[#47331E] text-xs font-semibold text-[#F4C653] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Shuffle Rooms
          </button>
          <button
            type="button"
            onClick={() => onChangeBoard(createDefaultBoardConfig(limits))}
            className="px-3 py-2 rounded-xl bg-[#0C2A21] border border-white/15 hover:border-white/35 text-xs font-medium text-[#CFE2DA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Board
          </button>
        </div>
      </div>

      {/* 1. Distinct Illustrated Board Layout Picker */}
      <div>
        <div className="text-xs font-semibold text-[#F4C653] mb-2.5 flex items-center gap-1.5">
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
                    : 'border-white/15 hover:border-white/40 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="w-24 shrink-0 relative overflow-hidden bg-[#140A0E]">
                  <img
                    src={opt.mapImage}
                    alt={opt.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0C241C]/80" />
                </div>
                <div
                  className={`flex-1 p-3.5 flex flex-col justify-between ${
                    active ? 'bg-[#174234]' : 'bg-[#0C241C]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display text-sm font-semibold text-[#FDF8F0]">
                        {opt.label}
                      </span>
                      <span className="font-mono-tabular text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#2B171D] border border-[#F4C653]/50 text-[#F4C653] whitespace-nowrap shrink-0">
                        {opt.spacesLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#CFE2DA] leading-snug">
                      {opt.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Warm-Up Curve Pacing Selector */}
        <div className="mt-3.5 rounded-xl felt-inset border border-white/15 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#FDF8F0]">
              Room Warm-Up Curve ({roomCounts.join(' · ')} Spaces)
            </div>
            <div className="text-[11px] text-[#B9D1C7]">
              Adjust how quickly early rooms lead toward deeper late rooms
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 shrink-0">
            {(
              [
                {
                  id: 'quicker' as const,
                  label: 'Quicker Warm-Up',
                  counts: getRoomSpaceCounts(pace, 'quicker').join(' · '),
                },
                {
                  id: 'longer' as const,
                  label: 'Longer Warm-Up',
                  counts: getRoomSpaceCounts(pace, 'longer').join(' · '),
                },
              ] as const
            ).map((opt) => {
              const active = warmUpCurve === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWarmUpCurve(opt.id)}
                  className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-[#362717] border-[#F4C653] text-[#FDF8F0]'
                      : 'bg-[#081C16] border-white/15 text-[#CFE2DA] hover:border-white/35'
                  }`}
                >
                  <div className="text-xs font-semibold whitespace-nowrap">
                    {opt.label}
                  </div>
                  <div className="font-mono-tabular text-[10px] text-[#F4C653] whitespace-nowrap">
                    {opt.counts} spaces
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Partner Pawn Customizer */}
      <div>
        <div className="text-xs font-semibold text-[#F4C653] mb-2.5">
          2. Customize Partner Pawns
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            key: 'pawnA' as const,
            name: nameA,
            pawn: board.pawnA,
            accent: 'border-[#60A5FA]/45',
            labelColor: 'text-[#93C5FD]',
          },
          {
            key: 'pawnB' as const,
            name: nameB,
            pawn: board.pawnB,
            accent: 'border-[#F472B6]/45',
            labelColor: 'text-[#F9A8D4]',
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
                <div className="text-[11px] text-[#CFE2DA]">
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
                        ? 'bg-[#362717] border-[#F4C653] text-[#F4C653]'
                        : 'bg-[#081C16] border-white/12 text-[#CFE2DA] hover:border-white/30'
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
                        ? 'border-[#FDF8F0] scale-110 ring-2 ring-[#F4C653]'
                        : 'border-white/30 opacity-80 hover:opacity-100'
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
      <div className="rounded-xl felt-inset border border-[#F4C653]/30 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#F4C653]">
            3. Tile Painter — Pick a Sensual Tile &amp; Click Stepping Stones on the Map
          </span>
          <span className="text-[11px] text-[#B9D1C7]">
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
                ? 'bg-[#362717] border-[#F4C653] text-[#F4C653]'
                : 'bg-[#081C16] border-white/15 text-[#CFE2DA] hover:border-white/35'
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
                    : `${meta.tileBg} ${meta.tileBorder} text-[#E4ECE8] opacity-85 hover:opacity-100`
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
                  <Sparkles className="w-3.5 h-3.5 text-[#A8C4BA] shrink-0" />
                )}
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Live Interactive 2D Illustrated Board + Room Category Editor */}
      <div>
        <div className="text-xs font-semibold text-[#F4C653] mb-2.5">
          4. Board Preview, Room Themes &amp; Gate Tolls ({roomCounts.join(' · ')} Spaces Across 4 Rooms)
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 rounded-2xl game-board-panel border-2 border-[#E5B85C]/55 p-3.5 sm:p-4">
            <GameBoardView
              previewBoard={board}
              previewNodes={previewNodes}
              previewPartners={[partnerA, partnerB]}
              pace={pace}
              warmUpCurve={warmUpCurve}
              onEditSpace={handleSpaceClick}
            />
            <p className="text-[11px] text-[#CFE2DA] text-center mt-2">
              Click any numbered or illustrated stepping stone on the {spec.label} map to paint tiles.
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {activeRoomList.map((item) => {
                const slot = board.rooms[item.roomId];
                if (!slot) return null;
                return (
                  <div
                    key={item.roomId}
                    className="rounded-xl border border-[#F4C653]/40 bg-[#0A251D] p-3 flex flex-wrap items-center justify-between gap-3 min-w-0 shadow-md"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#F4C653]/55 bg-[#12382B] shrink-0">
                        <CategoryArtwork
                          category={slot.themeCategory}
                          compact
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#F4C653] truncate">
                          {item.label}
                        </div>
                        <div className="font-mono-tabular text-[11px] text-[#FDF8F0] inline-flex items-center gap-1 mt-0.5">
                          <KeyRound className="w-3 h-3 text-[#F4C653]" />
                          Gate Toll: {item.toll} Keys · {item.spaces} Spaces
                        </div>
                      </div>
                    </div>

                    <select
                      aria-label={`${item.label} theme category`}
                      value={slot.themeCategory}
                      onChange={(e) =>
                        setRoomTheme(item.roomId, e.target.value as CategoryId)
                      }
                      className="max-w-full px-2.5 py-1.5 rounded-lg bg-[#081C15] border border-[#F4C653]/45 text-xs font-semibold text-[#FDF8F0] focus:outline-none focus:border-[#F4C653]"
                    >
                      {enabledCats.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
