import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { VaultState } from '../types/game';
import { soundEngine } from '../utils/sound';

interface DieRollStageProps {
  dieRoll: NonNullable<VaultState['lastDieRoll']>;
  partnerName: string;
  soundEnabled: boolean;
  onComplete: () => void;
}

const PIP_COORDS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

const DieFacePips: React.FC<{ value: number; highlight?: boolean }> = ({
  value,
  highlight = false,
}) => {
  const clamped = Math.max(1, Math.min(6, Math.round(value)));
  const coords = PIP_COORDS[clamped] ?? PIP_COORDS[1];
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {coords.map(([x, y], idx) => (
        <span
          key={idx}
          style={{ left: `${x}%`, top: `${y}%` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full shadow-inner ${
            highlight
              ? 'bg-gradient-to-br from-[#FFF3C4] to-[#E5A93B] shadow-[0_0_8px_rgba(244,198,83,0.85)]'
              : 'bg-gradient-to-br from-[#FDE68A] to-[#C88E2B]'
          }`}
        />
      ))}
    </div>
  );
};

export const DieRollStage: React.FC<DieRollStageProps> = ({
  dieRoll,
  partnerName,
  soundEnabled,
  onComplete,
}) => {
  const [landed, setLanded] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Map dieRoll.roll onto the front face and distribute the other 5 faces
  const otherFaces = [...dieRoll.faces];
  const rollIdx = otherFaces.indexOf(dieRoll.roll);
  if (rollIdx !== -1) {
    otherFaces.splice(rollIdx, 1);
  }
  while (otherFaces.length < 5) {
    otherFaces.push(dieRoll.faces[otherFaces.length % dieRoll.faces.length]);
  }

  const finishNow = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    completedRef.current = false;
    setLanded(false);

    const tickTimes = [180, 480, 840, 1220, 1600, 1940];
    const timers: number[] = tickTimes.map((ms) =>
      window.setTimeout(() => {
        soundEngine.playDieTick(soundEnabled);
      }, ms)
    );

    timers.push(
      window.setTimeout(() => {
        setLanded(true);
        soundEngine.playDieLand(soundEnabled);
      }, 2200)
    );

    timers.push(
      window.setTimeout(() => {
        finishNow();
      }, 3050)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [dieRoll.timestamp, soundEnabled]);

  const faceTransforms = [
    { val: dieRoll.roll, tf: 'translateZ(var(--die-half))', front: true },
    { val: otherFaces[0], tf: 'rotateY(90deg) translateZ(var(--die-half))', front: false },
    { val: otherFaces[1], tf: 'rotateY(180deg) translateZ(var(--die-half))', front: false },
    { val: otherFaces[2], tf: 'rotateY(-90deg) translateZ(var(--die-half))', front: false },
    { val: otherFaces[3], tf: 'rotateX(90deg) translateZ(var(--die-half))', front: false },
    { val: otherFaces[4], tf: 'rotateX(-90deg) translateZ(var(--die-half))', front: false },
  ];

  const moveLabel = dieRoll.isSafeStep
    ? 'Steady Step Die'
    : dieRoll.role === 'bold_push'
    ? `Bold Challenge · Tier ${dieRoll.tier} Die (+1)`
    : `Tier ${dieRoll.tier} Die`;

  return (
    <div
      onClick={finishNow}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          finishNow();
        }
      }}
      aria-label="Rolling movement die animation — click to continue"
      className="my-auto rounded-2xl game-board-panel border-2 border-[#F4C653]/70 p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-5 shadow-2xl cursor-pointer select-none overflow-hidden"
    >
      <div className="text-xs font-semibold text-[var(--theme-accent-text)] inline-flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5" />
        <span>
          {partnerName}&apos;s Movement Roll · {moveLabel}
        </span>
      </div>

      <div className="relative h-36 sm:h-44 w-full flex items-center justify-center die-3d-perspective">
        <div
          className={`die-3d-shadow absolute bottom-2 w-24 sm:w-28 h-5 rounded-full bg-black/45 blur-md pointer-events-none`}
        />

        {landed && (
          <div className="die-land-ring absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-[#F4C653] pointer-events-none" />
        )}

        <div className="die-roll-3s">
          <div
            className={`die-3d-cube relative w-[88px] h-[88px] sm:w-[104px] sm:h-[104px] ${
              landed ? 'die-3d-settled' : 'die-3d-spin'
            }`}
          >
            {faceTransforms.map((face, i) => (
              <div
                key={i}
                style={{ transform: face.tf }}
                className={`absolute inset-0 rounded-2xl border-2 ${
                  face.front && landed
                    ? 'border-[#FFE58F] bg-gradient-to-br from-[#3F1F18] via-[#27110D] to-[#170907] shadow-[inset_0_0_18px_rgba(244,198,83,0.4)]'
                    : 'border-[#F4C653]/65 bg-gradient-to-br from-[#341A15] via-[#22100C] to-[#140806] shadow-[inset_0_0_12px_rgba(0,0,0,0.65)]'
                }`}
              >
                <DieFacePips value={face.val} highlight={face.front && landed} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-semibold text-[var(--theme-heading)]">
          {landed
            ? `Rolled ${dieRoll.roll} Space${dieRoll.roll > 1 ? 's' : ''}!`
            : 'Rolling Movement Die...'}
        </h2>
        <p className="text-xs text-[var(--theme-text-muted)]">
          {landed
            ? 'Opening Velvet Token Pouch...'
            : 'Tap anywhere to jump ahead'}
        </p>
      </div>

      <div className="w-48 h-1.5 rounded-full bg-[var(--theme-border)] overflow-hidden">
        <div className="die-progress-fill w-full h-full rounded-full bg-gradient-to-r from-[#D99B26] to-[#F4C653]" />
      </div>
    </div>
  );
};
