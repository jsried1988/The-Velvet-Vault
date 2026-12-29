import {
  CardTag,
  CategoryId,
  ClothingItemId,
  EquipId,
  EquipMeta,
  IntensityTier,
  SceneEffects,
} from '../types/game';

export const CLOTHING_ITEM_IDS: ClothingItemId[] = [
  'cloth_top',
  'cloth_bottom',
  'cloth_underwear',
  'cloth_bra',
];

export const CLOTHING_ITEM_LABELS: Record<ClothingItemId, string> = {
  cloth_top: 'Shirt / Top',
  cloth_bra: 'Bra / Bralette',
  cloth_bottom: 'Pants / Shorts / Skirt',
  cloth_underwear: 'Underwear / Panties / Boxers',
};

export const EQUIP_ITEMS: EquipMeta[] = [
  // Clothing & Attire (worn at session start, tracked dynamically as layers come off)
  {
    id: 'cloth_top',
    label: 'Shirt / Top',
    group: 'Clothing & Attire',
    description: 'Upper-body shirt, tee, blouse, or sweater worn at the start of play.',
    defaultAvailable: true,
  },
  {
    id: 'cloth_bra',
    label: 'Bra / Bralette',
    group: 'Clothing & Attire',
    description: 'Bra or bralette worn under tops (automatically worn by female partners).',
    defaultAvailable: true,
  },
  {
    id: 'cloth_bottom',
    label: 'Pants / Shorts / Skirt',
    group: 'Clothing & Attire',
    description: 'Lower-body pants, shorts, skirt, or loungewear worn at the start.',
    defaultAvailable: true,
  },
  {
    id: 'cloth_underwear',
    label: 'Underwear / Panties / Boxers',
    group: 'Clothing & Attire',
    description: 'Inner layer worn underneath pants or skirts before undressing.',
    defaultAvailable: true,
  },

  // Room & Furniture
  {
    id: 'headboard',
    label: 'Bed Headboard / Posts',
    group: 'Room & Furniture',
    description:
      'Bracing hands against, tying scarves to, or anchoring cuffs on a headboard or bedpost.',
    defaultAvailable: true,
  },
  {
    id: 'open_wall',
    label: 'Open Wall',
    group: 'Room & Furniture',
    description: 'Standing pin-ups and leaning scenes against a bedroom wall.',
    defaultAvailable: true,
  },
  {
    id: 'closed_door',
    label: 'Closed Door / Doorway',
    group: 'Room & Furniture',
    description: 'Threshold embraces and pinned scenes against a closed bedroom door.',
    defaultAvailable: true,
  },
  {
    id: 'mirror',
    label: 'Bedroom Mirror',
    group: 'Room & Furniture',
    description: 'Mirror positioning, eye contact, and guided visual prompts.',
    defaultAvailable: true,
  },
  {
    id: 'chair',
    label: 'Sturdy Chair',
    group: 'Room & Furniture',
    description: 'Seated lap rides, interrogation seating, or chair restraint prompts.',
    defaultAvailable: true,
  },

  // Restraints & Bondage
  {
    id: 'blindfold',
    label: 'Blindfold / Eye Mask',
    group: 'Restraints & Bondage',
    description: 'Dedicated eye mask or dark eye covering.',
    defaultAvailable: true,
  },
  {
    id: 'silk_scarf',
    label: 'Silk Scarf / Satin Ribbon',
    group: 'Restraints & Bondage',
    description: 'Soft fabric scarf or ribbon for light ties, teasing, or draped eyes.',
    defaultAvailable: false,
  },
  {
    id: 'bondage_rope',
    label: 'Soft Bondage Rope / Strap',
    group: 'Restraints & Bondage',
    description: 'Soft cotton rope, robe belt, or under-mattress tether straps.',
    defaultAvailable: false,
  },
  {
    id: 'wrist_cuffs',
    label: 'Wrist Cuffs',
    group: 'Restraints & Bondage',
    description: 'Padded or velcro quick-release cuffs for wrists only.',
    defaultAvailable: false,
  },
  {
    id: 'ankle_cuffs',
    label: 'Ankle Cuffs',
    group: 'Restraints & Bondage',
    description: 'Padded quick-release cuffs for ankles only.',
    defaultAvailable: false,
  },
  {
    id: 'bondage_mitts',
    label: 'Bondage Mitts',
    group: 'Restraints & Bondage',
    description: 'Padded bondage mitts that keep fingers closed during teasing.',
    defaultAvailable: false,
  },
  {
    id: 'collar',
    label: 'Collar / Choker',
    group: 'Restraints & Bondage',
    description: 'Comfortable collar or neck choker worn during power or sensory scenes.',
    defaultAvailable: false,
  },
  {
    id: 'leash',
    label: 'Clip-On Leash / Lead',
    group: 'Restraints & Bondage',
    description: 'Short clip-on lead attached to a collar for gentle guiding.',
    defaultAvailable: false,
  },
  {
    id: 'spreader_bar',
    label: 'Spreader Bar',
    group: 'Restraints & Bondage',
    description: 'Padded thigh or ankle bar that holds knees wide apart.',
    defaultAvailable: false,
  },
  {
    id: 'chest_harness',
    label: 'Chest Harness',
    group: 'Restraints & Bondage',
    description: 'Soft adjustable leather, satin, or elastic chest harness worn around the torso.',
    defaultAvailable: false,
  },

  // Sensory, Temperature & Kitchen
  {
    id: 'feather',
    label: 'Feather',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Soft feather for light tickling and teasing trails.',
    defaultAvailable: false,
  },
  {
    id: 'soft_brush',
    label: 'Makeup / Soft Brush',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Fluffy cosmetic brush or soft bristle brush for skin sweeps.',
    defaultAvailable: true,
  },
  {
    id: 'pinwheel',
    label: 'Wartenberg Pinwheel',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Spoked metal sensory wheel for crisp prickly nerve trails.',
    defaultAvailable: false,
  },
  {
    id: 'ice_cubes',
    label: 'Ice Cubes',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Ice cubes for cold temperature trails and hot/cold contrast.',
    defaultAvailable: true,
  },
  {
    id: 'chilled_spoon',
    label: 'Chilled Metal Spoon',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Cold or warmed metal spoon for smooth temperature gliding.',
    defaultAvailable: false,
  },
  {
    id: 'smooth_stone',
    label: 'Smooth Massage Stone',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Polished river, basalt, or crystal stone for warm or cool skin gliding.',
    defaultAvailable: false,
  },
  {
    id: 'wooden_spoon',
    label: 'Wooden Spoon',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Smooth wooden kitchen spoon used for light taps or temperature play.',
    defaultAvailable: false,
  },
  {
    id: 'headphones',
    label: 'Headphones',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Over-ear headphones or earbuds for ambient audio sensory focus.',
    defaultAvailable: true,
  },
  {
    id: 'earplugs',
    label: 'Earplugs',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Soft foam earplugs for full quiet sensory deprivation.',
    defaultAvailable: false,
  },
  {
    id: 'finger_food',
    label: 'Chocolate / Fruit / Bite-Sized Treat',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Bite-sized sweets or fruit for blindfolded hand-feeding.',
    defaultAvailable: true,
  },
  {
    id: 'water_drink',
    label: 'Cool Water / Bedside Drink',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Bedside glass of water or drink for hydration and cooling sips.',
    defaultAvailable: true,
  },
  {
    id: 'warm_washcloth',
    label: 'Damp Washcloth',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Warm or cool damp washcloth for refreshing wipe-downs.',
    defaultAvailable: true,
  },
  {
    id: 'bath_towel',
    label: 'Bath Towel',
    group: 'Sensory, Temperature & Kitchen',
    description: 'Clean bath or dark towel to spread over sheets for oil play.',
    defaultAvailable: true,
  },

  // Impact & Clamps
  {
    id: 'open_hand',
    label: 'Open Hand / Bare-Palm Spanking',
    group: 'Impact & Clamps',
    description:
      'Bare open-palm spanks, warm-up taps, and thigh slaps (turn off if bare-hand spanking hurts your hand).',
    defaultAvailable: true,
  },
  {
    id: 'flogger',
    label: 'Flogger / Cat-o’-Nine',
    group: 'Impact & Clamps',
    description: 'Soft suede or leather multi-tailed flogger.',
    defaultAvailable: false,
  },
  {
    id: 'leather_paddle',
    label: 'Leather Paddle',
    group: 'Impact & Clamps',
    description: 'Firm flat leather paddle for crisp or heavy buttock impact.',
    defaultAvailable: false,
  },
  {
    id: 'padded_paddle',
    label: 'Padded Paddle',
    group: 'Impact & Clamps',
    description: 'Cushioned paddle for softer, thuddy buttock and diapered impact.',
    defaultAvailable: false,
  },
  {
    id: 'riding_crop',
    label: 'Riding Crop',
    group: 'Impact & Clamps',
    description: 'Flexible riding crop for precise stinging taps.',
    defaultAvailable: false,
  },
  {
    id: 'leather_belt',
    label: 'Folded Leather Belt / Strap',
    group: 'Impact & Clamps',
    description: 'Folded leather belt or broad strap.',
    defaultAvailable: false,
  },
  {
    id: 'cane',
    label: 'Cane',
    group: 'Impact & Clamps',
    description: 'Flexible cane for experienced high-intensity lines.',
    defaultAvailable: false,
  },
  {
    id: 'nipple_clamps',
    label: 'Padded Nipple Clamps',
    group: 'Impact & Clamps',
    description: 'Adjustable padded nipple clamps with quick-release.',
    defaultAvailable: false,
  },
  {
    id: 'clothespins',
    label: 'Wooden Clothespins',
    group: 'Impact & Clamps',
    description: 'Standard wooden clothespins for timed light pinching.',
    defaultAvailable: false,
  },
  {
    id: 'suction_cups',
    label: 'Silicone Suction Cups',
    group: 'Impact & Clamps',
    description: 'Gentle silicone suction cups for nipple or skin sensitivity.',
    defaultAvailable: false,
  },

  // Vibrators, Toys & Lubricants
  {
    id: 'wand_vibrator',
    label: 'Wand Vibrator',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Full-size rumbly wand vibrator for broad external stimulation.',
    defaultAvailable: false,
  },
  {
    id: 'bullet_vibrator',
    label: 'Bullet Vibrator',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Compact bullet vibrator for pinpoint clitoral or frenulum touch.',
    defaultAvailable: false,
  },
  {
    id: 'remote_vibe',
    label: 'Remote / Wearable Vibrator',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Hands-free wearable vibrator controlled via remote or app.',
    defaultAvailable: false,
  },
  {
    id: 'dildo',
    label: 'Insertable Dildo / Strap-On',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Smooth silicone insertable dildo.',
    defaultAvailable: false,
  },
  {
    id: 'glass_wand',
    label: 'Glass Wand / Curved Toy',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Borosilicate glass curved wand for internal pressure or temp play.',
    defaultAvailable: false,
  },
  {
    id: 'butt_plug',
    label: 'Butt Plug',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Smooth flared-base silicone or glass butt plug.',
    defaultAvailable: false,
  },
  {
    id: 'anal_beads',
    label: 'Anal Beads',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Graduated silicone anal beads for slow rhythmic pull-outs.',
    defaultAvailable: false,
  },
  {
    id: 'cock_ring',
    label: 'Cock Ring',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Stretchy silicone or vibrating base ring.',
    defaultAvailable: false,
  },
  {
    id: 'stroker_sleeve',
    label: 'Textured Stroker Sleeve',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Soft textured hand-stroker sleeve.',
    defaultAvailable: false,
  },
  {
    id: 'personal_lube',
    label: 'Personal Lubricant',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Water-based or silicone personal lubricant.',
    defaultAvailable: true,
  },
  {
    id: 'massage_oil',
    label: 'Massage Oil / Body Oil',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Warming or slick body massage oil.',
    defaultAvailable: true,
  },
  {
    id: 'body_lotion',
    label: 'Unscented Body Lotion / Balm',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Smooth lotion or skin-soothing balm for massage and aftercare.',
    defaultAvailable: true,
  },
  {
    id: 'massage_candle',
    label: 'Body-Safe Massage Candle',
    group: 'Vibrators, Toys & Lubricants',
    description: 'Low-temperature melt-to-oil soy/shea body candle.',
    defaultAvailable: false,
  },

  // Diapers & ABDL Gear
  {
    id: 'adult_diapers',
    label: 'Adult Diapers',
    group: 'Diapers & ABDL Gear',
    description: 'Thick absorbent tape-up adult diapers.',
    defaultAvailable: false,
  },
  {
    id: 'plastic_pants',
    label: 'Plastic Pants / Waterproof Cover',
    group: 'Diapers & ABDL Gear',
    description: 'Crinkly waterproof plastic pants worn over a diaper.',
    defaultAvailable: false,
  },
  {
    id: 'diaper_booster',
    label: 'Diaper Booster Pads',
    group: 'Diapers & ABDL Gear',
    description: 'Extra thick absorbent booster inserts for double padding.',
    defaultAvailable: false,
  },
  {
    id: 'adult_pacifier',
    label: 'Adult Pacifier',
    group: 'Diapers & ABDL Gear',
    description: 'Silicone adult pacifier and optional pacifier clip.',
    defaultAvailable: false,
  },
  {
    id: 'baby_bottle',
    label: 'Baby Bottle / Sippy Cup',
    group: 'Diapers & ABDL Gear',
    description: 'Warm baby bottle or sippy cup for cozy nursing/hydration.',
    defaultAvailable: false,
  },
  {
    id: 'baby_powder',
    label: 'Baby Powder',
    group: 'Diapers & ABDL Gear',
    description: 'Talc-free soothing baby powder.',
    defaultAvailable: false,
  },
  {
    id: 'baby_wipes',
    label: 'Baby Wipes',
    group: 'Diapers & ABDL Gear',
    description: 'Gentle warm or unscented baby wipes.',
    defaultAvailable: false,
  },
  {
    id: 'baby_oil',
    label: 'Baby Oil',
    group: 'Diapers & ABDL Gear',
    description: 'Silky baby oil for hip and thigh massage.',
    defaultAvailable: false,
  },
  {
    id: 'onesie',
    label: 'Onesie / Snap-Crotch Bodysuit',
    group: 'Diapers & ABDL Gear',
    description: 'Soft cotton snap-crotch onesie or sleeper.',
    defaultAvailable: false,
  },
  {
    id: 'baby_mittens',
    label: 'Soft Baby Mittens',
    group: 'Diapers & ABDL Gear',
    description: 'Soft cotton mittens for playful no-untaping games.',
    defaultAvailable: false,
  },
  {
    id: 'plushie',
    label: 'Plushie / Stuffed Animal',
    group: 'Diapers & ABDL Gear',
    description: 'Soft stuffed animal or plushie to hug.',
    defaultAvailable: false,
  },
];

export const EQUIP_BY_ID: Record<EquipId, EquipMeta> = Object.fromEntries(
  EQUIP_ITEMS.map((item) => [item.id, item])
) as Record<EquipId, EquipMeta>;

export function createDefaultAvailableItems(): Record<EquipId, boolean> {
  return EQUIP_ITEMS.reduce(
    (acc, item) => {
      acc[item.id] = item.defaultAvailable;
      return acc;
    },
    {} as Record<EquipId, boolean>
  );
}

export function createHouseholdOnlyItems(): Record<EquipId, boolean> {
  const householdDefaults = new Set<EquipId>([
    'cloth_top',
    'cloth_bra',
    'cloth_bottom',
    'cloth_underwear',
    'headboard',
    'open_wall',
    'closed_door',
    'mirror',
    'chair',
    'blindfold',
    'soft_brush',
    'ice_cubes',
    'headphones',
    'finger_food',
    'water_drink',
    'warm_washcloth',
    'bath_towel',
    'open_hand',
    'personal_lube',
    'massage_oil',
    'body_lotion',
  ]);
  return EQUIP_ITEMS.reduce(
    (acc, item) => {
      acc[item.id] = householdDefaults.has(item.id);
      return acc;
    },
    {} as Record<EquipId, boolean>
  );
}

export function inferRequiredItemsFromPrompt(
  prompt: string,
  explicitItems?: EquipId[]
): EquipId[] {
  const set = new Set<EquipId>(explicitItems ?? []);
  // Normalize posture phrase "diaper position" so it never triggers adult_diapers
  const lower = prompt
    .toLowerCase()
    .replace(/\bdiaper position\b/g, 'knees-to-chest position');

  // Room & Furniture
  if (/\b(headboard|bedpost|bed[- ]frame|under-mattress strap)\b/.test(lower)) {
    set.add('headboard');
  }
  if (/\b(against the wall|against a wall|against an open wall|wall beside)\b/.test(lower)) {
    set.add('open_wall');
  }
  if (/\b(closed door|doorway)\b/.test(lower)) {
    set.add('closed_door');
  }
  if (/\bmirror\b/.test(lower)) {
    set.add('mirror');
  }
  if (/\b(chair|chair-bound|chair tie)\b/.test(lower)) {
    set.add('chair');
  }

  // Restraints & Bondage
  if (/\b(blindfolds?|blindfolded|blindfolding|eye[- ]masks?)\b/.test(lower)) {
    set.add('blindfold');
  }
  if (/\b(silk[- ]scarf|soft[- ]scarf|scarves|satin[- ]ribbon|ribbon)\b/.test(lower)) {
    set.add('silk_scarf');
  }
  if (
    /\b(bondage[- ]rope|soft[- ]rope|rope|slip-knot|hogtie|frog-tie|wide[- ]strap|robe[- ]belt|tether)\b/.test(
      lower
    )
  ) {
    set.add('bondage_rope');
  }
  if (
    /\b(wrist[- ]cuff|wrist[- ]cuffs|front-cuffed|overhead-cuffed|cuffs onto \{recpos\} wrists|soft[- ]cuffs|loose cuff onto one wrist|clip a (?:loose |soft )?cuff onto (?:one |each )?wrist)\b/.test(
      lower
    )
  ) {
    set.add('wrist_cuffs');
  }
  if (/\b(ankle[- ]cuff|ankle[- ]cuffs)\b/.test(lower)) {
    set.add('ankle_cuffs');
  }
  const lowerNoLegOrWristCuffs = lower.replace(
    /\b(diaper leg|leg|ankle|wrist|soft|shirt|sleeve)[- ]cuffs?\b/g,
    ''
  );
  if (
    /\bcuffs?\b/.test(lowerNoLegOrWristCuffs) &&
    (!set.has('ankle_cuffs') || /\bwrists?\b/.test(lower))
  ) {
    set.add('wrist_cuffs');
  }
  if (/\b(bondage[- ]mitts|mitts over|mitt-covered)\b/.test(lower)) {
    set.add('bondage_mitts');
  }
  const lowerNoShirtCollar = lower.replace(/\bshirt[- ]collar\b/g, 'shirt neckline');
  if (/\b(collar|collared|uncollar)\b/.test(lowerNoShirtCollar)) {
    set.add('collar');
  }
  if (/\b(leash|leashed|clip-on lead|soft lead)\b/.test(lower)) {
    set.add('leash');
  }
  if (/\bspreader[- ]bar\b/.test(lower)) {
    set.add('spreader_bar');
  }
  if (/\b(chest[- ]harness|harness straps|under-bust harness)\b/.test(lower)) {
    set.add('chest_harness');
  }

  // Sensory, Temperature & Kitchen
  if (/\b(feather|feathers)\b/.test(lower)) {
    set.add('feather');
  }
  if (/\b(makeup[- ]brush|soft[- ]brush|hairbrush|bristles)\b/.test(lower)) {
    set.add('soft_brush');
  }
  if (/\b(wartenberg|pinwheel)\b/.test(lower)) {
    set.add('pinwheel');
  }
  if (/\b(ice[- ]cube|ice[- ]cubes|crushed[- ]ice|\bice\b)\b/.test(lower)) {
    set.add('ice_cubes');
  }
  const hasSpoonOrStoneAlt =
    /\bchilled metal spoon,\s*crystal stone,\s*or polished massage stone\b/.test(
      lower
    );
  if (
    !hasSpoonOrStoneAlt &&
    /\b(chilled[- ]metal|chilled[- ]spoon|metal[- ]spoon|cold[- ]metal|cold[- ]spoon|warm(?:ed)?[- ]spoon|spoon warmed in (?:warm |cool |hot )?water)\b/.test(
      lower
    )
  ) {
    set.add('chilled_spoon');
  }
  if (
    !hasSpoonOrStoneAlt &&
    /\b(smooth[- ]stone|smooth massage stone|crystal stone|polished massage stone|massage stone)\b/.test(
      lower
    )
  ) {
    set.add('smooth_stone');
  }
  if (/\bwooden[- ]spoon\b/.test(lower)) {
    set.add('wooden_spoon');
  }
  if (/\b(headphone|headphones)\b/.test(lower)) {
    set.add('headphones');
  }
  if (/\b(earplug|earplugs)\b/.test(lower)) {
    set.add('earplugs');
  }
  if (/\b(chocolate|fruit|favorite treat|bite-sized)\b/.test(lower)) {
    set.add('finger_food');
  }
  if (
    /\b(glass of water|sip of water)\b/.test(lower) ||
    (/\bcool water\b/.test(lower) && !/\bwarm or cool water\b/.test(lower))
  ) {
    set.add('water_drink');
  }
  if (/\b(washcloth|damp cloth)\b/.test(lower)) {
    set.add('warm_washcloth');
  }
  if (/\b(damp towel|bath towel|soft towel|dark towel|towel)\b/.test(lower)) {
    set.add('bath_towel');
  }

  // Impact & Clamps
  const lowerNoAfterSpanking = lower.replace(/\bafter\s+spanking\b/g, 'after the session');
  const hasOtherImpactImplement =
    /\b(flogger|cat-o|padded[- ]paddle|cushioned[- ]paddle|leather[- ]paddle|firm[- ]paddle|paddle|riding[- ]crop|crop|leather[- ]belt|leather[- ]strap|wooden[- ]spoon|cane)\b/.test(
      lowerNoAfterSpanking
    );
  if (
    /\b(open[- ]palm|open[- ]handed|open[- ]hand|bare[- ]palm|palm[- ]spanks?|palm[- ]strikes?|hand[- ]spanks?|butt[- ]slaps?|thigh[- ]slaps?)\b/.test(
      lowerNoAfterSpanking
    ) ||
    (/\b(spank|spanks|spanked|spanking)\b/.test(lowerNoAfterSpanking) &&
      !hasOtherImpactImplement)
  ) {
    set.add('open_hand');
  }
  if (/\b(flogger|cat-o)\b/.test(lower)) {
    set.add('flogger');
  }
  if (/\b(padded[- ]paddle|cushioned[- ]paddle)\b/.test(lower)) {
    set.add('padded_paddle');
  }
  if (/\b(leather[- ]paddle|firm[- ]paddle)\b/.test(lower)) {
    set.add('leather_paddle');
  }
  if (
    /\bpaddle\b/.test(lower) &&
    !/\b(padded[- ]paddle|cushioned[- ]paddle|leather[- ]paddle|firm[- ]paddle)\b/.test(
      lower
    )
  ) {
    set.add('leather_paddle');
  }
  if (/\b(riding[- ]crop|crop)\b/.test(lower)) {
    set.add('riding_crop');
  }
  if (/\b(leather[- ]belt|leather[- ]strap|folded[- ]belt)\b/.test(lower)) {
    set.add('leather_belt');
  }
  if (/\bcane\b/.test(lower)) {
    set.add('cane');
  }

  // Respect "or" alternatives for clothespins / nipple_clamps without requiring both
  const hasClothespinsOrClamps =
    /\bwooden clothespins\s*(?:\(or|\bor\b)\s*(?:light )?padded (?:nipple )?clamps\)?|\bpadded nipple clamps\s+or\s+wooden clothespins\b|\bclothespins?\s*\(or (?:light )?padded clamps?\)|\b(?:wooden )?clothespins?\s+or\s+(?:(?:padded|light padded)\s+)?(?:nipple\s+)?clamps?\b|\b(?:padded\s+)?(?:nipple\s+)?clamps?\s+or\s+(?:wooden\s+)?clothespins?\b/.test(
      lower
    );
  const lowerWithoutClampOrs = hasClothespinsOrClamps
    ? lower
        .replace(/\bwooden clothespins\s*\(or (?:light )?padded (?:nipple )?clamps\)/g, '')
        .replace(/\b(?:(?:padded|wooden)\s+)?(?:clothespins?\s+or\s+(?:(?:padded|light padded)\s+)?(?:nipple\s+)?clamps?|(?:padded\s+)?(?:nipple\s+)?clamps?\s+or\s+(?:wooden\s+)?clothespins?)\b/g, '')
        .replace(/\beither clothespins or clamps\b/g, '')
    : lower;

  if (
    /\b(nipple[- ]clamps?|padded[- ]clips?|clamps on \{recpos\} nipples|clamp[- ]chain|clamps)\b/.test(
      lowerWithoutClampOrs
    )
  ) {
    set.add('nipple_clamps');
  }
  if (/\bclothespins?\b/.test(lowerWithoutClampOrs)) {
    set.add('clothespins');
  }
  if (/\bsuction[- ]cups?\b/.test(lower)) {
    set.add('suction_cups');
  }

  // Vibrators, Toys & Lubricants
  if (/\b(wearable|remote)\b/.test(lower) && /\b(vibrator|vibe|bullet)\b/.test(lower)) {
    set.add('remote_vibe');
  }
  const hasWandOrBulletAlt = /\bwand[- ]vibrator or (?:a )?bullet[- ]vibrator\b/.test(
    lower
  );
  if (
    !hasWandOrBulletAlt &&
    (/\b(wand[- ]vibrators?|vibrating[- ]wands?|buzzing[- ]wands?|humming[- ]wands?|wand[- ]buzzing|wand[- ]buzzes|wand[- ]buzz|wand[- ]vibes?|wand[- ]vibration|wand[- ]pressure|magic[- ]wands?)\b/.test(
      lower
    ) ||
      (/\b(?:the|this|a|strong)\s+wand\b/.test(lower) &&
        !/\bglass[- ]?wands?\b|\bcurved[- ]?(?:glass[- ]?)?wand\b/.test(lower)))
  ) {
    set.add('wand_vibrator');
  }
  if (
    !hasWandOrBulletAlt &&
    /\b(bullet[- ]vibrator|bullet[- ]vibe|compact[- ]vibe|bullet)\b/.test(lower)
  ) {
    set.add('bullet_vibrator');
  }
  if (
    /\b(vibrator|buzzing[- ]toy|vibrating[- ]toy|vibrating[- ]head|vibe)\b/.test(
      lower
    ) &&
    !/\b(wearable|remote|wand|bullet)\b/.test(lower) &&
    !set.has('wand_vibrator')
  ) {
    set.add('bullet_vibrator');
  }
  if (/\b(dildo|strap-on|curved internal toy|insertable toy)\b/.test(lower)) {
    set.add('dildo');
  }
  const lowerNoOptionalGlassWand = lower.replace(
    /\(or (?:the )?(?:curved )?glass wand\)|or (?:the )?(?:curved )?glass wand\b/g,
    ''
  );
  if (/\b(glass[- ]wand|glass[- ]toy|glass[- ]curve)\b/.test(lowerNoOptionalGlassWand)) {
    set.add('glass_wand');
  }
  if (/\b(butt[- ]plug|small[- ]plug|anal[- ]plug)\b/.test(lower)) {
    set.add('butt_plug');
  }
  if (/\b(anal[- ]beads|beaded[- ]toy)\b/.test(lower)) {
    set.add('anal_beads');
  }
  if (/\b(cock[- ]ring|silicone[- ]ring|base[- ]ring)\b/.test(lower)) {
    set.add('cock_ring');
  }
  if (/\b(textured[- ]sleeve|stroker[- ]sleeve|stroker)\b/.test(lower)) {
    set.add('stroker_sleeve');
  }

  const hasOilOrLubeChoice =
    /\b(?:warms? )?(?:massage|body)[- ]oil or (?:slick |personal )?lube\b/.test(lower);
  const lowerForLubeAndOil = hasOilOrLubeChoice
    ? lower
        .replace(/\b(?:massage|body)[- ]oil or (?:slick |personal )?lube\b/g, '')
        .replace(/\bwarm oil\b|\boiled\b/g, '')
    : lower;

  if (
    /\b(personal[- ]lube|personal[- ]lubricant|water-based[- ]lube|slick[- ]lube|generous[- ]lube|lube|lubricated|lubrication)\b/.test(
      lowerForLubeAndOil
    )
  ) {
    set.add('personal_lube');
  }

  const hasCandleOrOilChoice =
    /\bmassage candle[^.]*\bor heats massage oil\b|\bbody-safe massage candle[^.]*\bor heats massage oil\b/.test(
      lower
    );
  const mentionsCandle =
    !hasCandleOrOilChoice &&
    /\b(massage[- ]candle|candle pourer|candle oil)\b/.test(lower);
  if (mentionsCandle) {
    set.add('massage_candle');
  }

  const lowerForOilOnly =
    hasCandleOrOilChoice || hasOilOrLubeChoice
      ? ''
      : mentionsCandle
      ? lowerForLubeAndOil
          .replace(/\bmelted massage[- ]?oil\b/g, '')
          .replace(/\bmassage[- ]candle oil\b/g, '')
          .replace(/\bwarm oil\b/g, '')
      : lowerForLubeAndOil;

  if (/\b(massage[- ]oil|body[- ]oil|warm[- ]oil|oiled)\b/.test(lowerForOilOnly)) {
    set.add('massage_oil');
  }
  if (/\b(lotion|soothing[- ]balm|body[- ]balm)\b/.test(lower)) {
    set.add('body_lotion');
  }

  // Diapers & ABDL Gear
  if (
    /\b(diaper|diapers|diapered|wetness[- ]indicator|crotch[- ]padding|puffy[- ]padding|thick[- ]padding|double[- ]padding|front[- ]padding|back[- ]padding|wet[- ]padding|soaked[- ]padding|padded[- ]seat|padded[- ]hips|padded[- ]butt|padded[- ]thighs|crinkle|crinkly|crinkles)\b/.test(
      lower
    )
  ) {
    set.add('adult_diapers');
  }
  if (/\b(plastic[- ]pants|plastic[- ]waterproof[- ]pants|waterproof[- ]pants|waterproof[- ]cover|crinkly[- ]cover)\b/.test(lower)) {
    set.add('plastic_pants');
  }
  if (/\b(booster[- ]pads?|booster[- ]inserts?|double-padded|double[- ]diapers?|plush-padded)\b/.test(lower)) {
    set.add('diaper_booster');
  }
  if (/\b(adult[- ]pacifier|pacifier)\b/.test(lower)) {
    set.add('adult_pacifier');
  }
  if (/\b(baby[- ]bottle|warm[- ]bottle|sippy[- ]cup|from the bottle|from a bottle)\b/.test(lower)) {
    set.add('baby_bottle');
  }
  if (/\b(baby[- ]powder|powder[- ]puff)\b/.test(lower)) {
    set.add('baby_powder');
  }
  if (/\b(baby[- ]wipes|warm[- ]wipes)\b/.test(lower)) {
    set.add('baby_wipes');
  }
  if (/\bbaby[- ]oil\b/.test(lower)) {
    set.add('baby_oil');
  }
  if (/\b(onesie|snap-crotch)\b/.test(lower)) {
    set.add('onesie');
  }
  if (
    /\b(abdl[- ]mittens|baby[- ]mittens|soft[- ]mittens|mittened|mittens)\b/.test(lower) &&
    !/\bbondage[- ](?:mittens|mitts)\b/.test(lower) &&
    !set.has('bondage_mitts')
  ) {
    set.add('baby_mittens');
  }
  if (/\b(plushie|stuffed[- ]animal)\b/.test(lower)) {
    set.add('plushie');
  }

  // Handle pairwise "or" item alternatives so both items are not required simultaneously
  const altChecks: Array<{
    regex: RegExp;
    items: [EquipId, EquipId];
    guard?: (stripped: string) => boolean;
  }> = [
    {
      regex: /\b(?:soft |silk )?scarf or (?:comfortable |soft )?collar\b|\b(?:comfortable |soft )?collar or (?:silk |soft )?scarf\b/g,
      items: ['silk_scarf', 'collar'],
    },
    {
      regex: /\bsilk scarf,\s*satin tie,\s*or (?:clean )?makeup brush\b/g,
      items: ['silk_scarf', 'soft_brush'],
    },
    {
      regex: /\b(?:soft )?feather or (?:smooth )?ribbon tail\b/g,
      items: ['feather', 'silk_scarf'],
    },
    {
      regex: /\bmassage oil or body lotion\b|\blotion or body-safe oil\b|\bunscented lotion or oil\b/g,
      items: ['massage_oil', 'body_lotion'],
    },
    {
      regex: /\bin a chair or against the headboard\b/g,
      items: ['chair', 'headboard'],
    },
    {
      regex: /\bagainst the headboard or wall\b/g,
      items: ['headboard', 'open_wall'],
    },
    {
      regex: /\ba sip of water or a piece of fruit\b/g,
      items: ['water_drink', 'finger_food'],
    },
    {
      regex: /\ba glass of water or warm towel\b/g,
      items: ['water_drink', 'bath_towel'],
    },
    {
      regex: /\bblindfold or collar ready\b/g,
      items: ['blindfold', 'collar'],
      guard: (stripped) => !/\b(blindfolded|blindfolds)\b/.test(stripped),
    },
  ];

  for (const check of altChecks) {
    if (check.regex.test(lower)) {
      const stripped = lower.replace(check.regex, '');
      if (check.guard && !check.guard(stripped)) continue;
      for (const itemId of check.items) {
        if (itemId === 'collar' && /\b(collar|collared|uncollar)\b/.test(stripped.replace(/\bshirt[- ]collar\b/g, ''))) {
          continue;
        }
        if (itemId === 'silk_scarf' && /\b(silk[- ]scarf|soft[- ]scarf|scarves|satin[- ]ribbon|ribbon)\b/.test(stripped)) {
          continue;
        }
        if (itemId === 'chair' && /\b(chair|chair-bound|chair tie)\b/.test(stripped)) continue;
        if (itemId === 'headboard' && /\b(headboard|bedpost)\b/.test(stripped)) continue;
        if (itemId === 'massage_oil' && /\b(massage[- ]oil|body[- ]oil|warm[- ]oil|oiled)\b/.test(stripped)) continue;
        if (itemId === 'body_lotion' && /\b(lotion|soothing[- ]balm|body[- ]balm)\b/.test(stripped)) continue;
        if (itemId === 'blindfold' && /\b(blindfolds?|blindfolded)\b/.test(stripped)) continue;
        set.delete(itemId);
      }
    }
  }

  return Array.from(set);
}

export function inferRequiredItemAlternatives(
  prompt: string,
  requiredItems: EquipId[] = [],
  explicitAlts?: EquipId[][]
): EquipId[][] | undefined {
  const lower = prompt.toLowerCase();
  const reqSet = new Set(requiredItems);
  const alts: EquipId[][] = explicitAlts ? explicitAlts.map((g) => [...g]) : [];

  const hasGroup = (ids: EquipId[]) =>
    alts.some(
      (g) => g.length === ids.length && ids.every((id) => g.includes(id))
    );

  const maybeAddAlt = (regex: RegExp, pair: [EquipId, EquipId]) => {
    if (
      regex.test(lower) &&
      !reqSet.has(pair[0]) &&
      !reqSet.has(pair[1]) &&
      !hasGroup(pair)
    ) {
      alts.push(pair);
    }
  };

  maybeAddAlt(
    /\bwooden clothespins\s*(?:\(or|\bor\b)\s*(?:light )?padded (?:nipple )?clamps\)?|\bpadded nipple clamps\s+or\s+wooden clothespins\b|\bclothespins?\s*\(or (?:light )?padded clamps?\)|\b(?:wooden )?clothespins?\s+or\s+(?:(?:padded|light padded)\s+)?(?:nipple\s+)?clamps?\b|\b(?:padded\s+)?(?:nipple\s+)?clamps?\s+or\s+(?:wooden\s+)?clothespins?\b/,
    ['clothespins', 'nipple_clamps']
  );
  maybeAddAlt(
    /\bmassage candle[^.]*\bor heats massage oil\b|\bbody-safe massage candle[^.]*\bor heats massage oil\b/,
    ['massage_candle', 'massage_oil']
  );
  maybeAddAlt(
    /\b(?:warms? )?(?:massage|body)[- ]oil or (?:slick |personal )?lube\b/,
    ['massage_oil', 'personal_lube']
  );
  maybeAddAlt(
    /\bmassage oil or body lotion\b|\blotion or body-safe oil\b|\bunscented lotion or oil\b/,
    ['massage_oil', 'body_lotion']
  );
  maybeAddAlt(
    /\b(?:soft |silk )?scarf or (?:comfortable |soft )?collar\b|\b(?:comfortable |soft )?collar or (?:silk |soft )?scarf\b/,
    ['silk_scarf', 'collar']
  );
  maybeAddAlt(
    /\bsilk scarf,\s*satin tie,\s*or (?:clean )?makeup brush\b/,
    ['silk_scarf', 'soft_brush']
  );
  maybeAddAlt(
    /\b(?:soft )?feather or (?:smooth )?ribbon tail\b/,
    ['feather', 'silk_scarf']
  );
  maybeAddAlt(
    /\bchilled metal spoon,\s*crystal stone,\s*or polished massage stone\b/,
    ['chilled_spoon', 'smooth_stone']
  );
  maybeAddAlt(
    /\bin a chair or against the headboard\b/,
    ['chair', 'headboard']
  );
  maybeAddAlt(
    /\bagainst the headboard or wall\b/,
    ['headboard', 'open_wall']
  );
  maybeAddAlt(
    /\ba sip of water or a piece of fruit\b/,
    ['water_drink', 'finger_food']
  );
  maybeAddAlt(
    /\ba glass of water or warm towel\b/,
    ['water_drink', 'bath_towel']
  );
  maybeAddAlt(
    /\bblindfold or collar ready\b/,
    ['blindfold', 'collar']
  );

  return alts.length > 0 ? alts : undefined;
}

export function inferSceneEffects(params: {
  prompt: string;
  category: CategoryId;
  tags: CardTag[];
  intensity?: IntensityTier;
  isFinale?: boolean;
  explicit?: SceneEffects;
  requiredItems?: EquipId[];
}): SceneEffects {
  // Normalize posture phrase "diaper position" so it never sets requiresDiaper
  const lower = params.prompt
    .toLowerCase()
    .replace(/\bdiaper position\b/g, 'knees-to-chest position');
  const eff: SceneEffects = { ...(params.explicit ?? {}) };

  // Strip safeword & comfort check-in phrases before evaluating verbal speech requirements
  const lowerForSpeech = lower
    .replace(/\b(?:except for|use|using|with|or say)\s+(?:your|their|our|the)?\s*safeword\b/g, 'safeword check')
    .replace(/\bsay(?:ing)?\s+['"“]?(?:yellow|green|red|pause|slow down|hold right there)(?: or (?:yellow|green|red|pause))?['"”]?(?: anytime)?\b/g, 'comfort check')
    .replace(/\b(?:green|yellow|red)\s+or\s+(?:green|yellow|red)(?:\s+anytime)?\b/g, 'comfort check')
    .replace(/\b(?:tell me|ask(?: for a pause)?)\s+(?:anytime|immediately)\b[^."”]*/g, 'comfort check');

  // Strip quoted dialogue before release/clearance checks so dialogue never marks a card as releasing restraints
  const lowerNoQuotes = lower
    .replace(/"[^"]*"/g, ' ')
    .replace(/“[^”]*”/g, ' ')
    .replace(/'[^']*'/g, ' ');

  // Detect UNBINDING / RELEASE accurately (separating ankle-only release from wrist release)
  const isUnclipAnklesOnly =
    /\b(?:unclips|unclip)\s+(?:the\s+|both\s+|each\s+|one\s+)?(?:ankle|ankle[- ]?cuffs?|spreader[- ]?bar)\b/.test(
      lowerNoQuotes
    ) && !/\b(?:wrist|wrist[- ]?cuffs?)\b/.test(lowerNoQuotes);
  const isReleaseWrists =
    /\b(unties|untie|unbinding|unbind|frees|freed wrist|removes multiple layers of restraint|sets every|clears all toys or restraints|releases any ties|releases any restraint)\b/.test(
      lowerNoQuotes
    ) ||
    (/\b(?:unclips|unclip)\s+(?:the\s+|both\s+|each\s+|one\s+)?(?:wrist|wrist[- ]?cuff|wrist[- ]?cuffs|cuff|cuffs|leash|lead|restraint|tether|strap|straps)\b/.test(
      lowerNoQuotes
    ) &&
      !isUnclipAnklesOnly);
  const isReleaseAnkles =
    isUnclipAnklesOnly ||
    /\b(unties|untie|unbinding|unbind|removes multiple layers of restraint|sets every|clears all toys or restraints|releases any ties|releases any restraint)\b/.test(
      lowerNoQuotes
    );
  const isReleaseBlindfold =
    /\b(removes?(?: the)? blindfold|slides?(?: the)? blindfold off|takes?(?: the)? blindfold off|removes any collar|clears all toys or restraints|ceremonial uncollaring)\b/.test(
      lowerNoQuotes
    );
  const isReleaseCollar =
    /\b(unfastens .* collar|removes the symbolic collar|removes collars|clears all toys or restraints)\b/.test(
      lowerNoQuotes
    );
  const hasClampProp =
    /\b(clothespins?|pins?|nipple[- ]?clamps?|clamps?|suction[- ]?cups?|cups?)\b/.test(
      lowerNoQuotes
    );
  const isReleaseClamps =
    /\bclears all toys or restraints\b/.test(lowerNoQuotes) ||
    (hasClampProp &&
      /\b(removes? them(?: cleanly| slowly)?|releases? them(?: slowly)?|unclips? slowly|unclips? them(?: slowly)?|pops? them (?:slowly )?(?:free|off)|pops? them (?:free|off) slowly|pulls? them off|unclips? (?:each |both |the |every |chest |all )?(?:wooden |silicone |padded |nipple )?(?:clamps?|clothespins?|pins?)|removes? (?:each |both |the |every |all )?(?:wooden |silicone |padded |nipple )?(?:clamps?|clothespins?|pins?|suction[- ]?cups?|cups?)|removing (?:each |both |the |every |all )?(?:wooden |silicone |padded |nipple )?(?:clamps?|clothespins?|pins?|suction[- ]?cups?|cups?)|removing them cleanly|pulls? off (?:the |both |every |each |all )?(?:wooden |silicone |padded |nipple )?(?:clamps?|clothespins?|pins?|suction[- ]?cups?|cups?)|pulling off (?:the |both |every |each |all )?(?:wooden |silicone |padded |nipple )?(?:clamps?|clothespins?|pins?|suction[- ]?cups?|cups?)|pops? (?:both |each |every |the |all )?(?:wooden |silicone |padded )?(?:clothespins?|suction[- ]?cups?|cups?) (?:slowly )?(?:free|off)|popping (?:both |each |every |the |all )?(?:wooden |silicone |padded )?(?:clothespins?|suction[- ]?cups?|cups?) (?:free|off)|unseals? (?:both |each |every |the |all )?(?:silicone )?(?:suction[- ]?cups?|cups?)|unsealing (?:them|both|each|every)|releases? (?:the |both |each |every |all )?(?:wooden |silicone |padded |nipple )?(?:clamps?|clothespins?|pins?|suction[- ]?cups?|cups?)|releasing (?:the |each |both |every |all )?(?:wooden |silicone |padded |nipple )?(?:pins?|clamps?|clothespins?|suction[- ]?cups?|cups?|them)|releases? slowly|upon release|times? the release|comes? off|clothespins? release)\b/.test(
        lowerNoQuotes
      ));
  const isReleaseDiaper =
    /\b(unfastens and removes .* diaper|takes the diaper off|removes the wet diaper|removes the used|diaper off completely|strips away the diaper)\b/.test(
      lowerNoQuotes
    );
  const isReleaseChestHarness =
    /\b(unbuckles .* chest harness|removes .* chest harness|clears all toys or restraints)\b/.test(
      lowerNoQuotes
    );
  const isReleasePlasticPants =
    /\b(slips off .* plastic pants|pulls off .* plastic pants|removes .* plastic pants)\b/.test(
      lowerNoQuotes
    );

  if (isReleaseWrists) eff.clearsWrists = true;
  if (isReleaseAnkles) eff.clearsAnkles = true;
  if (isReleaseBlindfold) eff.clearsBlindfold = true;
  if (isReleaseCollar) eff.clearsCollar = true;
  if (isReleaseClamps) eff.clearsClamps = true;
  if (isReleaseDiaper) {
    eff.clearsDiaper = true;
    eff.clearsDiaperOpen = true;
  }
  if (isReleaseChestHarness) eff.clearsChestHarness = true;
  if (isReleasePlasticPants) eff.clearsPlasticPants = true;

  // Detect APPLYING RESTRAINTS (even if the same prompt releases them at the end)
  if (!eff.setsWrists) {
    if (
      /\b(wrists.*overhead|wrists.*headboard|spread-eagle|four-point|ties \{recpos\} wrists.*bedpost|wrists pinned overhead|wrists above \{pos\} head)\b/.test(
        lower
      )
    ) {
      eff.setsWrists = 'overhead';
    } else if (
      /\b(wrists.*behind \{pos\} (?:lower )?back|wrists softly behind|hands.*behind \{pos\} (?:lower )?back|elbows (?:tied |bound |pinned )?behind|behind the chair back|ties \{pos\} wrists (?:loosely )?behind|hogtie|hogtie-lite)\b/.test(
        lower
      )
    ) {
      eff.setsWrists = 'back';
    } else if (
      /\b(wrists.*in front|hands.*in front|front-bound|front-cuffed|frog-tie)\b/.test(
        lower
      )
    ) {
      eff.setsWrists = 'front';
    } else if (/\b(bondage[- ]mitts|soft[- ]mittens|baby[- ]mittens)\b/.test(lower)) {
      eff.setsWrists = 'mitts';
    } else if (
      /\b(ties (?:a |two )?soft (?:silk |satin )?(?:scarf|scarves|ribbon)[^.]*\b(?:wrists|hands)|cuffs \{pos\} wrists|cuffs onto \{recpos\} wrists|cuffs (?:diapered |bare )?\{recpos\} wrists|binds \{recpos\} wrists|catches both of \{recpos\} wrists|restrains only \{recpos\} left wrist|secures \{recpos\} wrists|fastens soft wrist cuffs)\b/.test(
        lower
      )
    ) {
      eff.setsWrists = 'front';
    }
  }

  if (eff.setsAnkles === undefined) {
    if (
      /\b(ankles loosely together|ankles.*tethered together|fastens (?:soft )?(?:padded )?ankle[- ]cuffs|ties \{recpos\} ankles together|ties (?:a |two )?soft (?:silk |satin )?(?:scarf|scarves|ribbon)[^.]*\bankles|ankles lightly apart|spreader[- ]bar|spread-eagle|ankles apart|frog-tie|hogtie|ankles.*to the front legs)\b/.test(
        lower
      )
    ) {
      eff.setsAnkles = true;
    }
  }

  if (
    !eff.clearsBlindfold &&
    !eff.setsBlindfold &&
    /\b(?:blindfolds \{(?:rec|obj)\}|ties (?:a |an )?(?:comfortable )?(?:silk |soft )?(?:blindfold|scarf) (?:snugly )?(?:over|across) \{(?:rec)?pos\} eyes|places (?:a |an )?(?:comfortable |silk |soft )?blindfold|fastens (?:a |an )?(?:comfortable |silk |soft )?blindfold|secures (?:a |an )?(?:silk |soft )?blindfold|drapes a soft scarf across \{recpos\} eyes|blindfold (?:snugly )?(?:over|across) \{(?:rec)?pos\} eyes|slips a blindfold over \{pos\} eyes|adds a comfortable blindfold|masks \{recpos\} eyes)/.test(
      lower
    )
  ) {
    eff.setsBlindfold = true;
  }

  if (
    !eff.clearsCollar &&
    !eff.setsCollar &&
    /\b(fastens a soft scarf or collar|puts a soft collar|places a soft collar|buckles a soft collar|clips a short soft lead|temporary collar|wears a soft collar)\b/.test(
      lower
    )
  ) {
    eff.setsCollar = true;
  }

  if (
    !eff.clearsChestHarness &&
    !eff.setsChestHarness &&
    /\b(fits a comfortable chest harness|buckles a chest harness|fastens a chest harness|secures a chest harness|wears a chest harness)\b/.test(
      lower
    )
  ) {
    eff.setsChestHarness = true;
  }

  if (
    !eff.setsClamps &&
    /\b(plac(?:es?|ing) .*clamps|attach(?:es?|ing) .*clamps|clip(?:s|ping)? .*clamps|fasten(?:s|ing)? .*clamps|pair(?:s|ing)? .*clamps|secur(?:es?|ing) .*clamps|clamps sit (?:smoothly )?on|clips? them (?:gently )?onto|before attaching them|tests? [^.]*(?:clamps?|clothespins?)[^.]*before attaching|plac(?:es?|ing) .*clothespins|attach(?:es?|ing) .*clothespins|clip(?:s|ping)? .*clothespins|fasten(?:s|ing)? .*clothespins|pair(?:s|ing)? .*clothespins|clothespins? clipped|clothespins? attached|light padded clamps on \{recpos\} nipples|two wooden clothespins cleanly across \{pos\} nipples|places? .*suction[- ]?cups|attaches? .*suction[- ]?cups|fits? .*suction[- ]?cups|settles? .*suction[- ]?cups|sealing .*suction[- ]?cups|squeezes? .*suction[- ]?cups|presses? .*suction[- ]?cups)\b/.test(
      lower
    )
  ) {
    eff.setsClamps = true;
  }

  // Plastic pants & pacifier state transitions
  if (
    !eff.clearsPlasticPants &&
    /\b(slips? plastic(?: waterproof)? pants|pulls? plastic(?: waterproof)? pants|slips? a waterproof cover|(?:puts?|dresses?|secures?|outfits?) \{rec\}[^.]*\bplastic(?: waterproof)? pants)\b/.test(
      lower
    )
  ) {
    eff.setsPlasticPants = true;
    if (!eff.setsDiaper) {
      eff.requiresDiaper = true;
    }
  }
  if (
    !eff.setsPlasticPants &&
    !eff.clearsPlasticPants &&
    /\b(plastic[- ]pants|plastic waterproof pants|waterproof[- ]pants|waterproof[- ]cover)\b/.test(
      lower
    )
  ) {
    eff.requiresPlasticPants = true;
  }
  if (
    !eff.clearsPacifier &&
    /\b(offers? a clean adult pacifier|tucks? a(?:n adult)? pacifier|places an adult pacifier|gives? \{rec\} a(?:n adult)? pacifier|sucks? on (?:a |the |an adult )?pacifier|pairs an adult pacifier)\b/.test(
      lower
    )
  ) {
    eff.setsPacifier = true;
    if (eff.pacifierDurationTurns === undefined) {
      eff.pacifierDurationTurns = /\b(for this card|for the next ninety seconds|for sixty seconds)\b/.test(
        lower
      )
        ? 1
        : 2;
    }
  }
  if (/\b(takes? the pacifier out|removes? the pacifier|pops? out the pacifier)\b/.test(lower)) {
    eff.clearsPacifier = true;
  }

  // Diaper state transitions & prerequisites (ABDL)
  const isRefasteningDiaper =
    /\b(pull(?:s|ing)? (?:the |\{recpos\} )?(?:thick |crinkly |clean front |dry front )?(?:diaper|panel|padding|flap) (?:straight )?back (?:up|shut|over)|folds? (?:the )?(?:front |padded )?(?:panel|flap) (?:straight )?back up|back shut|refasten|refastens|re-tape|retape|seals? the top tab back shut)\b/.test(
      lower
    );

  if (
    !eff.setsDiaper &&
    !eff.requiresDiaper &&
    !isRefasteningDiaper &&
    /\b(fresh (?:dry )?adult diaper|fresh (?:thick |taped )?diaper|fastens all four tapes|fastens a fresh dry diaper|tapes the lower and upper tabs|tapes a fresh[^.]*diaper|puts? \{rec\} into (?:a |full nursery)|dresses? \{rec\} in a (?:thick|fresh) diaper|put on a thick|puts? on a crisp|double-padded diaper|secures? \{rec\} in a fresh thick taped diaper|straps? a clean, plush-padded diaper|tapes a double-padded thick diaper|tapes (?:it|all four tapes|a fresh[^.]*) snugly)\b/.test(
      lower
    )
  ) {
    eff.setsDiaper = /double|thick|booster|full nursery|plush-padded/.test(lower)
      ? 'padded_thick'
      : 'dry';
    eff.clearsDiaperOpen = true;
    delete eff.clearsDiaper;
    delete eff.requiresDiaper;
  }
  if (eff.setsDiaper && eff.requiresDiaper) {
    delete eff.requiresDiaper;
  }

  if (
    !eff.setsDiaper &&
    !eff.clearsDiaper &&
    !eff.requiresDiaper &&
    /\b(diaper|diapers|diapered|over-diaper|plastic[- ]pants|plastic waterproof pants|waterproof[- ]pants|leg-gather|leg cuffs|puffy padding|double padding|thick back padding|thick front padding|wetness indicator|wetness check|absorbent core|diaper tabs?|diaper flaps?|diaper tapes|padded seat|padded hips|padded butt|padded thighs|crinkly seat|soggy)\b/.test(
      lower
    )
  ) {
    eff.requiresDiaper = true;
  }

  // Diaper refastening clears any legacy/manual open state; temporary tab/flap access is not persisted across turns
  if (isRefasteningDiaper) {
    eff.clearsDiaperOpen = true;
  }

  // Wet diaper & Onesie state transitions / prerequisites
  if (
    !eff.setsDiaperWet &&
    /\b(pours? (?:half a cup of |two cups of |warm water )?warm water|wets? \{recpos\} diaper|soaks? the absorbent core|wetting ritual)\b/.test(
      lower
    )
  ) {
    eff.setsDiaperWet = true;
    eff.requiresDiaper = true;
    eff.requiresDryDiaper = true;
  }

  if (
    !eff.setsDiaperWet &&
    !eff.clearsDiaper &&
    !eff.requiresWetDiaper &&
    /\b(wet diaper|soggy-weight|soggy|soaked diaper|soaked padding|wetness-check|wetness indicator|warm wet bulge|wet bulge|heavy waterlogged|waterlogged|swollen absorbent core)\b/.test(
      lower
    )
  ) {
    eff.requiresWetDiaper = true;
    eff.requiresDiaper = true;
  }

  if (
    !eff.setsOnesie &&
    /\b(snaps? a soft cotton onesie|puts? on a (?:soft )?(?:cotton )?onesie|dresses? \{rec\} in a (?:soft )?(?:cotton )?onesie|snaps? \{recpos\} onesie shut|buttons? and snaps? a fresh cotton onesie|cotton onesie over it|waterproof pants, onesie)\b/.test(
      lower
    )
  ) {
    eff.setsOnesie = true;
  }

  if (
    !eff.clearsOnesie &&
    /\b(unsnaps? and removes? \{recpos\} onesie|takes? \{recpos\} onesie off|strips? off \{recpos\} onesie)\b/.test(
      lower
    )
  ) {
    eff.clearsOnesie = true;
  }

  if (
    !eff.setsOnesie &&
    !eff.clearsOnesie &&
    !eff.requiresOnesie &&
    /\b(onesie|snap-crotch)\b/.test(lower)
  ) {
    eff.requiresOnesie = true;
  }

  // Butt plug insertion / seated wear / removal or deep anal entry clearance
  const itemsSet = new Set(
    params.requiredItems ?? inferRequiredItemsFromPrompt(params.prompt)
  );
  const isClearsButtPlug =
    /\b(removes? (?:the |\{recpos\} )?(?:seated )?(?:silicone )?(?:small )?butt[- ]?plug|pulls? (?:the |\{recpos\} )?(?:seated )?butt[- ]?plug out|slides? out the butt[- ]?plug|clears all toys or restraints|releases? any toys)\b/.test(
      lower
    );
  const isInsertsButtPlug =
    !isClearsButtPlug &&
    /\b(eases?|seats?|settles?|slides?)[^.]*\b(?:small |tapered |lubricated |silicone )*butt[- ]?plug\b/.test(
      lower
    );
  const isRequiresSeatedPlug =
    !isClearsButtPlug &&
    !isInsertsButtPlug &&
    /\b(seated (?:silicone |small )?butt[- ]?plug|snug (?:small )?butt[- ]?plug|plug stays (?:in place|seated)|while the butt[- ]?plug stays|with the plug seated|around the seated plug|rocking the plug base)\b/.test(
      lower
    );
  const isDeepAnalEntry =
    !isClearsButtPlug &&
    !isInsertsButtPlug &&
    !isRequiresSeatedPlug &&
    (/\banal penetration\b|\{analpenetrator\}|\b(?:slides?|pushes?|eases?|thrusts?|pumps?)[^.]*\b(?:dildo|glass wand|beads|two[^.]*fingers?|lubricated finger|penis)[^.]*\b(?:inside|into|out of) \{recpos\} (?:relaxed )?anus\b|\banal rimming\b|\btongue rimming\b|\bdeep oral rimming\b/.test(
      lower
    ) ||
      (params.category === 'anal' &&
        (itemsSet.has('dildo') ||
          itemsSet.has('glass_wand') ||
          itemsSet.has('anal_beads'))));

  if (isClearsButtPlug || isDeepAnalEntry) {
    eff.clearsButtPlug = true;
  } else if (isInsertsButtPlug) {
    eff.setsButtPlug = true;
  } else if (isRequiresSeatedPlug) {
    eff.requiresButtPlug = true;
  }

  // Clothing layer tracking (shirt/top, bra, pants/shorts/skirt, underwear)
  const removesList = new Set<ClothingItemId>(eff.removesClothes ?? []);
  if (
    /\b(unbuttons? and slips? off|unbuttons? or slides?|pulls? off|peels? off|removes?|tugs? off|slides? off)[^.]*\b(shirt|top|blouse|sweater|tee)\b|\bundress(?:es)? \{recpos\} upper body\b/.test(
      lower
    )
  ) {
    removesList.add('cloth_top');
    eff.requiresTopOn = true;
  }
  if (/\bundress(?:es)? from the waist up\b/.test(lowerNoQuotes)) {
    eff.requiresTopOff = true;
    if (
      /\{lead\}\s+and\s+\{rec\}[^.]{0,80}\bundress(?:es)? from the waist up\b|\{lead\}\s+undress(?:es)? from the waist up\b/.test(
        lowerNoQuotes
      )
    ) {
      eff.requiresTopOffLead = true;
    }
  }
  if (
    /\b(unhooks?|unsnaps?|removes?|slips? off|peels? off)[^.]*\b(bra|bralette)\b/.test(
      lowerNoQuotes
    )
  ) {
    removesList.add('cloth_bra');
    eff.requiresBraOn = true;
  }
  if (
    !/\bwithout (?:removing|undressing)\b/.test(lowerNoQuotes) &&
    /\b(unzips?|unbuttons?|pulls? down|slides? off|peels? off|removes?|steps? out of)[^.]*\b(pants|jeans|shorts|skirt|leggings|trousers|slacks|bottoms)\b/.test(
      lowerNoQuotes
    )
  ) {
    removesList.add('cloth_bottom');
    eff.requiresBottomOn = true;
  }
  if (
    !/\bwithout (?:removing|undressing)\b/.test(lowerNoQuotes) &&
    !/\b(?:aside|partway)\b[^.]{0,40}\b(?:temporarily|for this turn|for the turn)\b/.test(
      lowerNoQuotes
    ) &&
    /\b(pulls? down|slides? off|peels? off|removes?|slips? down)[^.]*\b(underwear|panties|boxers|briefs|lingerie)\b/.test(
      lowerNoQuotes
    )
  ) {
    removesList.add('cloth_underwear');
    eff.requiresUnderwearOn = true;
  }
  if (
    /\b(slides? off one outer garment|removes? one outer layer|removes? one outer garment|unbuttons? or slides? off one garment|steps? out of one garment|gentle undressing layer|strips? down|undresses? \{rec\} completely|removes? remaining clothes)\b/.test(
      lowerNoQuotes
    )
  ) {
    eff.requiresAnyClothesOn = true;
  }
  if (removesList.size > 0) {
    eff.removesClothes = Array.from(removesList);
  }

  // Specific clothing-on teasing requirements
  if (
    !eff.requiresTopOn &&
    !removesList.has('cloth_top') &&
    /\b((?:over|through|beneath|under) \{recpos\} (?:shirt|top|blouse|sweater)|unbuttons? \{recpos\} shirt|unbuttoning one button on \{recpos\} shirt|shirt unbuttoned|parts? \{recpos\} shirt collar|lifts? \{recpos\} shirt)\b/.test(
      lowerNoQuotes
    )
  ) {
    eff.requiresTopOn = true;
  }
  if (
    !eff.requiresBraOn &&
    !removesList.has('cloth_bra') &&
    /\b((?:over|through|under) \{recpos\} bra|bra strap|bra cup)\b/.test(
      lowerNoQuotes
    )
  ) {
    eff.requiresBraOn = true;
  }
  if (
    !eff.requiresBottomOn &&
    !removesList.has('cloth_bottom') &&
    /\b((?:over|through) \{recpos\} (?:pants|jeans|shorts|skirt|trousers)|lifts? \{recpos\} skirt|slides? a hand into \{recpos\} (?:pants|shorts))\b/.test(
      lowerNoQuotes
    )
  ) {
    eff.requiresBottomOn = true;
  }

  const overOrThroughFabric =
    /\b(?:through|over)\s+(?:clothing|clothes|thin fabric|soft fabric|soft cloth|fabric|thin clothes|soft clothes|soft underwear(?:\s+or\s+trousers)?|thin underwear|underwear(?:\s+or\s+trousers)?|trousers|pants|soft layers|clothing or soft underwear|soft underwear or clothing)\b|\bthin fabric over\b|\b(?:over|through)\s+\{recpos\}\s+(?:underwear(?:\s+or\s+trousers)?|clothed\b)|\bclothed(?:\s+or\s+underwear-clad)?\s+(?:pelvises|hips|thighs)\b|\bclothed\s+(?:buttcheeks|hips|thigh|thighs)\b|\bdrapes clothed \{rec\}|\bfully or partially clothed\b|\b(?:keeping|keeps?)\s+(?:lower\s+clothes|bottoms|pants)(?:\s+or\s+underwear)?\s+(?:comfortably\s+)?on\b|\bbottoms\s+(?:kept|stay(?:\s+comfortably)?)\s+on\b|\bcovered\s+thigh\s+and\s+groin\b/.test(
      lowerNoQuotes
    );

  const isTemporaryLowerAside =
    /\b(?:temporarily aside|aside temporarily|waistbands?\s+(?:parted|nudged|slipped(?:\s+partway)?)\s+(?:aside\s+)?temporarily|nudging waistbands aside temporarily|lower clothes (?:nudged|tucked) temporarily aside|partway (?:aside|down)[^.]*\bwithout (?:removing|undressing)|without (?:removing|undressing)[^.]*\b(?:lower|pants|underwear|bottoms)|adjusting (?:lower )?(?:clothes|garments|waistbands) (?:cleanly )?back|pulling (?:lower )?(?:clothes|garments|pants) (?:cleanly )?back|tucked under thighs or underwear)\b/.test(
      lowerNoQuotes
    );

  const canAdaptOverDiaper =
    overOrThroughFabric &&
    !eff.requiresTopOn &&
    !eff.requiresBraOn &&
    !eff.requiresBottomOn &&
    !removesList.has('cloth_bottom') &&
    !removesList.has('cloth_underwear') &&
    !eff.requiresNoDiaper &&
    !/\b(completely nude|without a stitch|naked from head to toe|both naked)\b/.test(
      lowerNoQuotes
    );

  if (canAdaptOverDiaper) {
    eff.adaptsOverDiaper = true;
  }

  if (
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !eff.requiresUnderwearOn &&
    !removesList.has('cloth_underwear') &&
    /\b((?:over|through|against|aside) \{recpos\} (?:underwear|panties|boxers|briefs)|through thin underwear|through soft underwear|waistband of \{recpos\} (?:underwear|panties|boxers|briefs))\b/.test(
      lowerNoQuotes
    )
  ) {
    eff.requiresUnderwearOn = true;
  }

  if (
    !eff.adaptsOverDiaper &&
    removesList.size === 0 &&
    /\b(slides? off one outer garment|removes? one outer layer|removes? one outer garment)\b/.test(
      lowerNoQuotes
    )
  ) {
    eff.requiresOverClothes = true;
  }

  // Bare-skin & exposed-genital requirements (evaluated on narration outside quoted speech)
  const hasOiledUpperBody =
    (params.intensity ?? 1) >= 2 &&
    !eff.requiresOverClothes &&
    (/\b(oiled collarbones|massage oil|body oil|warm oil|massage candle|massage-candle|candle oil)\b/.test(
      lowerNoQuotes
    ) &&
      /\b(chest|nipples?|ribs|torso|spine|back)\b/.test(lowerNoQuotes));

  const hasMutualNude =
    /\b(completely nude|without a stitch|naked from head to toe|both naked)\b|\{lead\}\s+and\s+\{rec\}[^.]{0,90}\bnude\b|\bboth[^.]{0,25}\bnude\b/.test(
      lowerNoQuotes
    );
  const hasReceiverNude =
    !hasMutualNude &&
    (/\bnude(?:,\s*(?:blindfolded|restrained|diapered|collared))?\s+\{rec(?:pos)?\}|\{rec\}\s+nude\b|\bposes nude or barely dressed \{rec\}|\b(?:lie|kneel|sit|lying|kneeling|sitting|standing|arranges?)\s+(?:[^.]{0,15}\s+)?nude\b/.test(
      lowerNoQuotes
    ));

  const hasExplicitBareUpperBody =
    hasMutualNude ||
    hasReceiverNude ||
    /\b(bare[- ]?chested|bare chests?|bare breasts?|bare nipples?|bare back|bare torso|bare waist|bare stomach|bare belly|exposed (?:chest|torso|stomach|belly|breasts?|nipples?|back)|chest and stomach bare|completely bare|chest[- ]harness|nipple[- ]clamps?|suction[- ]cups?|nipple play|wet skin against wet skin|chests? and pelvises flush|chests? (?:slide warmly together|slick and warm)|chest-to-chest with zero gap|oiled torso|(?:standing|kneeling|sitting|lying) bare|chest,\s*nipples|expose chest and ribs|(?:center line from )?throat to navel|collarbone to navel|deep suction on \{recpos\} neck and chest|along chest, stomach|down \{recpos\} back and buttcheeks|waist[- ]up bare)\b|\b(?:across|onto|on|around|over)\s+(?:each of )?\{(?:rec)?pos\}\s+(?:bare |aroused )?nipples?\b|\b(?:circles|pinching and rolling|suction on one)[^.]{0,25}\bnipples?\b|\bclothespins[^.]*\b(?:nipples?|chest)\b|\b(?:warm(?:s|ing)?|suck(?:s|ing)?|kiss(?:es|ing)?|lick(?:s|ing)?)\s+(?:\{(?:rec)?pos\}\s+(?:chest|nipples?)|[^.]{0,30}\bnipples?\b)|\bbare\s+\{rec(?:pos)?\}|\bbare[- ]?skinned\b(?! from (?:the )?waist down)/.test(
      lowerNoQuotes
    );

  const hasLeadBareUpperBody =
    hasMutualNude ||
    /\b(chest-to-chest with zero gap|wet skin against wet skin|heavy skin-on-skin|full[- ]body skin-to-skin|skin-to-skin cuddling|tops[- ]off)\b/.test(
      lowerNoQuotes
    ) ||
    /\{lead\}\s+and\s+\{rec\}[^.]{0,120}\b(undress(?:es)? from the waist up|waist[- ]up bare|bare[- ]?chested|bare chests?|bare-skinned|bare skin|skin-to-skin|slide bare chests?|brush(?:ing)? bare chests?)\b/.test(
      lowerNoQuotes
    ) ||
    /\b(?:bare[- ]?chested|waist[- ]up bare)\s+\{lead\}|\{lead\}\s+(?:spoons? closely |sits? back |is |stays? |hovers? |presses? |undresses? from the waist up )(?:bare[- ]?chested|bare-skinned|waist[- ]up bare)\b|\{lead\}[^.]{0,80}\b(?:while seated|while lying|while standing|catching breath)\s+waist[- ]up bare\b/.test(
      lowerNoQuotes
    ) ||
    /\{leadpos(?:pron)?\}\s+(?:bare|oiled)\s+(?:chest|torso|back|shoulders?|skin)\b/.test(
      lowerNoQuotes
    ) ||
    /\b(?:bare\s+chests?\b|chests?\s+(?:slide warmly together|slick and warm|and pelvises flush))\b/.test(
      lowerNoQuotes
    );

  const hasShirtOffBodyCue =
    /\b(bare shoulders?|bare-shouldered|bare-armed|shoulders, neck, and upper back|both sides of \{recpos\} spine|around \{pos\} ribs|down \{recpos\} ribs|along \{recpos\} lower back)\b/.test(
      lowerNoQuotes
    ) ||
    (/\b(warm oil|massage oil|heated oil|chilled metal spoon|crystal stone|polished massage stone|smooth massage stone|smooth stone|smooth prop|massage candle|massage-candle|candle oil)\b/.test(
      lowerNoQuotes
    ) &&
      /\b(shoulders?|collarbones?|upper back|lower back|spine|ribs|skin glowing)\b/.test(
        lowerNoQuotes
      ));

  if (
    !eff.requiresTopOn &&
    !eff.requiresBraOn &&
    (hasExplicitBareUpperBody ||
      (!eff.requiresOverClothes && !eff.adaptsOverDiaper && hasOiledUpperBody))
  ) {
    eff.requiresTopOff = true;
  } else if (
    !eff.requiresTopOn &&
    !eff.requiresBraOn &&
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !eff.requiresTopOff &&
    !eff.requiresNude &&
    hasShirtOffBodyCue
  ) {
    eff.requiresShirtOff = true;
  }

  if (!eff.requiresOverClothes && hasLeadBareUpperBody) {
    eff.requiresTopOffLead = true;
  }

  const lowerForImpact = lowerNoQuotes.replace(
    /\bafter\s+spanking\b/g,
    'after the session'
  );
  const isImpactLike =
    params.category === 'impact' ||
    (params.category === 'power_commands' &&
      (params.tags.includes('Impact') ||
        /\b(spank|spanks|spanked|spanking|open-palm|paddle|leather-paddle|flog|flogger|crop|cane|strikes?|swats?|smacks?)\b/.test(
          lowerForImpact
        )));

  const isPaddedPaddleT1T2 =
    (params.intensity ?? 1) <= 2 &&
    params.category === 'impact' &&
    (Boolean(params.requiredItems?.includes('padded_paddle')) ||
      /\b(?:padded|cushioned)[- ]paddle\b/.test(lowerNoQuotes)) &&
    !eff.requiresDiaper &&
    !/\b(bare (?:ass|butt|buttcheek|buttcheeks|buttocks|skin|hips|thighs|inner thigh|inner thighs|lower body|waist-down|from the waist down)|completely nude|completely bare|nude body|without a stitch|buttcheeks? exposed)\b/.test(
      lowerNoQuotes
    );

  const targetsLowerBodyImpact =
    isImpactLike &&
    !isPaddedPaddleT1T2 &&
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !eff.requiresBottomOn &&
    !eff.requiresUnderwearOn &&
    !eff.requiresDiaper &&
    /\b(butt|buttcheek|buttcheeks|buttocks|cheeks|thigh|thighs|hamstring|hamstrings|spank|spanks|spanking|paddle|crop|cane|belt|knees-to-chest|over-the-knee|hands-on-ankles)\b/.test(
      lowerNoQuotes
    );

  // Thigh, midriff & groin-crease touch requires pants/skirt off (requiresBottomOff),
  // whereas covered crotch/butt/pelvic-grinding touch also requires underwear off & diaper pull-down.
  const hasBareThighOrMidriffMention =
    !overOrThroughFabric &&
    !isTemporaryLowerAside &&
    (/\b(groin crease|ribs, and inner thighs|chest and inner thighs|chest,\s*nipples,\s*stomach,\s*and inner thighs|chest and inner thighs simultaneously|curve of each buttcheek|hip bones and up|dip right inside each of \{recpos\} hip bones|inner thigh, moving half an inch higher|along \{recpos\} inner thigh|inner thighs? and across nipples|where \{recpos\} thighs meet pelvis|along \{recpos\} hip bone and inner thigh|v-line of \{recpos\} hips|across \{recpos\} hip crease|above \{recpos\} inner thigh|chest, stomach, and inner thighs)\b/.test(
      lowerNoQuotes
    ) ||
      /\b(licks?|sucks?|kisses?|worships?|knead)\b[^.]*\binner thighs?\b/.test(
        lowerNoQuotes
      ));

  const hasBareLowerBodyMention =
    /\b(bare (?:ass|butt|buttcheek|buttcheeks|buttocks|skin|hips|thighs|inner thigh|inner thighs|lower body|legs tangled|waist-down|from the waist down)|completely nude|completely bare|nude body|without a stitch|buttcheeks? exposed|perineum|(?:standing|kneeling|sitting|lying) bare)\b|(?<!waist-up )\bbare\s+\{rec\}|\bbare[- ]?skinned\b(?! from (?:the )?waist up)/.test(
      lowerNoQuotes
    ) ||
    (!overOrThroughFabric &&
      !isTemporaryLowerAside &&
      (/\bslow manual touch on \{rec\}/.test(lowerNoQuotes) ||
        /\b(squeezes? each buttcheek|grips? \{recpos\} buttcheeks|kneads? \{recpos\} bare buttcheeks|back and buttcheeks|oiled palms[^.]*\bbuttcheeks|kneads? \{recpos\} outer hips|holding \{recpos\} hips firmly pinned|grind(?:s|ing)? hips|grind(?:s|ing)? pelvises|grinds? slick hips|pelvises? tight together|pelvises? flush|pelvises? pressed|pelvises? hard together|pulling pelvises tightly together|chest-to-chest with zero gap|heavy skin-on-skin friction|deep skin-on-skin rubbing|bare hips flush|bare legs tangled|slick inner thighs|full body friction|wet skin against wet skin|deep grinding friction|hips drive continuously|manual pressure between pressed hips|straddles? \{leadpos\} (?:upper |slick )?thighs?|astride \{leadpos\} bare thigh|rock pelvises together|guide each other[’']s hands onto sensitive spots|hand each working between pressed bodies|touching each other simultaneously|hip thrusts? against each other[’']s palms|touch each other manually|steady manual pressure below|matches? each stroke to \{recpos\} exhale|build speed together toward the edge|relentless manual rhythm|intense mutual edge|so we ride it together|nestled tightly between \{leadpos\} thighs|over wet nerves|across hypersensitive nerves|ultra-sensitive manual circles|kneels?(?: cleanly)? between \{recpos\} (?:open |spread |wide-held )?thighs|steady manual focus|hands move steadily beneath the waist|while hips roll steadily|intense, unbroken physical rhythm|hips or hands drive steadily|slick, relentless hand rhythm|intense manual or penetrative rhythm)\b/.test(
          lowerNoQuotes
        ) ||
        (/\b(massage oil|body oil|warm oil|warm scented oil|massage[- ]candle|candle oil)\b/.test(
          lowerNoQuotes
        ) &&
          /\b(butt|buttcheek|buttcheeks|hips?|hip bones?|pelvis|inner thighs?|hamstrings?|torso and hips|across \{recpos\} body)\b/.test(
            lowerNoQuotes
          ))));

  const hasLowerGenitalToken =
    /\{(recoraltarget|recinternal|penisintovagina|analpenetrator|rectip|externalrubspot)\}/.test(
      lowerNoQuotes
    ) ||
    (/\{recmanualtarget\}/.test(lowerNoQuotes) && !overOrThroughFabric);

  const isHigherTierLowerToy =
    (params.category === 'toys' ||
      params.category === 'sensation' ||
      params.category === 'bondage') &&
    (params.intensity ?? 1) >= 2 &&
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !eff.requiresBottomOn &&
    !eff.requiresUnderwearOn &&
    !eff.requiresDiaper &&
    (/\b(dildo|glass[- ]wand|glass[- ]toy|anal[- ]beads|butt[- ]plug|cock[- ]ring|silicone[- ]ring|stroker|stroker[- ]sleeve|vibrator|vibe|wand|bullet)\b/.test(
      lowerNoQuotes
    ) &&
      (/\b(thigh|thighs|hip|hips|groin|perineum|anus|lube|internal|inside|insert|penis|vagina|opening|rim|shaft|clit|suction)\b/.test(
        lowerNoQuotes
      ) ||
        hasLowerGenitalToken));

  const isHigherTierSensoryGenital =
    (params.intensity ?? 1) >= 3 &&
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !eff.requiresBottomOn &&
    !eff.requiresUnderwearOn &&
    !eff.requiresDiaper &&
    /\b(over wet nerves|across hypersensitive nerves|ultra-sensitive manual circles|hot mouth suction|steady manual focus|hands move steadily beneath the waist|while hips roll steadily|intense, unbroken physical rhythm|hips or hands drive steadily|slick, relentless hand rhythm|intense manual or penetrative rhythm)\b/.test(
      lowerNoQuotes
    );

  const isNonGenitalOralT1 =
    params.category === 'oral' &&
    (params.intensity ?? 1) === 1 &&
    !/\{(recoraltarget|bothoralgen|leadoraltarget|recinternal|recmanualtarget|penisintovagina|penisinvaginaaction|analpenetrator|rectip|externalrubspot)\}|\b(groin|thigh|thighs|pelvis|hips?|crotch|genital|penis|clit|vulva|vagina|anus|anal|butt|buttcheeks?|waistband|lower clothes|underwear|pants)\b/.test(
      lowerNoQuotes
    );

  const isGenitalOral = params.category === 'oral' && !isNonGenitalOralT1;

  if (
    !eff.requiresBottomOn &&
    !eff.requiresUnderwearOn &&
    !eff.requiresDiaper &&
    !eff.setsDiaper &&
    !eff.setsPlasticPants &&
    !eff.setsOnesie &&
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !isPaddedPaddleT1T2 &&
    (hasBareLowerBodyMention ||
      hasBareThighOrMidriffMention ||
      hasMutualNude ||
      hasReceiverNude ||
      hasLowerGenitalToken ||
      targetsLowerBodyImpact ||
      isHigherTierLowerToy ||
      isHigherTierSensoryGenital ||
      params.category === 'penetrative' ||
      isGenitalOral ||
      params.category === 'anal')
  ) {
    eff.requiresBottomOff = true;
  }

  if (
    !eff.requiresUnderwearOn &&
    !eff.requiresDiaper &&
    !eff.setsDiaper &&
    !eff.setsPlasticPants &&
    !eff.setsOnesie &&
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !isPaddedPaddleT1T2 &&
    (hasBareLowerBodyMention ||
      hasMutualNude ||
      hasReceiverNude ||
      /\b(licks \{rec|mouth over \{rec|tongue against \{rec)\b/.test(lowerNoQuotes) ||
      hasLowerGenitalToken ||
      targetsLowerBodyImpact ||
      isHigherTierLowerToy ||
      isHigherTierSensoryGenital ||
      params.category === 'penetrative' ||
      isGenitalOral ||
      params.category === 'anal')
  ) {
    eff.requiresUnderwearOff = true;
  }

  if (
    !eff.requiresOverClothes &&
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !eff.requiresBottomOn &&
    !eff.requiresUnderwearOn &&
    (params.category === 'penetrative' ||
      isGenitalOral ||
      (params.isFinale &&
        /\b(climax|finishes|finish)\b/.test(lowerNoQuotes) &&
        !eff.requiresDiaper) ||
      ((/\{(penisintovagina|penisinvaginaaction|bothoralgen|recoraltarget|recinternal|recgen|externalrubspot|rectip)\}|\{externalrubspot\} directly against\b/.test(
        lowerNoQuotes
      ) ||
        (/\{recmanualtarget\}/.test(lowerNoQuotes) && !overOrThroughFabric) ||
        isHigherTierSensoryGenital ||
        /\b(dildo|glass[- ]wand|glass[- ]toy|anal[- ]beads|cock[- ]ring|silicone[- ]ring|stroker|touch each other manually|steady manual pressure below|relentless manual rhythm|intense mutual edge|so we ride it together)\b/.test(
          lowerNoQuotes
        ) ||
        /\bslow manual touch on \{rec\}/.test(lowerNoQuotes)) &&
        !eff.requiresDiaper &&
        params.category !== 'abdl'))
  ) {
    eff.requiresExposedGenitals = true;
  }

  if (
    !eff.adaptsOverDiaper &&
    !isTemporaryLowerAside &&
    !eff.requiresOverClothes &&
    !eff.requiresNoDiaper &&
    (hasMutualNude ||
      params.category === 'penetrative' ||
      (params.isFinale &&
        /(?:\{lead\}[^.]*\bclimax(?:es)?|(?:carry|bring|guide|guides) \{lead\} (?:all the way )?to (?:a full )?climax|\{lead\} (?:also )?finishes?)\b/.test(
          lowerNoQuotes
        )) ||
      /\{(penisintovagina|penisinvaginaaction|bothoralgen|leadoraltarget|leadexternalrubspot)\}/.test(
        lowerNoQuotes
      ) ||
      /\b(grind(?:s|ing)? hips|grind(?:s|ing)? pelvises|grinds? slick hips|pelvises? tight together|pelvises? flush|pelvises? pressed|pelvises? hard together|pulling pelvises tightly together|chest-to-chest with zero gap|heavy skin-on-skin friction|deep skin-on-skin rubbing|bare hips flush|bare legs parted|bare legs tangled|full body friction|wet skin against wet skin|deep grinding friction|hips drive continuously|manual pressure between pressed hips|straddles? \{leadpos\} (?:upper |slick )?thighs?|astride \{leadpos\} bare thigh|rock pelvises together|guide each other[’']s hands onto sensitive spots|hand each working between pressed bodies|touching each other simultaneously|hip thrusts? against each other[’']s palms|touch each other manually|build speed together toward the edge|relentless manual rhythm(?! on \{rec)|intense mutual edge|so we ride it together|nestled tightly between \{leadpos\} thighs|oiled thigh|oiled torso up and down \{recpos\} body|glides? slick hips rhythmically against \{recpos\} bare buttcheeks|while hips roll steadily|hips or hands drive steadily)\b/.test(
        lowerNoQuotes
      ))
  ) {
    eff.requiresExposedGenitalsLead = true;
  }

  if (!eff.requiresNude && hasMutualNude) {
    eff.requiresNude = true;
  }

  // Oral, manual, penetrative, anal, toys, impact & covered lower-body sensation/connection cards adapt cleanly with diaper/onesie access instructions
  const isLowerToysCard =
    params.category === 'toys' &&
    (Boolean(eff.requiresUnderwearOff) ||
      Boolean(eff.requiresExposedGenitals) ||
      Boolean(eff.requiresExposedGenitalsLead) ||
      /\b(butt|buttcheek|buttcheeks|thigh|thighs|anus|anal|perineum|groin|pelvis|hips|cock|penis|clit|vulva|vagina|vibrator|vibe|wand|bullet|dildo|anal[- ]?beads|cock[- ]?ring|silicone[- ]?ring|stroker|sleeve|recmanualtarget|recoraltarget|externalrubspot|rectip|recinternal)\b/.test(
        lowerNoQuotes
      ));

  const isDirectAccessCard =
    params.category === 'anal' ||
    isGenitalOral ||
    params.category === 'penetrative' ||
    isLowerToysCard ||
    isImpactLike ||
    Boolean(eff.requiresUnderwearOff) ||
    Boolean(eff.requiresExposedGenitals) ||
    Boolean(eff.requiresExposedGenitalsLead);

  const isChestOnlyCard =
    Boolean(eff.requiresTopOff) &&
    !eff.requiresBottomOff &&
    !eff.requiresUnderwearOff &&
    !eff.requiresExposedGenitals &&
    !eff.requiresExposedGenitalsLead &&
    !targetsLowerBodyImpact &&
    !isTemporaryLowerAside &&
    !/\b(butt|buttcheek|buttcheeks|thigh|thighs|anus|anal|perineum|groin|hips|pelvis)\b/.test(
      lowerNoQuotes
    );

  if (params.category === 'anal') {
    delete eff.requiresNoDiaper;
    delete eff.requiresNude;
  }

  if (
    !eff.adaptsDiaperPullDown &&
    !eff.adaptsOverDiaper &&
    !eff.requiresNoDiaper &&
    !eff.requiresNude &&
    !isChestOnlyCard &&
    !isPaddedPaddleT1T2 &&
    isDirectAccessCard &&
    (params.category === 'anal' ||
      /\b(completely nude|without a stitch|naked from head to toe|both naked|strapless saddle|hogtie)\b/.test(
        lowerNoQuotes
      ) === false)
  ) {
    eff.adaptsDiaperPullDown = true;
  }

  // Higher-tier ABDL cards (Tiers 2-4) can dynamically diaper an undiapered partner unless they require wet diaper, onesie, plastic pants, or removing diaper
  if (
    params.category === 'abdl' &&
    (params.intensity ?? 1) >= 2 &&
    Boolean(eff.requiresDiaper) &&
    !eff.requiresWetDiaper &&
    !eff.requiresOnesie &&
    !eff.requiresPlasticPants &&
    !eff.clearsDiaper
  ) {
    eff.allowsDynamicDiaperPutOn = true;
  }

  // Silence / whisper-only / only-speak-when-asked rule with explicit short duration
  const setsSilenceRule =
    /\b(stay completely silent|not to speak a single word|forbids speaking|without speaking|silently obey|silent countdown|enforces the speak rule|enforces the whisper-only rule|neither of us speaks above a whisper|stays completely sightless and silent)\b/.test(
      lowerForSpeech
    ) && !/\blifts silence\b/.test(lowerForSpeech);

  if (setsSilenceRule) {
    eff.setsSilent = true;
    if (eff.muteDurationTurns === undefined) {
      eff.muteDurationTurns = /\b(for the next (?:sixty|ninety) seconds|for thirty seconds)\b/.test(
        lower
      )
        ? 1
        : 2;
    }
  }
  if (/\blifts silence|speak completely freely|earned your voice back\b/.test(lowerForSpeech)) {
    eff.clearsSilent = true;
  }

  // Receiver verbal speech requirement (spoken answers, counting, dirty talk, begging)
  if (
    /\b(ask cleanly|may i speak|how did i serve you|say ['"“]|says? ["'“]|answers? out loud|replies? out loud|repeat(?:ing)? out loud|repeat this|count(?:ing)? out loud|count(?:ing)? backwards|shared count|confession out loud|confesses? out loud|guess(?:ing)? each one out loud|whispers? (?:back|one|two|a |how|what)|has \{rec\} (?:whisper|say|tell|answer|count|read|beg|confess|narrate|describe)|asking \{obj\} to (?:guess|say|tell|answer|whisper|count|read|beg|confess|narrate|describe)|asks? \{rec\}[^.]*\b(?:out loud|whisper|answer|repeat)|begs? aloud|speaks? clearly|tell me|tells? \{lead\}|earned your voice back|say my name|give me an honest moan or tell|exchanging[^.]*\bwhispered praise)\b/.test(
      lowerForSpeech
    ) ||
    /\{lead\}\s+and\s+\{rec\}[^.]{0,120}\b(?:whispers?|whispering|murmurs?|murmuring|confess(?:es|ing)?|chants?|counts? out loud)\b/.test(
      lowerForSpeech
    ) ||
    /\{rec\}\s+(?:whispers?|murmurs?|says?|asks?|answers?|replies?|tells?|speaks?|confesses?|counts? out loud|begs?|reads? aloud)\b/.test(
      lowerForSpeech
    )
  ) {
    eff.requiresSpeechRec = true;
  }

  // Lead speech requirement (spoken dirty talk, commands, praise, narration, or quoted dialogue)
  const hasSpokenQuote = /["“][^"”]{3,}["”]/.test(lowerForSpeech);
  const isRecOnlyQuote =
    /\{rec\}\s+(?:says?|whispers?|asks?|answers?|replies?)\s*[:,]?\s*["“]/.test(
      lowerForSpeech
    ) && !/\{lead\}[^.]*:\s*["“]/.test(lowerForSpeech);

  if (
    params.category === 'verbal_dirty' ||
    params.category === 'power_commands' ||
    (hasSpokenQuote && !isRecOnlyQuote) ||
    /\{lead\}\s+(?:[^.]*\b)?(?:whispers?|whispering|murmurs?|murmuring|describes|narrates|speaks|commands|praises|teases aloud|counts? out loud|dictates|gives clear spoken|talks \{rec\} through|instructs|reminds)\b|\b(?:enforces the whisper-only rule|fierce verbal praise|breathless praise|whispered praise|wrapping \{obj\} tightly in praise)\b/.test(
      lowerForSpeech
    )
  ) {
    eff.requiresSpeechLead = true;
  }

  // Lead sight requirement
  if (
    params.tags.includes('Eye Contact') ||
    /\{lead\} (?:watches|stares|looks|maintains eye contact|locks eyes|inspects|reads|guides \{rec\} to a mirror)\b|\b(?:watching each other|mirror)\b/.test(
      lower
    )
  ) {
    eff.requiresSightLead = true;
  }

  // Lead free-hands requirement
  if (
    params.category === 'impact' ||
    params.category === 'bondage' ||
    /\{lead\} (?:ties|cuffs|binds|spanks|paddles|flogs|crops|canes|straps|unbuttons|slides|traces|massages|strokes|fingers|holds|guides|applies|drips|pours|clips|places|fastens|tapes|buckles|unclips|unfastens|peels|unlocks)\b/.test(
      lower
    )
  ) {
    eff.requiresFreeHandsLead = true;
  }

  // NOTE: Temporary postures (kneeling, lying face-down, lying face-up, hands and knees)
  // are intentionally NOT persisted in PartnerSceneState across turns unless explicit.setsPosture is set.

  // Receiver sight requirement
  const closesEyesPrompt =
    /\b(eyes closed|eyes shut|eyes-shut|blindfold|blindfolded)\b/.test(lower);
  if (
    !eff.setsBlindfold &&
    !closesEyesPrompt &&
    (params.tags.includes('Eye Contact') ||
      /\b(eye contact|locks? eyes|eyes locked|keep eyes|eyes fixed|eyes open|unbroken gaze|steady gaze|maintains? gaze|gaze into|mirror|watches? helplessly|watches? in|watches? closely|look straight into|look straight down|look at me|don’t look away|don't look away|eye-to-eye|eye-level|eyes raised up|eyes lowered|stare|stares|watching each other|watching and being watched|read aloud)\b|\{rec\} (?:watches|looks)\b/.test(
        lower
      ))
  ) {
    eff.requiresSightRec = true;
  }

  if (
    !eff.setsWrists &&
    /\{rec\} (?:traces|massages|unbuttons|slides off|grips|holds (?:the toy|onto|both)|places both hands|feeds|hands the toy|works the toy|brings a fresh glass|strokes \{lead|wraps \{pos\} hand)\b|\b(?:hands flat on \{pos\} thighs|holds \{pos\} own ankles|holds plushie|on hands and knees)\b/.test(
      lower
    )
  ) {
    eff.requiresFreeHandsRec = true;
  }

  if (
    /\{rec\} (?:crawls|stands tall|walks|steps|turns a quarter-turn|straddles|climbs astride|squats)\b/.test(
      lower
    )
  ) {
    eff.requiresMobilityRec = true;
  }

  return eff;
}
