import { CategoryId } from '../types/game';

export type CustomArtSceneKind = 'verbal_dirty';

export interface CategoryVisualTheme {
  imageSrc: string;
  objectPos: string;
  ribbonBg: string;
  accentHex: string;
  labelColor: string;
  backdropGradient: string;
  customScene?: CustomArtSceneKind;
}

const ROMANCE_ART =
  '/assets/aistudio/Gemini_Generated_Image_27wk6b27wk6b27wk_04323173.jpeg';
const SENSATION_ICE_FIRE_ART =
  '/assets/aistudio/Gemini_Generated_Image_theinptheinpthei_e05713d4.jpeg';
const IMPACT_PADDLE_ART =
  '/assets/aistudio/Gemini_Generated_Image_63ep4363ep4363ep_bd1db466.jpeg';
const PASSION_ART = '/src/assets/images/card_art_passion_1795711603901.jpg';
const POUCH_ART = '/src/assets/images/velvet_token_pouch_1795709234606.jpg';
const ABDL_ART = '/assets/aistudio/ABDL_Image_b1358f96.jpeg';
const ANAL_ART = '/assets/aistudio/pexels-cottonbro-6754656_038779dd.jpg';
const TOYS_ART = '/assets/aistudio/toys_and_props_square.jpg';
const PENETRATIVE_ART =
  '/assets/aistudio/si-v4-728px-Sex-Positions-Summary-Version-2.jpg_e9026477.webp';
const ORAL_ART =
  '/assets/aistudio/Gemini_Generated_Image_4a4w514a4w514a4w_f5b241f7.jpeg';
const POWER_COMMANDS_ART =
  '/assets/aistudio/Gemini_Generated_Image_njvjefnjvjefnjvj_0aa2ba47.jpeg';
const ROLEPLAY_ART =
  '/assets/aistudio/Gemini_Generated_Image_ufnyn4ufnyn4ufny_05875064.jpeg';
const VERBAL_DIRTY_ART =
  '/assets/aistudio/Gemini_Generated_Image_vjoaygvjoaygvjoa_fd246f08.jpeg';
const BONDAGE_ART = '/assets/aistudio/mr10-medium_e368d318.webp';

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
    objectPos: 'object-[center_30%]',
    ribbonBg: 'from-[#B45309] to-[#E11D48]',
    accentHex: '#FB923C',
    labelColor: 'text-[#9A3412]',
    backdropGradient: 'from-[#6D1B2B] via-[#9A3412] to-[#3B0D16]',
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
    imageSrc: BONDAGE_ART,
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
    imageSrc: VERBAL_DIRTY_ART,
    objectPos: 'object-[center_25%]',
    ribbonBg: 'from-[#8A4D18] to-[#D97706]',
    accentHex: '#F59E0B',
    labelColor: 'text-[#8A4D18]',
    backdropGradient: 'from-[#782B19] via-[#9E4223] to-[#4A1C0D]',
  },
  power_commands: {
    imageSrc: POWER_COMMANDS_ART,
    objectPos: 'object-[center_25%]',
    ribbonBg: 'from-[#7C2D12] to-[#B45309]',
    accentHex: '#FBBF24',
    labelColor: 'text-[#7C2D12]',
    backdropGradient: 'from-[#5C220F] via-[#8F4711] to-[#3B1508]',
  },
  roleplay: {
    imageSrc: ROLEPLAY_ART,
    objectPos: 'object-[center_25%]',
    ribbonBg: 'from-[#4338CA] to-[#7C3AED]',
    accentHex: '#818CF8',
    labelColor: 'text-[#4338CA]',
    backdropGradient: 'from-[#31288F] via-[#532E9E] to-[#1D164F]',
  },
  oral: {
    imageSrc: ORAL_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#BE185D] to-[#DB2777]',
    accentHex: '#F472B6',
    labelColor: 'text-[#BE185D]',
    backdropGradient: 'from-[#881349] via-[#BE185D] to-[#520B2B]',
  },
  penetrative: {
    imageSrc: PENETRATIVE_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#9F1239] to-[#E11D48]',
    accentHex: '#FB7185',
    labelColor: 'text-[#9F1239]',
    backdropGradient: 'from-[#7F1D1D] via-[#B91C45] to-[#4A0D1C]',
  },
  anal: {
    imageSrc: ANAL_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#581C87] to-[#9333EA]',
    accentHex: '#C084FC',
    labelColor: 'text-[#581C87]',
    backdropGradient: 'from-[#4C1D95] via-[#7E22CE] to-[#2E1065]',
  },
  toys: {
    imageSrc: TOYS_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#0F766E] to-[#14B8A6]',
    accentHex: '#2DD4BF',
    labelColor: 'text-[#0F766E]',
    backdropGradient: 'from-[#115E59] via-[#0D9488] to-[#083B37]',
  },
  abdl: {
    imageSrc: ABDL_ART,
    objectPos: 'object-center',
    ribbonBg: 'from-[#0369A1] to-[#38BDF8]',
    accentHex: '#38BDF8',
    labelColor: 'text-[#0369A1]',
    backdropGradient: 'from-[#1D4E89] via-[#3B82F6] to-[#6B4C9A]',
  },
  aftercare: {
    imageSrc: TILE_SENSUAL_ELIXIR_IMG,
    objectPos: 'object-center',
    ribbonBg: 'from-[#C2410C] to-[#F59E0B]',
    accentHex: '#FDBA74',
    labelColor: 'text-[#9A3412]',
    backdropGradient: 'from-[#6C260C] via-[#9A3412] to-[#3D1405]',
  },
};
