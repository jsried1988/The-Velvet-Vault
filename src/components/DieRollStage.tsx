import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dices, FastForward } from 'lucide-react';
import { IntensityTier } from '../types/game';
import { soundEngine } from '../utils/sound';

const DIE_PIP_LAYOUT: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

interface DieFaceGraphicProps {
  value: number;
  size?: 'sm' | 'lg' | 'xl';
  className?: string;
}

export const DieFaceGraphic: React.FC<DieFaceGraphicProps> = ({
  value,
  size = 'lg',
  className = '',
}) => {
  const safeVal = Math.max(1, Math.min(6, Math.round(value)));
  const pips = DIE_PIP_LAYOUT[safeVal] ?? DIE_PIP_LAYOUT[1];

  const boxClass =
    size === 'xl'
      ? 'w-[88px] h-[88px] sm:w-[104px] sm:h-[104px] p-3 sm:p-3.5 rounded-xl gap-1'
      : size === 'lg'
      ? 'w-20 h-20 p-3 rounded-2xl gap-1'
      : 'w-12 h-12 p-1.5 rounded-xl gap-0.5';

  const pipClass =
    size === 'xl'
      ? 'w-3.5 h-3.5 sm:w-4 sm:h-4'
      : size === 'lg'
      ? 'w-3 h-3'
      : 'w-2 h-2';

  return (
    <div
      aria-label={`Die showing ${safeVal}`}
      className={`${boxClass} bg-gradient-to-br from-[#FFFDF7] via-[#F3E1BF] to-[#D4AF72] border-2 border-[#C88D2A] shadow-[inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-4px_8px_rgba(110,68,14,0.3)] grid grid-cols-3 grid-rows-3 shrink-0 ${className}`}
    >
      {Array.from({ length: 9 }).map((_, idx) => {
        const hasPip = pips.includes(idx);
        return (
          <div key={idx} className="flex items-center justify-center">
            {hasPip && (
              <span
                className={`${pipClass} rounded-full ${
                  safeVal === 6 || safeVal === 5
                    ? 'bg-[#8F1D2C]'
                    : 'bg-[#2A1812]'
                } shadow-[inset_0_1.5px_2px_rgba(0,0,0,0.7),0_1px_0_rgba(255,255,255,0.45)]`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

interface DieRollStageProps {
  partnerName: string;
  tier: IntensityTier;
  isSafeStep?: boolean;
  faces: [number, number, number, number, number, number];
  finalRoll: number;
  targetPosition: number;
  routeLength: number;
  soundEnabled: boolean;
  onComplete: () => void;
}

const TICK_SCHEDULE_MS = [
  110, 290, 510, 770, 1060, 1380, 1730,
];
const LAND_MS = 2200;
const COMPLETE_MS = 3000;

export const DieRollStage: React.FC<DieRollStageProps> = ({
  partnerName,
  tier,
  isSafeStep = false,
  faces,
  finalRoll,
  targetPosition,
  routeLength,
  soundEnabled,
  onComplete,
}) => {
  const [settled, setSettled] = useState<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Assign all 6 faces of the 3D cube statically from the tier's weighted die faces:
  // Front (+Z) holds finalRoll from millisecond 0 so pips never swap or morph when it lands.
  const cubeSideFaces = useMemo(() => {
    const remaining = [...faces];
    const matchIdx = remaining.indexOf(finalRoll);
    if (matchIdx >= 0) remaining.splice(matchIdx, 1);
    while (remaining.length < 5) {
      remaining.push(faces[remaining.length % faces.length] ?? 1);
    }
    return {
      top: remaining[0] ?? faces[1] ?? 2,
      right: remaining[1] ?? faces[2] ?? 3,
      left: remaining[2] ?? faces[3] ?? 4,
      bottom: remaining[3] ?? faces[4] ?? 2,
      back: remaining[4] ?? faces[5] ?? 5,
    };
  }, [faces, finalRoll]);

  useEffect(() => {
    setSettled(false);
    const timers: number[] = [];

    TICK_SCHEDULE_MS.forEach((delay) => {
      const id = window.setTimeout(() => {
        soundEngine.playDieTick(soundEnabled);
      }, delay);
      timers.push(id);
    });

    const landTimer = window.setTimeout(() => {
      setSettled(true);
      soundEngine.playDieLand(soundEnabled);
    }, LAND_MS);
    timers.push(landTimer);

    const doneTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, COMPLETE_MS);
    timers.push(doneTimer);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [faces, finalRoll, soundEnabled]);

  return (
    <div className="my-auto rounded-2xl game-board-panel border-2 border-[#F4C653]/75 p-5 sm:p-8 flex flex-col items-center justify-center text-center gap-5 shadow-2xl select-none">
      <div className="text-xs font-semibold text-[#F4C653] inline-flex items-center gap-1.5">
        <Dices className="w-4 h-4 shrink-0" />
        <span>
          {isSafeStep
            ? `${partnerName}'s Steady Step Movement Die`
            : `${partnerName}'s Tier ${tier} Movement Die`}
        </span>
      </div>

      {/* 3D Felt Rolling Arena */}
      <div className="relative w-full max-w-xs h-44 sm:h-48 rounded-2xl felt-inset border border-[#F4C653]/40 flex items-center justify-center overflow-hidden shadow-inner">
        {/* Subtle felt table spotlight */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(244,198,83,0.16),transparent_65%)] pointer-events-none"
        />

        {/* Dynamic Cast Shadow beneath 3D Die */}
        <div
          aria-hidden="true"
          className={`absolute bottom-5 sm:bottom-6 w-24 sm:w-28 h-5 rounded-full bg-black/70 blur-md pointer-events-none ${
            settled ? 'opacity-75 scale-100' : 'die-3d-shadow'
          }`}
        />

        {/* Impact Bloom Ring on Landing */}
        {settled && (
          <div
            aria-hidden="true"
            className="absolute w-28 h-28 rounded-full border-2 border-[#F4C653]/80 die-land-ring pointer-events-none"
          />
        )}

        {/* 3D Perspective Stage */}
        <div
          className={`relative z-10 die-3d-perspective ${
            settled ? '' : 'die-roll-3s'
          }`}
        >
          <div
            className={`relative w-[88px] h-[88px] sm:w-[104px] sm:h-[104px] die-3d-cube ${
              settled ? 'die-3d-settled' : 'die-3d-spin'
            }`}
          >
            {/* Front Face (+Z) — Fixed Final Rolled Result from start to finish */}
            <div
              style={{ transform: 'rotateY(0deg) translateZ(var(--die-half))' }}
              className="absolute inset-0"
            >
              <DieFaceGraphic
                value={finalRoll}
                size="xl"
                className={
                  settled
                    ? 'ring-2 ring-[#FDE68A]/90 shadow-[0_0_24px_rgba(244,198,83,0.55)]'
                    : ''
                }
              />
            </div>

            {/* Back Face (-Z) */}
            <div
              style={{
                transform: 'rotateY(180deg) translateZ(var(--die-half))',
              }}
              className="absolute inset-0 brightness-75"
            >
              <DieFaceGraphic value={cubeSideFaces.back} size="xl" />
            </div>

            {/* Right Face (+X) — Warm side shading */}
            <div
              style={{
                transform: 'rotateY(90deg) translateZ(var(--die-half))',
              }}
              className="absolute inset-0 brightness-90"
            >
              <DieFaceGraphic value={cubeSideFaces.right} size="xl" />
            </div>

            {/* Left Face (-X) */}
            <div
              style={{
                transform: 'rotateY(-90deg) translateZ(var(--die-half))',
              }}
              className="absolute inset-0 brightness-80"
            >
              <DieFaceGraphic value={cubeSideFaces.left} size="xl" />
            </div>

            {/* Top Face (+Y) — Brightest overhead light */}
            <div
              style={{
                transform: 'rotateX(90deg) translateZ(var(--die-half))',
              }}
              className="absolute inset-0 brightness-105"
            >
              <DieFaceGraphic value={cubeSideFaces.top} size="xl" />
            </div>

            {/* Bottom Face (-Y) */}
            <div
              style={{
                transform: 'rotateX(-90deg) translateZ(var(--die-half))',
              }}
              className="absolute inset-0 brightness-75"
            >
              <DieFaceGraphic value={cubeSideFaces.bottom} size="xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Tier Die Faces Reference */}
      <div className="flex items-center justify-center gap-1.5">
        {faces.map((face, idx) => {
          const isMatch = settled && face === finalRoll;
          return (
            <span
              key={idx}
              className={`w-7 h-7 rounded-lg font-mono-tabular text-xs font-bold flex items-center justify-center border transition-colors ${
                isMatch
                  ? 'bg-[#F4C653] border-[#FDF8F0] text-[#231412] shadow-md'
                  : 'bg-[#1D1210]/85 border-white/15 text-[#D6EBE3]'
              }`}
            >
              {face}
            </span>
          );
        })}
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold text-[#FDF8F0]">
          {settled ? `Rolled a ${finalRoll}!` : 'Rolling the 3D Movement Die...'}
        </h2>
        <p className="text-xs text-[#CFE2DA] mt-1">
          {settled
            ? `Advancing +${finalRoll} space${finalRoll > 1 ? 's' : ''} to Space #${targetPosition}/${routeLength}`
            : isSafeStep
            ? `Steady Step odds (${faces[0]}–${faces[faces.length - 1]} spaces)`
            : `Weighted Tier ${tier} odds (${faces[0]}–${faces[faces.length - 1]} spaces)`}
        </p>
      </div>

      {/* Smooth 3-Second Roll Progress Track + Skip */}
      <div className="w-full max-w-xs flex items-center gap-3">
        <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-[#D99B26] to-[#FDE68A] die-progress-fill" />
        </div>
        <button
          type="button"
          onClick={() => onCompleteRef.current()}
          className="px-2.5 py-1 rounded-md bg-[#2A1C19] border border-white/20 hover:border-[#F4C653] text-[11px] font-semibold text-[#FDE68A] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <span>Skip</span>
          <FastForward className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
