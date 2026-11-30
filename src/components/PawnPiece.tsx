import React from 'react';
import {
  Crown,
  Flame,
  Flower2,
  Gem,
  Heart,
  KeyRound,
} from 'lucide-react';
import { PawnColorId, PawnTokenIcon } from '../types/game';
import { PAWN_COLOR_OPTIONS } from '../utils/vault';

interface PawnPieceProps {
  icon: PawnTokenIcon;
  color: PawnColorId;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

export const PawnPiece: React.FC<PawnPieceProps> = ({
  icon,
  color,
  label,
  size = 'md',
  active = false,
}) => {
  const palette =
    PAWN_COLOR_OPTIONS.find((c) => c.id === color) ?? PAWN_COLOR_OPTIONS[0];

  const dimClass =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'lg'
      ? 'w-11 h-11'
      : 'w-9 h-9';

  const iconClass =
    size === 'sm'
      ? 'w-3.5 h-3.5'
      : size === 'lg'
      ? 'w-5 h-5'
      : 'w-4 h-4';

  const renderIcon = () => {
    switch (icon) {
      case 'crown':
        return <Crown className={iconClass} />;
      case 'heart':
        return <Heart className={iconClass} />;
      case 'key':
        return <KeyRound className={iconClass} />;
      case 'flame':
        return <Flame className={iconClass} />;
      case 'gem':
        return <Gem className={iconClass} />;
      case 'rose':
        return <Flower2 className={iconClass} />;
    }
  };

  return (
    <span
      title={label}
      className={`inline-flex items-center justify-center rounded-full ${dimClass} ${palette.bgClass} text-white border-2 border-[#FDF8F0] ring-2 ${
        active
          ? 'ring-[#F4C653] shadow-[0_0_16px_rgba(244,198,83,0.95)] scale-105'
          : `${palette.ringClass} shadow-[0_6px_14px_rgba(0,0,0,0.65)]`
      } transition-transform shrink-0`}
    >
      {renderIcon()}
    </span>
  );
};
