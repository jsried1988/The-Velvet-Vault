import { ActionCard, CategoryMeta, IntensityMeta } from '../types/game';
import { ABDL_CARDS } from './catalog/abdlCatalog';
import { ANAL_CARDS } from './catalog/analCatalog';
import { AFTERCARE_CARDS, CONNECTION_CARDS } from './catalog/connectionAndAftercare';
import { IMPACT_CARDS } from './catalog/impactAndRoleplay';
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
      'Waist-up undressing, sensual massage, blindfolds, explicit whispers, and heated foreplay.',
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
      '{lead} presses {leadPosPron} lips against {recPos} ear and whispers slowly: "Tonight I want my hands all over your hips while I take my time kissing down your chest—tell me yes if you want me to start there, {rec}."',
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
      '{lead} places {recPos} palm flat against {leadPosPron} collarbone, covers {pos} hand, and slowly guides it down over chest, stomach, and hip bone at the exact pressure desired.',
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
  // CONNECTION (5) — intimacy, eye contact, kissing, grinding, full-body closeness
  {
    id: 'finale_connection_1',
    title: 'Slow Burn Union',
    category: 'connection',
    intensity: 1,
    tags: ['Touch', 'Kissing', 'Breath'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} wrap legs tightly together bare-skinned, press foreheads flush, and match deep open-mouthed kissing with heavy pelvic grinding and mutual hand strokes across {recManualTarget} and {leadManualTarget} until both reach a warm, unhurried climax together.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_connection_2',
    title: 'Locked-Gaze Heartbeat',
    category: 'connection',
    intensity: 1,
    tags: ['Eye Contact', 'Touch', 'Breath'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} sit upright face-to-face in a tangled embrace with palms resting over each other’s hearts, matching slow breaths and unbroken eye contact while moving together with unhurried hip friction and tender hand stimulation until both finish close and connected.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_connection_3',
    title: 'Side-Spoon Whispered Finish',
    category: 'connection',
    intensity: 2,
    tags: ['Touch', 'Kissing', 'Breath'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. {lead} curls tightly behind {rec} in a bare-skinned side spoon, wrapping one arm over {recPos} chest and pressing lips along {pos} shoulder while guiding smooth, steady hand strokes across {recManualTarget} until {rec} releases—then turns face-to-face so {rec} holds and strokes {lead} all the way home.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_connection_4',
    title: 'Forehead-to-Forehead Friction',
    category: 'connection',
    intensity: 2,
    tags: ['Kissing', 'Touch', 'Eye Contact'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} lace fingers together beside stacked pillows, pressing chests and pelvises flush for long, slow rocking friction paired with tender neck kisses and quiet mutual hand guidance across {recManualTarget} and {leadManualTarget} until both finish in a shared embrace.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_connection_5',
    title: 'Unrushed Embrace & Mutual Peak',
    category: 'connection',
    intensity: 2,
    tags: ['Touch', 'Massage', 'Breath'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Take turns cradling each other close: {lead} anchors {rec} warmly against {leadPosPron} chest, smoothing one palm down {recPos} spine while using unhurried, attentive touch across {recManualTarget} until {rec} climaxes—then trades places so {rec} holds {lead} close through a matching warm finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // SENSATION (5) — blindfolds, temperature contrast, brushes, touch layering, heightened nerves
  {
    id: 'finale_sensation_1',
    title: 'Blindfolded Contrast Crescendo',
    category: 'sensation',
    intensity: 3,
    tags: ['Sensory', 'Tease', 'Breath'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} secures a soft blindfold over {recPos} eyes and layers chilled air, cool fingertip sweeps, and warm slick manual strokes across {recManualTarget} until heightened contrast carries {rec} into climax—then lifts the blindfold and trades roles so {lead} experiences the same electric finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_sensation_2',
    title: 'Ice & Warm Palm Release',
    category: 'sensation',
    intensity: 3,
    tags: ['Sensory', 'Manual', 'Breath'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} glides an ice cube slowly down {recPos} collarbones, ribs, and inner thighs before chasing every chilled line with hot open palms and steady, slick hand strokes across {recManualTarget} until {rec} climaxes—then trades turns so {rec} guides {lead} to peak with the same hot-cold wave.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_sensation_3',
    title: 'Silk-Brush Overdrive',
    category: 'sensation',
    intensity: 2,
    tags: ['Sensory', 'Tease', 'Touch'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. {lead} sweeps a soft brush lightly across {recPos} neck, inner wrists, and thighs while steadily building firmer slick palm strokes across {recManualTarget} until the contrast drives {rec} over the edge—then trades roles and repeats slowly for {lead}.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_sensation_4',
    title: 'Darkened Room Audio Focus',
    category: 'sensation',
    intensity: 2,
    tags: ['Sensory', 'Breath', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} dims the room and slips headphones over {recPos} ears (or asks {rec} to keep eyes closed in quiet), using unpredictable featherlight fingertip trails, warm breath, and unbroken hand pressure across {recManualTarget} until {rec} crests—then swaps roles so {lead} finishes immersed in pure sensation.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_sensation_5',
    title: 'Radiant Touch Layering',
    category: 'sensation',
    intensity: 2,
    tags: ['Sensory', 'Massage', 'Manual'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. With no extra tools needed, {lead} alternates firm fingertip pressure down {recPos} spine, cool blowing breath across sensitive skin, and rhythmic oiled hand strokes across {recManualTarget} until {rec} shakes through climax—then lets {rec} take the lead for {lead}’s release.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // BONDAGE (5) — restraints, helplessness, slack checks, surrender, mutual release
  {
    id: 'finale_bondage_1',
    title: 'Overhead Silk Surrender',
    category: 'bondage',
    intensity: 3,
    tags: ['Restraint', 'Sensory', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} ties {recPos} wrists comfortably overhead with a soft silk scarf, verifies two-finger slack, and devotes unbroken slick hand strokes and teasing hip pressure across {recManualTarget} until {rec} climaxes completely—then unties both wrists and massages them warm as {rec} guides {lead} to climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_bondage_2',
    title: 'Front-Cuffed Yield',
    category: 'bondage',
    intensity: 3,
    tags: ['Restraint', 'Touch', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} secures soft wrist cuffs together in front of {rec}, resting {pos} joined hands high against {leadPosPron} shoulders while driving steady, relentless hand strokes across {recManualTarget} and deep kisses down {pos} throat until {rec} lets go—then releases the cuffs and trades turns for {lead}.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_bondage_3',
    title: 'Pinned Wrists Hold-Still Finale',
    category: 'bondage',
    intensity: 3,
    tags: ['Restraint', 'Breath', 'Manual'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. Using firm hand bondage only, {lead} pins {recPos} wrists gently against the pillows beside {pos} ears and keeps {rec} helplessly still while grinding pelvis-to-pelvis and building slick, rhythmic manual pressure across {recManualTarget} until {rec} finishes—then reverses roles so {lead} yields just as completely.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_bondage_4',
    title: 'Headboard Rope & Release',
    category: 'bondage',
    intensity: 4,
    tags: ['Restraint', 'Sensory', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} anchors {recPos} wrists comfortably to the headboard with soft bondage rope and checks easy release before delivering escalating waves of chest teasing, inner-thigh gripping, and slick hand strokes across {recManualTarget} until {rec} climaxes—then unfastens every knot gently and stays close to bring {lead} to peak.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_bondage_5',
    title: 'Ankle-Cuffed Wide Surrender',
    category: 'bondage',
    intensity: 4,
    tags: ['Restraint', 'Tease', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} clips soft ankle cuffs onto {rec} with knees propped open on pillows, pairing gentle thigh restraint with unbroken slick strokes across {recManualTarget} and breathless eye contact until {rec} climaxes—then unclips the ankle cuffs and rubs {recPos} ankles warm before completing {lead}’s turn.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // IMPACT (5) — rhythmic strikes, warm sting, soothing rubs, adrenaline rush
  {
    id: 'finale_impact_1',
    title: 'Crimson Hand & Dual Rush',
    category: 'impact',
    intensity: 3,
    tags: ['Impact', 'Touch', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} alternates sets of six warm, measured open-palm spanks across {recPos} buttcheeks with soothing palm rubs and relentless slick hand strokes across {recManualTarget} until flushed heat carries {rec} into climax—then rests hands soothingly while {rec} brings {lead} all the way to peak.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_impact_2',
    title: 'Padded Paddle Crescendo',
    category: 'impact',
    intensity: 3,
    tags: ['Impact', 'Toys', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} lands rhythmic cushioned padded-paddle thuds across {recPos} buttcheeks, pausing every four thuds to knead warmth straight into the skin while building rapid hand strokes across {recManualTarget} until {rec} climaxes—then trades places so both finish riding the warm adrenaline rush.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_impact_3',
    title: 'Leather Paddle Sting & Soothe',
    category: 'impact',
    intensity: 4,
    tags: ['Impact', 'Toys', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. With {rec} draped comfortably across pillows, {lead} delivers crisp leather paddle strikes in alternating bursts across {recPos} buttcheeks, chasing each wave with warm flat-palm rubs and focused manual stimulation on {recManualTarget} until {rec} peaks—followed by warm soothing care and {lead}’s release.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_impact_4',
    title: 'Flogger Sweep Escalation',
    category: 'impact',
    intensity: 3,
    tags: ['Impact', 'Sensory', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} builds from soft fluttering flogger sweeps into steady, heavy thuds across {recPos} upper thighs and buttcheeks, weaving each burst directly into intense slick hand strokes across {recManualTarget} until {rec} crests—then slows into soft strokes and trades focus so {lead} finishes too.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_impact_5',
    title: 'Over-the-Knee Rhythm Peak',
    category: 'impact',
    intensity: 3,
    tags: ['Impact', 'Position', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} drapes {rec} over-the-knee across {leadPosPron} lap, combining steady open-palm butt spanks with deep thigh kneading and firm, continuous hand stimulation right beneath on {recManualTarget} until {rec} reaches climax—then eases {rec} upright into a tight hug while both carry {lead} to climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // VERBAL / DIRTY TALK (5) — breathless praise, fantasy narration, vocal release, eye contact
  {
    id: 'finale_verbal_1',
    title: 'No-Secrets Confession Finish',
    category: 'verbal_dirty',
    intensity: 3,
    tags: ['Verbal', 'Eye Contact', 'Manual'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. Face-to-face with eyes locked, {lead} narrates every single sensation out loud without holding back—naming exactly what turns {obj} on most about {rec}—while driving steady slick strokes across {recManualTarget} and {leadManualTarget} until both confess out loud right as they climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_verbal_2',
    title: 'Ear-Whispered Countdown Release',
    category: 'verbal_dirty',
    intensity: 3,
    tags: ['Verbal', 'Breath', 'Manual'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. Pressing lips directly beside {recPos} ear, {lead} whispers raw, filthy praise and counts down slowly from ten to one in sync with speeding manual strokes across {recManualTarget} until {rec} lets go—then switches ears so {rec} talks {lead} all the way over the edge.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_verbal_3',
    title: 'Vocal Demand & Mutual Climax',
    category: 'verbal_dirty',
    intensity: 4,
    tags: ['Verbal', 'Power', 'Manual'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. Neither partner stays quiet: tell each other loudly and bluntly exactly what you want faster, harder, or closer while matching steady hand strokes across {recManualTarget} and {leadManualTarget}—no silence allowed until both climax loudly together.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_verbal_4',
    title: 'Praise-Flooded Surrender',
    category: 'verbal_dirty',
    intensity: 2,
    tags: ['Verbal', 'Kissing', 'Touch'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. {lead} kisses along {recPos} jawline and pours uninterrupted, breathless praise over {rec}—telling {obj} how incredible {sub} look{s} and feel{s}—while guiding smooth, attentive hand strokes on {recManualTarget} through climax, then reverses roles so {rec} showers {lead} in the same praise.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_verbal_5',
    title: 'Fantasy Finale Narration',
    category: 'verbal_dirty',
    intensity: 3,
    tags: ['Verbal', 'Tease', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. While grinding hips slowly flush and working steady slick strokes on {recManualTarget}, {lead} tells one vivid, unapologetic fantasy about this exact moment step by step until the story pushes {rec} over—then {rec} takes over narrating the ending as {lead} climbs to climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // POWER & COMMANDS (5) — posture hold, permission, counting, collar structure, disciplined finish
  {
    id: 'finale_power_1',
    title: 'Permission-Granted Climax',
    category: 'power_commands',
    intensity: 3,
    tags: ['Power', 'Verbal', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} holds {recPos} gaze firmly and instructs: "Keep your eyes on me and don’t finish until I count to three and tell you yes." {lead} drives unbroken slick strokes across {recManualTarget} right to the brink, grants clear permission on three, and carries {rec} over—then reverses command or follows up until both finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_power_2',
    title: 'Hands-Behind-Back Posture Peak',
    category: 'power_commands',
    intensity: 3,
    tags: ['Power', 'Position', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} directs {rec} to kneel straight with both hands clasped voluntarily behind {pos} lower back: "Hold this exact posture and let me take full control." Keeping that disciplined pose, {lead} guides steady manual strokes on {recManualTarget} until {rec} climaxes—then releases {rec} and swaps roles for {lead}.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_power_3',
    title: 'Strict Rhythm Countdown',
    category: 'power_commands',
    intensity: 4,
    tags: ['Power', 'Verbal', 'Restraint'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} pins {recPos} wrists gently at the small of {pos} back and dictates the exact tempo out loud—"Slow... steady... faster on five"—holding {rec} right on {leadPosPron} rhythm using slick strokes on {recManualTarget} until commanding release, then finishes together through matched rhythm.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_power_4',
    title: 'Collared Protocol Release',
    category: 'power_commands',
    intensity: 4,
    tags: ['Power', 'Restraint', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Holding a light, steady grip on {recPos} soft collar, {lead} instructs {rec} to stay completely composed and ask cleanly when ready: "Say please clearly and earn your finish." Guide {rec} straight through focused manual strokes on {recManualTarget}, then undo protocol gently so {lead} finishes too.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_power_5',
    title: 'Mirror-Held Final Order',
    category: 'power_commands',
    intensity: 3,
    tags: ['Power', 'Eye Contact', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Positioning {rec} directly in front of the mirror (or locking eyes face-to-face), {lead} steps behind with one hand flat over {recPos} chest and delivers one final order: "Watch yourself let go completely while I hold you here." Carry {rec} over with steady strokes on {recManualTarget}, then finish {lead} close together.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // ORAL (5) — oral devotion, 69, alternating turns, edging-to-release, unhurried worship
  {
    id: 'finale_oral_1',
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
    id: 'finale_oral_2',
    title: 'Unconditional 69 Finale',
    category: 'oral',
    intensity: 3,
    tags: ['Oral', 'Manual', 'Eye Contact'],
    cost: 0,
    durationSec: 300,
    prompt:
      'Climax Gauge Full. {lead} and {rec} settle into comfortable side-by-side 69 propped neatly on pillows, dedicating unbroken tongue licking, lip suction, and slick hand strokes across {bothOralGen} until both climax completely with zero rush.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_oral_3',
    title: 'Pillow-Propped Oral Worship',
    category: 'oral',
    intensity: 3,
    tags: ['Oral', 'Touch', 'Breath'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {rec} reclines comfortably high against stacked pillows while {lead} kneels between {pos} legs, alternating broad warm tongue sweeps, steady lip suction, and slick hand assistance on {recOralTarget} until {rec} crests—then trade spots immediately so {lead} receives the same unhurried worship to climax.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_oral_4',
    title: 'Edge-Twice Oral Surge',
    category: 'oral',
    intensity: 4,
    tags: ['Oral', 'Tease', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} brings {rec} right to the edge twice with focused oral suction and slick strokes on {recOralTarget}, pausing for five cool breaths each time before driving all the way through climax on the third wave—then trades roles and gives {lead} the same relentless finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_oral_5',
    title: 'Eye-Contact Kneeling Finish',
    category: 'oral',
    intensity: 3,
    tags: ['Oral', 'Eye Contact', 'Verbal'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Seated upright at the edge of the bed, {rec} keeps soft hands in {leadPosPron} hair while holding steady eye contact as {lead} delivers deep, steady oral rhythm and slick hand strokes across {recOralTarget} straight through climax—then switch roles so {lead} finishes with the same gaze held tight.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // PENETRATIVE (5) — missionary crescendo, side-spoon, riding, rear-entry, bed-edge
  {
    id: 'finale_penetrative_1',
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
    id: 'finale_penetrative_2',
    title: 'Side-Spoon Deep Finish',
    category: 'penetrative',
    intensity: 4,
    tags: ['Penetrative', 'Touch', 'Breath'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. Curled tight in a bare-skinned side spoon with {recPos} top knee drawn forward, slide smoothly into {penisIntoVagina}. Keep one hand wrapped firmly over {recPos} ribs and one delivering steady stimulation where needed, rocking hips steadily deeper until both crest together.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_penetrative_3',
    title: 'Seated Lap & Riding Peak',
    category: 'penetrative',
    intensity: 4,
    tags: ['Penetrative', 'Position', 'Eye Contact'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. With one partner reclining comfortably against stacked pillows and the other straddling on top, unite in {penisIntoVagina} so the top partner sets the exact angle, grind, and depth. Keep chests close and palms anchored on each other’s hips until both ride smoothly over the edge together.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_penetrative_4',
    title: 'All-Fours Driven Crescendo',
    category: 'penetrative',
    intensity: 4,
    tags: ['Penetrative', 'Position', 'Touch'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. With {rec} kneeling comfortably on hands and knees across stacked pillows, align from behind with {penisIntoVagina}. Anchor hips firmly in both hands, keep steady breathing, and build from slow deep strokes into an accelerating rhythm until both finish breathless.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_penetrative_5',
    title: 'Edge-of-Bed Supported Union',
    category: 'penetrative',
    intensity: 4,
    tags: ['Penetrative', 'Position', 'Kissing'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. {rec} reclines near the edge of the bed with knees bent wide and hips supported on a pillow while {lead} stands firmly between {pos} legs to unite in {penisIntoVagina}. Lean in for deep kisses and steady hip rhythm, adding smooth manual assistance until both climax cleanly.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // ANAL (5) — generously lubricated rimming/finger/plug/toy/anal build into release
  {
    id: 'finale_anal_1',
    title: 'Deep Anal & Steady Release',
    category: 'anal',
    intensity: 4,
    tags: ['Anal', 'Toys', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} warms {recPos} buttcheeks with generous personal lube and pairs slow lubricated finger pressure (or a glass wand) inside {recPos} anus with firm, rhythmic hand strokes on {recManualTarget} until {rec} climaxes—then both settle close so {lead} finishes too before gentle warm washcloth care.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_anal_2',
    title: 'Butt-Plug Fullness Finale',
    category: 'anal',
    intensity: 3,
    tags: ['Anal', 'Toys', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} coats a comfortable silicone butt plug in generous lube, eases it slowly inside {recPos} anus with calm breathing, and builds continuous slick hand strokes across {recManualTarget} until fullness carries {rec} over the peak—then eases the plug out slowly and trades turns so {lead} finishes too.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_anal_3',
    title: 'Slow Outer-Rim & Finger Peak',
    category: 'anal',
    intensity: 3,
    tags: ['Anal', 'Sensory', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Using generous warm personal lube and zero rush, {lead} alternates soothing circular pressure around {recPos} outer anal ring and slow shallow lubricated finger thrusts with steady strokes across {recManualTarget} until {rec} climaxes—then relaxes close together to complete {lead}’s turn.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_anal_4',
    title: 'Pillow-Lifted Anal Synergy',
    category: 'anal',
    intensity: 4,
    tags: ['Anal', 'Position', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Propping {recPos} hips comfortably high over stacked pillows with abundant personal lube, {lead} matches slow, deep lubricated anal stimulation (finger or smooth anal toy) with unbroken manual strokes on {recManualTarget} until {rec} releases completely—followed by gentle cleansing and {lead}’s finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_anal_5',
    title: 'Warm Rim & Breathless Finish',
    category: 'anal',
    intensity: 4,
    tags: ['Anal', 'Touch', 'Breath'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} massages warm lube deeply across {recPos} buttcheeks and perineum before combining gentle, rhythmic anal rim attention with slow, firm hand strokes on {recManualTarget} until {rec} shakes through climax—then washes hands warmly and stays close while {rec} guides {lead} to peak.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // TOYS (5) — wand, bullet, remote vibe, glass wand/dildo, dual-toy duet
  {
    id: 'finale_toys_1',
    title: 'Wand Vibrator Surge Finale',
    category: 'toys',
    intensity: 3,
    tags: ['Toys', 'Touch', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} coats {recManualTarget} in warm lube and guides a wand vibrator on medium-high steadily over {externalRubSpot}, holding close eye contact until intense vibration carries {rec} straight through climax—then hands control over so {lead} finishes with the same amplified power.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_toys_2',
    title: 'Bullet Precision Peak',
    category: 'toys',
    intensity: 3,
    tags: ['Toys', 'Tease', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Using crisp pinpoint pressure, {lead} traces slow circles with a bullet vibrator right around {externalRubSpot}, stepping up pulse speed alongside steady slick hand strokes across {recManualTarget} until {rec} climaxes—then reverses roles so both experience a precise buzzing finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_toys_3',
    title: 'Remote-Vibe Wave Finale',
    category: 'toys',
    intensity: 3,
    tags: ['Toys', 'Power', 'Touch'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} takes full control of the remote vibe, cycling slowly between teasing low hums and surging high waves while kissing down {recPos} neck and keeping one steady palm flat on {pos} hips until {rec} climaxes—then passes the remote cleanly so {rec} guides {lead}’s turn to peak.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_toys_4',
    title: 'Slick Dildo & Hand Harmony',
    category: 'toys',
    intensity: 4,
    tags: ['Toys', 'Position', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Coating a smooth dildo generously with personal lube, {lead} builds slow, unhurried rhythm paired with steady external hand stimulation across {recManualTarget} until {rec} hits a full, rolling climax—then sets the toy gently aside and trades focus so {lead} finishes comfortably too.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_toys_5',
    title: 'Amplified Duet Together',
    category: 'toys',
    intensity: 3,
    tags: ['Toys', 'Eye Contact', 'Manual'],
    cost: 0,
    durationSec: 330,
    prompt:
      'Climax Gauge Full. Curl face-to-face with your favorite wand vibrator or bullet vibrator pressed right between bodies so both partners share the buzzing vibration simultaneously, adding slick hand strokes across {recManualTarget} and {leadManualTarget} until the shared hum carries both over the edge together.',
    requiredItemAlternatives: [['wand_vibrator', 'bullet_vibrator']],
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },

  // ABDL (5) — padded pressure, diaper tabs, crinkle, praise, warm wipes aftercare
  {
    id: 'finale_abdl_1',
    title: 'Cradled Padding & Mutual Release',
    category: 'abdl',
    intensity: 3,
    tags: ['ABDL', 'Touch', 'Aftercare'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} unfastens {recPos} adult diaper tabs halfway down to frame {recManualTarget} on plush padding, guiding {rec} to climax with gentle praise and steady slick hand strokes—then stays close as both ensure {lead} also finishes comfortably before resting together and cleansing gently with warm wipes.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_abdl_2',
    title: 'Over-Diaper Crinkle Crescendo',
    category: 'abdl',
    intensity: 3,
    tags: ['ABDL', 'Position', 'Touch'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Keeping the thick adult diaper fastened snug and crinkly, {lead} presses warm palms firmly against the padded front while grinding pelvis-to-pelvis and whispering reassuring praise until heavy over-padding pressure carries {rec} straight through climax—then trades close comfort so {lead} finishes too.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_abdl_3',
    title: 'Tucked-Tab Gentle Guide',
    category: 'abdl',
    intensity: 3,
    tags: ['ABDL', 'Verbal', 'Manual'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. With {rec} nestled back on stacked pillows in an adult diaper, {lead} softly folds the top front edge back without removing the padding and guides smooth, attentive hand strokes across {recManualTarget} paired with warm soothing praise until {rec} releases—followed by cozy cuddling and {lead}’s finish.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_abdl_4',
    title: 'Onesie-Unbuttoned Cozy Peak',
    category: 'abdl',
    intensity: 2,
    tags: ['ABDL', 'Touch', 'Aftercare'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. {lead} unsnaps the bottom of {recPos} onesie to reveal the soft adult diaper beneath, rubbing warm soothing circles over the padding before building steady rhythmic pressure over {recManualTarget} while holding {rec} snug against {leadPosPron} chest until release—then swaps hugs so {lead} finishes peacefully too.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
  {
    id: 'finale_abdl_5',
    title: 'Padded Spoon & Quiet Praise',
    category: 'abdl',
    intensity: 2,
    tags: ['ABDL', 'Breath', 'Aftercare'],
    cost: 0,
    durationSec: 360,
    prompt:
      'Climax Gauge Full. Curled close behind diapered {rec} in a warm side spoon, {lead} presses knees up softly to deepen padded pressure, murmuring calm, affectionate praise beside {recPos} ear while steady over-diaper palm strokes carry {rec} cleanly into climax—then finishes together wrapped close in a warm blanket.',
    desireGain: 0,
    climaxGain: 0,
    coolDownDelta: 0,
    mutualComfort: true,
    isFinale: true,
  },
];

export const FINALE_CARDS: ActionCard[] = RAW_FINALE_CARDS.map(enrichCard);
