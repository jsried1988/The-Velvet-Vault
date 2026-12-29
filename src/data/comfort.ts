import {
  ActionCard,
  CardTag,
  CategoryId,
  ClimaxPathway,
  EdgingPace,
  EquipId,
  FinalePreference,
  FinishSensitivity,
  IntensityTier,
  PartnerComfortProfile,
  PartnerPacingPreferences,
  PartnerScaleSettings,
  ScaleLevel,
  SubThemeId,
  SubThemeMeta,
} from '../types/game';

export const SUB_THEMES: SubThemeMeta[] = [
  // Connection & Touch
  {
    id: 'eye_contact_breath',
    category: 'connection',
    label: 'Eye Contact & Breath Sync',
    description: 'Holding gaze, synchronized breathing, and forehead-to-forehead closeness.',
    defaultEnabled: true,
  },
  {
    id: 'kissing_neck',
    category: 'connection',
    label: 'Kissing, Neck & Lip Teasing',
    description: 'Deep kissing, earlobes, collarbones, throat, and body kisses.',
    defaultEnabled: true,
  },
  {
    id: 'sensual_massage',
    category: 'connection',
    label: 'Sensual & Full-Body Massage',
    description: 'Shoulder, back, thigh, and buttock massage with hands or lotion.',
    defaultEnabled: true,
  },
  {
    id: 'skin_tracing',
    category: 'connection',
    label: 'Light Fingertip Skin Tracing',
    description: 'Ticklish or featherlight fingertip trails along arms, ribs, and inner thighs.',
    defaultEnabled: true,
  },
  {
    id: 'undressing_tease',
    category: 'connection',
    label: 'Slow Undressing & Lap Grinding',
    description: 'Removing garments slowly, clothed lap contact, and teasing friction.',
    defaultEnabled: true,
  },

  // Sensation & Temperature
  {
    id: 'blindfold_play',
    category: 'sensation',
    label: 'Blindfolds & Sight Deprivation',
    description: 'Covering eyes with a blindfold or soft scarf.',
    defaultEnabled: true,
  },
  {
    id: 'audio_deprivation',
    category: 'sensation',
    label: 'Headphones / Earplugs',
    description: 'Muffling or isolating sound for focused touch.',
    defaultEnabled: true,
  },
  {
    id: 'ice_cold_play',
    category: 'sensation',
    label: 'Ice Cubes & Cold Contrast',
    description: 'Ice cubes, cold breath, and hot/cold sensation contrasts.',
    defaultEnabled: true,
  },
  {
    id: 'warm_heat_play',
    category: 'sensation',
    label: 'Chilled / Warm Spoons & Heated Touch',
    description: 'Warm or chilled spoons, warm water, or heated oil contrasts.',
    defaultEnabled: true,
  },
  {
    id: 'feather_brush_play',
    category: 'sensation',
    label: 'Feathers, Brushes & Pinwheel',
    description: 'Feathers, soft cosmetic brushes, silk trails, and Wartenberg pinwheels.',
    defaultEnabled: true,
  },
  {
    id: 'nipple_sensation',
    category: 'sensation',
    label: 'Nipple Touch, Sucking & Nibbling',
    description: 'Direct finger, tongue, breath, and light lip/tooth play on nipples.',
    defaultEnabled: true,
  },
  {
    id: 'hand_feeding_care',
    category: 'sensation',
    label: 'Blindfolded Hand-Feeding & Taste',
    description: 'Feeding chocolate, fruit, or sips of water while blindfolded.',
    defaultEnabled: true,
  },

  // Bondage & Restraint
  {
    id: 'wrist_restraints',
    category: 'bondage',
    label: 'Wrist Restraint (Cuffs / Scarves / Rope)',
    description: 'Securing wrists in front, behind the back, or overhead.',
    defaultEnabled: false,
  },
  {
    id: 'ankle_restraints',
    category: 'bondage',
    label: 'Ankle Restraint & Spreader Bars',
    description: 'Tethering ankles together or apart with cuffs, rope, or a spreader bar.',
    defaultEnabled: false,
  },
  {
    id: 'mitts_restraint',
    category: 'bondage',
    label: 'Bondage Mitts',
    description: 'Limiting finger grip using soft padded bondage mitts.',
    defaultEnabled: false,
  },
  {
    id: 'collar_leash',
    category: 'bondage',
    label: 'Collar & Leash Leading',
    description: 'Wearing a symbolic collar or being gently guided with a soft clip-on lead.',
    defaultEnabled: false,
  },
  {
    id: 'stillness_pos_hold',
    category: 'bondage',
    label: 'Held Stillness Postures (No Ties)',
    description: 'Holding open or still poses without physical bindings.',
    defaultEnabled: false,
  },

  // Impact Play — Implements & Acts
  {
    id: 'hand_spanking',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Open-Palm Spanking',
    description: 'Warm-up slaps and firm open-hand spanks across the buttcheeks and thighs.',
    defaultEnabled: false,
  },
  {
    id: 'leather_paddle_impact',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Leather Paddle',
    description: 'Firm flat leather paddle strikes across the buttcheeks.',
    defaultEnabled: false,
  },
  {
    id: 'padded_paddle_impact',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Padded Paddle',
    description: 'Cushioned paddle strikes for softer, thuddy buttock impact.',
    defaultEnabled: false,
  },
  {
    id: 'flogger_impact',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Flogger / Cat-o’-Nine Sweeps',
    description: 'Light or heavy multi-tail flogging across shoulders, back, thighs, and butt.',
    defaultEnabled: false,
  },
  {
    id: 'riding_crop_impact',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Riding Crop',
    description: 'Crisp, precise stinging taps and strikes with a riding crop.',
    defaultEnabled: false,
  },
  {
    id: 'belt_impact',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Folded Leather Belt / Strap',
    description: 'Firm, broad thuds and stinging strikes with a folded leather belt or strap.',
    defaultEnabled: false,
  },
  {
    id: 'cane_impact',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Cane',
    description: 'Sharp, focused high-intensity cane strokes across thick butt muscle.',
    defaultEnabled: false,
  },
  {
    id: 'nipple_clamps_pins',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Nipple Clamps, Clothespins & Suction Cups',
    description: 'Timed pinching pressure on nipples, inner thighs, or chest.',
    defaultEnabled: false,
  },
  {
    id: 'controlled_biting',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Controlled Biting & Nibbling',
    description: 'Teasing teeth grazes, shoulder nibbles, and firm controlled bites.',
    defaultEnabled: false,
  },
  {
    id: 'hair_pulling',
    category: 'impact',
    group: 'Implements & Acts',
    label: 'Hair Pulling & Scalp Grip',
    description: 'Firm, controlled holds and steady tugs at the base of the scalp across hand spanking and impact implements.',
    defaultEnabled: false,
  },

  // Impact Play — Spanking & Impact Positions
  {
    id: 'impact_pos_otk',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Over the Knee',
    description: 'Draped face-down across the spanker’s lap/thighs with butt raised.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_diaper',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Diaper Position',
    description: 'Lying on the back with knees drawn up and ankles held back toward chest/shoulders.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_over_bed',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Bent Over the Bed',
    description: 'Leaning torso forward over the bed edge with feet planted on the floor.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_over_chair',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Bent Over a Chair',
    description: 'Bent forward across a sturdy chair cushion or gripping the backrest.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_hands_ankles',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Hands on Ankles',
    description: 'Standing bent deeply at the waist holding onto both ankles.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_prone',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Face-Down Over Pillows',
    description: 'Lying stomach-down flat across stacked bed pillows.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_all_fours',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Kneeling / All Fours',
    description: 'Kneeling on hands and knees with chest dropped low and hips raised for spanking or implement play.',
    defaultEnabled: false,
  },
  {
    id: 'impact_pos_wall',
    category: 'impact',
    group: 'Spanking & Impact Positions',
    label: 'Position: Standing Against Wall',
    description: 'Standing facing a wall with palms flat against it and feet stepped back.',
    defaultEnabled: false,
  },

  // Dirty Talk & Praise
  {
    id: 'erotic_praise',
    category: 'verbal_dirty',
    label: 'Explicit Praise & Vocal Encouragement',
    description: 'Loving dirty compliments, vocal feedback, and positive reinforcement.',
    defaultEnabled: true,
  },
  {
    id: 'dirty_confessions',
    category: 'verbal_dirty',
    label: 'Raw Explicit Dirty Talk',
    description: 'Play-by-play narration, graphic descriptions, and dirty confessions.',
    defaultEnabled: true,
  },
  {
    id: 'guided_fantasies',
    category: 'verbal_dirty',
    label: 'Whispered Fantasies & Previews',
    description: 'Narrating detailed erotic fantasies and describing upcoming actions.',
    defaultEnabled: true,
  },

  // Commands & Protocol
  {
    id: 'direct_commands',
    category: 'power_commands',
    label: 'Direct Spoken Commands',
    description: 'Clear, scripted orders to follow during touch or edging.',
    defaultEnabled: false,
  },
  {
    id: 'kneeling_posture',
    category: 'power_commands',
    label: 'Kneeling, Inspection & Crawling',
    description: 'Kneeling poses, body inspection protocols, and short guided crawling.',
    defaultEnabled: false,
  },
  {
    id: 'permission_asking',
    category: 'power_commands',
    label: 'Asking Permission',
    description: 'Asking out loud before kissing, touching, or reaching climax.',
    defaultEnabled: false,
  },
  {
    id: 'silence_control',
    category: 'power_commands',
    label: 'Silence / Sound Control Rules',
    description: 'Trying to stay silent or repeating specific phrases while being teased.',
    defaultEnabled: false,
  },

  // Oral & Manual
  {
    id: 'manual_genital',
    category: 'oral',
    label: 'Manual Genital Stimulation',
    description: 'Hand jobs, fingering, clitoral circling, and manual edging.',
    defaultEnabled: true,
  },
  {
    id: 'oral_genital',
    category: 'oral',
    label: 'Oral Genital Stimulation',
    description: 'Licking, lip suction, and mouth worship on penis or vulva/clitoris.',
    defaultEnabled: true,
  },
  {
    id: 'mutual_69',
    category: 'oral',
    label: 'Mutual 69 / Simultaneous Oral',
    description: 'Side-by-side or stacked simultaneous oral pleasure.',
    defaultEnabled: true,
  },

  // Positions & Penetrative
  {
    id: 'vaginal_intercourse',
    category: 'penetrative',
    label: 'Penetrative Positions & Thrusting',
    description: 'Guided angles, pillow props, deep grinding, and paced intercourse.',
    defaultEnabled: true,
  },
  {
    id: 'edging_denial',
    category: 'penetrative',
    label: 'Edging & Stop-Start Rhythm Control',
    description: 'Building near climax and pausing deliberately to extend tension.',
    defaultEnabled: true,
  },

  // Anal Play
  {
    id: 'anal_external_rim',
    category: 'anal',
    label: 'External Buttcheek & Outer Anal Touch',
    description: 'Buttcheek parting, perineum massage, and strictly external anal ring teasing.',
    defaultEnabled: false,
  },
  {
    id: 'anal_rimming',
    category: 'anal',
    label: 'Anal Rimming (Oral)',
    description: 'Warm tongue tracing and gentle oral attention around the clean outer anus.',
    defaultEnabled: false,
  },
  {
    id: 'anal_finger_play',
    category: 'anal',
    label: 'Lubricated Anal Finger Play',
    description: 'Slow, generous lube preparation with one or two fingers inside the anus.',
    defaultEnabled: false,
  },
  {
    id: 'anal_plug_beads',
    category: 'anal',
    label: 'Butt Plugs & Anal Beads',
    description: 'Wearing small lubricated plugs or using gentle beaded pull-outs.',
    defaultEnabled: false,
  },
  {
    id: 'anal_penetration',
    category: 'anal',
    label: 'Deep Anal Toy or Penile Penetration',
    description: 'Unhurried anal penetration using a slender dildo, glass wand, or lubricated penis.',
    defaultEnabled: false,
  },

  // Toys & Props
  {
    id: 'external_vibrators',
    category: 'toys',
    label: 'Wand, Bullet & Remote Vibrators',
    description: 'External vibration against thighs, clitoris, or penis.',
    defaultEnabled: false,
  },
  {
    id: 'insertable_dildos',
    category: 'toys',
    label: 'Insertable Dildos & Glass Wands',
    description: 'Silicone dildos and curved glass wands for internal stimulation.',
    defaultEnabled: false,
  },
  {
    id: 'cock_ring_sleeves',
    category: 'toys',
    label: 'Cock Rings & Stroker Sleeves',
    description: 'Silicone base rings and textured strokers.',
    defaultEnabled: false,
  },
  {
    id: 'warm_oils_candles',
    category: 'toys',
    label: 'Warm Massage Oils & Massage Candles',
    description: 'Slick oil glides and warm low-temp candle wax.',
    defaultEnabled: true,
  },

  // Diapers & ABDL
  {
    id: 'diaper_taping_wear',
    category: 'abdl',
    label: 'Diaper Wearing, Taping & Changing',
    description: 'Taping fresh diapers, powdering, checking thickness, and diaper changes.',
    defaultEnabled: false,
  },
  {
    id: 'diaper_over_tease',
    category: 'abdl',
    label: 'Over-Diaper Rubbing & Vibration',
    description: 'Squeezing, rubbing, and pressing vibrators through the outside of the padding.',
    defaultEnabled: false,
  },
  {
    id: 'diaper_aside_sex',
    category: 'abdl',
    label: 'Diaper-Aside Oral, Manual & Penetration',
    description: 'Slipping one side tab or folding the front down for direct sexual stimulation.',
    defaultEnabled: false,
  },
  {
    id: 'diaper_spanking',
    category: 'abdl',
    label: 'Over-Diaper Spanking & Paddle Taps',
    description: 'Playful palm or padded-paddle spanks over thick padding.',
    defaultEnabled: false,
  },
  {
    id: 'nursery_props_care',
    category: 'abdl',
    label: 'Pacifiers, Bottles, Onesies & Plushies',
    description: 'Adult pacifiers, warm bottles, onesies, baby mittens, and cradling.',
    defaultEnabled: false,
  },

  // Aftercare
  {
    id: 'cuddle_hydration',
    category: 'aftercare',
    label: 'Cuddling, Breathing & Hydration',
    description: 'Skin-to-skin holding, cool water sips, and calm breathing check-ins.',
    defaultEnabled: true,
  },
  {
    id: 'warm_wash_soothe',
    category: 'aftercare',
    label: 'Warm Washcloth & Soothing Lotion',
    description: 'Gentle damp washcloth wipe-downs and calming lotion massage.',
    defaultEnabled: true,
  },
];

export const SUB_THEMES_BY_CATEGORY: Record<CategoryId, SubThemeMeta[]> =
  SUB_THEMES.reduce(
    (acc, st) => {
      acc[st.category].push(st);
      return acc;
    },
    {
      connection: [],
      sensation: [],
      bondage: [],
      impact: [],
      verbal_dirty: [],
      power_commands: [],
      oral: [],
      penetrative: [],
      anal: [],
      toys: [],
      abdl: [],
      aftercare: [],
    } as Record<CategoryId, SubThemeMeta[]>
  );

export function createDefaultEnabledSubThemes(): Record<SubThemeId, boolean> {
  return SUB_THEMES.reduce(
    (acc, st) => {
      acc[st.id] = st.defaultEnabled;
      return acc;
    },
    {} as Record<SubThemeId, boolean>
  );
}

export function createDefaultScaleSettings(): PartnerScaleSettings {
  return {
    impactStrikes: 2,
  };
}

export function createDefaultFinalePreference(): FinalePreference {
  return 'both_together';
}

export const FINALE_PREFERENCE_OPTIONS: Array<{
  id: FinalePreference;
  label: string;
  description: string;
}> = [
  {
    id: 'both_together',
    label: 'Both Climax Together',
    description:
      'Prioritizes mutual positions, 69, or synchronized touch so both partners finish together.',
  },
  {
    id: 'take_turns_both',
    label: 'Take Turns (Both Finish)',
    description:
      'Focuses fully on bringing one partner to climax first, then trades so both finish.',
  },
  {
    id: 'auto_matched',
    label: 'Match Tonight’s Top Theme',
    description:
      'Picks the inclusive dual-climax finale matching the tags you played most tonight.',
  },
  {
    id: 'choose_at_finale',
    label: 'Choose Together at the End',
    description:
      'Opens all eligible finale objectives when the gauge fills so you can pick the mood.',
  },
];

export const IMPACT_SCALE_LABELS: Record<ScaleLevel, { short: string; detail: string }> = {
  1: { short: 'Light', detail: '~3–5 strikes' },
  2: { short: 'Standard', detail: '~6–10 strikes' },
  3: { short: 'Firm', detail: '~10–15 strikes' },
  4: { short: 'Heavy', detail: '~18–23 strikes' },
  5: { short: 'Intense', detail: '~30–35 strikes' },
};

export function createDefaultRoomMatchPreferences(
  enabledCategories: Record<CategoryId, boolean>,
  partnerIndex: 0 | 1 = 0
): Record<IntensityTier, CategoryId | null> {
  const orderedOrder: CategoryId[] =
    partnerIndex === 0
      ? ['connection', 'sensation', 'oral', 'penetrative', 'verbal_dirty', 'bondage', 'toys', 'power_commands', 'impact', 'anal', 'abdl']
      : ['sensation', 'verbal_dirty', 'connection', 'oral', 'penetrative', 'bondage', 'toys', 'impact', 'power_commands', 'anal', 'abdl'];

  const enabledList = orderedOrder.filter((id) => Boolean(enabledCategories[id]));
  const pickAt = (idx: number): CategoryId | null =>
    enabledList.length > 0 ? enabledList[idx % enabledList.length] : null;

  return {
    1: pickAt(0),
    2: pickAt(1),
    3: pickAt(2),
    4: pickAt(3),
  };
}

export function createDefaultPacingPreferences(): PartnerPacingPreferences {
  return {
    finishSensitivity: 'standard',
    climaxPathway: 'piv_friendly',
    edgingPace: 'standard',
  };
}

export function normalizePacingPreferences(
  raw?: Partial<PartnerPacingPreferences> | null
): PartnerPacingPreferences {
  const finishSensitivity: FinishSensitivity =
    raw?.finishSensitivity === 'quick_finish' ? 'quick_finish' : 'standard';
  const climaxPathway: ClimaxPathway =
    raw?.climaxPathway === 'clitoral_focus' ? 'clitoral_focus' : 'piv_friendly';
  const edgingPace: EdgingPace =
    raw?.edgingPace === 'off' || raw?.edgingPace === 'slow_build'
      ? raw.edgingPace
      : 'standard';
  return { finishSensitivity, climaxPathway, edgingPace };
}

export function createDefaultPartnerComfort(
  defaultCategories: Record<CategoryId, boolean>,
  maxIntensity: IntensityTier = 3,
  partnerIndex: 0 | 1 = 0
): PartnerComfortProfile {
  return {
    maxIntensity,
    enabledCategories: { ...defaultCategories },
    enabledSubThemes: createDefaultEnabledSubThemes(),
    scales: createDefaultScaleSettings(),
    pacing: createDefaultPacingPreferences(),
    preferredMatchCategory: null,
    preferredSubThemeId: null,
    roomMatchPreferences: createDefaultRoomMatchPreferences(
      defaultCategories,
      partnerIndex
    ),
  };
}

export function inferSubThemesFromCard(params: {
  category: CategoryId;
  prompt: string;
  tags: CardTag[];
  requiredItems: EquipId[];
  explicit?: SubThemeId[];
}): SubThemeId[] {
  if (params.explicit && params.explicit.length > 0) return params.explicit;

  const set = new Set<SubThemeId>();
  const lower = params.prompt.toLowerCase();
  const items = new Set(params.requiredItems);

  // Item-based & prompt-based granular sub-themes (checked across ALL categories so disabling e.g. ice cubes or blindfolds blocks any card using them!)
  if (items.has('blindfold') || /\b(blindfold|eye mask|blindfolded)\b/.test(lower)) {
    set.add('blindfold_play');
  }
  if (items.has('headphones') || items.has('earplugs')) {
    set.add('audio_deprivation');
  }
  if (items.has('ice_cubes') || /\b(ice cube|ice cubes|crushed ice)\b/.test(lower)) {
    set.add('ice_cold_play');
  }
  if (
    items.has('chilled_spoon') ||
    items.has('smooth_stone') ||
    items.has('massage_candle') ||
    /\b(chilled spoon|warm spoon|spoon warmed|smooth stone|smooth massage stone|crystal stone|polished massage stone|melted massage oil|candle wax)\b/.test(
      lower
    )
  ) {
    set.add('warm_heat_play');
  }
  if (items.has('feather') || items.has('soft_brush') || items.has('pinwheel')) {
    set.add('feather_brush_play');
  }
  if (items.has('finger_food') && items.has('blindfold')) {
    set.add('hand_feeding_care');
  }
  if (
    items.has('wrist_cuffs') ||
    items.has('silk_scarf') ||
    items.has('bondage_rope') ||
    /\b(ties? \{recpos\} wrists|binds? \{recpos\} wrists|wrist cuffs|wrists.*behind|wrists.*overhead|hogtie)\b/.test(
      lower
    )
  ) {
    if (/\b(tie|ties|tied|bind|binds|bound|cuff|cuffed|scarf|rope|hogtie|strap)\b/.test(lower)) {
      set.add('wrist_restraints');
    }
  }
  if (items.has('ankle_cuffs') || items.has('spreader_bar') || /\b(ankles?.*tied|ankle cuffs|spreader bar)\b/.test(lower)) {
    set.add('ankle_restraints');
  }
  if (items.has('bondage_mitts')) {
    set.add('mitts_restraint');
  }
  if (items.has('collar') || items.has('leash')) {
    set.add('collar_leash');
  }
  if (items.has('flogger')) {
    set.add('flogger_impact');
  }
  if (params.category !== 'abdl') {
    if (items.has('leather_paddle')) {
      set.add('leather_paddle_impact');
    }
    if (items.has('padded_paddle')) {
      set.add('padded_paddle_impact');
    }
  }
  if (items.has('riding_crop')) {
    set.add('riding_crop_impact');
  }
  if (items.has('leather_belt')) {
    set.add('belt_impact');
  }
  if (items.has('cane')) {
    set.add('cane_impact');
  }
  if (
    items.has('nipple_clamps') ||
    items.has('clothespins') ||
    items.has('suction_cups')
  ) {
    set.add('nipple_clamps_pins');
  }
  if (
    params.category !== 'abdl' &&
    (items.has('open_hand') ||
      /\b(spank|spanks|spanked|spanking|open palm|open-palm|palm strike|palm strikes|palm spanks?|butt[- ]slaps?|thigh[- ]slaps?|hand[- ]spanks?)\b/.test(
        lower
      ))
  ) {
    set.add('hand_spanking');
  }
  if (/\b(bite|bites|biting|nibble|nibbles|nibbling|teeth)\b/.test(lower)) {
    set.add('controlled_biting');
  }
  if (
    /\b(hair pull|hair-pull|pulls? .*hair|tugs? (?:firmly|sharply) on .*hair|grips? (?:a (?:firm |generous )?handful of )?.*hair|(?:gathers?|gathering)[^.]*\bhandful of hair|by the hair)\b/.test(
      lower
    )
  ) {
    set.add('hair_pulling');
  }

  // Impact Play Positions
  if (params.category === 'impact') {
    if (/\b(over-the-knee|over the knee|across \{leadpos\} lap|draped over \{leadpos\} lap)\b/.test(lower)) {
      set.add('impact_pos_otk');
    }
    if (/\b(diaper position|maintenance position)\b/.test(lower)) {
      set.add('impact_pos_diaper');
    }
    if (/\b(over the edge of the bed|over the bed edge|across the mattress edge)\b/.test(lower)) {
      set.add('impact_pos_over_bed');
    }
    if (/\b(over a sturdy chair|over the chair|over a chair|chair backrest)\b/.test(lower)) {
      set.add('impact_pos_over_chair');
    }
    if (/\b(hands-on-ankles|hands on \{pos\} ankles|gripping both ankles)\b/.test(lower)) {
      set.add('impact_pos_hands_ankles');
    }
    if (/\b(face-down|stomach-down|prone)\b/.test(lower)) {
      set.add('impact_pos_prone');
    }
    if (/\b(hands and knees|all fours|kneeling chest-down)\b/.test(lower)) {
      set.add('impact_pos_all_fours');
    }
    if (/\b(against an open wall|against the wall|against a wall)\b/.test(lower)) {
      set.add('impact_pos_wall');
    }
  }
  if (/\b(stay completely silent|not to speak|forbids speaking|without speaking|silence)\b/.test(lower)) {
    set.add('silence_control');
  }
  if (/\b(ask permission|asks? permission|may i)\b/.test(lower)) {
    set.add('permission_asking');
  }
  if (
    params.category !== 'impact' &&
    /\b(kneel|kneels|kneeling|crawl|crawls|inspection)\b/.test(lower)
  ) {
    set.add('kneeling_posture');
  }
  if (
    items.has('butt_plug') ||
    items.has('anal_beads') ||
    /\b(anus|anal|rimming|prostate)\b/.test(lower)
  ) {
    if (items.has('butt_plug') || items.has('anal_beads')) {
      set.add('anal_plug_beads');
    } else if (
      /\b(dildo|glass wand|penis.*anus|anal thrusts?|anal depth|anal penetration)\b|\{analpenetrator\}/.test(
        lower
      )
    ) {
      set.add('anal_penetration');
    } else if (/\b(licks?|tongue|rimming|oral)\b/.test(lower) && /\b(anus|anal)\b/.test(lower)) {
      set.add('anal_rimming');
    } else if (/\b(finger|fingers|knuckle|stretch|pumping)\b/.test(lower) && /\b(anus|anal)\b/.test(lower)) {
      set.add('anal_finger_play');
    } else {
      set.add('anal_external_rim');
    }
  }

  // Category-specific primary fallbacks if nothing more specific matched yet
  switch (params.category) {
    case 'connection':
      if (/\b(eye contact|gaze|breath|inhale|exhale)\b/.test(lower)) set.add('eye_contact_breath');
      if (/\b(kiss|kisses|kissing|lips|neck|collarbone|ear)\b/.test(lower)) set.add('kissing_neck');
      if (/\b(massage|knead|shoulders|oil|lotion|rub)\b/.test(lower)) set.add('sensual_massage');
      if (/\b(undress|garment|unbutton|lap|grind)\b/.test(lower)) set.add('undressing_tease');
      if (/\b(fingertip|trace|trails?)\b/.test(lower)) set.add('skin_tracing');
      if (set.size === 0) set.add('skin_tracing');
      break;
    case 'sensation':
      if (/\b(nipple|nipples)\b/.test(lower)) set.add('nipple_sensation');
      if (set.size === 0) set.add('feather_brush_play');
      break;
    case 'bondage':
      if (set.size === 0) set.add('stillness_pos_hold');
      break;
    case 'impact':
      if (set.size === 0) set.add('hand_spanking');
      break;
    case 'verbal_dirty':
      if (/\b(fantasy|fantasies|imagine|picture)\b/.test(lower)) set.add('guided_fantasies');
      if (/\b(praise|gorgeous|incredible|taste|love hearing)\b/.test(lower)) set.add('erotic_praise');
      else set.add('dirty_confessions');
      break;
    case 'power_commands':
      if (set.size === 0) set.add('direct_commands');
      break;
    case 'oral':
      if (/\b(69|simultaneous)\b|\{bothOralGen\}/i.test(params.prompt)) {
        set.add('mutual_69');
      } else if (
        params.tags.includes('Oral') &&
        (/\b(tongue|lick|suck|mouth|oral)\b/.test(lower) ||
          /\{(?:recOralTarget|recTip)\}/i.test(params.prompt))
      ) {
        set.add('oral_genital');
      }
      if (
        params.tags.includes('Manual') ||
        /\b(finger|fingers|stroke|hand|thumb|palm)\b/.test(lower) ||
        /\{(?:recManualTarget|recInternal)\}/i.test(params.prompt)
      ) {
        set.add('manual_genital');
      }
      if (set.size === 0) set.add('manual_genital');
      break;
    case 'penetrative':
      if (/\b(edge|edging|pause|stop-start|freeze|hold still)\b/.test(lower)) {
        set.add('edging_denial');
      }
      if (
        /\{(penisIntoVagina|penisInVaginaAction|penetratingNoun)\}|\b(thrust|vagina)\b/i.test(
          params.prompt
        )
      ) {
        set.add('vaginal_intercourse');
      }
      if (set.size === 0) set.add('vaginal_intercourse');
      break;
    case 'anal':
      if (set.size === 0) set.add('anal_external_rim');
      break;
    case 'toys':
      if (items.has('wand_vibrator') || items.has('bullet_vibrator') || items.has('remote_vibe')) {
        set.add('external_vibrators');
      }
      if (items.has('dildo') || items.has('glass_wand')) {
        set.add('insertable_dildos');
      }
      if (items.has('cock_ring') || items.has('stroker_sleeve')) {
        set.add('cock_ring_sleeves');
      }
      if (items.has('massage_oil') || items.has('massage_candle') || items.has('body_lotion')) {
        set.add('warm_oils_candles');
      }
      if (set.size === 0) set.add('external_vibrators');
      break;
    case 'abdl':
      if (
        /\b(spank|spanks|spanking|open[- ]palm|butt[- ]slaps?|paddle|thuds? across \{recpos\} diapered)\b/.test(
          lower
        )
      ) {
        set.add('diaper_spanking');
      }
      if (
        /\{(recOralTarget|penisIntoVagina)\}|\b(diaper-aside|unfastens one side|folded-down)\b/i.test(
          params.prompt
        )
      ) {
        set.add('diaper_aside_sex');
      } else if (
        /\b(grind|vibe|vibrator|bulge|buzz|stroke.*over.*diaper|presses the heel of \{leadpospron\} palm)\b/.test(
          lower
        ) ||
        (!set.has('diaper_spanking') && /\brub\b/.test(lower))
      ) {
        set.add('diaper_over_tease');
      } else if (
        items.has('adult_pacifier') ||
        items.has('baby_bottle') ||
        items.has('onesie') ||
        items.has('plushie') ||
        items.has('baby_mittens')
      ) {
        set.add('nursery_props_care');
      }
      if (items.has('adult_diapers')) {
        set.add('diaper_taping_wear');
      }
      if (set.size === 0) set.add('diaper_taping_wear');
      break;
    case 'aftercare':
      if (items.has('warm_washcloth') || items.has('body_lotion') || items.has('massage_oil')) {
        set.add('warm_wash_soothe');
      } else {
        set.add('cuddle_hydration');
      }
      break;
  }

  return Array.from(set);
}

export function inferMutualComfort(card: {
  category: CategoryId;
  prompt: string;
}): boolean {
  const lower = card.prompt.toLowerCase();
  if (
    /\{lead\} and \{rec\}|\{bothOralGen\}|\{penisIntoVagina\}|\{penisInVaginaAction\}|\{penetratingNoun\}/i.test(
      card.prompt
    )
  ) {
    // Penetrative or mutual 69 / mutual touch involves both partners directly
    return true;
  }
  return false;
}

export function isFixedThrustCountCard(card: ActionCard): boolean {
  const lower = card.prompt.toLowerCase();
  if (
    /\b(\d+|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty)\s+(?:slow\s+|deep\s+|firm\s+|steady\s+|tight\s+|short\s+|shallow\s+|full\s+|rhythmic\s+)*(?:thrusts?|pulses?|pumps?|strokes?\s+inside)\b/.test(
      lower
    )
  ) {
    return true;
  }
  if (
    /\bpulse[s]?\s+(?:\d+|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\s+times\b/.test(
      lower
    )
  ) {
    return true;
  }
  if (
    /\b(?:thrust|pump|pulse)(?:s|ing)?\s+(?:deeply\s+|slowly\s+)?(?:in\s+and\s+out\s+)?(?:\d+|five|six|seven|eight|nine|ten|twelve)\s+(?:more\s+)?times\b/.test(
      lower
    )
  ) {
    return true;
  }
  return false;
}

export function isEdgingCard(card: ActionCard): boolean {
  const cleaned = card.prompt
    .toLowerCase()
    .replace(
      /\b(?:bed|mattress|chair|table|couch|sofa|seat|door|onesie|diaper|waistband|top|bottom|front|back|side|outer|inner|padded|cuff|hem|collar|sleeve|garment|skirt|shorts|pillow|sheet|blanket|towel)\s+edge\b/g,
      ''
    )
    .replace(
      /\bedge\s+of\s+(?:the\s+|your\s+|his\s+|her\s+)?(?:bed|mattress|chair|table|couch|sofa|seat|diaper|onesie|waistband|pillow|sheet|blanket|towel|fabric|underwear|panties|boxers|briefs)\b/g,
      ''
    );
  return /\b(edge|edging|edged|brink|near climax|just short of climax|peak edge)\b/.test(
    cleaned
  );
}

export function isMultiOrQuickEdgeCard(card: ActionCard): boolean {
  if (!isEdgingCard(card)) return false;
  if (card.durationSec <= 180) return true;
  return /\b(twice|two times|three times|multiple|two rolling|three waves|2x|3x|repeat(?:s|ing)?|each pause|edge[- ]twice|edge[- ]three)\b/i.test(
    `${card.title} ${card.prompt}`
  );
}

export function isPartnerComfortableWithCard(
  card: ActionCard,
  comfort: PartnerComfortProfile
): boolean {
  if (!comfort.enabledCategories[card.category]) return false;
  if (card.intensity > comfort.maxIntensity) return false;
  if (
    card.subThemes &&
    card.subThemes.some((st) => comfort.enabledSubThemes[st] === false)
  ) {
    return false;
  }
  const pacing = normalizePacingPreferences(comfort.pacing);
  if (pacing.finishSensitivity === 'quick_finish' && isFixedThrustCountCard(card)) {
    return false;
  }
  if (pacing.edgingPace === 'off' && isEdgingCard(card)) {
    return false;
  }
  if (pacing.edgingPace === 'slow_build' && isMultiOrQuickEdgeCard(card)) {
    return false;
  }
  return true;
}
