import { CategoryId } from '../types/game';

export type CustomArtSceneKind =
  | 'oral'
  | 'penetrative'
  | 'anal'
  | 'toys'
  | 'abdl'
  | 'verbal_dirty'
  | 'power_commands';

export interface CategoryVisualTheme {
  imageSrc: string;
  objectPos: string;
  ribbonBg: string;
  accentHex: string;
  labelColor: string;
  backdropGradient: string;
  customScene?: CustomArtSceneKind;
}

const ROMANCE_ART = '/src/assets/images/card_art_romance_1795711602758.jpg';
const SENSATION_ICE_FIRE_ART =
  '/src/assets/images/cat_ice_fire_1795883992401.jpg';
const IMPACT_PADDLE_ART =
  '/src/assets/images/cat_impact_paddle_1795883992304.jpg';
const PASSION_ART = '/src/assets/images/card_art_passion_1795711603901.jpg';
const SALON_ART = '/src/assets/images/vault_hero_salon_1795709233301.jpg';
const POUCH_ART = '/src/assets/images/velvet_token_pouch_1795709234606.jpg';

export const BOARD_WOODEN_FRAME_IMG =
  '/src/assets/images/board_wooden_frame_1795838321783.jpg';
export const BOARD_CHEST_IMG =
  '/src/assets/images/board_tile_chest_1795838321772.jpg';
export const BOARD_TRAP_IMG =
  '/src/assets/images/board_tile_trap_1795838322763.jpg';
export const BOARD_SANCTUARY_IMG =
  '/src/assets/images/board_tile_sanctuary_1795838323351.jpg';

// Bright, vibrant jewel-toned tabletop board illustrations
export const BOARD_MAP_SERPENTINE_IMG =
  '/src/assets/images/board_bright_serpentine_1795883990130.jpg';
export const BOARD_MAP_TWIN_WINGS_IMG =
  '/src/assets/images/board_bright_twin_wings_1795883991109.jpg';
export const BOARD_MAP_SPIRAL_IMG =
  '/src/assets/images/board_bright_spiral_1795883991279.jpg';

export const TILE_SENSUAL_ROSE_IMG =
  '/src/assets/images/tile_sensual_rose_1795840901647.jpg';
export const TILE_SENSUAL_CUFFS_IMG =
  '/src/assets/images/tile_sensual_cuffs_1795840902501.jpg';
export const TILE_SENSUAL_ELIXIR_IMG =
  '/src/assets/images/tile_sensual_elixir_1795840902914.jpg';

export const CATEGORY_VISUALS: Record<CategoryId, CategoryVisualTheme> = {
  connection: {
    imageSrc: ROMANCE_ART,
    objectPos: 'object-[78%_center]',
    ribbonBg: 'from-[#0E6B53] to-[#168A6B]',
    accentHex: '#34D399',
    labelColor: 'text-[#0E6B53]',
    backdropGradient: 'from-[#0C4A39] via-[#136B53] to-[#082E24]',
  },
  sensation: {
    imageSrc: SENSATION_ICE_FIRE_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#0B5C7A] to-[#D97706]',
    accentHex: '#38BDF8',
    labelColor: 'text-[#0B5C7A]',
    backdropGradient: 'from-[#0E4A66] via-[#1E3A5F] to-[#5C290E]',
  },
  bondage: {
    imageSrc: TILE_SENSUAL_CUFFS_IMG,
    objectPos: 'object-center',
    ribbonBg: 'from-[#6D286B] to-[#983595]',
    accentHex: '#D946EF',
    labelColor: 'text-[#6D286B]',
    backdropGradient: 'from-[#4E1B52] via-[#702274] to-[#2B0C2E]',
  },
  impact: {
    imageSrc: IMPACT_PADDLE_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#9E1F32] to-[#C83248]',
    accentHex: '#F43F5E',
    labelColor: 'text-[#9E1F32]',
    backdropGradient: 'from-[#7A1626] via-[#9E1F32] to-[#3E0D15]',
  },
  verbal_dirty: {
    imageSrc: SALON_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#8A4D18] to-[#D97706]',
    accentHex: '#F59E0B',
    labelColor: 'text-[#8A4D18]',
    backdropGradient: 'from-[#782B19] via-[#9E4223] to-[#4A1C0D]',
    customScene: 'verbal_dirty',
  },
  power_commands: {
    imageSrc: PASSION_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#7C2D12] to-[#B45309]',
    accentHex: '#FBBF24',
    labelColor: 'text-[#7C2D12]',
    backdropGradient: 'from-[#5C220F] via-[#8F4711] to-[#3B1508]',
    customScene: 'power_commands',
  },
  roleplay: {
    imageSrc: TILE_SENSUAL_ROSE_IMG,
    objectPos: 'object-center',
    ribbonBg: 'from-[#4338CA] to-[#7C3AED]',
    accentHex: '#818CF8',
    labelColor: 'text-[#4338CA]',
    backdropGradient: 'from-[#31288F] via-[#532E9E] to-[#1D164F]',
  },
  oral: {
    imageSrc: ROMANCE_ART,
    objectPos: 'object-[72%_65%]',
    ribbonBg: 'from-[#BE185D] to-[#DB2777]',
    accentHex: '#F472B6',
    labelColor: 'text-[#BE185D]',
    backdropGradient: 'from-[#881349] via-[#BE185D] to-[#520B2B]',
    customScene: 'oral',
  },
  penetrative: {
    imageSrc: PASSION_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#9F1239] to-[#E11D48]',
    accentHex: '#FB7185',
    labelColor: 'text-[#9F1239]',
    backdropGradient: 'from-[#7F1D1D] via-[#B91C45] to-[#4A0D1C]',
    customScene: 'penetrative',
  },
  anal: {
    imageSrc: TILE_SENSUAL_CUFFS_IMG,
    objectPos: 'object-center',
    ribbonBg: 'from-[#581C87] to-[#9333EA]',
    accentHex: '#C084FC',
    labelColor: 'text-[#581C87]',
    backdropGradient: 'from-[#4C1D95] via-[#7E22CE] to-[#2E1065]',
    customScene: 'anal',
  },
  toys: {
    imageSrc: POUCH_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#0F766E] to-[#14B8A6]',
    accentHex: '#2DD4BF',
    labelColor: 'text-[#0F766E]',
    backdropGradient: 'from-[#115E59] via-[#0D9488] to-[#083B37]',
    customScene: 'toys',
  },
  abdl: {
    imageSrc: ROMANCE_ART,
    objectPos: 'object-[68%_70%]',
    ribbonBg: 'from-[#0369A1] to-[#38BDF8]',
    accentHex: '#38BDF8',
    labelColor: 'text-[#0369A1]',
    backdropGradient: 'from-[#1D4E89] via-[#3B82F6] to-[#6B4C9A]',
    customScene: 'abdl',
  },
  aftercare: {
    imageSrc: TILE_SENSUAL_ELIXIR_IMG,
    objectPos: 'object-center',
    ribbonBg: 'from-[#15803D] to-[#22C55E]',
    accentHex: '#4ADE80',
    labelColor: 'text-[#15803D]',
    backdropGradient: 'from-[#14532D] via-[#15803D] to-[#0A311B]',
  },
};
