import {
  ActionCard,
  AnatomyType,
  ClothingItemId,
  Gender,
  PartnerPacingPreferences,
  PartnerProfile,
  PartnerScaleSettings,
  PartnerSceneState,
  PronounSet,
  ScaleLevel,
} from '../types/game';

interface PronounForms {
  sub: string;
  Sub: string;
  obj: string;
  Obj: string;
  pos: string;
  Pos: string;
  poss: string; // hers / his / theirs
  refl: string;
  is: string;
  has: string;
  does: string;
  s: string; // verb ending: 's' for he/she, '' for they
  es: string; // 'es' for he/she, '' for they
}

export function getPronounForms(pronouns: PronounSet): PronounForms {
  switch (pronouns) {
    case 'he':
      return {
        sub: 'he',
        Sub: 'He',
        obj: 'him',
        Obj: 'Him',
        pos: 'his',
        Pos: 'His',
        poss: 'his',
        refl: 'himself',
        is: 'is',
        has: 'has',
        does: 'does',
        s: 's',
        es: 'es',
      };
    case 'she':
      return {
        sub: 'she',
        Sub: 'She',
        obj: 'her',
        Obj: 'Her',
        pos: 'her',
        Pos: 'Her',
        poss: 'hers',
        refl: 'herself',
        is: 'is',
        has: 'has',
        does: 'does',
        s: 's',
        es: 'es',
      };
    case 'they':
      return {
        sub: 'they',
        Sub: 'They',
        obj: 'them',
        Obj: 'Them',
        pos: 'their',
        Pos: 'Their',
        poss: 'theirs',
        refl: 'themself',
        is: 'are',
        has: 'have',
        does: 'do',
        s: '',
        es: '',
      };
  }
}

export function possessiveName(name: string): string {
  const trimmed = name.trim() || 'Partner';
  return trimmed.endsWith('s') || trimmed.endsWith('S')
    ? `${trimmed}’`
    : `${trimmed}’s`;
}

export function getPartnerPronouns(partner: PartnerProfile): PronounSet {
  return partner.gender === 'male' ? 'he' : 'she';
}

export function getPartnerAnatomy(partner: PartnerProfile): AnatomyType {
  return partner.gender === 'male' ? 'penis' : 'vagina';
}

function buildAnatomyTokens(lead: PartnerProfile, receiver: PartnerProfile) {
  const leadName = lead.name.trim() || 'Partner A';
  const recName = receiver.name.trim() || 'Partner B';
  const leadPoss = possessiveName(leadName);
  const recPoss = possessiveName(recName);
  const l = getPronounForms(getPartnerPronouns(lead));
  const r = getPronounForms(getPartnerPronouns(receiver));

  const recAnat: AnatomyType = getPartnerAnatomy(receiver);
  const leadAnat: AnatomyType = getPartnerAnatomy(lead);

  const recGen = recAnat === 'penis' ? 'penis' : 'vulva';

  const recOralTarget =
    recAnat === 'penis'
      ? `the head and shaft of ${recPoss} penis`
      : `${recPoss} clitoris, labia, and vaginal entrance`;

  const leadOralTarget =
    leadAnat === 'penis'
      ? `the head and shaft of ${leadPoss} penis`
      : `${leadPoss} clitoris, labia, and vaginal entrance`;

  const recManualTarget =
    recAnat === 'penis'
      ? `${recPoss} penis`
      : `${recPoss} clitoris, vulva, and vaginal opening`;

  const leadManualTarget =
    leadAnat === 'penis'
      ? `${leadPoss} penis`
      : `${leadPoss} clitoris, vulva, and vaginal opening`;

  const recTip =
    recAnat === 'penis'
      ? `the sensitive head of ${recPoss} penis`
      : `${recPoss} clitoris`;

  const externalRubSpot =
    recAnat === 'penis'
      ? `the underside head and shaft of ${recPoss} penis`
      : `${recPoss} clitoris`;

  const leadExternalRubSpot =
    leadAnat === 'penis'
      ? `the underside head of ${leadPoss} penis`
      : `${leadPoss} clitoris`;

  const recInternal =
    recAnat === 'penis'
      ? `one lubricated finger pressing firmly along ${recPoss} perineum behind ${r.pos} testicles`
      : `two lubricated fingers curled steadily against the front wall inside ${recPoss} vagina`;

  const analPenetrator =
    leadAnat === 'penis'
      ? `${leadPoss} lubricated penis`
      : `a slender lubricated strap-on dildo worn by ${leadName}`;

  let penisIntoVagina: string;
  let penisInVaginaAction: string;
  let penetratingNoun: string;

  if (leadAnat === 'penis' && recAnat === 'vagina') {
    penisIntoVagina = `${leadPoss} penis inside ${recPoss} vagina`;
    penisInVaginaAction = `${leadName} slides ${l.pos} penis slowly and deeply into ${recPoss} vagina`;
    penetratingNoun = `${leadPoss} penis thrusting steadily inside ${recPoss} vagina`;
  } else if (leadAnat === 'vagina' && recAnat === 'penis') {
    penisIntoVagina = `${recPoss} penis inside ${leadPoss} vagina`;
    penisInVaginaAction = `${leadName} lowers ${l.pos} vagina slowly down over ${recPoss} erect penis`;
    penetratingNoun = `${recPoss} penis thrusting steadily inside ${leadPoss} vagina`;
  } else if (leadAnat === 'vagina' && recAnat === 'vagina') {
    penisIntoVagina = `two lubricated fingers (or a strap-on/dildo) inside ${recPoss} vagina`;
    penisInVaginaAction = `${leadName} slides two lubricated fingers (or a smooth dildo) slowly into ${recPoss} vagina`;
    penetratingNoun = `lubricated fingers or a smooth dildo inside ${recPoss} vagina`;
  } else {
    penisIntoVagina = `${leadPoss} lubricated penis gliding between ${recPoss} pressed thighs (or slow lubricated anal penetration if mutually desired)`;
    penisInVaginaAction = `${leadName} glides ${l.pos} lubricated penis slowly between ${recPoss} pressed thighs (or eases carefully into ${recPoss} lubricated anus if agreed)`;
    penetratingNoun = `${leadPoss} lubricated penis gliding between ${recPoss} thighs (or steady anal strokes if agreed)`;
  }

  const bothOralGen =
    leadAnat === recAnat
      ? recAnat === 'penis'
        ? `each other’s penises`
        : `each other’s clitorises, labia, and vaginal entrances`
      : `each other’s genitals (penis and vulva/clitoris)`;

  return {
    recGen,
    recOralTarget,
    leadOralTarget,
    recManualTarget,
    leadManualTarget,
    recTip,
    externalRubSpot,
    leadExternalRubSpot,
    recInternal,
    analPenetrator,
    penisIntoVagina,
    penisInVaginaAction,
    penetratingNoun,
    bothOralGen,
  };
}

function buildQuotedAnatomyTokens(lead: PartnerProfile, receiver: PartnerProfile) {
  const recAnat: AnatomyType = getPartnerAnatomy(receiver);
  const leadAnat: AnatomyType = getPartnerAnatomy(lead);

  const recGen = recAnat === 'penis' ? 'penis' : 'vulva';

  const recOralTarget =
    recAnat === 'penis'
      ? 'the head and shaft of your penis'
      : 'your clitoris, labia, and vaginal entrance';

  const leadOralTarget =
    leadAnat === 'penis'
      ? 'the head and shaft of my penis'
      : 'my clitoris, labia, and vaginal entrance';

  const recManualTarget =
    recAnat === 'penis'
      ? 'your penis'
      : 'your clitoris, vulva, and vaginal opening';

  const leadManualTarget =
    leadAnat === 'penis'
      ? 'my penis'
      : 'my clitoris, vulva, and vaginal opening';

  const recTip =
    recAnat === 'penis' ? 'the sensitive head of your penis' : 'your clitoris';

  const externalRubSpot =
    recAnat === 'penis'
      ? 'the underside head and shaft of your penis'
      : 'your clitoris';

  const leadExternalRubSpot =
    leadAnat === 'penis' ? 'the underside head of my penis' : 'my clitoris';

  const recInternal =
    recAnat === 'penis'
      ? 'one lubricated finger pressing firmly along your perineum behind your testicles'
      : 'two lubricated fingers curled steadily against the front wall inside your vagina';

  const analPenetrator =
    leadAnat === 'penis'
      ? 'my lubricated penis'
      : 'a slender lubricated strap-on dildo that I wear';

  let penisIntoVagina: string;
  let penisInVaginaAction: string;
  let penetratingNoun: string;

  if (leadAnat === 'penis' && recAnat === 'vagina') {
    penisIntoVagina = 'my penis inside your vagina';
    penisInVaginaAction = 'I slide my penis slowly and deeply into your vagina';
    penetratingNoun = 'my penis thrusting steadily inside your vagina';
  } else if (leadAnat === 'vagina' && recAnat === 'penis') {
    penisIntoVagina = 'your penis inside my vagina';
    penisInVaginaAction = 'I lower my vagina slowly down over your erect penis';
    penetratingNoun = 'your penis thrusting steadily inside my vagina';
  } else if (leadAnat === 'vagina' && recAnat === 'vagina') {
    penisIntoVagina = 'two lubricated fingers (or a strap-on/dildo) inside your vagina';
    penisInVaginaAction =
      'I slide two lubricated fingers (or a smooth dildo) slowly into your vagina';
    penetratingNoun = 'lubricated fingers or a smooth dildo inside your vagina';
  } else {
    penisIntoVagina =
      'my lubricated penis gliding between your pressed thighs (or slow lubricated anal penetration if mutually desired)';
    penisInVaginaAction =
      'I glide my lubricated penis slowly between your pressed thighs (or ease carefully into your lubricated anus if agreed)';
    penetratingNoun =
      'my lubricated penis gliding between your thighs (or steady anal strokes if agreed)';
  }

  const bothOralGen =
    leadAnat === recAnat
      ? recAnat === 'penis'
        ? 'each other’s penises'
        : 'each other’s clitorises, labia, and vaginal entrances'
      : 'each other’s genitals (penis and vulva/clitoris)';

  return {
    recGen,
    recOralTarget,
    leadOralTarget,
    recManualTarget,
    leadManualTarget,
    recTip,
    externalRubSpot,
    leadExternalRubSpot,
    recInternal,
    analPenetrator,
    penisIntoVagina,
    penisInVaginaAction,
    penetratingNoun,
    bothOralGen,
  };
}

const WORD_TO_NUM: Record<string, number> = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  twentyfive: 25,
  thirty: 30,
  thirtyfive: 35,
  forty: 40,
};

const NUM_TO_WORD: Record<number, string> = {
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  12: 'twelve',
  15: 'fifteen',
  20: 'twenty',
  30: 'thirty',
  35: 'thirty-five',
};

function parseCountToken(raw: string): number | null {
  const clean = raw.toLowerCase().replace(/[\s-]+/g, '');
  if (/^\d+$/.test(clean)) return Number(clean);
  return WORD_TO_NUM[clean] ?? null;
}

function formatScaledCount(originalRaw: string, scaled: number): string {
  const wasDigits = /^\d+$/.test(originalRaw.trim());
  if (!wasDigits && scaled <= 20 && NUM_TO_WORD[scaled]) {
    return NUM_TO_WORD[scaled];
  }
  return String(scaled);
}

function applyImpactStrikeScaling(text: string, level: ScaleLevel): string {
  if (level === 2) return text;
  const multMap: Record<ScaleLevel, number> = {
    1: 0.5,
    2: 1,
    3: 1.5,
    4: 2,
    5: 3.5,
  };
  const mult = multMap[level] ?? 1;
  const scaleNum = (n: number) => Math.max(2, Math.round(n * mult));

  let out = text;

  if (level === 4 || level === 5) {
    const targetMin = level === 5 ? 30 : 18;
    const targetMax = level === 5 ? 35 : 23;
    const perCheek = level === 5 ? 16 : 10;

    out = out.replace(
      /(\bstroke count\s*\()(\d+)([–-])(\d+)(\))/gi,
      (_m, pre: string, _a: string, dash: string, _b: string, post: string) =>
        `${pre}${targetMin}${dash}${targetMax}${post}`
    );
    out = out.replace(
      /(\bbetween\s+)(\d+)(\s+and\s+)(\d+)(\s+for\b|\s+light\b|\s+warm-up\b|\s+spanks?\b)/gi,
      (_m, pre: string, _a: string, mid: string, _b: string, post: string) =>
        `${pre}${targetMin}${mid}${targetMax}${post}`
    );
    out = out.replace(
      /\((two|three|four|five|six|eight|\d+)(\s+per\s+buttcheek)\)/gi,
      (_m, _numStr: string, rest: string) => `(${perCheek}${rest})`
    );
  } else {
    out = out.replace(
      /(\bstroke count\s*\()(\d+)([–-])(\d+)(\))/gi,
      (_m, pre: string, a: string, dash: string, b: string, post: string) =>
        `${pre}${scaleNum(Number(a))}${dash}${scaleNum(Number(b))}${post}`
    );
    out = out.replace(
      /(\bbetween\s+)(\d+)(\s+and\s+)(\d+)(\s+for\b|\s+light\b|\s+warm-up\b|\s+spanks?\b)/gi,
      (_m, pre: string, a: string, mid: string, b: string, post: string) =>
        `${pre}${scaleNum(Number(a))}${mid}${scaleNum(Number(b))}${post}`
    );
    out = out.replace(
      /\((two|three|four|five|six|eight|\d+)(\s+per\s+buttcheek)\)/gi,
      (_m, numStr: string, rest: string) => {
        const n = parseCountToken(numStr);
        if (!n) return _m;
        return `(${formatScaledCount(numStr, scaleNum(n))}${rest})`;
      }
    );
  }

  // Scale concrete strike counts before impact nouns (skip "every two taps" / "between every two taps")
  const countWordPattern =
    '(?:twenty[- ]five|twenty|fifteen|twelve|ten|nine|eight|seven|six|five|four|three|two|\\d+)';
  const modPattern = '(?:[a-z]+(?:-[a-z]+)*,?\\s+){0,4}?';
  const impactNouns =
    '(?:open-palm\\s+spanks?|butt\\s+spanks?|palm\\s+spanks?|spanks?|paddle\\s+strikes?|paddle\\s+slaps?|paddle\\s+strokes?|flogger\\s+sweeps?|flogger\\s+strokes?|crop\\s+taps?|cane\\s+or\\s+crop\\s+lines?|butt\\s+strikes?|cheek\\s+taps?|thigh\\s+slaps?|strikes?|taps?|slaps?|sweeps?|thuds?)';

  const impactRegex = new RegExp(
    `(\\b${countWordPattern}\\b)(\\s+${modPattern}${impactNouns}\\b)`,
    'gi'
  );

  // Count total eligible strike-count clauses so Level 4 totals ~18-23 and Level 5 totals ~30-35
  let eligibleCount = 0;
  out.replace(impactRegex, (match, numStr: string, _tail: string, offset: number) => {
    const before = out.slice(Math.max(0, offset - 22), offset).toLowerCase();
    if (!/\b(?:between\s+every|every)\s+$/.test(before) && parseCountToken(numStr)) {
      eligibleCount += 1;
    }
    return match;
  });

  let anyReplaced = false;
  out = out.replace(impactRegex, (match, numStr: string, tail: string, offset: number) => {
    const before = out.slice(Math.max(0, offset - 22), offset).toLowerCase();
    if (/\b(?:between\s+every|every)\s+$/.test(before)) {
      return match;
    }
    const n = parseCountToken(numStr);
    if (!n) return match;
    anyReplaced = true;
    const isRoundMultiplier = /\b(?:rounds|sets|waves)\s+of\s+$/i.test(before);
    let scaled: number;
    if (level === 5) {
      if (isRoundMultiplier) {
        scaled = 11;
      } else {
        scaled =
          eligibleCount <= 1
            ? Math.min(35, Math.max(30, Math.round(28 + n * 0.5)))
            : Math.max(8, Math.round(32 / eligibleCount));
      }
    } else if (level === 4) {
      if (isRoundMultiplier) {
        scaled = 7;
      } else {
        scaled =
          eligibleCount <= 1
            ? Math.min(23, Math.max(18, Math.round(16 + n * 0.55)))
            : Math.max(6, Math.round(20 / eligibleCount));
      }
    } else {
      scaled = scaleNum(n);
    }
    return `${formatScaledCount(numStr, scaled)}${tail}`;
  });

  if (anyReplaced) {
    out = out.replace(/\bafter the tenth\b/gi, 'after the final strike');
  }

  return out;
}

/**
 * Renders any card prompt using the active Lead's name, Receiving Partner's name,
 * gender-inferred pronouns (he/she) and anatomy (penis/vagina), plus optional
 * per-partner intensity & toy size scaling.
 */
export function personalizePrompt(
  rawPrompt: string,
  lead: PartnerProfile,
  receiver: PartnerProfile,
  scales?: PartnerScaleSettings
): string {
  const leadName = lead.name.trim() || 'Partner A';
  const recName = receiver.name.trim() || 'Partner B';
  const leadPossessive = possessiveName(leadName);
  const recPossessive = possessiveName(recName);

  const recPronouns = getPartnerPronouns(receiver);
  const leadPronouns = getPartnerPronouns(lead);
  const r = getPronounForms(recPronouns);
  const l = getPronounForms(leadPronouns);
  const anat = buildAnatomyTokens(lead, receiver);
  const quotedAnat = buildQuotedAnatomyTokens(lead, receiver);

  const replaceDialogueSegment = (segment: string): string =>
    segment
      .replaceAll('{lead}', leadName)
      .replaceAll('{leadPos}', 'my')
      .replaceAll('{leadPosPron}', 'my')
      .replaceAll('{leadSub}', 'I')
      .replaceAll('{leadObj}', 'me')
      .replaceAll('{rec}', recName)
      .replaceAll('{recPos}', 'your')
      .replaceAll('{sub}', 'you')
      .replaceAll('{Sub}', 'You')
      .replaceAll('{obj}', 'you')
      .replaceAll('{Obj}', 'You')
      .replaceAll('{pos}', 'your')
      .replaceAll('{Pos}', 'Your')
      .replaceAll('{poss}', 'yours')
      .replaceAll('{refl}', 'yourself')
      .replaceAll('{is}', 'are')
      .replaceAll('{has}', 'have')
      .replaceAll('{does}', 'do')
      .replaceAll('{s}', '')
      .replaceAll('{es}', '')
      .replaceAll('{recGen}', quotedAnat.recGen)
      .replaceAll('{recOralTarget}', quotedAnat.recOralTarget)
      .replaceAll('{leadOralTarget}', quotedAnat.leadOralTarget)
      .replaceAll('{recManualTarget}', quotedAnat.recManualTarget)
      .replaceAll('{leadManualTarget}', quotedAnat.leadManualTarget)
      .replaceAll('{recTip}', quotedAnat.recTip)
      .replaceAll('{externalRubSpot}', quotedAnat.externalRubSpot)
      .replaceAll('{leadExternalRubSpot}', quotedAnat.leadExternalRubSpot)
      .replaceAll('{recInternal}', quotedAnat.recInternal)
      .replaceAll('{analPenetrator}', quotedAnat.analPenetrator)
      .replaceAll('{penisIntoVagina}', quotedAnat.penisIntoVagina)
      .replaceAll('{penisInVaginaAction}', quotedAnat.penisInVaginaAction)
      .replaceAll('{penetratingNoun}', quotedAnat.penetratingNoun)
      .replaceAll('{bothOralGen}', quotedAnat.bothOralGen);

  let text = rawPrompt
    .replace(/"([^"]+)"/g, (_m, inner: string) => `"${replaceDialogueSegment(inner)}"`)
    .replace(/“([^”]+)”/g, (_m, inner: string) => `“${replaceDialogueSegment(inner)}”`);

  text = text
    .replaceAll('{lead}', leadName)
    .replaceAll('{leadPos}', leadPossessive)
    .replaceAll('{rec}', recName)
    .replaceAll('{recPos}', recPossessive)
    .replaceAll('{sub}', r.sub)
    .replaceAll('{Sub}', r.Sub)
    .replaceAll('{obj}', r.obj)
    .replaceAll('{Obj}', r.Obj)
    .replaceAll('{pos}', r.pos)
    .replaceAll('{Pos}', r.Pos)
    .replaceAll('{poss}', r.poss)
    .replaceAll('{refl}', r.refl)
    .replaceAll('{is}', r.is)
    .replaceAll('{has}', r.has)
    .replaceAll('{does}', r.does)
    .replaceAll('{s}', r.s)
    .replaceAll('{es}', r.es)
    .replaceAll('{leadSub}', l.sub)
    .replaceAll('{leadObj}', l.obj)
    .replaceAll('{leadPosPron}', l.pos)
    .replaceAll('{recGen}', anat.recGen)
    .replaceAll('{recOralTarget}', anat.recOralTarget)
    .replaceAll('{leadOralTarget}', anat.leadOralTarget)
    .replaceAll('{recManualTarget}', anat.recManualTarget)
    .replaceAll('{leadManualTarget}', anat.leadManualTarget)
    .replaceAll('{recTip}', anat.recTip)
    .replaceAll('{externalRubSpot}', anat.externalRubSpot)
    .replaceAll('{leadExternalRubSpot}', anat.leadExternalRubSpot)
    .replaceAll('{recInternal}', anat.recInternal)
    .replaceAll('{analPenetrator}', anat.analPenetrator)
    .replaceAll('{penisIntoVagina}', anat.penisIntoVagina)
    .replaceAll('{penisInVaginaAction}', anat.penisInVaginaAction)
    .replaceAll('{penetratingNoun}', anat.penetratingNoun)
    .replaceAll('{bothOralGen}', anat.bothOralGen);

  text = text
    .replace(/\bYour partner['’]s\b/g, recPossessive)
    .replace(/\byour partner['’]s\b/g, recPossessive)
    .replace(/\bYour partner\b/g, recName)
    .replace(/\byour partner\b/g, recName);

  if (scales) {
    text = applyImpactStrikeScaling(text, scales.impactStrikes);
  }

  return text;
}

export function applyPacingTailoringToPrompt(params: {
  text: string;
  card: ActionCard;
  lead: PartnerProfile;
  receiver: PartnerProfile;
  leadPacing?: PartnerPacingPreferences;
  recPacing?: PartnerPacingPreferences;
  availableItems?: Record<string, boolean>;
}): string {
  const { text, card, lead, receiver, leadPacing, recPacing, availableItems } =
    params;
  let out = text.trim();
  const isPiv =
    (card.category === 'penetrative' && card.intensity >= 2) ||
    /\{penisIntoVagina\}|\{penisInVaginaAction\}|\{penetratingNoun\}|\b(penetration|penetrat(?:e|es|ed|ing)|inside\s+(?:her|you|\{rec\}|\{recPos\}))\b/i.test(
      card.prompt
    );
  const hasQuickFinish =
    (lead.gender === 'male' && leadPacing?.finishSensitivity === 'quick_finish') ||
    (receiver.gender === 'male' &&
      recPacing?.finishSensitivity === 'quick_finish');
  const hasClitoralFocus =
    (lead.gender === 'female' && leadPacing?.climaxPathway === 'clitoral_focus') ||
    (receiver.gender === 'female' &&
      recPacing?.climaxPathway === 'clitoral_focus');
  const hasSlowBuild =
    leadPacing?.edgingPace === 'slow_build' ||
    recPacing?.edgingPace === 'slow_build';

  // Quick-finish: rewrite rigid thrust counts / fast escalation inline into unhurried, pause-friendly phrasing.
  if (hasQuickFinish && isPiv) {
    let quickMatched = false;
    const prev = out;
    out = out
      .replace(
        /\bfor \d+ (?:deep|slow|steady|rhythmic|full-depth|measured|unhurried)(?:,\s*(?:deep|slow|steady|rhythmic|full-depth|measured|unhurried))*\s+(?:strokes|thrusts)\b/gi,
        'with slow, pause-and-breathe strokes (shifting to shallow or external touch anytime)'
      )
      .replace(
        /\b(?:ten|fifteen|twenty|thirty|forty|five|\d+)\s+(?:slow|deep|steady|quick|short|full-depth|rhythmic|measured|gentle|unhurried)(?:,\s*(?:slow|deep|steady|quick|short|full-depth|rhythmic|measured|gentle|unhurried))*\s+(?:thrusts|strokes|pulses)\b/gi,
        'slow, unhurried strokes with breathing pauses anytime'
      )
      .replace(
        /\bbuild from slow deep strokes into an accelerating rhythm\b/gi,
        'keep a slow, steady rhythm with pause-and-breathe breaks whenever arousal climbs'
      )
      .replace(
        /\baccelerating rhythm\b/gi,
        'unhurried rhythm with pause-and-breathe breaks'
      )
      .replace(
        /\b(?:relentless|fast|rapid)\s+(?:thrusts|strokes|rhythm|tempo|pace)\b/gi,
        'measured, pause-friendly strokes'
      )
      .replace(
        /\bmatch hip thrusts together\b/gi,
        'match slow, gentle hip movements together'
      );
    if (out !== prev) quickMatched = true;

    if (
      !quickMatched &&
      !/no fixed thrust|pause-and-breathe|pause whenever|pausing for five slow breaths|breathing pauses/i.test(
        out
      )
    ) {
      if (/\buntil\b/i.test(out)) {
        out = out.replace(
          /\s+until\b/i,
          ', taking slow pause-and-breathe breaks (or switching to shallow external touch) whenever arousal climbs, until'
        );
      } else {
        out = out.replace(
          /\.$/,
          ', taking slow pause-and-breathe breaks (or switching to shallow external touch) whenever arousal climbs.'
        );
      }
    }
  }

  // Clitoral focus: weave steady clitoral stimulation inline inside the prompt instead of appending a note.
  if (hasClitoralFocus && isPiv) {
    const alreadyMentionsClitOrExt =
      /\b(clit|clitoral|external stimulation|thumb|bullet|wand|vibrator|grinding angle|rubbing)\b/i.test(
        out
      );
    if (!alreadyMentionsClitOrExt) {
      const hasVibe =
        availableItems?.wand_vibrator === true ||
        availableItems?.bullet_vibrator === true;
      const clitOwner =
        receiver.gender === 'female'
          ? getPronounForms(getPartnerPronouns(receiver)).pos
          : getPronounForms(getPartnerPronouns(lead)).pos;
      const extPhrase = hasVibe
        ? `a finger, thumb, or vibrator on ${clitOwner} clitoris`
        : `a finger or thumb on ${clitOwner} clitoris`;
      const prev = out;
      out = out
        .replace(
          /\bsteady hand stimulation where needed\b/gi,
          `steady stimulation with ${extPhrase}`
        )
        .replace(
          /\bdelivering steady stimulation where needed\b/gi,
          `using ${extPhrase}`
        )
        .replace(
          /\bsmooth manual assistance\b/gi,
          `steady stimulation with ${extPhrase}`
        );
      if (out === prev) {
        if (/\buntil\b/i.test(out)) {
          out = out.replace(
            /\s+until\b/i,
            `, pairing penetration with ${extPhrase}, until`
          );
        } else if (/\.\s*$/.test(out)) {
          out = out.replace(
            /\.\s*$/,
            `, pairing penetration with ${extPhrase}.`
          );
        }
      }
    }
  }

  // Slow build: soften urgent edge wording inline instead of appending a footer note.
  const isArousalEdgingPrompt =
    /\b(edging|edged|brink|near climax|close to climax|to the edge|right to the edge|edge of climax|edge of release|bring (?:him|her|them|\{rec\}|\{lead\}) to (?:the |an )?edge)\b/i.test(
      card.prompt
    );
  if (
    hasSlowBuild &&
    isArousalEdgingPrompt &&
    !/no rush|unhurried build|extra time/i.test(out)
  ) {
    const prev = out;
    out = out
      .replace(
        /\bright to the edge twice\b/gi,
        'in an unhurried, steady build (with extra time and no rush to hit the edge)'
      )
      .replace(
        /\b(?:right|straight) to the (?:edge|brink)\b/gi,
        'into an unhurried, steady build (no rush to reach the edge)'
      );
    if (out === prev) {
      if (/\buntil\b/i.test(out)) {
        out = out.replace(
          /\s+until\b/i,
          ' at an unhurried, steady build with extra time if wanted until'
        );
      } else if (/\.\s*$/.test(out)) {
        out = out.replace(
          /\.\s*$/,
          '—keep an unhurried, steady build with no rush to reach an edge.'
        );
      }
    }
  }

  return out;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export type ImpactDiaperMode = 'over_diaper' | 'pull_down';

export function getImpactDiaperMode(
  card: ActionCard,
  recState?: PartnerSceneState
): ImpactDiaperMode | null {
  const isImpactPrompt =
    card.category === 'impact' ||
    (card.category === 'power_commands' &&
      (card.tags.includes('Impact') ||
        /\b(spank|spanks|spanking|open-palm|paddle|leather-paddle|flog|flogger|crop|cane|strikes?|swats?|smacks?)\b/i.test(
          card.prompt
        )));
  if (!recState?.diapered || !isImpactPrompt) return null;

  const targetsLowerBodyImpact =
    Boolean(card.sceneEffects?.requiresBottomOff) ||
    Boolean(card.sceneEffects?.requiresUnderwearOff) ||
    Boolean(card.sceneEffects?.adaptsDiaperPullDown) ||
    /\b(butt|buttcheek|buttcheeks|buttocks|cheeks|thigh|thighs|hamstring|hamstrings|spank|spanks|spanking|paddle|crop|cane|belt)\b/i.test(
      card.prompt
    );
  if (!targetsLowerBodyImpact) return null;

  // Tier 3-4 high-intensity impact cards always require pulling the diaper down
  // so strikes/clips/intensity land on bare skin rather than cushioned padding.
  if (card.intensity >= 3) {
    return 'pull_down';
  }

  const needsBareSkin =
    /\b(leather[- ]paddle|leather[- ]belt|riding[- ]crop|cane|wooden[- ]spoon|clothespins|ice[- ]cube|teeth|bites?|biting|nipple[- ]clamps)\b/i.test(
      card.prompt
    ) ||
    /\{(recManualTarget|recOralTarget|recTip|externalRubSpot|penisIntoVagina)\}/.test(
      card.prompt
    );

  return needsBareSkin ? 'pull_down' : 'over_diaper';
}

function buildAbdlLayerDescriptions(
  state: PartnerSceneState,
  possessiveTarget: string
): {
  layerWithArticle: string;
  layerWithoutArticle: string;
  prepSteps: string[];
  restoreParts: string[];
} {
  const wetWord = state.diaperWet ? 'wet ' : '';
  let layerWithoutArticle = 'diaper';
  if (state.onesieOn && state.diapered) {
    layerWithoutArticle = `${wetWord}diaper and onesie`;
  } else if (state.onesieOn) {
    layerWithoutArticle = 'onesie';
  } else if (state.plasticPantsOn && state.diapered) {
    layerWithoutArticle = `plastic pants and ${wetWord}diaper`;
  } else if (state.diapered) {
    layerWithoutArticle = `${wetWord}diaper`;
  }

  const prepSteps: string[] = [];
  if (state.onesieOn) prepSteps.push(`unsnap ${possessiveTarget} onesie crotch`);
  if (state.plasticPantsOn) prepSteps.push('slide down the plastic pants');
  if (state.diapered) {
    prepSteps.push(
      state.diaperOpen
        ? 'slide the already-unfastened diaper down'
        : 'unfasten and slide the diaper down'
    );
  }

  const restoreParts: string[] = [];
  if (state.diapered) restoreParts.push('diaper');
  if (state.plasticPantsOn) restoreParts.push('plastic pants');
  if (state.onesieOn) restoreParts.push('onesie');

  return {
    layerWithArticle: `the ${layerWithoutArticle}`,
    layerWithoutArticle,
    prepSteps,
    restoreParts,
  };
}

/**
 * Adapts a personalized card prompt to reflect active Scene Memory state —
 * adapting impact spankings, over-fabric diaper/onesie teases, direct genital/anal
 * diaper/onesie access (for both Receiver and Lead), butt plug removals, and
 * auto-untie instructions upon completion.
 */
function isTier1LowerPullDownCard(card: ActionCard): boolean {
  const eff = card.sceneEffects;
  return Boolean(
    card.intensity === 1 &&
      !card.isFinale &&
      eff &&
      !eff.requiresNude &&
      !eff.requiresOverClothes &&
      card.category !== 'abdl' &&
      !eff.adaptsOverDiaper
  );
}

function getTier1LowerPullDownTargets(
  card: ActionCard,
  recState?: PartnerSceneState,
  leadState?: PartnerSceneState
): { recLower: ClothingItemId[]; leadLower: ClothingItemId[] } {
  const eff = card.sceneEffects;
  if (!isTier1LowerPullDownCard(card) || !eff) {
    return { recLower: [], leadLower: [] };
  }
  const recLower: ClothingItemId[] = [];
  const leadLower: ClothingItemId[] = [];

  const recAbdl = Boolean(
    recState && (recState.diapered || recState.onesieOn || recState.plasticPantsOn)
  );
  const leadAbdl = Boolean(
    leadState &&
      (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
  );

  if (
    recState &&
    !recAbdl &&
    !(recState.diapered === null && eff.allowsDynamicDiaperPutOn && !eff.clearsDiaper)
  ) {
    const recClothes = recState.clothesOn ?? [];
    if (
      (eff.requiresBottomOff || eff.requiresExposedGenitals) &&
      !eff.requiresBottomOn &&
      !eff.removesClothes?.includes('cloth_bottom') &&
      recClothes.includes('cloth_bottom')
    ) {
      recLower.push('cloth_bottom');
    }
    if (
      (eff.requiresUnderwearOff || eff.requiresExposedGenitals) &&
      !eff.requiresUnderwearOn &&
      !eff.removesClothes?.includes('cloth_underwear') &&
      recClothes.includes('cloth_underwear')
    ) {
      recLower.push('cloth_underwear');
    }
  }

  if (leadState && !leadAbdl && eff.requiresExposedGenitalsLead) {
    const leadClothes = leadState.clothesOn ?? [];
    if (leadClothes.includes('cloth_bottom')) leadLower.push('cloth_bottom');
    if (leadClothes.includes('cloth_underwear')) leadLower.push('cloth_underwear');
  }

  return { recLower, leadLower };
}

function buildClothingPrepSteps(
  card: ActionCard,
  receiver: PartnerProfile,
  recState?: PartnerSceneState,
  lead?: PartnerProfile,
  leadState?: PartnerSceneState
): string[] {
  const eff = card.sceneEffects;
  if (!eff || eff.requiresOverClothes || eff.setsDiaper) {
    return [];
  }

  const steps: string[] = [];
  const recName = receiver.name.trim() || 'Partner B';
  const recPossessive = possessiveName(recName);
  const r = getPronounForms(getPartnerPronouns(receiver));
  const recAbdl = Boolean(
    recState && (recState.diapered || recState.onesieOn || recState.plasticPantsOn)
  );
  const leadAbdl = Boolean(
    leadState &&
      (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
  );
  const tier1PullDown = isTier1LowerPullDownCard(card);

  if (recState && !(recState.diapered === null && eff.allowsDynamicDiaperPutOn && !eff.clearsDiaper)) {
    const recClothes = recState.clothesOn ?? [];
    const upperLabels: string[] = [];
    const lowerLabels: string[] = [];
    if (
      (eff.requiresTopOff || eff.requiresNude) &&
      !eff.requiresTopOn &&
      !eff.requiresBraOn &&
      !eff.removesClothes?.includes('cloth_top') &&
      !eff.removesClothes?.includes('cloth_bra')
    ) {
      if (recClothes.includes('cloth_top')) upperLabels.push('shirt/top');
      if (recClothes.includes('cloth_bra')) upperLabels.push('bra');
    } else if (
      eff.requiresShirtOff &&
      !eff.requiresTopOn &&
      !eff.removesClothes?.includes('cloth_top')
    ) {
      if (recClothes.includes('cloth_top')) upperLabels.push('shirt/top');
    }
    if (card.category !== 'abdl' && !eff.adaptsOverDiaper) {
      if (
        (eff.requiresBottomOff || eff.requiresExposedGenitals || eff.requiresNude) &&
        !eff.requiresBottomOn &&
        !eff.removesClothes?.includes('cloth_bottom') &&
        recClothes.includes('cloth_bottom')
      ) {
        lowerLabels.push('pants/skirt');
      }
      if (
        !recAbdl &&
        (eff.requiresUnderwearOff ||
          eff.requiresExposedGenitals ||
          eff.requiresNude) &&
        !eff.requiresUnderwearOn &&
        !eff.removesClothes?.includes('cloth_underwear') &&
        recClothes.includes('cloth_underwear')
      ) {
        lowerLabels.push('underwear');
      }
    }

    if (tier1PullDown && !recAbdl) {
      if (upperLabels.length > 0) {
        const upJoined =
          upperLabels.length === 1
            ? upperLabels[0]
            : `${upperLabels.slice(0, -1).join(', ')} and ${upperLabels[upperLabels.length - 1]}`;
        steps.push(`have ${recName} slip off ${r.pos} ${upJoined}`);
      }
      if (lowerLabels.length > 0) {
        const lowJoined =
          lowerLabels.length === 1
            ? lowerLabels[0]
            : `${lowerLabels.slice(0, -1).join(', ')} and ${lowerLabels[lowerLabels.length - 1]}`;
        steps.push(`pull ${recPossessive} ${lowJoined} down`);
      }
    } else {
      const neededLabels = [...upperLabels, ...lowerLabels];
      if (neededLabels.length > 0) {
        const listJoined =
          neededLabels.length === 1
            ? neededLabels[0]
            : `${neededLabels.slice(0, -1).join(', ')} and ${neededLabels[neededLabels.length - 1]}`;
        steps.push(`have ${recName} slip off ${r.pos} ${listJoined}`);
      }
    }
  }

  if (
    leadState &&
    (eff.requiresTopOffLead || eff.requiresExposedGenitalsLead || eff.requiresNude)
  ) {
    const leadNamePrep = lead?.name.trim() || 'Partner A';
    const leadPossPrep = possessiveName(leadNamePrep);
    const lPrep = lead ? getPronounForms(getPartnerPronouns(lead)) : getPronounForms('they');
    const leadClothes = leadState.clothesOn ?? [];
    const leadUpper: string[] = [];
    const leadLower: string[] = [];
    if (eff.requiresTopOffLead || eff.requiresNude) {
      if (leadClothes.includes('cloth_top')) leadUpper.push('shirt/top');
      if (leadClothes.includes('cloth_bra')) leadUpper.push('bra');
    }
    if (!eff.adaptsOverDiaper && (eff.requiresExposedGenitalsLead || eff.requiresNude)) {
      if (leadClothes.includes('cloth_bottom')) leadLower.push('pants/skirt');
      if (!leadAbdl && leadClothes.includes('cloth_underwear')) {
        leadLower.push('underwear');
      }
    }

    if (tier1PullDown && !leadAbdl) {
      if (leadUpper.length > 0) {
        const upJoined =
          leadUpper.length === 1
            ? leadUpper[0]
            : `${leadUpper.slice(0, -1).join(', ')} and ${leadUpper[leadUpper.length - 1]}`;
        steps.push(`have ${leadNamePrep} slip off ${lPrep.pos} ${upJoined}`);
      }
      if (leadLower.length > 0) {
        const lowJoined =
          leadLower.length === 1
            ? leadLower[0]
            : `${leadLower.slice(0, -1).join(', ')} and ${leadLower[leadLower.length - 1]}`;
        steps.push(`pull ${leadPossPrep} ${lowJoined} down`);
      }
    } else {
      const leadNeeded = [...leadUpper, ...leadLower];
      if (leadNeeded.length > 0) {
        const leadJoined =
          leadNeeded.length === 1
            ? leadNeeded[0]
            : `${leadNeeded.slice(0, -1).join(', ')} and ${leadNeeded[leadNeeded.length - 1]}`;
        steps.push(`have ${leadNamePrep} slip off ${lPrep.pos} ${leadJoined}`);
      }
    }
  }

  return steps;
}

export function getClothingPrepInstruction(
  card: ActionCard,
  receiver: PartnerProfile,
  recState?: PartnerSceneState,
  lead?: PartnerProfile,
  leadState?: PartnerSceneState
): string | null {
  const steps = buildClothingPrepSteps(
    card,
    receiver,
    recState,
    lead,
    leadState
  );
  if (steps.length > 0) {
    const joined = steps.join('; and ');
    return `${joined.charAt(0).toUpperCase()}${joined.slice(1)}.`;
  }
  const mode = getImpactDiaperMode(card, recState);
  if (mode === 'pull_down' && recState?.diapered) {
    const recName = receiver.name.trim() || 'Partner B';
    const r = getPronounForms(getPartnerPronouns(receiver));
    if (recState.diaperOpen) {
      return `Slide ${possessiveName(recName)} open diaper below ${r.pos} hips for bare-skin strikes.`;
    }
    return `Unfasten and pull ${possessiveName(recName)} diaper below ${r.pos} hips for bare-skin strikes.`;
  }
  if (
    !recState?.diapered &&
    card.sceneEffects?.allowsDynamicDiaperPutOn &&
    !card.sceneEffects?.clearsDiaper
  ) {
    const recClothes = recState?.clothesOn ?? [];
    if (
      recClothes.includes('cloth_bottom') ||
      recClothes.includes('cloth_underwear')
    ) {
      const recName = receiver.name.trim() || 'Partner B';
      return `Slip off ${possessiveName(recName)} lower garments and put a diaper on.`;
    }
  }
  return null;
}

function adaptClothingStatePhrasing(
  promptText: string,
  card: ActionCard,
  receiver: PartnerProfile,
  recState?: PartnerSceneState,
  lead?: PartnerProfile,
  leadState?: PartnerSceneState
): string {
  if (!recState && !leadState) {
    return promptText;
  }

  const recName = receiver.name.trim() || 'Partner B';
  const recPossessive = possessiveName(recName);
  const r = getPronounForms(getPartnerPronouns(receiver));
  const escapedName = escapeRegExp(recName);
  const escapedPoss = escapeRegExp(recPossessive);
  const escapedRecPos = escapeRegExp(r.pos);

  const leadName = lead?.name.trim() || 'Partner A';
  const leadPossessive = possessiveName(leadName);
  const l = lead ? getPronounForms(getPartnerPronouns(lead)) : getPronounForms('they');
  const escapedLead = escapeRegExp(leadName);
  const escapedLeadPoss = escapeRegExp(leadPossessive);
  const escapedLeadPos = escapeRegExp(l.pos);

  const recClothes = recState?.clothesOn ?? [];
  const recHasBottom = recState ? recClothes.includes('cloth_bottom') : true;
  const recHasUnderwear = recState ? recClothes.includes('cloth_underwear') : true;
  const recLowerClothed = recHasBottom || recHasUnderwear;
  const recUnderwearOnly = !recHasBottom && recHasUnderwear;
  const recUpperClothed = recState
    ? recClothes.includes('cloth_top') || recClothes.includes('cloth_bra')
    : true;
  const recAbdlHere = Boolean(
    recState && (recState.diapered || recState.onesieOn || recState.plasticPantsOn)
  );

  const leadClothes = leadState?.clothesOn ?? [];
  const leadHasBottom = leadState ? leadClothes.includes('cloth_bottom') : true;
  const leadHasUnderwear = leadState ? leadClothes.includes('cloth_underwear') : true;
  const leadLowerClothed = leadHasBottom || leadHasUnderwear;
  const leadUnderwearOnly = !leadHasBottom && leadHasUnderwear;
  const leadUpperClothed = leadState
    ? leadClothes.includes('cloth_top') || leadClothes.includes('cloth_bra')
    : true;
  const leadAbdlHere = Boolean(
    leadState && (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
  );

  let text = promptText;

  // 1. Lead-specific clothing phrases (can apply even on ABDL cards when lead is bare/underwear-only)
  if (leadState && !leadAbdlHere) {
    if (!leadLowerClothed) {
      text = text
        .replace(/\bmy clothed knees\b/gi, 'my bare knees')
        .replace(/\bover fabric up my inner thighs toward my waistband\b/gi, 'up my bare inner thighs')
        .replace(/\bHold my thighs over clothes with both hands\b/gi, 'Hold my bare thighs with both hands')
        .replace(
          new RegExp(`\\bbetween (${escapedLeadPoss}|${escapedLeadPos}) clothed knees\\b`, 'gi'),
          (_m, owner: string) => `between ${owner} bare knees`
        )
        .replace(
          new RegExp(`\\b(${escapedLeadPoss}|${escapedLeadPos}) clothed (thighs?|hips?|knees)\\b`, 'gi'),
          (_m, owner: string, part: string) => `${owner} bare ${part}`
        )
        .replace(
          new RegExp(`\\bagainst (${escapedLeadPoss}|${escapedLeadPos}) clothed thigh\\b`, 'gi'),
          (_m, owner: string) => `against ${owner} bare thigh`
        )
        .replace(
          new RegExp(`\\binside (${escapedLeadPoss}|${escapedLeadPos}) waistband or over bare hips\\b`, 'gi'),
          (_m, owner: string) => `along ${owner} bare hips`
        );
    } else if (leadUnderwearOnly) {
      text = text
        .replace(/\bmy clothed knees\b/gi, 'my bare knees')
        .replace(
          /\bover fabric up my inner thighs toward my waistband\b/gi,
          'up my bare inner thighs toward my waistband'
        )
        .replace(/\bHold my thighs over clothes with both hands\b/gi, 'Hold my bare thighs with both hands')
        .replace(
          new RegExp(`\\bbetween (${escapedLeadPoss}|${escapedLeadPos}) clothed knees\\b`, 'gi'),
          (_m, owner: string) => `between ${owner} bare knees`
        )
        .replace(
          new RegExp(`\\b(${escapedLeadPoss}|${escapedLeadPos}) clothed (thighs?|knees)\\b`, 'gi'),
          (_m, owner: string, part: string) => `${owner} bare ${part}`
        )
        .replace(
          new RegExp(`\\bagainst (${escapedLeadPoss}|${escapedLeadPos}) clothed thigh\\b`, 'gi'),
          (_m, owner: string) => `against ${owner} bare thigh`
        );
    }
    if (!leadUpperClothed) {
      text = text.replace(
        new RegExp(`\\bup and down ${escapedLeadPoss} sides through clothes\\b`, 'gi'),
        `up and down ${leadPossessive} bare sides`
      );
    }
  }

  if (card.category === 'abdl') {
    return text;
  }

  // 2. Mutual upper-body phrasing if both partners are already tops-off
  if (
    recState &&
    leadState &&
    !recUpperClothed &&
    !leadUpperClothed &&
    !recState.onesieOn &&
    !leadState.onesieOn
  ) {
    text = text
      .replace(/\bundress from the waist up for chest-to-chest warmth\b/gi, 'press close for chest-to-chest warmth')
      .replace(/\bundress from the waist up,\s+/gi, '')
      .replace(/\bundress from the waist up and\s+/gi, '');
  }

  // 3. Mutual two-partner lower-body / plural-waistband phrasing (e.g. penetrative_t2, bondage_t2_b4, connection_t2)
  if (!recLowerClothed && !leadLowerClothed) {
    text = text
      .replace(/\s+while both are tops-off with lower clothes on and waistbands parted temporarily\b/gi, '')
      .replace(/\s+with lower clothes kept on and waistbands slipped partway aside temporarily\b/gi, '')
      .replace(/,\s*waistbands parted temporarily while keeping lower garments on\b/gi, '')
      .replace(/\s+while keeping lower clothes or underwear on\b/gi, '')
      .replace(/\s+while both keep lower clothes on\b/gi, '')
      .replace(/\s+with lower clothes (?:nudged|tucked) temporarily aside(?: for access)?\b/gi, '')
      .replace(
        /(?:,\s*and\s+|\s+and\s+|\s+while\s+|\s+with\s+)?waistbands\s+(?:are\s+)?(?:slipped|nudged|parted)\s+(?:partway\s+)?(?:(?:aside|down)\s+)?temporarily(?:\s+for\s+(?:this|the)\s+turn)?(?:\s+without\s+(?:removing|undressing)\s+(?:lower\s+clothes|pants\s+or\s+underwear|lower\s+garments))?(?:\s*\([^)]*\))?/gi,
        ''
      )
      .replace(
        /(?:,\s*|\s+)nudging waistbands aside temporarily(?:,\s*|\s+)/gi,
        (_m) => (_m.trim().startsWith(',') ? ', ' : ' ')
      )
      .replace(
        /(?:,\s*and\s+|\s+and\s+|\s*,)?\s*(?:slips?|slipping|nudging)\s+waistbands\s+(?:partway\s+)?(?:aside\s+)?temporarily(?:\s+for\s+(?:this|the)\s+turn)?(?:\s+without\s+(?:removing|undressing)\s+(?:lower\s+clothes|pants\s+or\s+underwear|lower\s+garments))?(?:\s*\([^)]*\))?/gi,
        ''
      )
      .replace(/\bwith clothed thighs squeezed tightly together\b/gi, 'with bare thighs squeezed tightly together')
      .replace(/\brubbing steadily through thin fabric with legs pressed close\b/gi, 'rubbing steadily skin-to-skin with legs pressed close')
      .replace(/\bpress clothed hips together firmly and rock in slow circles through clothes\b/gi, 'press bare hips together firmly and rock in slow circles skin-to-skin')
      .replace(/\brock clothed hips through clothes\b/gi, 'rock bare hips skin-to-skin')
      .replace(/\brub clothed hips closely together\b/gi, 'rub bare hips closely together')
      .replace(/\bpressing clothed thighs\b/gi, 'pressing bare thighs')
      .replace(/\bfor slow clothed grinding\b/gi, 'for slow skin-to-skin grinding')
      .replace(/\btie their own ankles loosely over clothes\b/gi, 'tie their own ankles loosely');
  } else if (recLowerClothed !== leadLowerClothed) {
    const clothedOwner = recLowerClothed && !recAbdlHere ? recPossessive : leadPossessive;
    const clothedActor = recLowerClothed && !recAbdlHere ? recName : leadName;
    const clothedPoss = recLowerClothed && !recAbdlHere ? r.pos : l.pos;
    if (recLowerClothed || leadLowerClothed) {
      text = text
        .replace(/\bwhile both keep lower clothes on\b/gi, `while ${clothedActor} keeps lower clothes on`)
        .replace(/\bwhile keeping lower clothes or underwear on\b/gi, `while ${clothedActor} keeps lower clothes on`)
        .replace(/\bwith lower clothes kept on and waistbands slipped partway aside temporarily\b/gi, `with ${clothedOwner} waistband slipped partway aside temporarily`)
        .replace(/\bwaistbands\b/gi, `${clothedOwner} waistband`)
        .replace(/\bboth clothed\b/gi, 'clothed')
        .replace(
          new RegExp(`\\b(${escapedName}|${escapedLead}) keep lower clothes on\\b`, 'gi'),
          `${clothedActor} keeps ${clothedPoss} lower clothes on`
        );
    }
  }

  // 4. Receiver lower-clothing phrasing when receiver is completely bare below the waist
  if (recState && !recLowerClothed) {
    const recWaistbandTarget = `(?:freshly\\s+washed\\s+)?(?:${escapedPoss}|${escapedRecPos}|the)\\s+waistband\\s+(?:partway\\s+)?(?:aside|down)\\s+temporarily(?:\\s+for\\s+(?:this|the)\\s+turn)?(?:\\s+without\\s+(?:removing|undressing)\\s+(?:lower\\s+clothes|pants\\s+or\\s+underwear|lower\\s+garments))?(?:\\s*\\([^)]*(?:clothes|garments|pants|underwear)[^)]*\\))?`;

    text = text
      .replace(/\bWhen these lower clothes come off later,\s*my mouth\b/gi, 'My mouth')
      .replace(/\bright through clothes—don’t speed up yet\b/gi, 'skin-to-skin—don’t speed up yet')
      .replace(
        /\bsliding one hand past a waistband slipped partway aside temporarily for this turn without undressing lower clothes\b/gi,
        'sliding one warm hand lower'
      )
      .replace(
        new RegExp(
          `\\bslips freshly washed ${escapedPoss} waistband partway down temporarily for this turn without undressing lower clothes and exhales\\b`,
          'gi'
        ),
        `kneels beside freshly washed ${recName} and exhales`
      )
      // Trailing / embedded waistband-aside clauses
      .replace(
        new RegExp(`(?:,\\s*)?\\bwhile\\s+(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget}`, 'gi'),
        ''
      )
      .replace(
        new RegExp(`\\s+before\\s+(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget}`, 'gi'),
        ''
      )
      .replace(
        new RegExp(
          `(?:,\\s*|\\s+)\\band\\s+(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget}(?=\\s*[.,;!?]|\\s+as\\b|\\s+while\\b)`,
          'gi'
        ),
        ''
      )
      .replace(
        new RegExp(`,\\s*(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget}(?=\\s*[.,;!?])`, 'gi'),
        ''
      )
      .replace(
        new RegExp(`,\\s*(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget},?\\s+and\\s+`, 'gi'),
        ' and '
      )
      .replace(
        new RegExp(`,\\s*(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget}(?=\\s)`, 'gi'),
        ''
      )
      // Leading "{lead} slips/slides waistband..."
      .replace(new RegExp(`\\b(?:slips|slides)\\s+${recWaistbandTarget},?\\s+and\\s+`, 'gi'), '')
      .replace(new RegExp(`\\b(?:slips|slides)\\s+${recWaistbandTarget}\\s+before\\s+`, 'gi'), 'kneels close before ')
      .replace(new RegExp(`\\b(?:slips|slides)\\s+${recWaistbandTarget}\\s+as\\s+`, 'gi'), 'settles close as ')
      .replace(
        new RegExp(`\\b(?:slips|slides)\\s+${recWaistbandTarget}\\s+while\\s+`, 'gi'),
        `settles beside ${recName} while `
      )
      .replace(new RegExp(`\\b(?:slips|slides)\\s+${recWaistbandTarget},\\s+(?=[a-z]+ing\\b)`, 'gi'), 'settles in, ')
      .replace(new RegExp(`\\b(?:slips|slides)\\s+${recWaistbandTarget},\\s+`, 'gi'), '')
      .replace(new RegExp(`\\b(?:slips|slides|slipping|sliding)\\s+${recWaistbandTarget}`, 'gi'), '')
      // Remaining incidental waistband mentions
      .replace(/\bdown to the waistband, then\b/gi, 'down to the hips, then')
      .replace(
        new RegExp(`\\btraces slowly along ${escapedPoss} waistband\\b`, 'gi'),
        `traces slowly along ${recPossessive} bare hips`
      )
      .replace(
        new RegExp(`\\bright along ${escapedPoss} waistband\\b`, 'gi'),
        `right along ${recPossessive} lower belly`
      )
      .replace(/\bblow hot air along the waistband\b/gi, `blow hot air along ${r.pos} bare hip creases`)
      .replace(/\bpausing shy of the waistband\b/gi, `pausing shy of ${r.pos} hips`)
      .replace(/\bstopping cleanly at the waistband\b/gi, `stopping cleanly at ${r.pos} hips`)
      // "bottoms kept on" / "lower clothes stay on"
      .replace(/\s*\((?:bottoms|lower clothes|lower garments)(?:\s+kept)?\s+on\)/gi, '')
      .replace(/\s*—bottoms kept on—/gi, '—')
      .replace(
        /,?\s*\b(?:while\s+)?(?:keeping|leaving)\s+(?:bottoms|lower\s+clothes|lower\s+garments|underwear\s+or\s+trousers)(?:\s+or\s+underwear)?\s+(?:kept\s+)?(?:comfortably\s+)?on\b/gi,
        ''
      )
      .replace(
        /,?\s*\b(?:while|with)\s+(?:bottoms|lower\s+clothes|lower\s+garments)\s+(?:stay|stays|kept)\s+(?:comfortably\s+)?on\b/gi,
        ''
      )
      .replace(/\s*\band (?:bottoms|lower clothes|lower garments)(?:\s+kept)?\s+on\b/gi, '')
      .replace(/\s*\bwith\s+(?:lower\s+clothes|bottoms)(?:\s+kept)?(?:\s+comfortably)?\s+on\b/gi, '')
      // "waist-up bare" when already bare below waist
      .replace(/\bwhile catching breath waist-up bare\b/gi, 'while catching breath')
      .replace(/\bwhile waist-up bare\b/gi, 'while bare')
      .replace(/\s*\bwaist-up bare\b/gi, '')
      // Clothed body parts -> bare
      .replace(
        /\bclothed(?:\s+or\s+underwear-clad)?\s+(buttcheeks|buttcheek|lower butt|butt|hips|lower hip|hip bones|hip|pelvises|thighs|thigh|inner thighs|inner thigh|outer thighs|outer thigh|knees|legs|hamstrings)\b/gi,
        'bare $1'
      )
      .replace(/\bclothed lap\b/gi, 'lap')
      .replace(/\bcovered hips\b/gi, 'bare hips')
      .replace(
        new RegExp(`\\bclothed\\s+(${escapedName}|${escapedPoss})\\b`, 'gi'),
        'bare $1'
      )
      // Over/through clothes or fabric -> direct skin
      .replace(/\b(?:clothed|bare)?\s*thigh or over soft fabric\b/gi, 'bare thigh')
      .replace(/\s*\bwithout\s+(?:removing|undressing)\s+(?:lower\s+clothes|pants\s+or\s+underwear|lower\s+garments|pants)\b/gi, '')
      .replace(/\s*\((?:pulling|adjusting)\s+(?:lower\s+)?(?:clothes|garments|pants)\s+cleanly\s+back\s+afterward\)/gi, '')
      .replace(/(?:,\s*|\s+)nudging\s+waistbands?\s+aside\s+temporarily(?:\s+for\s+(?:this|the)\s+turn)?/gi, '')
      .replace(/\bover-clothes\b/gi, 'bare-skin')
      .replace(/\bover clothes along thighs\b/gi, 'along bare thighs')
      .replace(/\bover clothes across\b/gi, 'across')
      .replace(/\bover clothes up\b/gi, 'up')
      .replace(/\bover clothes down\b/gi, 'down')
      .replace(/\bover clothes on\b/gi, 'on')
      .replace(/\bover clothes from\b/gi, 'from')
      .replace(/\bover fabric flat against\b/gi, 'directly against')
      .replace(/\bresting a warm palm flat over fabric\b/gi, 'resting a warm palm flat over bare skin')
      .replace(/\bflat against fabric\b/gi, 'flat against bare skin')
      .replace(/\bover fabric—stopping\b/gi, '—stopping')
      .replace(/\bwith legs slightly parted over clothes\b/gi, 'with legs slightly parted')
      .replace(/\bknees parted slightly over clothes\b/gi, 'knees parted slightly')
      .replace(/\bsoothing warmth over fabric\b/gi, 'soothing warmth over bare skin')
      .replace(
        /\b(?:right\s+)?through\s+(?:clothing\s+or\s+soft\s+underwear|soft\s+underwear\s+or\s+clothing|soft\s+underwear\s+or\s+trousers|underwear\s+or\s+trousers|clothes|clothing|thin\s+underwear|soft\s+underwear|thin\s+fabric|soft\s+fabric|fabric|soft\s+layers)\b/gi,
        ''
      )
      .replace(
        /\bover\s+(?:soft\s+|thin\s+)?(?:underwear\s+or\s+trousers|clothes|clothing|thin fabric|soft fabric|fabric)\b/gi,
        ''
      )
      .replace(/\bright\s+against\s+bare\s+skin\s+for\b/gi, 'lightly against bare skin for');
  } else if (recState && recUnderwearOnly && !recAbdlHere) {
    // Wearing underwear only (pants/skirt already removed)
    text = text
      .replace(/\bWhen these lower clothes come off later,\s*my mouth\b/gi, 'When your underwear comes off later, my mouth')
      .replace(/\bpants or underwear\b/gi, 'underwear')
      .replace(/\bunderwear or trousers\b/gi, 'underwear')
      .replace(/\bclothing or soft underwear\b/gi, 'underwear')
      .replace(/\bsoft underwear or clothing\b/gi, 'underwear')
      .replace(/\bwithout undressing lower clothes\b/gi, 'without removing underwear')
      .replace(/\bwithout removing lower clothes\b/gi, 'without removing underwear')
      .replace(/\b(?:pulling|adjusting)\s+(?:lower\s+)?(?:clothes|garments|pants)\s+cleanly\s+back\s+afterward\b/gi, 'adjusting underwear cleanly back afterward')
      .replace(/\bwhile keeping lower clothes or underwear on\b/gi, 'while keeping underwear on')
      .replace(/\b(?:keeping|leaving)\s+(?:bottoms|lower clothes|lower garments)(?:\s+kept)?(?:\s+comfortably)?\s+on\b/gi, 'keeping underwear on')
      .replace(/\((?:bottoms|lower clothes)(?:\s+kept)?\s+on\)/gi, '(underwear kept on)')
      .replace(/\s*—bottoms kept on—/gi, '—with underwear on—')
      .replace(/\b(?:while|with)\s+(?:bottoms|lower clothes|lower garments)\s+(?:stay|stays|kept)\s+(?:comfortably\s+)?on\b/gi, 'while underwear stays on')
      .replace(/\bwith lower clothes(?:\s+kept)?(?:\s+comfortably)?\s+on\b/gi, 'with underwear on')
      .replace(/\b(?:bottoms|lower clothes|lower garments)\s+kept\s+on\b/gi, 'underwear kept on')
      .replace(/\blower clothes\b/gi, 'underwear')
      .replace(/\bfor slow clothed grinding\b/gi, 'for slow underwear-clad grinding')
      .replace(/\bclothed lap\b/gi, 'lap')
      // Legs/thighs/knees are bare when only underwear is on!
      .replace(
        /\bclothed\s+(thighs|thigh|inner thighs|inner thigh|outer thighs|outer thigh|knees|legs|hamstrings)\b/gi,
        'bare $1'
      )
      .replace(
        /\bclothed(?:\s+or\s+underwear-clad)?\s+(buttcheeks|buttcheek|lower butt|butt|hips|lower hip|hip bones|hip|pelvises)\b/gi,
        'underwear-clad $1'
      )
      .replace(
        new RegExp(`\\bclothed\\s+(${escapedName}|${escapedPoss})\\b`, 'gi'),
        (_m, target: string) => `underwear-clad ${target}`
      )
      .replace(/\bcovered hips\b/gi, 'underwear-clad hips')
      .replace(
        /\bover clothes (up|down|along) (?:the |both )?(?=\{|\w)/gi,
        (_m, prep: string) => `${prep} `
      )
      .replace(/\b(?:right )?over (?:clothes|clothing|soft fabric|thin fabric|fabric)\b/gi, 'over underwear')
      .replace(/\b(?:right )?through (?:clothes|clothing|soft fabric|thin fabric|fabric|soft layers)\b/gi, 'through underwear');
  }

  return text
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .replace(/\s+\./g, '.')
    .replace(/(?<!\.)\.\s+\.(?!\.)/g, '.')
    .replace(/([—–-])\s*([.!?])/g, '$2')
    .replace(/,\s*([.!?])/g, '$1')
    .replace(/ {2,}/g, ' ')
    .replace(/([.!?]\s+|"\s*)([a-z])/g, (_m, prefix: string, ch: string) => `${prefix}${ch.toUpperCase()}`)
    .replace(/^([a-z])/g, (_m, ch: string) => ch.toUpperCase())
    .trim();
}

export function applySceneStateToPrompt(
  renderedPrompt: string,
  card: ActionCard,
  receiver: PartnerProfile,
  recState?: PartnerSceneState,
  lead?: PartnerProfile,
  leadState?: PartnerSceneState
): string {
  const recName = receiver.name.trim() || 'Partner B';
  const recPossessive = possessiveName(recName);
  const r = getPronounForms(getPartnerPronouns(receiver));
  const escapedName = escapeRegExp(recName);
  const escapedPoss = escapeRegExp(recPossessive);

  const recRestrained = Boolean(
    recState && (recState.wristsBound !== 'none' || recState.anklesBound)
  );
  const recPreBlindfolded = Boolean(
    recState?.blindfolded &&
      !card.sceneEffects?.setsBlindfold &&
      !card.sceneEffects?.clearsBlindfold
  );
  const appendAutoUntieIfNeeded = (promptText: string): string => {
    if (card.isFinale) {
      return promptText;
    }
    const needUntie =
      recRestrained &&
      !card.sceneEffects?.clearsWrists &&
      !card.sceneEffects?.clearsAnkles &&
      !/\b(untie|unties|unclip|unclips)\b/i.test(promptText);
    const needUnblind =
      recPreBlindfolded &&
      !/\b(removes?(?: the)? blindfold|takes?(?: the)? blindfold off|unblindfold)\b/i.test(
        promptText
      );
    if (!needUntie && !needUnblind) {
      return promptText;
    }
    if (needUntie && needUnblind) {
      return `${promptText} Keep ${recName} blindfolded and restrained for this prompt, then untie ${r.obj} and remove the blindfold once finished.`;
    }
    if (needUntie) {
      return `${promptText} Keep ${recName} restrained for this prompt, then untie ${r.obj} once finished.`;
    }
    return `${promptText} Keep ${recName} blindfolded for this prompt, then remove the blindfold once finished.`;
  };

  let workingPrompt = renderedPrompt;
  const earlyPrepSteps: string[] = [];

  // Dynamic diaper put-on in higher-tier ABDL cards when receiver isn't diapered yet
  if (
    !recState?.diapered &&
    card.sceneEffects?.allowsDynamicDiaperPutOn &&
    !card.sceneEffects?.clearsDiaper
  ) {
    const recClothes = recState?.clothesOn ?? [];
    const hasLowerClothes =
      recClothes.includes('cloth_bottom') || recClothes.includes('cloth_underwear');
    if (hasLowerClothes) {
      earlyPrepSteps.push(`slip off ${recPossessive} lower garments and put a diaper on ${recName}`);
    } else if (recState?.onesieOn) {
      earlyPrepSteps.push(`unsnap ${recPossessive} onesie crotch and put a diaper on ${recName}`);
    } else {
      earlyPrepSteps.push(`put a diaper on ${recName}`);
    }
  }

  const tier1PullTargets = getTier1LowerPullDownTargets(card, recState, leadState);
  const tier1PullBackNote = (() => {
    const recCount = tier1PullTargets.recLower.length;
    const leadCount = tier1PullTargets.leadLower.length;
    const recUwOnly =
      recCount === 1 && tier1PullTargets.recLower[0] === 'cloth_underwear';
    const leadUwOnly =
      leadCount === 1 && tier1PullTargets.leadLower[0] === 'cloth_underwear';
    if (recCount > 0 && leadCount > 0) {
      if (recUwOnly && leadUwOnly) {
        return 'Pull both pairs of underwear back up afterward.';
      }
      return 'Pull both sets of lower clothes back up afterward.';
    }
    if (recCount === 1 || leadCount === 1) {
      return 'Pull it back up afterward.';
    }
    if (recCount >= 2 || leadCount >= 2) {
      return 'Pull them back up afterward.';
    }
    return '';
  })();

  const finalizePrompt = (body: string): string => {
    const cleaned = body
      .replace(/\s+or\s*:/gi, ':')
      .replace(/\s+or\s*\.(?=\s|$)/gi, '.')
      .replace(/ {2,}/g, ' ')
      .trim();
    const withPullUp =
      tier1PullBackNote && !/\bpull\b.{0,30}\bback up afterward\b/i.test(cleaned)
        ? `${cleaned} ${tier1PullBackNote}`
        : cleaned;
    return appendAutoUntieIfNeeded(withPullUp);
  };

  // Seated butt plug removal before deep anal penetration / rimming
  if (
    recState?.buttPlugOn &&
    card.sceneEffects?.clearsButtPlug &&
    !/\b(remove|removes|pull|pulls|slide|slides)[^.]*\bbutt[- ]?plug\b/i.test(
      workingPrompt
    )
  ) {
    earlyPrepSteps.push(`remove ${recPossessive} seated butt plug cleanly`);
  }

  // If a card unfastens an existing diaper while a onesie or plastic pants are worn over it, unsnap/slide those outer layers first
  if (
    card.sceneEffects?.requiresDiaper &&
    card.sceneEffects?.setsDiaperOpen &&
    recState?.diapered
  ) {
    const outerSteps: string[] = [];
    if (recState.onesieOn) outerSteps.push(`unsnap ${recPossessive} onesie crotch`);
    if (recState.plasticPantsOn) outerSteps.push(`slide down ${r.pos} plastic pants`);
    if (outerSteps.length > 0) {
      earlyPrepSteps.push(outerSteps.join(' and '));
    }
  }

  const mode = getImpactDiaperMode(card, recState);
  if (mode) {
    let text = workingPrompt;

    if (mode === 'over_diaper') {
      text = text
        .replace(
          new RegExp(`\\b(?:completely\\s+)?(bare|clothed)\\s+(${escapedName}|${escapedPoss})`, 'gi'),
          (_m, _adj: string, target: string) => `diapered ${target}`
        )
        .replace(/\bover clothes\b/gi, `right over ${recPossessive} diaper`)
        .replace(/\bclothed buttcheeks\b/gi, 'diapered buttcheeks')
        .replace(/\bclothed butt\b/gi, 'diapered butt')
        .replace(/\bbare buttcheeks\b/gi, 'diapered buttcheeks')
        .replace(/\b(?:blushing|flushed|bare) skin\b/gi, 'the padded diaper')
        .replace(/\bdiapered diapered\b/gi, 'diapered');

      const withEarly =
        earlyPrepSteps.length > 0
          ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${text}`
          : text;

      return finalizePrompt(
        `${withEarly} Keep ${recPossessive} diaper fastened on—deliver every strike squarely over the diaper padding.`
      );
    }

    text = text
      .replace(
        new RegExp(`\\b(?:completely\\s+)?(bare|clothed)\\s+(${escapedName}|${escapedPoss})`, 'gi'),
        (_m, _adj: string, target: string) => target
      )
      .replace(/\bover clothes on\b/gi, 'directly on')
      .replace(/\bover clothes\b/gi, 'onto bare skin')
      .replace(/\bclothed buttcheeks\b/gi, 'bare buttcheeks')
      .replace(/\bclothed butt\b/gi, 'bare butt')
      .replace(/\bclothed (outer |inner )?thighs\b/gi, '$1thighs')
      .replace(/\bclothed hips\b/gi, 'hips');

    const withEarly =
      earlyPrepSteps.length > 0
        ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${text}`
        : text;

    if (card.isFinale) {
      return finalizePrompt(
        `${withEarly} Keep ${recPossessive} diaper fastened on and complete the finale right over the padding.`
      );
    }
    const refastenTail = recState?.onesieOn
      ? ' and snap the onesie back shut afterward.'
      : ' afterward.';
    if (recState?.diaperOpen) {
      return finalizePrompt(
        `${withEarly} Since ${recPossessive} diaper is already unfastened/open, deliver strikes directly onto bare skin, then pull it back up and refasten${refastenTail}`
      );
    }

    const extraPrep = [
      recState?.onesieOn ? `unsnap ${recPossessive} onesie crotch` : '',
      recState?.plasticPantsOn ? 'slide down the plastic pants' : '',
    ]
      .filter(Boolean)
      .join(' and ');
    const prepLead = extraPrep ? `${extraPrep}, then ` : '';

    return finalizePrompt(
      `${withEarly} Pull ${recPossessive} diaper down first (${prepLead}unfasten the front tabs and slide it below ${r.pos} hips) so strikes land on bare skin, then pull it back up and refasten${refastenTail}`
    );
  }

  const recAbdl = Boolean(
    recState && (recState.diapered || recState.onesieOn || recState.plasticPantsOn)
  );
  const leadAbdl = Boolean(
    leadState &&
      (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
  );
  const clothingPrepSteps = buildClothingPrepSteps(
    card,
    receiver,
    recState,
    lead,
    leadState
  );
  if (clothingPrepSteps.length > 0) {
    earlyPrepSteps.push(...clothingPrepSteps);
  }

  // Over/through-garment cards (e.g. Measured Thigh Squeeze, Penetrative Tier 1, Over-Cloth Spank, Vibe Tease):
  // Dynamically adapt across Diaper ("through diaper"), Clothed ("through clothes"), and Naked (direct skin / omit "through...").
  if (card.sceneEffects?.adaptsOverDiaper) {
    const recClothes = recState?.clothesOn ?? [];
    const recLowerClothed = recState
      ? recClothes.includes('cloth_bottom') || recClothes.includes('cloth_underwear')
      : true;
    const recUpperClothed = recState
      ? recClothes.includes('cloth_top') || recClothes.includes('cloth_bra')
      : true;

    if (recAbdl && recState) {
      const desc = buildAbdlLayerDescriptions(recState, recPossessive);
      let text = workingPrompt
        .replace(/\bwith legs slightly parted over clothes\b/gi, `with legs slightly parted in ${desc.layerWithArticle}`)
        .replace(/\bright through (?:clothes|clothing|soft underwear or trousers)\b/gi, `right through ${desc.layerWithArticle}`)
        .replace(
          new RegExp(`\\bthrough ${escapedPoss} underwear or trousers\\b`, 'gi'),
          `through ${desc.layerWithArticle}`
        )
        .replace(
          new RegExp(`\\bover ${escapedPoss} underwear or trousers\\b`, 'gi'),
          `through ${desc.layerWithArticle}`
        )
        .replace(/\bthrough thin underwear\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bthrough soft underwear\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bover clothes\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bthrough clothing\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bthrough clothes\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bover clothing\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bthrough thin fabric\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bover soft fabric\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bover fabric\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bthrough fabric\b/gi, `through ${desc.layerWithArticle}`)
        .replace(
          new RegExp(`\\bthin fabric over ${escapedPoss} hips\\b`, 'gi'),
          `${desc.layerWithArticle} over ${recPossessive} hips`
        )
        .replace(/\bthrough soft layers\b/gi, `through ${desc.layerWithArticle}`)
        .replace(/\bfully or partially clothed \b/gi, `wearing ${desc.layerWithArticle} `)
        .replace(/\bclothed or underwear-clad pelvises\b/gi, 'diapered pelvises')
        .replace(/\bclothed pelvises\b/gi, 'diapered pelvises')
        .replace(/\bclothed buttcheeks\b/gi, 'diapered buttcheeks')
        .replace(
          new RegExp(`\\bdrapes clothed ${escapedName}\\b`, 'gi'),
          `drapes diapered ${recName}`
        )
        .replace(/\blose these last layers\b/gi, 'unfasten these layers');

      if (!recUpperClothed && !recState.onesieOn) {
        text = text
          .replace(
            new RegExp(`\\bover ${escapedPoss} clothed shoulder and arm\\b`, 'gi'),
            `over ${recPossessive} bare shoulder and arm`
          )
          .replace(
            new RegExp(`\\bover ${escapedPoss} clothed ribs and lower belly\\b`, 'gi'),
            `over ${recPossessive} bare ribs and lower belly`
          );
      }

      const prependEarly = (body: string) =>
        earlyPrepSteps.length > 0
          ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${body}`
          : body;

      return finalizePrompt(prependEarly(text));
    }

    if (recLowerClothed) {
      const leadClothes = leadState?.clothesOn ?? [];
      const leadLowerClothed = leadState
        ? leadClothes.includes('cloth_bottom') || leadClothes.includes('cloth_underwear')
        : true;
      const leadAbdlHere = Boolean(
        leadState && (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
      );
      const leadPossHere = possessiveName(lead?.name.trim() || 'Partner A');
      const escapedLeadPoss = escapeRegExp(leadPossHere);
      const recHasBottom = recClothes.includes('cloth_bottom');
      const recUnderwearOnly = !recHasBottom && recClothes.includes('cloth_underwear');
      const layerNoun = recUnderwearOnly ? 'underwear' : 'clothes';

      const leadHasTop = leadState ? leadClothes.includes('cloth_top') : true;

      let text = workingPrompt
        .replace(
          new RegExp(`\\bstraddles one of ${escapedLeadPoss} bent knees over (?:soft fabric|clothes)\\b`, 'gi'),
          !leadLowerClothed && !leadAbdlHere
            ? recUnderwearOnly
              ? `straddles one of ${leadPossHere} bare bent knees in ${r.pos} underwear`
              : `straddles one of ${leadPossHere} bare bent knees`
            : `straddles one of ${leadPossHere} bent knees over ${layerNoun}`
        )
        .replace(
          new RegExp(`\\bup and down ${escapedLeadPoss} sides through clothes\\b`, 'gi'),
          leadHasTop ? `up and down ${leadPossHere} sides through clothes` : `up and down ${leadPossHere} bare sides`
        )
        .replace(/\bright through (?:clothes|clothing|soft underwear or trousers)\b/gi, `right through ${layerNoun}`)
        .replace(
          new RegExp(`\\bthrough ${escapedPoss} underwear or trousers\\b`, 'gi'),
          `through ${layerNoun}`
        )
        .replace(
          new RegExp(`\\bover ${escapedPoss} underwear or trousers\\b`, 'gi'),
          `over ${layerNoun}`
        )
        .replace(/\bthrough (?:clothes|clothing|thin underwear|soft underwear|thin fabric|fabric|soft layers)\b/gi, `through ${layerNoun}`)
        .replace(/\bover (?:clothes|clothing|soft fabric|fabric)\b/gi, `over ${layerNoun}`)
        .replace(
          /\bclothed or underwear-clad pelvises\b/gi,
          recUnderwearOnly ? 'underwear-clad pelvises' : 'clothed pelvises'
        )
        .replace(
          /\bclothed pelvises\b/gi,
          recUnderwearOnly ? 'underwear-clad pelvises' : 'clothed pelvises'
        )
        .replace(
          /\bclothed buttcheeks\b/gi,
          recUnderwearOnly ? 'underwear-clad buttcheeks' : 'clothed buttcheeks'
        )
        .replace(
          new RegExp(`\\bdrapes clothed ${escapedName}\\b`, 'gi'),
          recUnderwearOnly ? `drapes ${recName} in ${r.pos} underwear` : `drapes clothed ${recName}`
        );

      if (!recUpperClothed) {
        text = text
          .replace(
            new RegExp(`\\bover ${escapedPoss} clothed shoulder and arm\\b`, 'gi'),
            `over ${recPossessive} bare shoulder and arm`
          )
          .replace(
            new RegExp(`\\bover ${escapedPoss} clothed ribs and lower belly\\b`, 'gi'),
            `over ${recPossessive} bare ribs and lower belly`
          );
      }

      text = adaptClothingStatePhrasing(text, card, receiver, recState, lead, leadState);

      const prependEarly = (body: string) =>
        earlyPrepSteps.length > 0
          ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${body}`
          : body;

      return finalizePrompt(prependEarly(text));
    }

    // Lower body is naked (not diapered, no pants/underwear): omit "through..." and use direct skin phrasing
    let text = workingPrompt
      .replace(/\bwith legs slightly parted over clothes\b/gi, 'with legs slightly parted')
      .replace(/\bacross ([^.;]+?) right through (?:clothes|clothing|soft underwear or trousers)\b/gi, 'directly across $1')
      .replace(/\bdirectly over ([^.;]+?) through (?:clothes|clothing|thin fabric|fabric)\b/gi, 'directly onto $1')
      .replace(/\bbreathes hot open-mouthed air through thin fabric directly over\b/gi, 'breathes hot open-mouthed air directly onto')
      .replace(
        new RegExp(`\\bover (?!clothes\\b|clothing\\b|fabric\\b)([^.;]+?) through (?:clothes|clothing|soft underwear or trousers|${escapedPoss} underwear or trousers)\\b`, 'gi'),
        'directly onto $1'
      )
      .replace(/\bfully or partially clothed /gi, '')
      .replace(/\bwith hips aligned through (?:clothes|soft layers)\b/gi, 'with hips aligned skin-to-skin')
      .replace(/\bbuilding friction and warmth over (?:clothes|clothing)\b/gi, 'building skin-to-skin friction and warmth')
      .replace(/\bbent knees over soft fabric\b/gi, 'bent knees')
      .replace(/\bagainst each other[’']s thigh or genitals through fabric\b/gi, 'against each other’s bare thigh or genitals')
      .replace(/\bpress clothed(?: or underwear-clad)? pelvises flush together\b/gi, 'press bare pelvises flush together')
      .replace(/\bgrind steadily together through thin fabric\b/gi, 'grind steadily together skin-to-skin')
      .replace(/\bWait until we lose these last layers—feel how ready I already am\b/gi, 'Feel how ready I already am right against you')
      .replace(/\brock in slow circles through (?:clothes|thin fabric or bare skin)\b/gi, 'rock in slow circles skin-to-skin')
      .replace(/\band inner thighs over (?:clothes|clothing)\b/gi, 'and bare inner thighs')
      .replace(
        new RegExp(`\\bup ${escapedPoss} inner thigh over fabric—stopping\\b`, 'gi'),
        `up ${recPossessive} bare inner thigh—stopping`
      )
      .replace(
        new RegExp(`\\bleaves thin fabric over ${escapedPoss} hips and places the humming wand right on top\\b`, 'gi'),
        `glides the humming wand directly over ${recPossessive} bare hips`
      )
      .replace(/\blightly through (?:(?:thin|soft) underwear(?:\s+or\s+trousers)?|clothes|clothing) for\b/gi, 'lightly against bare skin for')
      .replace(
        new RegExp(`\\bdrapes clothed ${escapedName}\\b`, 'gi'),
        `drapes bare ${recName}`
      )
      .replace(/\b(?:clothed\s+)?thigh or over soft fabric\b/gi, 'bare thigh')
      .replace(/\bspanks over clothes across\b/gi, 'spanks across')
      .replace(/\bclothed buttcheeks\b/gi, 'bare buttcheeks')
      .replace(/\b(?:right )?through (?:clothing or soft underwear|soft underwear or clothing|(?:soft\s+|thin\s+)?underwear\s+or\s+trousers|clothes|clothing|thin fabric|soft fabric|fabric|thin underwear|soft underwear|soft layers)\b/gi, '')
      .replace(/\bover (?:clothes|clothing|soft fabric|fabric)\b/gi, '');

    if (!recUpperClothed) {
      text = text
        .replace(
          new RegExp(`\\bover ${escapedPoss} clothed shoulder and arm\\b`, 'gi'),
          `over ${recPossessive} bare shoulder and arm`
        )
        .replace(
          new RegExp(`\\bover ${escapedPoss} clothed ribs and lower belly\\b`, 'gi'),
          `over ${recPossessive} bare ribs and lower belly`
        );
    }

    text = adaptClothingStatePhrasing(text, card, receiver, recState, lead, leadState);

    const cleanedNaked = text.replace(/\s+,/g, ',').replace(/\s+\./g, '.').replace(/ {2,}/g, ' ').trim();
    const prependEarly = (body: string) =>
      earlyPrepSteps.length > 0
        ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${body}`
        : body;

    return finalizePrompt(prependEarly(cleanedNaked));
  }

  // Adapt temporary waistband / lower-clothes / clothed phrasing when garments are already removed
  workingPrompt = adaptClothingStatePhrasing(
    workingPrompt,
    card,
    receiver,
    recState,
    lead,
    leadState
  );

  // Direct genital / oral / manual / penetrative / anal / toy access with diaper or onesie worn
  const leadName = lead?.name.trim() || 'Partner A';
  const leadPossessive = possessiveName(leadName);
  const needsRecPullDown =
    recAbdl &&
    recState &&
    !card.sceneEffects?.clearsDiaper &&
    !card.sceneEffects?.requiresDiaper &&
    (card.category === 'anal' || Boolean(card.sceneEffects?.adaptsDiaperPullDown));
  const needsLeadPullDown =
    leadAbdl &&
    leadState &&
    (Boolean(card.sceneEffects?.requiresExposedGenitalsLead) ||
      (card.category === 'penetrative' && !card.sceneEffects?.adaptsOverDiaper));

  if (needsRecPullDown || needsLeadPullDown) {
    let text = workingPrompt;
    if (needsRecPullDown) {
      text = text.replace(
        new RegExp(`\\b(?:completely\\s+)?(bare|clothed|nude)\\s+(${escapedName}|${escapedPoss})`, 'gi'),
        (_m, _adj: string, target: string) => target
      );
    }

    const recIsLowTierExternalToy =
      Boolean(needsRecPullDown) &&
      card.category === 'toys' &&
      card.intensity <= 2 &&
      !(
        card.tags.includes('Penetrative') ||
        card.tags.includes('Massage') ||
        /\b(dildo|glass[- ]?wand|glass[- ]?toy|anal[- ]?beads|butt[- ]?plug|cock[- ]?ring|stroker[- ]?sleeve|stroker|massage[- ]?oil|body[- ]?oil|warm[- ]?oil|massage[- ]?candle|lotion|inside|insert(?:s|ed|ing)?|internal)\b/i.test(
          card.prompt
        )
      );

    if (recIsLowTierExternalToy && recState && !needsLeadPullDown) {
      const recDesc = buildAbdlLayerDescriptions(recState, recPossessive);
      const externalText = text
        .replace(/\bpoised an inch from bare skin\b/gi, `hovering an inch above ${recDesc.layerWithArticle}`)
        .replace(/\bbare inner thighs\b/gi, 'inner thighs')
        .replace(/\bbare inner thigh\b/gi, 'inner thigh')
        .replace(/\bbare hips\b/gi, 'padded hips')
        .replace(
          new RegExp(`\\bover ${escapedPoss} stomach and perineum\\b`, 'gi'),
          `over ${recPossessive} stomach and the front of ${recDesc.layerWithArticle}`
        )
        .replace(
          new RegExp(
            `\\bright against (?:the underside head and shaft of |the sensitive head of )?${escapedPoss} (?:clitoris|penis)\\b`,
            'gi'
          ),
          `right over ${recDesc.layerWithArticle}`
        );
      const baseWithEarly =
        earlyPrepSteps.length > 0
          ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${externalText}`
          : externalText;
      return finalizePrompt(
        `${baseWithEarly} Since ${recName} is wearing ${recDesc.layerWithArticle}, glide and press the toy directly through ${recDesc.layerWithArticle} without unfastening.`
      );
    }

    const preClauses: string[] = [...earlyPrepSteps];
    const postClauses: string[] = [];

    if (card.isFinale && (needsRecPullDown || needsLeadPullDown)) {
      const lPron = lead ? getPronounForms(getPartnerPronouns(lead)) : getPronounForms('they');
      const keepWho =
        needsRecPullDown && needsLeadPullDown
          ? `both ${recName} and ${leadName} keep their diapers fastened on`
          : needsRecPullDown
          ? `${recName} keep ${r.pos} diaper fastened on`
          : `${leadName} keep ${lPron.pos} diaper fastened on`;
      const baseText =
        earlyPrepSteps.length > 0
          ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${text}`
          : text;
      const adaptedFinale = baseText
        .replace(
          /\bunfastens\s+[^.]*?\bdiaper\s+tabs\s+halfway\s+down(?:\s+to\s+frame\s+[^,]+)?\b/gi,
          'keeps the adult diaper fastened snug'
        )
        .replace(
          /\bsoftly\s+folds\s+the\s+top\s+front\s+edge\s+back\s+without\s+removing\s+the\s+padding\b/gi,
          'keeps the adult diaper fastened on'
        );
      return finalizePrompt(
        `${adaptedFinale} Have ${keepWho} and enjoy the finale right over the padding together.`
      );
    }

    if (needsRecPullDown && needsLeadPullDown && recState && leadState) {
      const recDesc = buildAbdlLayerDescriptions(recState, recPossessive);
      const leadDesc = buildAbdlLayerDescriptions(leadState, leadPossessive);
      const bothPlainDiapers =
        recState.diapered &&
        !recState.onesieOn &&
        !recState.plasticPantsOn &&
        !recState.diaperOpen &&
        !recState.diaperWet &&
        leadState.diapered &&
        !leadState.onesieOn &&
        !leadState.plasticPantsOn &&
        !leadState.diaperOpen &&
        !leadState.diaperWet;

      if (bothPlainDiapers) {
        preClauses.push(
          `since both ${recName} and ${leadName} are wearing diapers, both need to pull their diapers down`
        );
        postClauses.push('Pull both diapers back up and refasten cleanly afterward.');
      } else {
        const recPrep = recDesc.prepSteps.join(', ');
        const leadPrep = leadDesc.prepSteps.join(', ');
        preClauses.push(
          `since both ${recName} and ${leadName} are wearing diapers/padding, both need to pull them down (${recName}: ${recPrep}; ${leadName}: ${leadPrep})`
        );
        postClauses.push(
          `Pull both back up and refasten ${recPossessive} ${recDesc.restoreParts.join(' and ')} and ${leadPossessive} ${leadDesc.restoreParts.join(' and ')} cleanly afterward.`
        );
      }
    } else {
      if (needsRecPullDown && recState) {
        const recDesc = buildAbdlLayerDescriptions(recState, recPossessive);
        const prepJoined = recDesc.prepSteps.join(', ');
        const restoreJoined = recDesc.restoreParts.join(' and ');

        if (recState.diapered && recState.diaperOpen) {
          preClauses.push(
            `since ${recPossessive} ${recDesc.layerWithoutArticle} is already unfastened/open, pull it down`
          );
          postClauses.push(
            `Pull it back up and refasten ${recPossessive} ${restoreJoined} cleanly afterward.`
          );
        } else {
          preClauses.push(
            `since ${recName} is wearing ${recDesc.layerWithArticle}, ${prepJoined}`
          );
          postClauses.push(
            `Pull it back up and refasten ${recPossessive} ${restoreJoined} cleanly afterward.`
          );
        }
      }

      if (needsLeadPullDown && leadState) {
        const leadDesc = buildAbdlLayerDescriptions(leadState, leadPossessive);
        const leadPrepJoined = leadDesc.prepSteps.join(', ');
        const leadRestoreJoined = leadDesc.restoreParts.join(' and ');
        if (leadState.diapered && leadState.diaperOpen) {
          preClauses.push(
            `since ${leadPossessive} ${leadDesc.layerWithoutArticle} is already unfastened/open, pull it down`
          );
        } else {
          preClauses.push(
            `since ${leadName} is wearing ${leadDesc.layerWithArticle}, ${leadPrepJoined}`
          );
        }
        postClauses.push(
          `Pull it back up and refasten ${leadPossessive} ${leadRestoreJoined} cleanly afterward.`
        );
      }
    }

    let combined = text;
    if (preClauses.length > 0) {
      combined = `First, ${preClauses.join('; and ')}—then proceed: ${combined}`;
    }
    if (postClauses.length > 0) {
      combined = `${combined} ${postClauses.join(' ')}`;
    }

    return finalizePrompt(combined);
  }

  const promptWithEarly =
    earlyPrepSteps.length > 0
      ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${workingPrompt}`
      : workingPrompt;

  if (
    !needsRecPullDown &&
    recState?.onesieOn &&
    (card.sceneEffects?.requiresTopOff || card.sceneEffects?.requiresShirtOff) &&
    card.category !== 'abdl'
  ) {
    const afterText = card.isFinale ? '.' : ', then pull the top back up afterward.';
    return finalizePrompt(
      `${promptWithEarly} Since ${recName} is wearing a onesie, unbutton or slip ${recPossessive} onesie shoulders down for bare-chest access (leave ${
        recState.diapered ? `${r.pos} diaper` : 'the bottom'
      } fastened)${afterText}`
    );
  }

  if (
    !card.isFinale &&
    recState?.diapered &&
    (recState.diaperWet || recState.diaperOpen) &&
    card.sceneEffects?.setsDiaper &&
    !card.sceneEffects?.clearsDiaper &&
    !/\b(remove|unfasten|take off).{0,30}diaper\b/i.test(promptWithEarly)
  ) {
    return finalizePrompt(
      `Remove ${recPossessive} current ${
        recState.diaperWet ? 'wet ' : ''
      }diaper and wipe clean first, then ${promptWithEarly}`
    );
  }

  return finalizePrompt(promptWithEarly);
}

export function getGenderShortLabel(gender: Gender): string {
  return gender === 'male' ? 'Male' : 'Female';
}

export type SceneConditionKey =
  | 'wristsBound'
  | 'anklesBound'
  | 'blindfolded'
  | 'earplugs'
  | 'collared'
  | 'clampsOn'
  | 'isMuted'
  | 'hasPacifier'
  | 'diapered'
  | 'diaperWet'
  | 'diaperOpen'
  | 'onesieOn'
  | 'plasticPantsOn'
  | 'chestHarnessOn'
  | 'buttPlugOn'
  | 'cloth_top'
  | 'cloth_bra'
  | 'cloth_bottom'
  | 'cloth_underwear'
  | 'posture';

export function describePartnerSceneState(
  state: PartnerSceneState
): Array<{ key: SceneConditionKey; label: string }> {
  const list: Array<{ key: SceneConditionKey; label: string }> = [];
  if (state.wristsBound && state.wristsBound !== 'none') {
    const map: Record<Exclude<PartnerSceneState['wristsBound'], 'none'>, string> = {
      front: 'Wrists tied in front',
      back: 'Wrists tied behind back',
      overhead: 'Wrists tied overhead',
      mitts: 'Wearing bondage mitts',
    };
    list.push({ key: 'wristsBound', label: map[state.wristsBound] });
  }
  if (state.anklesBound) {
    list.push({
      key: 'anklesBound',
      label: 'Ankles tied',
    });
  }
  if (state.blindfolded) {
    list.push({ key: 'blindfolded', label: 'Blindfolded' });
  }
  if (state.earplugs) {
    list.push({ key: 'earplugs', label: 'Earplugs / headphones on' });
  }
  if (state.collared) {
    list.push({ key: 'collared', label: 'Wearing collar' });
  }
  if (state.chestHarnessOn) {
    list.push({ key: 'chestHarnessOn', label: 'Wearing chest harness' });
  }
  if (state.buttPlugOn) {
    list.push({ key: 'buttPlugOn', label: 'Wearing butt plug' });
  }
  if (state.clampsOn) {
    list.push({ key: 'clampsOn', label: 'Nipple clips on' });
  }
  if (state.isMuted) {
    const turns = state.muteTurnsRemaining > 0 ? ` (${state.muteTurnsRemaining}t left)` : '';
    list.push({ key: 'isMuted', label: `Mute rule active${turns}` });
  }
  if (state.hasPacifier) {
    const turns = state.pacifierTurnsRemaining > 0 ? ` (${state.pacifierTurnsRemaining}t left)` : '';
    list.push({ key: 'hasPacifier', label: `Pacifier in mouth${turns}` });
  }
  if (state.diapered) {
    list.push({
      key: 'diapered',
      label:
        state.diapered === 'padded_thick'
          ? state.diaperWet
            ? 'Thick diaper (wet)'
            : 'Thick diaper (dry)'
          : state.diaperWet
          ? 'Diaper worn (wet)'
          : 'Diaper worn (dry)',
    });
  }
  if (state.diapered && state.diaperOpen) {
    list.push({ key: 'diaperOpen', label: 'Diaper unfastened / open' });
  }
  if (state.plasticPantsOn) {
    list.push({ key: 'plasticPantsOn', label: 'Wearing plastic pants' });
  }
  if (state.onesieOn) {
    list.push({ key: 'onesieOn', label: 'Wearing onesie' });
  }
  const clothes = state.clothesOn ?? [];
  if (clothes.includes('cloth_top')) {
    list.push({ key: 'cloth_top', label: 'Wearing Shirt / Top' });
  }
  if (clothes.includes('cloth_bra')) {
    list.push({ key: 'cloth_bra', label: 'Wearing Bra' });
  }
  if (clothes.includes('cloth_bottom')) {
    list.push({ key: 'cloth_bottom', label: 'Wearing Pants / Skirt' });
  }
  if (clothes.includes('cloth_underwear')) {
    list.push({ key: 'cloth_underwear', label: 'Wearing Underwear' });
  }
  if (state.posture !== 'free') {
    const postureLabels: Record<PartnerSceneState['posture'], string> = {
      free: '',
      kneeling: 'Kneeling posture',
      face_up: 'Lying face-up',
      face_down: 'Lying face-down',
      seated: 'Seated',
      standing: 'Standing',
      all_fours: 'On hands & knees',
    };
    list.push({ key: 'posture', label: postureLabels[state.posture] });
  }
  return list;
}

/**
 * Generates an explicit Scene Memory note for a card so players automatically
 * honor active bindings, blindfolds, diapers, collars, clamps, or silence rules.
 */
export function getSceneContinuityNote(
  card: ActionCard,
  recState: PartnerSceneState | undefined,
  lead: PartnerProfile,
  receiver: PartnerProfile
): string | null {
  if (!recState) return null;
  const eff = card.sceneEffects;
  const notes: string[] = [];
  const recName = receiver.name.trim() || 'Partner B';
  const leadName = lead.name.trim() || 'Partner A';
  const r = getPronounForms(getPartnerPronouns(receiver));

  if (eff?.clearsWrists && recState.wristsBound !== 'none') {
    notes.push(`Releases ${recName}’s wrist restraints`);
  } else if (recState.wristsBound && recState.wristsBound !== 'none') {
    const posDesc =
      recState.wristsBound === 'overhead'
        ? 'overhead'
        : recState.wristsBound === 'back'
        ? 'behind back'
        : recState.wristsBound === 'mitts'
        ? 'in mitts'
        : 'bound in front';
    notes.push(`Keep ${recName}’s wrists ${posDesc} during this prompt (auto-untie after)`);
  }

  if (recState.anklesBound && !eff?.clearsAnkles) {
    notes.push(
      recState.wristsBound === 'none'
        ? 'Ankles stay tied during this prompt (auto-untie after)'
        : 'Ankles stay tied'
    );
  }

  if (eff?.clearsBlindfold && recState.blindfolded) {
    notes.push(`Removes ${recName}’s blindfold`);
  } else if (recState.blindfolded && !eff?.setsBlindfold) {
    notes.push(`${recName} stays blindfolded during this prompt (auto-remove after)`);
  } else if (recState.blindfolded) {
    notes.push(`${recName} stays blindfolded`);
  }

  if (eff?.clearsDiaper && recState.diapered) {
    notes.push(`Unfastens and removes ${recName}’s diaper`);
  } else if (recState.diapered) {
    const wetNote = recState.diaperWet ? 'wet ' : '';
    const impactMode = getImpactDiaperMode(card, recState);
    if (impactMode === 'over_diaper') {
      notes.push(
        `Keep ${recName}’s ${wetNote}diaper fastened—deliver these strikes over the diaper padding`
      );
    } else if (impactMode === 'pull_down') {
      notes.push(
        recState.diaperOpen
          ? `${recName}’s ${wetNote}diaper is already open—refasten afterward`
          : `Unfasten tabs & pull ${recName}’s ${wetNote}diaper down to bare skin, then refasten afterward`
      );
    } else if (recState.diaperOpen) {
      notes.push(
        `${recName}’s ${wetNote}diaper is unfastened/open for easy access`
      );
    } else {
      notes.push(
        `${recName} is wearing a ${wetNote}diaper—perform through padding or slide tabs aside unless removing`
      );
    }
  }

  if (recState.onesieOn && !eff?.clearsOnesie) {
    notes.push(`${recName} wears snap-crotch onesie`);
  }

  if (recState.buttPlugOn) {
    notes.push(
      eff?.clearsButtPlug
        ? `Removes ${recName}’s seated butt plug`
        : `${recName} wears seated butt plug`
    );
  }

  if (recState.clampsOn && !eff?.clearsClamps) {
    notes.push(`Keep nipple clips on (check 2-minute comfort)`);
  }

  if (recState.isMuted && !eff?.clearsSilent) {
    notes.push(
      `${recName} stays silent (${r.sub} use${r.s} safeword anytime)`
    );
  }

  if (recState.hasPacifier && !eff?.clearsPacifier) {
    notes.push(`${recName} keeps adult pacifier in mouth`);
  }

  if (recState.collared && !eff?.clearsCollar) {
    notes.push(`${recName} wears collar`);
  }

  if (notes.length === 0) return null;
  return `Scene Memory (${leadName} → ${recName}): ${notes.join(' · ')}.`;
}
