import { ActionCard, CategoryMeta, IntensityMeta } from '../types/game';
import { ABDL_CARDS } from './catalog/abdlCatalog';
import { ANAL_CARDS } from './catalog/analCatalog';
import { AFTERCARE_CARDS, CONNECTION_CARDS } from './catalog/connectionAndAftercare';
import { IMPACT_CARDS, ROLEPLAY_CARDS } from './catalog/impactAndRoleplay';
import { ORAL_CARDS, PENETRATIVE_CARDS } from './catalog/oralAndPenetrative';
import { BONDAGE_CARDS, SENSATION_CARDS } from './catalog/sensationAndBondage';
import { TOYS_CARDS } from './catalog/toysCatalog';
import { POWER_COMMANDS_CARDS, VERBAL_DIRTY_CARDS } from './catalog/verbalAndCommands';
import { inferMutualComfort, inferSubThemesFromCard } from './comfort';
import {
  inferRequiredItemAlternatives,
  inferRequiredItemsFromPrompt,
  inferSceneEffects,
} from './items';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'connection',
    label: 'Connection & Touch',
    description:
      'Eye contact, breath synchronization, slow kissing, massage, and skin-on-skin warmth.',
    defaultEnabled: true,
  },
  {
    id: 'sensation',
    label: 'Sensation & Temperature',
    description:
      'Blindfolds, ice and warm contrast, feathers, brushes, textures, and sensory focus.',
    defaultEnabled: true,
  },
  {
    id: 'bondage',
    label: 'Bondage & Restraint',
    description:
      'Soft wrist or ankle ties, scarves, collar leads, held posture, and gentle immobilization.',
    defaultEnabled: false,
  },
  {
    id: 'impact',
    label: 'Impact Play',
    description:
      'Open-palm spanking, soft floggers, paddles, nibbles, light hair pulls, and warm-up contrast.',
    defaultEnabled: false,
  },
  {
    id: 'verbal_dirty',
    label: 'Dirty Talk & Praise',
    description:
      'Verbatim explicit confessions, erotic praise, whispered fantasies, and vocal feedback—no commands.',
    defaultEnabled: true,
  },
  {
    id: 'power_commands',
    label: 'Commands & Protocol',
    description:
      'Verbatim spoken commands, kneeling postures, permission checks, three-rule contracts, and titles.',
    defaultEnabled: false,
  },
  {
    id: 'roleplay',
    label: 'Roleplay & Scenarios',
    description:
      'Specific character dynamics, stranger-at-the-bar setups, tension scenes, and dramatic openers.',
    defaultEnabled: false,
  },
  {
    id: 'oral',
    label: 'Oral & Manual',
    description:
      'Dedicated hand and mouth techniques, teasing rhythms, edging holds, and focused worship.',
    defaultEnabled: true,
  },
  {
    id: 'penetrative',
    label: 'Positions & Penetrative',
    description:
      'Specific angles, pillow props, tempo shifts, deep grinding, and rhythm control.',
    defaultEnabled: true,
  },
  {
    id: 'anal',
    label: 'Anal Play',
    description:
      'External buttcheek & perineum massage, anal rimming, lubricated finger prep, butt plugs, anal beads, and deep anal play.',
    defaultEnabled: false,
  },
  {
    id: 'toys',
    label: 'Toys & Props',
    description:
      'Vibrators, glass wands, warm oils, clips, and dual-stimulation props.',
    defaultEnabled: false,
  },
  {
    id: 'abdl',
    label: 'Diapers & ABDL',
    description:
      'Fresh taping, baby powder and wipes, adult pacifiers, warm bottles, over-diaper teasing, and padded care.',
    defaultEnabled: false,
  },
  {
    id: 'aftercare',
    label: 'Aftercare & Rekindle',
    description:
      'Grounding warmth, cool-down resets, hydration, extended cuddling, and soothing rubs.',
    defaultEnabled: false,
  },
];

export const MAIN_CATEGORIES: CategoryMeta[] = CATEGORIES.filter(
  (c) => c.id !== 'aftercare'
);

export const INTENSITY_TIERS: IntensityMeta[] = [
  {
    tier: 1,
    label: 'Tier 1 · Warmth',
    summary:
      'Clothed or partially undressed touch, eye contact, kissing, and gentle teasing.',
  },
  {
    tier: 2,
    label: 'Tier 2 · Sensual',
    summary:
      'Full undressing, sensual massage, blindfolds, explicit whispers, and heavy foreplay.',
  },
  {
    tier: 3,
    label: 'Tier 3 · Explicit',
    summary:
      'Focused oral/manual stimulation, edging, penetrative positions, bondage, and toys.',
  },
  {
    tier: 4,
    label: 'Tier 4 · Uninhibited',
    summary:
      'High-intensity combinations, bound edging, explicit commands, impact, and peak endurance.',
  },
];

function enrichCard(card: ActionCard): ActionCard {
  const sceneEffects = inferSceneEffects({
    prompt: card.prompt,
    category: card.category,
    tags: card.tags,
    intensity: card.intensity,
    isFinale: card.isFinale,
    explicit: card.sceneEffects,
  });
  const reqSet = new Set(
    inferRequiredItemsFromPrompt(card.prompt, card.requiredItems)
  );
  if (
    sceneEffects.requiresDiaper ||
    sceneEffects.setsDiaper ||
    sceneEffects.requiresWetDiaper ||
    sceneEffects.requiresDryDiaper
  ) {
    reqSet.add('adult_diapers');
  }
  if (sceneEffects.requiresOnesie || sceneEffects.setsOnesie) {
    reqSet.add('onesie');
  }
  if (sceneEffects.requiresPlasticPants || sceneEffects.setsPlasticPants) {
    reqSet.add('plastic_pants');
  }
  if (sceneEffects.setsPacifier) {
    reqSet.add('adult_pacifier');
  }
  if (sceneEffects.requiresButtPlug || sceneEffects.setsButtPlug) {
    reqSet.add('butt_plug');
  }
  const reqItems = Array.from(reqSet);
  const requiredItemAlternatives = inferRequiredItemAlternatives(
    card.prompt,
    reqItems,
    card.requiredItemAlternatives
  );
  return {
    ...card,
    requiredItems: reqItems,
    ...(requiredItemAlternatives ? { requiredItemAlternatives } : {}),
    subThemes: inferSubThemesFromCard({
      category: card.category,
      prompt: card.prompt,
      tags: card.tags,
      requiredItems: reqItems,
      explicit: card.subThemes,
    }),
    mutualComfort:
      card.mutualComfort ??
      inferMutualComfort({ category: card.category, prompt: card.prompt }),
    sceneEffects,
  };
}

const RAW_STARTER_CARDS: ActionCard[] = [
  {
    id: 'starter_eye_contact',
    title: 'Unbroken Gaze',
    category: 'connection',
    intensity: 1,
    tags: ['Eye Contact', 'Breath'],
    cost: 0,
    durationSec: 60,
    prompt:
      '{lead} and {rec} sit facing each other knees-touching with palms flat over each other’s hearts. Hold steady eye contact and inhale together for four seconds, exhale for six, for one full minute.',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: -1,
    isStarter: true,
    comboRule: {
      precededByTags: ['Touch', 'Kissing'],
      description: 'If preceded by Touch or Kissing: +1 Desire & -1 additional Cool-Down.',
      bonusDesire: 1,
      bonusClimax: 0,
      coolDownDelta: -1,
    },
  },
  {
    id: 'starter_neck_kisses',
    title: 'Pulse Point Kisses',
    category: 'connection',
    intensity: 1,
    tags: ['Kissing', 'Tease'],
    cost: 0,
    durationSec: 60,
    prompt:
      '{lead} tilts {recPos} chin slightly up and leads six slow, open-mouthed kisses from behind {pos} ear down the side of {pos} throat to the collarbone, pausing three seconds at the pulse point.',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: 0,
    isStarter: true,
    comboRule: {
      precededByTags: ['Breath', 'Eye Contact'],
      description: 'If preceded by Breath or Eye Contact: +1 Climax Gauge.',
      bonusDesire: 0,
      bonusClimax: 1,
    },
  },
  {
    id: 'starter_shoulder_massage',
    title: 'Slow Shoulder Melt',
    category: 'connection',
    intensity: 1,
    tags: ['Massage', 'Touch'],
    cost: 0,
    durationSec: 90,
    prompt:
      '{lead} stands or sits behind {rec}, kneading both trapezius ridges and the base of {pos} skull with firm circular thumbs for sixty seconds before sweeping flat palms slowly down to the small of {pos} back.',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: -1,
    isStarter: true,
  },
  {
    id: 'starter_fingertip_map',
    title: 'Fingertip Tracing',
    category: 'connection',
    intensity: 1,
    tags: ['Touch', 'Sensory'],
    cost: 0,
    durationSec: 60,
    prompt:
      '{lead} asks {rec} to close {pos} eyes, then trails the backs of fingernails lightly from {recPos} inner wrist up the forearm, across the ribs, and down the outer thigh—never grabbing.',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: 0,
    isStarter: true,
    comboRule: {
      precededByTags: ['Massage', 'Kissing'],
      description: 'If preceded by Massage or Kissing: +1 Desire Point & Draw 1 card.',
      bonusDesire: 1,
      bonusClimax: 0,
      bonusDraw: 1,
    },
  },
  {
    id: 'starter_whispered_want',
    title: 'Whispered Craving',
    category: 'connection',
    intensity: 1,
    tags: ['Verbal', 'Tease'],
    cost: 0,
    durationSec: 45,
    prompt:
      '{lead} presses lips against {recPos} ear and whispers slowly: "Tonight I want my hands all over your hips while I take my time kissing down your chest—tell me yes if you want me to start there, {rec}."',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: 0,
    isStarter: true,
    comboRule: {
      precededByTags: ['Eye Contact', 'Kissing'],
      description: 'If preceded by Eye Contact or Kissing: +1 Desire & +1 Climax Gauge.',
      bonusDesire: 1,
      bonusClimax: 1,
    },
  },
  {
    id: 'starter_layer_off',
    title: 'Unhurried Undressing',
    category: 'connection',
    intensity: 1,
    tags: ['Touch', 'Tease'],
    cost: 0,
    durationSec: 60,
    prompt:
      '{lead} unbuttons or slides off one outer garment from {rec} over twenty slow seconds, kissing each newly exposed collarbone, shoulder, and rib along the way.',
    desireGain: 2,
    climaxGain: 2,
    coolDownDelta: 0,
    isStarter: true,
  },
  {
    id: 'starter_hand_guided',
    title: 'Palm-Guided Path',
    category: 'connection',
    intensity: 1,
    tags: ['Touch', 'Manual'],
    cost: 0,
    durationSec: 60,
    prompt:
      '{lead} places {recPos} palm flat against {leadPos} collarbone, covers {pos} hand, and slowly guides it down over chest, stomach, and hip bone at the exact pressure desired.',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: 0,
    isStarter: true,
    comboRule: {
      precededByTags: ['Verbal', 'Sensory'],
      description: 'If preceded by Verbal or Sensory: +1 Climax Gauge & Draw 1 card.',
      bonusDesire: 0,
      bonusClimax: 1,
      bonusDraw: 1,
    },
  },
  {
    id: 'starter_breath_chest',
    title: 'Chest-to-Chest Sync',
    category: 'connection',
    intensity: 1,
    tags: ['Breath', 'Touch'],
    cost: 0,
    durationSec: 60,
    prompt:
      '{lead} and {rec} pull flush chest-to-chest with arms locked around each other’s lower back, pressing foreheads together and matching six slow, audible exhales.',
    desireGain: 2,
    climaxGain: 1,
    coolDownDelta: -1,
    isStarter: true,
  },
];

export const STARTER_CARDS: ActionCard[] = RAW_STARTER_CARDS.map(enrichCard);

export const MARKET_CARDS: ActionCard[] = [
  ...CONNECTION_CARDS,
  ...SENSATION_CARDS,
  ...BONDAGE_CARDS,
  ...IMPACT_CARDS,
  ...VERBAL_DIRTY_CARDS,
  ...POWER_COMMANDS_CARDS,
  ...ROLEPLAY_CARDS,
  ...ORAL_CARDS,
  ...PENETRATIVE_CARDS,
  ...ANAL_CARDS,
  ...TOYS_CARDS,
  ...ABDL_CARDS,
  ...AFTERCARE_CARDS,
];

export const MARKET_CARD_BY_ID: Record<string, ActionCard> = Object.fromEntries(
  MARKET_CARDS.map((card) => [card.id, card])
);

const RAW_FINALE_CARDS: ActionCard[] = [
  {
    id: 'finale_mutual_climax',
    title: 'The Cooperative Crescendo',
    category: 'penetrative',
    intensity: 4,
    tags: ['Penetrative', 'Eye Contact', 'Breath'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} settle into deep face-to-face alignment with a pillow under {recPos} butt, chests pressed flush, and {penisIntoVagina}. Keep eyes locked, add steady hand stimulation where needed, and match hip thrusts together—pausing for five slow breaths whenever either nears climax—until both finish together.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_alternating_climax',
    title: 'Devoted Turns: Both Finish',
    category: 'oral',
    intensity: 3,
    tags: ['Oral', 'Manual', 'Kissing'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Take turns giving one partner completely undivided focus first: {lead} uses unbroken licking, lip suction, and slick hand strokes across {recOralTarget} until {rec} climaxes completely—then switch positions immediately so {rec} guides {lead} all the way to climax with kissing, oral, and steady strokes.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_oral_devotion',
    title: 'Unconditional Oral Finale',
    category: 'oral',
    intensity: 3,
    tags: ['Oral', 'Manual', 'Eye Contact'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} settle into comfortable side-by-side 69 (or take focused turns propped high on pillows) dedicating unbroken tongue licking, lip suction, and slick hand strokes across {bothOralGen} until both climax completely with zero rush.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_sensory_surrender',
    title: 'Sensory Surrender Finale',
    category: 'sensation',
    intensity: 3,
    tags: ['Sensory', 'Tease', 'Breath'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} secures a soft blindfold over {recPos} eyes and brings {rec} to full climax using warm mouth suction, slick fingers, cool-warm skin contrast, and breathless whispers—then removes the blindfold and trades roles so {lead} also climaxes completely.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_bondage_surrender',
    title: 'Bound & Mutual Release Finale',
    category: 'bondage',
    intensity: 3,
    tags: ['Restraint', 'Sensory', 'Oral'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} ties {recPos} wrists comfortably overhead with a soft silk scarf and devotes uninterrupted licking, lip suction, and slick manual strokes across {recOralTarget} until {rec} climaxes—then unties {rec} so both hold close and carry {lead} to climax together through oral, manual, or shared rhythm.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_impact_rush',
    title: 'Crimson Heat & Dual Release Finale',
    category: 'impact',
    intensity: 4,
    tags: ['Impact', 'Touch', 'Oral'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} alternates eight warm, measured open-palm spanks across {recPos} buttcheeks with relentless hand strokes and licking across {recOralTarget} until flushed heat carries {rec} into climax—followed by soothing palm rubs and dedicated focus from {rec} to bring {lead} to climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_toy_duet',
    title: 'Amplified Duet Finale',
    category: 'toys',
    intensity: 3,
    tags: ['Toys', 'Oral', 'Touch'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} coats {recManualTarget} in warm slick lube and holds a vibrator on medium-high setting on {externalRubSpot} paired with mouth suction on {recOralTarget} until {rec} climaxes—and simultaneously or next in turn guides {lead} to a full climax with hands, mouth, or shared toy rhythm.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_power_command',
    title: 'Final Command & Shared Climax',
    category: 'power_commands',
    intensity: 4,
    tags: ['Power', 'Verbal', 'Restraint'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} pins {recPos} wrists gently at the small of {pos} back and commands firmly: "Hold this exact angle and ask cleanly when you’re ready—don’t hold back a single sound, {rec}." Carry both through steady strokes on {recManualTarget}, {leadOralTarget}, or {penisIntoVagina} until both finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_roleplay_climax',
    title: 'After-Hours Curtain Call',
    category: 'roleplay',
    intensity: 3,
    tags: ['Roleplay', 'Verbal', 'Kissing'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} pulls {rec} flush against the headboard staying fully in tonight’s scenario—blending urgent whispered lines with intense stimulation across {recManualTarget}, {leadOralTarget}, or {penisIntoVagina} until both partners finish together or back-to-back in breathless closeness.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_abdl_comfort',
    title: 'Cradled Padding & Mutual Release',
    category: 'abdl',
    intensity: 3,
    tags: ['ABDL', 'Oral', 'Aftercare'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} unfastens {recPos} diaper tabs halfway down to frame {recManualTarget} on plush padding, guiding {rec} to climax with praise and steady touch—then stays close as both ensure {lead} also finishes comfortably before resting close together and cleansing gently with warm wipes.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_anal_bliss',
    title: 'Deep Anal & Mutual Bliss Finale',
    category: 'anal',
    intensity: 4,
    tags: ['Anal', 'Toys', 'Oral'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} warms {recPos} buttcheeks and anus with generous personal lube and slow anal rimming, pairing gentle lubricated finger (or glass wand) pressure inside {recPos} anus with steady strokes on {recOralTarget} until {rec} climaxes—then both settle close so {lead} finishes too before warm washcloth aftercare.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_sensual_merge',
    title: 'Slow Burn Union',
    category: 'connection',
    intensity: 1,
    tags: ['Touch', 'Kissing', 'Breath'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} wrap legs tightly together bare-skinned, press foreheads flush, and blend deep open-mouthed kissing with heavy pelvic grinding and mutual hand or mouth attention across {bothOralGen} until both reach a warm, unhurried climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
];

export const FINALE_CARDS: ActionCard[] = RAW_FINALE_CARDS.map(enrichCard);
