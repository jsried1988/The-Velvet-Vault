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
    case 'anal':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="analGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#E9D5FF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#2E1065" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="plugMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="amethystGem" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F0ABFC" />
              <stop offset="50%" stopColor="#C026D3" />
              <stop offset="100%" stopColor="#581C87" />
            </linearGradient>
          </defs>
          <rect width="120" height="96" fill="url(#analGlow)" />
          {/* Jeweled Butt Plug */}
          <g transform={compact ? 'translate(60, 46) scale(0.95)' : 'translate(60, 48)'}>
            <path
              d="M0,-33 C9,-22 18,-9 16,5 C15,13 6,17 5,23 L-5,23 C-6,17 -15,13 -16,5 C-18,-9 -9,-22 0,-33 Z"
              fill="url(#plugMetal)"
              stroke="#FFFFFF"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <ellipse cx="0" cy="24" rx="15" ry="4.5" fill="url(#plugMetal)" />
            <polygon
              points="0,20 8,24 0,30 -8,24"
              fill="url(#amethystGem)"
              stroke="#FDF4FF"
              strokeWidth="0.9"
            />
            {/* Highlight specular */}
            <path
              d="M-4,-23 C-8,-13 -11,-4 -9,6"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.7"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          {/* Decorative silk ribbon swirl */}
          <path
            d="M14,76 Q36,64 56,74 T106,68"
            fill="none"
            stroke="#F4C653"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'abdl':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Soft pastel stars */}
          <circle cx="22" cy="22" r="2.2" fill="#FDE68A" opacity="0.85" />
          <circle cx="96" cy="24" r="2.5" fill="#F9A8D4" opacity="0.85" />
          <circle cx="102" cy="68" r="2" fill="#BAE6FD" opacity="0.85" />

          {/* Plush Diaper Brief */}
          <g transform="translate(46, 52)">
            <path
              d="M-24,-18 L24,-18 L26,-3 C16,2 14,15 11,22 L-11,22 C-14,15 -16,2 -26,-3 Z"
              fill="#F8FAFC"
              stroke="#BAE6FD"
              strokeWidth="2"
            />
            {/* Pastel landing zone */}
            <rect
              x="-16"
              y="-14"
              width="32"
              height="9"
              rx="3"
              fill="#FBCFE8"
            />
            <circle cx="-6" cy="-9.5" r="2" fill="#38BDF8" />
            <circle cx="0" cy="-9.5" r="2" fill="#F472B6" />
            <circle cx="6" cy="-9.5" r="2" fill="#FBBF24" />
            {/* Diaper tapes */}
            <rect x="-28" y="-14" width="7" height="5" rx="1.5" fill="#7DD3FC" />
            <rect x="21" y="-14" width="7" height="5" rx="1.5" fill="#7DD3FC" />
          </g>

          {/* Pastel Pacifier beside diaper */}
          <g transform="translate(88, 56) rotate(-14)">
            <ellipse cx="0" cy="-9" rx="5.5" ry="8" fill="#FDE68A" opacity="0.92" />
            <ellipse cx="0" cy="0" rx="11" ry="6.5" fill="#F472B6" stroke="#FDF2F8" strokeWidth="1.2" />
            <circle cx="0" cy="7" r="7" fill="none" stroke="#BAE6FD" strokeWidth="2.8" />
          </g>
        </svg>
      );

    case 'toys':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wandHead" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDF2F8" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>
            <linearGradient id="wandShaft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          {/* Vibration ripples */}
          <circle cx="38" cy="30" r="17" fill="none" stroke="#5EEAD4" strokeOpacity="0.45" strokeWidth="1.4" />
          <circle cx="38" cy="30" r="23" fill="none" stroke="#5EEAD4" strokeOpacity="0.25" strokeWidth="1.2" />
          {/* Sleek Magic Wand Vibrator */}
          <g transform="translate(60, 48) rotate(-38)">
            <rect x="-5" y="-4" width="10" height="36" rx="5" fill="url(#wandShaft)" stroke="#99F6E4" strokeWidth="1" />
            <circle cx="0" cy="-14" r="12" fill="url(#wandHead)" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" />
            <circle cx="0" cy="8" r="2" fill="#FDE68A" />
            <circle cx="0" cy="14" r="1.5" fill="#FDE68A" opacity="0.7" />
          </g>
          {/* Rose-gold bullet vibrator */}
          <g transform="translate(88, 60) rotate(22)">
            <rect x="-5" y="-14" width="10" height="26" rx="5" fill="#F4C653" stroke="#FEF3C7" strokeWidth="1" />
            <ellipse cx="0" cy="-10" rx="5" ry="4" fill="#FDE68A" />
          </g>
        </svg>
      );

    case 'oral':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="velvetLips" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="55%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>
          {/* Plush Velvet Lips */}
          <g transform="translate(60, 46)">
            <path
              d="M-32,0 C-20,-17 -7,-16 0,-8 C7,-16 20,-17 32,0 C20,4 8,3 0,1 C-8,3 -20,4 -32,0 Z"
              fill="url(#velvetLips)"
              stroke="#FFE4E6"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <path
              d="M-32,0 C-18,17 18,17 32,0 C19,3 -19,3 -32,0 Z"
              fill="url(#velvetLips)"
              stroke="#FFE4E6"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path
              d="M-12,7 Q0,11 12,7"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          {/* Sparkles */}
          <path d="M24,22 L26,27 L31,29 L26,31 L24,36 L22,31 L17,29 L22,27 Z" fill="#FDE68A" opacity="0.8" />
          <path d="M94,62 L95.5,66 L99.5,67.5 L95.5,69 L94,73 L92.5,69 L88.5,67.5 L92.5,66 Z" fill="#FBCFE8" opacity="0.8" />
        </svg>
      );

    case 'power_commands':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="goldCrown" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          {/* Sovereign Crown */}
          <g transform="translate(60, 34)">
            <path
              d="M-24,10 L-28,-12 L-12,-2 L0,-16 L12,-2 L28,-12 L24,10 Z"
              fill="url(#goldCrown)"
              stroke="#FFFBEB"
              strokeWidth="1.2"
            />
            <rect x="-25" y="10" width="50" height="6" rx="2" fill="#D97706" />
            <circle cx="0" cy="-17" r="2.5" fill="#F43F5E" />
            <circle cx="-28" cy="-13" r="2.2" fill="#F43F5E" />
            <circle cx="28" cy="-13" r="2.2" fill="#F43F5E" />
          </g>
          {/* Leather Collar with Gold D-ring */}
          <g transform="translate(60, 68)">
            <ellipse cx="0" cy="0" rx="24" ry="8" fill="#3B0D14" stroke="#F4C653" strokeWidth="2.2" />
            <circle cx="0" cy="7" r="5" fill="none" stroke="#FDE68A" strokeWidth="2.2" />
          </g>
        </svg>
      );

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

    case 'penetrative':
      return (
        <svg
          viewBox="0 0 120 96"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Intertwined Velvet & Champagne Gold Rings + Rose */}
          <g transform="translate(60, 48)">
            <circle
              cx="-12"
              cy="0"
              r="19"
              fill="none"
              stroke="#F4C653"
              strokeWidth="4.2"
            />
            <circle
              cx="12"
              cy="0"
              r="19"
              fill="none"
              stroke="#FDA4AF"
              strokeWidth="4.2"
            />
            <path
              d="M0,-12 C6,-18 14,-14 14,-6 C14,2 0,12 0,12 C0,12 -14,2 -14,-6 C-14,-14 -6,-18 0,-12 Z"
              fill="#E11D48"
              fillOpacity="0.85"
              stroke="#FFE4E6"
              strokeWidth="1.2"
            />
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
      className={`relative overflow-hidden bg-gradient-to-br ${theme.backdropGradient} ${className}`}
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
          className={`w-full h-full object-cover ${theme.objectPos} ${
            dimmed ? 'opacity-45' : 'opacity-100'
          }`}
        />
      )}
    </div>
  );
};
