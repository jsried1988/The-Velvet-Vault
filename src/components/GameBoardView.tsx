import React, { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Footprints,
  KeyRound,
  Maximize2,
  RefreshCw,
  Trophy,
  X,
} from 'lucide-react';
import {
  BoardConfig,
  BoardSpecialTileKind,
  GameSession,
  PartnerProfile,
  SessionPace,
  VaultMoveAnimation,
  VaultRoomNode,
} from '../types/game';
import { getCategoryLabel } from '../utils/engine';
import {
  BoardPathNode,
  getBoardLayoutSpec,
  getJewelTilePalette,
  getWarmUpCurve,
  resolvePartnerBoardNodeId,
  sanitizeBoardConfig,
  SPECIAL_TILE_META,
} from '../utils/vault';
import { PawnPiece } from './PawnPiece';

interface GameBoardViewProps {
  session?: GameSession;
  /** Optional standalone props for interactive Board Setup preview */
  previewBoard?: BoardConfig;
  previewNodes?: Record<string, VaultRoomNode>;
  previewPartners?: [PartnerProfile, PartnerProfile];
  pace?: SessionPace;
  onEditSpace?: (roomId: string, localSpace: number) => void;
  onSelectRoom?: (roomId: string) => void;
  selectedRoomId?: string;
  compactHeader?: boolean;
  expanded?: boolean;
  onOpenFullBoard?: () => void;
  deferMoveAnimation?: boolean;
  overrideMoveAnimation?: VaultMoveAnimation | null;
  holdPartnerPosition?: { partnerIndex: 0 | 1; position: number } | null;
  onMoveAnimationComplete?: (timestamp: number) => void;
}

export const GameBoardView: React.FC<GameBoardViewProps> = ({
  session,
  previewBoard,
  previewNodes,
  previewPartners,
  pace,
  onEditSpace,
  onSelectRoom,
  selectedRoomId,
  compactHeader = false,
  expanded = false,
  onOpenFullBoard,
  deferMoveAnimation = false,
  overrideMoveAnimation,
  holdPartnerPosition = null,
  onMoveAnimationComplete,
}) => {
  const onMoveAnimationCompleteRef = useRef(onMoveAnimationComplete);
  useEffect(() => {
    onMoveAnimationCompleteRef.current = onMoveAnimationComplete;
  }, [onMoveAnimationComplete]);
  const board = session
    ? sanitizeBoardConfig(session.limits.boardConfig, session.limits)
    : previewBoard!;
  const nodesMap = session ? session.vault.nodes : previewNodes!;
  const partners = session ? session.partners : previewPartners!;
  const activePace: SessionPace = pace ?? session?.pace ?? 'standard';
  const activeCurve = getWarmUpCurve(session?.limits);

  const spec = getBoardLayoutSpec(board.layout, activePace, activeCurve);
  const progA = session?.vault.partnerProgress[0];
  const progB = session?.vault.partnerProgress[1];

  const [animPos, setAnimPos] = useState<[number | null, number | null]>([
    null,
    null,
  ]);
  const [movingBanner, setMovingBanner] = useState<{
    partnerIndex: 0 | 1;
    name: string;
    delta: number;
    targetPos: number;
  } | null>(null);
  const lastAnimTimestampRef = useRef<number>(0);

  const moveAnim =
    overrideMoveAnimation !== undefined
      ? overrideMoveAnimation
      : session?.vault.lastMoveAnimation;
  useEffect(() => {
    if (deferMoveAnimation) return;
    if (!moveAnim || moveAnim.timestamp === lastAnimTimestampRef.current) {
      return;
    }
    if (moveAnim.toPosition === moveAnim.fromPosition) return;
    lastAnimTimestampRef.current = moveAnim.timestamp;

    const pIdx = moveAnim.partnerIndex;
    const fromPos = moveAnim.fromPosition;
    const toPos = moveAnim.toPosition;
    const dir = toPos > fromPos ? 1 : -1;
    const delta = Math.abs(toPos - fromPos);
    const moverName = partners[pIdx]?.name ?? 'Player';

    let current = fromPos;
    setAnimPos((prev) => (pIdx === 0 ? [fromPos, prev[1]] : [prev[0], fromPos]));
    setMovingBanner({
      partnerIndex: pIdx,
      name: moverName,
      delta,
      targetPos: toPos,
    });

    let stepInterval: number | null = null;
    let clearTimeoutId: number | null = null;

    const startTimeout = window.setTimeout(() => {
      current += dir;
      setAnimPos((prev) =>
        pIdx === 0 ? [current, prev[1]] : [prev[0], current]
      );

      if (current === toPos) {
        clearTimeoutId = window.setTimeout(() => {
          setAnimPos([null, null]);
          setMovingBanner(null);
          onMoveAnimationCompleteRef.current?.(moveAnim.timestamp);
        }, 550);
        return;
      }

      stepInterval = window.setInterval(() => {
        current += dir;
        setAnimPos((prev) =>
          pIdx === 0 ? [current, prev[1]] : [prev[0], current]
        );
        if (current === toPos) {
          if (stepInterval !== null) window.clearInterval(stepInterval);
          clearTimeoutId = window.setTimeout(() => {
            setAnimPos([null, null]);
            setMovingBanner(null);
            onMoveAnimationCompleteRef.current?.(moveAnim.timestamp);
          }, 550);
        }
      }, 330);
    }, 140);

    return () => {
      window.clearTimeout(startTimeout);
      if (stepInterval !== null) window.clearInterval(stepInterval);
      if (clearTimeoutId !== null) window.clearTimeout(clearTimeoutId);
    };
  }, [moveAnim, partners, deferMoveAnimation]);

  const waitingDeferredAnim = Boolean(
    deferMoveAnimation &&
      moveAnim &&
      moveAnim.timestamp !== lastAnimTimestampRef.current
  );

  const effectivePosA = progA
    ? waitingDeferredAnim && moveAnim?.partnerIndex === 0
      ? moveAnim.fromPosition
      : animPos[0] !== null
      ? animPos[0]
      : holdPartnerPosition?.partnerIndex === 0
      ? holdPartnerPosition.position
      : progA.position
    : null;
  const effectivePosB = progB
    ? waitingDeferredAnim && moveAnim?.partnerIndex === 1
      ? moveAnim.fromPosition
      : animPos[1] !== null
      ? animPos[1]
      : holdPartnerPosition?.partnerIndex === 1
      ? holdPartnerPosition.position
      : progB.position
    : null;

  const nodeIdA =
    progA && effectivePosA !== null
      ? resolvePartnerBoardNodeId(
          { ...progA, position: effectivePosA },
          board.layout,
          activePace,
          activeCurve
        )
      : null;
  const nodeIdB =
    progB && effectivePosB !== null
      ? resolvePartnerBoardNodeId(
          { ...progB, position: effectivePosB },
          board.layout,
          activePace,
          activeCurve
        )
      : null;

  const [inspectedNode, setInspectedNode] = useState<BoardPathNode | null>(
    null
  );

  const nodeById = new Map(spec.nodes.map((n) => [n.nodeId, n]));
  const coordNodeA = nodeIdA ? nodeById.get(nodeIdA) ?? null : null;
  const coordNodeB = nodeIdB ? nodeById.get(nodeIdB) ?? null : null;
  const isDense = spec.totalBoardSpaces >= 40;
  const isVeryDense = spec.totalBoardSpaces >= 50;

  const renderSpecialIcon = (kind: BoardSpecialTileKind) => {
    const meta = SPECIAL_TILE_META[kind];
    if (meta.imageSrc) {
      return (
        <img
          src={meta.imageSrc}
          alt={meta.label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-full"
        />
      );
    }
    if (kind === 'swap_fountain') {
      return <RefreshCw className="w-3.5 h-3.5 text-[#BAE6FD]" />;
    }
    if (kind === 'spark') {
      return <Flame className="w-3.5 h-3.5 text-[#FDE68A]" />;
    }
    return null;
  };

  const handleNodeClick = (node: BoardPathNode) => {
    if (onEditSpace && !node.isStart && !node.isGate) {
      onEditSpace(node.roomId, node.localSpace);
      return;
    }
    if (onSelectRoom) {
      onSelectRoom(node.roomId);
    }
    setInspectedNode(node);
  };

  const inspectedRoom = inspectedNode ? nodesMap[inspectedNode.roomId] : null;
  const inspectedTileKind: BoardSpecialTileKind | null =
    inspectedNode && !inspectedNode.isStart && !inspectedNode.isGate
      ? board.rooms[inspectedNode.roomId]?.specialTiles?.[
          inspectedNode.localSpace
        ] ?? 'none'
      : null;

  return (
    <div className="flex flex-col gap-2 w-full h-full">
      {/* Board Title & Race / Zoom Strip */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm sm:text-base font-semibold text-[var(--theme-heading)] truncate">
              {spec.label}
            </span>
            {session && (
              <span className="font-mono-tabular text-[11px] font-semibold text-[var(--theme-text)] px-1.5 py-0.5 rounded bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] whitespace-nowrap">
                {spec.spacesLabel}
              </span>
            )}
          </div>
          {session && !compactHeader && (
            <p className="text-[11px] text-[var(--theme-text-muted)] truncate">
              {spec.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {session && progA && progB && (
            <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono-tabular font-semibold">
              <span className="inline-flex items-center gap-1 text-[var(--theme-sky-text)]">
                {partners[0].name.split(' ')[0]} #{progA.position}/{spec.routeLength}
              </span>
              <span className="text-[var(--theme-text-soft)]">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--theme-pink-text)]">
                {partners[1].name.split(' ')[0]} #{progB.position}/{spec.routeLength}
              </span>
            </div>
          )}

          {onOpenFullBoard && (
            <button
              type="button"
              onClick={onOpenFullBoard}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--theme-card-bg)] border border-[var(--theme-border-strong)] hover:border-[#F4C653] text-[11px] font-semibold text-[var(--theme-accent-text)] transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Zoom</span>
            </button>
          )}
        </div>
      </div>

      {/* 2D Illustrated Sensual Board Canvas */}
      <div className="relative w-full flex-1 min-h-0 flex items-center justify-center">
        <div
          className={`relative w-full ${
            expanded ? 'max-w-[660px]' : 'max-w-[540px]'
          } aspect-[3/4] max-h-full rounded-2xl overflow-hidden border-[3px] border-[#D9A74A]/90 bg-[#23140E] shadow-[0_22px_54px_-16px_rgba(0,0,0,0.85)] select-none`}
        >
          {/* Bright Full-Bleed Boudoir Board Artwork */}
          <img
            src={spec.mapImage}
            alt={spec.label}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-100 pointer-events-none"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,248,235,0)_52%,rgba(20,10,14,0.28)_100%)] pointer-events-none" />

          {/* Moving Pawn Step Banner */}
          {movingBanner && (
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-3 py-1.5 rounded-full bg-[#180C10]/95 border border-[#F4C653] text-[#FDE68A] text-[11px] font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.85)] inline-flex items-center gap-1.5 whitespace-nowrap">
              <Footprints className="w-3.5 h-3.5 text-[#F4C653]" />
              <span>
                {movingBanner.name} moving +{movingBanner.delta} space
                {movingBanner.delta > 1 ? 's' : ''} → #{movingBanner.targetPos}
              </span>
            </div>
          )}

          {/* Twin-Wing subtle labels */}
          {board.layout === 'twin_wings' && (
            <>
              <div className="absolute left-2 top-1.5 pointer-events-none px-2 py-0.5 rounded bg-[#4A0F1F]/90 border border-[#FB7185]/55 text-[9px] font-semibold text-[#FFE4E6] shadow">
                Crimson Wing
              </div>
              <div className="absolute right-2 top-1.5 pointer-events-none px-2 py-0.5 rounded bg-[#3B250A]/90 border border-[#FBBF24]/55 text-[9px] font-semibold text-[#FEF3C7] shadow">
                Golden Wing
              </div>
            </>
          )}

          {/* Continuous Winding / Forked / Spiral Path SVG */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Dark velvet backing track */}
            {spec.edges.map((edge, idx) => {
              const from = nodeById.get(edge.fromId);
              const to = nodeById.get(edge.toId);
              if (!from || !to) return null;
              return (
                <line
                  key={`bg_${idx}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="rgba(16, 7, 11, 0.78)"
                  strokeWidth={edge.dashed ? 0.8 : isVeryDense ? 1.45 : 1.75}
                  strokeLinecap="round"
                  strokeDasharray={edge.dashed ? '1.6 1.6' : undefined}
                />
              );
            })}

            {/* Gold / Crimson / Amber inner silk road */}
            {spec.edges.map((edge, idx) => {
              const from = nodeById.get(edge.fromId);
              const to = nodeById.get(edge.toId);
              if (!from || !to) return null;
              const stroke =
                edge.wing === 'left'
                  ? '#FB7185'
                  : edge.wing === 'right'
                  ? '#FBBF24'
                  : edge.dashed
                  ? 'rgba(244, 198, 83, 0.45)'
                  : '#F4C653';
              return (
                <line
                  key={`fg_${idx}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={stroke}
                  strokeWidth={edge.dashed ? 0.4 : isVeryDense ? 0.55 : 0.7}
                  strokeLinecap="round"
                  strokeDasharray={edge.dashed ? '1.6 1.6' : undefined}
                />
              );
            })}
          </svg>

          {/* Stepping-Stone & Gate Medallion Nodes */}
          {spec.nodes.map((node) => {
            const room = nodesMap[node.roomId];
            const slot = board.rooms[node.roomId];
            const tileKind: BoardSpecialTileKind =
              !node.isStart && !node.isGate
                ? slot?.specialTiles?.[node.localSpace] ?? 'none'
                : 'none';
            const jewel = getJewelTilePalette(node.displayNumber);
            const hasA = nodeIdA === node.nodeId;
            const hasB = nodeIdB === node.nodeId;
            const isSelectedRoom =
              selectedRoomId && selectedRoomId === node.roomId;

            const sizeClass = node.isFinal
              ? expanded
                ? 'w-10 h-10 sm:w-11 sm:h-11'
                : 'w-8 h-8 sm:w-9 sm:h-9'
              : node.isGate
              ? isVeryDense && !expanded
                ? 'w-[26px] h-[26px] sm:w-[30px] sm:h-[30px]'
                : isDense
                ? 'w-7 h-7 sm:w-8 sm:h-8'
                : 'w-8 h-8 sm:w-9 sm:h-9'
              : isVeryDense && !expanded
              ? 'w-[21px] h-[21px] sm:w-[23px] sm:h-[23px]'
              : isDense
              ? 'w-[23px] h-[23px] sm:w-[26px] sm:h-[26px]'
              : 'w-6 h-6 sm:w-7 sm:h-7';

            return (
              <div
                key={node.nodeId}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              >
                <button
                  type="button"
                  onClick={() => handleNodeClick(node)}
                  title={
                    node.isStart
                      ? 'Start Threshold'
                      : node.isFinal
                      ? `Final Inner Vault Gate (#${node.displayNumber}) · Toll: ${
                          room?.lockTarget ?? 6
                        } Keys`
                      : node.isGate
                      ? `${room?.name ?? 'Room'} Gate (#${node.displayNumber}) · Toll: ${
                          room?.lockTarget ?? 4
                        } Keys`
                      : `#${node.displayNumber} (${room?.name ?? 'Room'}): ${
                          SPECIAL_TILE_META[tileKind].label
                        }`
                  }
                  className={`relative ${sizeClass} rounded-full border-2 flex items-center justify-center transition-transform hover:scale-115 shadow-[0_4px_12px_rgba(0,0,0,0.7)] ${
                    hasA || hasB
                      ? 'ring-2 ring-white scale-110 z-20'
                      : isSelectedRoom
                      ? 'ring-2 ring-[#F4C653]/70'
                      : ''
                  } ${
                    node.isStart
                      ? 'bg-[#251319] border-[#F4C653] text-[#FDE68A]'
                      : node.isFinal
                      ? 'bg-gradient-to-b from-[#6B4514] to-[#2B1707] border-[#FDE68A] shadow-[0_0_16px_rgba(244,198,83,0.75)]'
                      : node.isGate
                      ? 'bg-gradient-to-b from-[#4E3111] to-[#231407] border-[#F4C653]'
                      : tileKind !== 'none'
                      ? `${SPECIAL_TILE_META[tileKind].tileBg} ${SPECIAL_TILE_META[tileKind].tileBorder}`
                      : `${jewel.bgClass} ${jewel.borderClass}`
                  }`}
                >
                  {node.isStart ? (
                    <span className="font-mono-tabular text-[9px] font-bold">
                      Start
                    </span>
                  ) : node.isFinal ? (
                    <Trophy className="w-4 h-4 text-[#FDE68A]" />
                  ) : node.isGate ? (
                    <div className="flex flex-col items-center leading-none">
                      <KeyRound className="w-2.5 h-2.5 text-[#F4C653]" />
                      <span className="font-mono-tabular text-[8px] font-bold text-[#FDE68A]">
                        {room?.lockTarget ?? 4}K
                      </span>
                    </div>
                  ) : tileKind !== 'none' ? (
                    <>
                      <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center p-0.5">
                        {renderSpecialIcon(tileKind)}
                      </div>
                      <span className="absolute -bottom-1 -right-1 px-1 rounded-full bg-[#160B0F] border border-[#F4C653]/65 font-mono-tabular text-[7px] font-bold leading-[10px] text-[#FDE68A] pointer-events-none">
                        {node.displayNumber}
                      </span>
                    </>
                  ) : (
                    <span
                      className={`font-mono-tabular text-[9px] font-bold ${jewel.textClass}`}
                    >
                      {node.displayNumber}
                    </span>
                  )}
                </button>
              </div>
            );
          })}

          {/* Smoothly Animated Floating Pawn Overlay Layer */}
          {coordNodeA && (
            <div
              style={{ left: `${coordNodeA.x}%`, top: `${coordNodeA.y}%` }}
              className={`pointer-events-none absolute -translate-y-[88%] z-30 transition-[left,top,transform] duration-300 ease-out ${
                nodeIdA === nodeIdB ? '-translate-x-[76%]' : '-translate-x-1/2'
              } ${
                movingBanner?.partnerIndex === 0
                  ? 'scale-125 drop-shadow-[0_0_14px_rgba(244,198,83,0.95)]'
                  : ''
              }`}
            >
              <PawnPiece
                icon={board.pawnA.icon}
                color={board.pawnA.color}
                size="sm"
                active={session?.activePartnerIndex === 0}
              />
            </div>
          )}

          {coordNodeB && (
            <div
              style={{ left: `${coordNodeB.x}%`, top: `${coordNodeB.y}%` }}
              className={`pointer-events-none absolute -translate-y-[88%] z-30 transition-[left,top,transform] duration-300 ease-out ${
                nodeIdA === nodeIdB ? '-translate-x-[24%]' : '-translate-x-1/2'
              } ${
                movingBanner?.partnerIndex === 1
                  ? 'scale-125 drop-shadow-[0_0_14px_rgba(244,198,83,0.95)]'
                  : ''
              }`}
            >
              <PawnPiece
                icon={board.pawnB.icon}
                color={board.pawnB.color}
                size="sm"
                active={session?.activePartnerIndex === 1}
              />
            </div>
          )}

          {/* Floating Bottom Space Inspector Pill (No Height Growth) */}
          {inspectedNode && (
            <div className="absolute inset-x-2.5 bottom-2.5 z-30 rounded-xl bg-[#180D11]/95 border border-[#F4C653]/65 px-3 py-2 flex items-center justify-between gap-2 text-[11px] shadow-2xl backdrop-blur-sm">
              <div className="min-w-0 text-[#F5EDE8]">
                {inspectedNode.isStart ? (
                  <span>
                    <strong className="text-[#F4C653]">Start Threshold:</strong>{' '}
                    Play higher-tier cards to race ahead faster!
                  </span>
                ) : inspectedNode.isGate && inspectedRoom ? (
                  <span>
                    <strong className="text-[#F4C653]">
                      {inspectedRoom.name} Gate (#{inspectedNode.displayNumber}):
                    </strong>{' '}
                    Reach here &amp; spend{' '}
                    <strong>{inspectedRoom.lockTarget} Personal Keys</strong> to
                    unlock Stage {inspectedRoom.stage}.
                  </span>
                ) : inspectedRoom ? (
                  <span>
                    <strong className="text-[#F4C653]">
                      #{inspectedNode.displayNumber} ·{' '}
                      {SPECIAL_TILE_META[inspectedTileKind ?? 'none'].label}:
                    </strong>{' '}
                    {
                      SPECIAL_TILE_META[inspectedTileKind ?? 'none']
                        .description
                    }{' '}
                    <span className="text-[#E6D3C5]">
                      ({inspectedRoom.name} · Stage {inspectedRoom.stage})
                    </span>
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Close space info"
                onClick={() => setInspectedNode(null)}
                className="p-1 rounded hover:bg-white/10 text-[#F4C653] shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
