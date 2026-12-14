import {
  ActionCard,
  AnatomyType,
  Gender,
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

  const recGen = recAnat === 'penis' ? 'penis' : 'vagina and vulva';

  const recOralTarget =
    recAnat === 'penis'
      ? `the head and shaft of ${recPoss} penis and testicles`
      : `${recPoss} clitoris, labia, and vaginal entrance`;

  const leadOralTarget =
    leadAnat === 'penis'
      ? `the head and shaft of ${leadPoss} penis and testicles`
      : `${leadPoss} clitoris, labia, and vaginal entrance`;

  const recManualTarget =
    recAnat === 'penis'
      ? `${recPoss} penis and testicles`
      : `${recPoss} clitoris, vulva, and vaginal opening`;

  const leadManualTarget =
    leadAnat === 'penis'
      ? `${leadPoss} penis and testicles`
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
      : `a slender lubricated strap-on dildo (or two lubricated fingers)`;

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
        ? `each other’s penises and testicles`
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

  const recGen = recAnat === 'penis' ? 'penis' : 'vagina and vulva';

  const recOralTarget =
    recAnat === 'penis'
      ? 'the head and shaft of your penis and testicles'
      : 'your clitoris, labia, and vaginal entrance';

  const leadOralTarget =
    leadAnat === 'penis'
      ? 'the head and shaft of my penis and testicles'
      : 'my clitoris, labia, and vaginal entrance';

  const recManualTarget =
    recAnat === 'penis'
      ? 'your penis and testicles'
      : 'your clitoris, vulva, and vaginal opening';

  const leadManualTarget =
    leadAnat === 'penis'
      ? 'my penis and testicles'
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
      : 'a slender lubricated strap-on dildo (or two lubricated fingers)';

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
        ? 'each other’s penises and testicles'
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
        ? 'slide the already-unfastened diaper aside or down'
        : 'unfasten and slide the diaper down or aside'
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
  let diaperPutOnPrefix = '';
  if (
    !recState?.diapered &&
    card.sceneEffects?.allowsDynamicDiaperPutOn &&
    !card.sceneEffects?.clearsDiaper
  ) {
    const recClothes = recState?.clothesOn ?? [];
    const hasLowerClothes =
      recClothes.includes('cloth_bottom') || recClothes.includes('cloth_underwear');
    if (hasLowerClothes) {
      diaperPutOnPrefix = `Slip off ${recPossessive} lower garments and put a diaper on ${recName}.`;
    } else if (recState?.onesieOn) {
      diaperPutOnPrefix = `Unsnap ${recPossessive} onesie crotch and put a diaper on ${recName}.`;
    } else {
      diaperPutOnPrefix = `Put a diaper on ${recName}.`;
    }
  }

  const finalizePrompt = (body: string): string =>
    appendAutoUntieIfNeeded(diaperPutOnPrefix ? `${diaperPutOnPrefix} ${body}` : body);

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
      .replace(/\bover clothes\b/gi, 'onto bare skin')
      .replace(/\bclothed buttcheeks\b/gi, 'bare buttcheeks');

    const withEarly =
      earlyPrepSteps.length > 0
        ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${text}`
        : text;

    const leadAbdlForImpact = Boolean(
      card.isFinale &&
        card.sceneEffects?.requiresExposedGenitalsLead &&
        leadState &&
        (leadState.diapered || leadState.onesieOn || leadState.plasticPantsOn)
    );
    const leadNameImpact = lead?.name.trim() || 'Partner A';
    const leadPossImpact = possessiveName(leadNameImpact);
    const lImpact = lead ? getPronounForms(getPartnerPronouns(lead)) : getPronounForms('they');
    const leadPullDownNote = leadAbdlForImpact && leadState
      ? leadState.diaperOpen
        ? ` ${leadNameImpact} should also slide ${lImpact.pos} ${buildAbdlLayerDescriptions(leadState, leadPossImpact).layerWithoutArticle} cleanly down when trading focus.`
        : ` ${leadNameImpact} should also unfasten and slide ${lImpact.pos} ${buildAbdlLayerDescriptions(leadState, leadPossImpact).layerWithoutArticle} down out of the way before finishing.`
      : '';

    if (recState?.diaperOpen) {
      if (card.isFinale) {
        return finalizePrompt(
          `${withEarly} Since ${recPossessive} diaper is already unfastened/open, deliver strikes directly onto bare skin.${leadPullDownNote}`
        );
      }
      const refastenTail = recState?.onesieOn
        ? ' and snap the onesie back shut afterward.'
        : ' afterward.';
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
    if (card.isFinale) {
      return finalizePrompt(
        `${withEarly} Pull ${recPossessive} diaper down first (${prepLead}unfasten the front tabs and slide it below ${r.pos} hips) so strikes land on bare skin.${leadPullDownNote}`
      );
    }
    const refastenTail = recState?.onesieOn
      ? ' and snap the onesie back shut afterward.'
      : ' afterward.';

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

  // If a card requires bare skin while clothing is still worn, instruct removing those layers cleanly
  if (
    !card.sceneEffects?.adaptsOverDiaper &&
    !card.sceneEffects?.requiresOverClothes &&
    !card.sceneEffects?.removesClothes?.length
  ) {
    if (recState) {
      const recClothes = recState.clothesOn ?? [];
      const neededLabels: string[] = [];
      if (card.sceneEffects?.requiresTopOff || card.sceneEffects?.requiresNude) {
        if (recClothes.includes('cloth_top')) neededLabels.push('shirt/top');
        if (recClothes.includes('cloth_bra')) neededLabels.push('bra');
      }
      if (card.category !== 'abdl') {
        if (
          (card.sceneEffects?.requiresBottomOff ||
            card.sceneEffects?.requiresExposedGenitals ||
            card.sceneEffects?.requiresNude) &&
          recClothes.includes('cloth_bottom')
        ) {
          neededLabels.push('pants/skirt');
        }
        if (
          !recAbdl &&
          (card.sceneEffects?.requiresUnderwearOff ||
            card.sceneEffects?.requiresExposedGenitals ||
            card.sceneEffects?.requiresNude) &&
          recClothes.includes('cloth_underwear')
        ) {
          neededLabels.push('underwear');
        }
      }
      if (neededLabels.length > 0) {
        const listJoined =
          neededLabels.length === 1
            ? neededLabels[0]
            : `${neededLabels.slice(0, -1).join(', ')} and ${neededLabels[neededLabels.length - 1]}`;
        earlyPrepSteps.push(`have ${recName} slip off ${r.pos} ${listJoined}`);
      }
    }

    if (
      leadState &&
      (card.sceneEffects?.requiresExposedGenitalsLead ||
        card.sceneEffects?.requiresNude)
    ) {
      const leadNamePrep = lead?.name.trim() || 'Partner A';
      const lPrep = lead ? getPronounForms(getPartnerPronouns(lead)) : getPronounForms('they');
      const leadClothes = leadState.clothesOn ?? [];
      const leadNeeded: string[] = [];
      if (card.sceneEffects?.requiresNude) {
        if (leadClothes.includes('cloth_top')) leadNeeded.push('shirt/top');
        if (leadClothes.includes('cloth_bra')) leadNeeded.push('bra');
      }
      if (leadClothes.includes('cloth_bottom')) leadNeeded.push('pants/skirt');
      if (!leadAbdl && leadClothes.includes('cloth_underwear')) {
        leadNeeded.push('underwear');
      }
      if (leadNeeded.length > 0) {
        const leadJoined =
          leadNeeded.length === 1
            ? leadNeeded[0]
            : `${leadNeeded.slice(0, -1).join(', ')} and ${leadNeeded[leadNeeded.length - 1]}`;
        earlyPrepSteps.push(`have ${leadNamePrep} slip off ${lPrep.pos} ${leadJoined}`);
      }
    }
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
        new RegExp(`\\bover ([^.;]+?) through (?:clothes|clothing|${escapedPoss} underwear or trousers)\\b`, 'gi'),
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
      .replace(/\blightly through (?:thin underwear|soft underwear|clothes|clothing) for\b/gi, 'lightly against bare skin for')
      .replace(
        new RegExp(`\\bdrapes clothed ${escapedName}\\b`, 'gi'),
        `drapes bare ${recName}`
      )
      .replace(/\bspanks over clothes across\b/gi, 'spanks across')
      .replace(/\bclothed buttcheeks\b/gi, 'bare buttcheeks')
      .replace(/\b(?:right )?through (?:clothes|clothing|thin fabric|soft fabric|fabric|thin underwear|soft underwear|soft layers)\b/gi, '')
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

    const cleanedNaked = text.replace(/\s+,/g, ',').replace(/\s+\./g, '.').replace(/ {2,}/g, ' ').trim();
    const prependEarly = (body: string) =>
      earlyPrepSteps.length > 0
        ? `First, ${earlyPrepSteps.join('; and ')}—then proceed: ${body}`
        : body;

    return finalizePrompt(prependEarly(cleanedNaked));
  }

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
    leadAbdl && leadState && Boolean(card.sceneEffects?.requiresExposedGenitalsLead);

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
          `since both ${recName} and ${leadName} are wearing diapers, both need to pull their diapers down out of the way first`
        );
        if (!card.isFinale) {
          postClauses.push('Pull both diapers back up and refasten cleanly afterward.');
        }
      } else {
        const recPrep = recDesc.prepSteps.join(', ');
        const leadPrep = leadDesc.prepSteps.join(', ');
        preClauses.push(
          `since both ${recName} and ${leadName} are wearing diapers/padding, both need to pull them down out of the way first (${recName}: ${recPrep}; ${leadName}: ${leadPrep})`
        );
        if (!card.isFinale) {
          postClauses.push(
            `Pull both back up and refasten ${recPossessive} ${recDesc.restoreParts.join(' and ')} and ${leadPossessive} ${leadDesc.restoreParts.join(' and ')} cleanly afterward.`
          );
        }
      }
    } else {
      if (needsRecPullDown && recState) {
        const recDesc = buildAbdlLayerDescriptions(recState, recPossessive);
        const prepJoined = recDesc.prepSteps.join(', ');
        const restoreJoined = recDesc.restoreParts.join(' and ');

        if (recState.diapered && recState.diaperOpen) {
          preClauses.push(
            `since ${recPossessive} ${recDesc.layerWithoutArticle} is already unfastened/open, pull it cleanly down out of the way first`
          );
          if (!card.isFinale) {
            postClauses.push(
              `Pull it back up and refasten ${recPossessive} ${restoreJoined} cleanly afterward.`
            );
          }
        } else {
          preClauses.push(
            `since ${recName} is wearing ${recDesc.layerWithArticle}, ${prepJoined} cleanly out of the way first`
          );
          if (!card.isFinale) {
            postClauses.push(
              `Pull it back up and refasten ${recPossessive} ${restoreJoined} cleanly afterward.`
            );
          }
        }
      }

      if (needsLeadPullDown && leadState) {
        const leadDesc = buildAbdlLayerDescriptions(leadState, leadPossessive);
        const leadPrepJoined = leadDesc.prepSteps.join(', ');
        const leadRestoreJoined = leadDesc.restoreParts.join(' and ');
        if (leadState.diapered && leadState.diaperOpen) {
          preClauses.push(
            `since ${leadPossessive} ${leadDesc.layerWithoutArticle} is already unfastened/open, pull it cleanly down out of the way first`
          );
        } else {
          preClauses.push(
            `since ${leadName} is wearing ${leadDesc.layerWithArticle}, ${leadPrepJoined} cleanly out of the way first`
          );
        }
        if (!card.isFinale) {
          postClauses.push(
            `Pull it back up and refasten ${leadPossessive} ${leadRestoreJoined} cleanly afterward.`
          );
        }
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
    card.sceneEffects?.requiresTopOff &&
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
  if (state.diapered && state.diaperWet) {
    list.push({ key: 'diaperWet', label: 'Wet diaper' });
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
