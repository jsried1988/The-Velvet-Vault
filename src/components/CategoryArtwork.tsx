import React from 'react';
import { CategoryId } from '../types/game';
import { CATEGORY_VISUALS, CustomArtSceneKind } from '../utils/cardArt';
import { getCategoryLabel } from '../utils/engine';

interface CategoryArtworkProps {
  category: CategoryId;
  className?: string;
  dimmed?: boolean;
  compact?: boolean;
}

const CustomCategoryIllustration: React.FC<{
  kind: CustomArtSceneKind;
  compact?: boolean;
}> = ({ kind, compact = false }) => {
  switch (kind) {
    case 'verbal_dirty':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Warm speech bubble card with lipstick kiss */}
          <g transform="translate(56, 46)">
            <rect
              x="-34"
              y="-24"
              width="68"
              height="44"
              rx="10"
              fill="#FFF8F0"
              fillOpacity="0.14"
              stroke="#F4C653"
              strokeOpacity="0.7"
              strokeWidth="1.6"
            />
            <path
              d="M-16,-4 C-9,-14 -2,-12 0,-6 C2,-12 9,-14 16,-4 C9,-1 -9,-1 -16,-4 Z"
              fill="#FB7185"
            />
            <path
              d="M-16,-4 C-8,8 8,8 16,-4 C9,-2 -9,-2 -16,-4 Z"
              fill="#E11D48"
            />
            <line x1="-22" y1="10" x2="22" y2="10" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          </g>
        </svg>
      );
  }
};

export const CategoryArtwork: React.FC<CategoryArtworkProps> = ({
  category,
  className = '',
  dimmed = false,
  compact = false,
}) => {
  const theme = CATEGORY_VISUALS[category];

  return (
    <div
      className={`${
        className.includes('absolute') ? '' : 'relative '
      }overflow-hidden bg-gradient-to-br ${theme.backdropGradient} ${className}`}
    >
      {theme.customScene ? (
        <CustomCategoryIllustration
          kind={theme.customScene}
          compact={compact}
        />
      ) : (
        <img
          src={theme.imageSrc}
          alt={getCategoryLabel(category)}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover ${theme.objectPos} ${
            dimmed ? 'opacity-45' : 'opacity-100'
          }`}
        />
      )}
    </div>
  );
};
