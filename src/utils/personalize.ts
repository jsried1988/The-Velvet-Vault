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
};

function parseCountToken(raw: string): number | null {
  const clean = raw.toLowerCase().replace(/[\s-]+/g, '');
  if (/^\d+$/.test(clean)) return Number(clean);
  return WORD_TO_NUM[clean] ?? null;
}

function formatScaledCount(originalRaw: string, scaled: number): string {
  const wasDigits = /^\d+$/.test(originalRaw.trim());
  if (!wasDigits && NUM_TO_WORD[scaled]) {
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
  };
  const mult = multMap[level];
  const scaleNum = (n: number) => Math.max(2, Math.round(n * mult));

  let out = text;

  // Scale explicit stroke count ranges e.g. "(10–15)" or "between 4 and 10"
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

  // Scale "(four per buttcheek)"
  out = out.replace(
    /\((two|three|four|five|six|eight|\d+)(\s+per\s+buttcheek)\)/gi,
    (_m, numStr: string, rest: string) => {
      const n = parseCountToken(numStr);
      if (!n) return _m;
      return `(${formatScaledCount(numStr, scaleNum(n))}${rest})`;
    }
  );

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

  out = out.replace(impactRegex, (match, numStr: string, tail: string, offset: number) => {
    const before = out.slice(Math.max(0, offset - 18), offset).toLowerCase();
    if (/\b(?:between\s+every|every)\s+$/.test(before)) {
      return match;
    }
    const n = parseCountToken(numStr);
    if (!n) return match;
    return `${formatScaledCount(numStr, scaleNum(n))}${tail}`;
  });

  return out;
}

function applyStrokeCountScaling(
  text: string,
  analLevel: ScaleLevel,
  penLevel: ScaleLevel
): string {
  const analMultMap: Record<ScaleLevel, number> = {
    1: 0.55,
    2: 1,
    3: 1.45,
    4: 1.9,
  };
  const penMultMap: Record<ScaleLevel, number> = {
    1: 0.6,
    2: 1,
    3: 1.4,
    4: 1.8,
  };

  const countWordPattern =
    '(?:forty|thirty[- ]five|thirty|twenty[- ]five|twenty|fifteen|twelve|ten|nine|eight|\\d+)';
  const modPattern = '(?:[a-z0-9]+(?:-[a-z0-9]+)*,?\\s+){0,4}?';
  const strokeRegex = new RegExp(
    `(\\b${countWordPattern}\\b)(\\s+${modPattern}(?:anal\\s+thrusts?|anal\\s+strokes?|strokes?|thrusts?))\\b`,
    'gi'
  );

  return text.replace(strokeRegex, (match, numStr: string, tail: string, offset: number) => {
    const n = parseCountToken(numStr);
    if (!n || n < 8) return match;

    const contextWindow = text
      .slice(Math.max(0, offset - 100), Math.min(text.length, offset + match.length + 100))
      .toLowerCase();
    const isAnalContext =
      /\b(anus|anal|butt plug|glass wand|dildo|rim)\b/.test(contextWindow) ||
      /\banal\b/.test(tail.toLowerCase());

    const level = isAnalContext ? analLevel : penLevel;
    if (level === 2) return match;

    const mult = isAnalContext ? analMultMap[level] : penMultMap[level];
    const scaled = Math.max(6, Math.round(n * mult));
    return `${formatScaledCount(numStr, scaled)}${tail}`;
  });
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

  let text = rawPrompt;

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
    .replace(/\byour partner\b/g, recName)
    .replace(/\bThemselves\b/g, r.refl)
    .replace(/\bthemselves\b/g, r.refl)
    .replace(/\bboth of them\b/gi, '__BOTH_OF_THEM__')
    .replace(/\bbetween them\b/gi, '__BETWEEN_THEM__')
    .replace(/\beach of them\b/gi, '__EACH_OF_THEM__')
    .replace(/\bBoth of their\b/g, '__BOTH_OF_THEIR_CAP__')
    .replace(/\bboth of their\b/g, '__both_of_their__')
    .replace(/\bThey are\b/g, `${r.Sub} ${r.is}`)
    .replace(/\bthey are\b/g, `${r.sub} ${r.is}`)
    .replace(/\bThey['’]re\b/g, `${r.Sub} ${r.is}`)
    .replace(/\bthey['’]re\b/g, `${r.sub} ${r.is}`)
    .replace(/\bThey have\b/g, `${r.Sub} ${r.has}`)
    .replace(/\bthey have\b/g, `${r.sub} ${r.has}`)
    .replace(/\bThey don['’]t\b/g, `${r.Sub} ${r.does}n’t`)
    .replace(/\bthey don['’]t\b/g, `${r.sub} ${r.does}n’t`)
    .replace(/\bThey do\b/g, `${r.Sub} ${r.does}`)
    .replace(/\bthey do\b/g, `${r.sub} ${r.does}`)
    .replace(
      /\b(They|they)\s+(stay|hold|keep|sit|kneel|lie|stand|lean|arch|gasp|breathe|whisper|ask|count|tell|move|squirm|want|feel|cannot|can’t|can't|look|set|ride|climb|plant|wrap|rest|press|grip|close|open|get|lose|make|say|drop|pull|push|take|give|start|stop|freeze|wait|must|may|only)\b/g,
      (_m, subj: string, verb: string) => {
        const mappedSubj = subj === 'They' ? r.Sub : r.sub;
        if (recPronouns === 'they') return `${mappedSubj} ${verb}`;
        if (
          verb === 'cannot' ||
          verb === 'can’t' ||
          verb === "can't" ||
          verb === 'must' ||
          verb === 'may' ||
          verb === 'only'
        ) {
          return `${mappedSubj} ${verb}`;
        }
        if (verb === 'arch' || verb === 'push') return `${mappedSubj} ${verb}es`;
        return `${mappedSubj} ${verb}s`;
      }
    )
    .replace(/\bTheir\b/g, r.Pos)
    .replace(/\btheir\b/g, r.pos)
    .replace(/\bTheirs\b/g, r.poss)
    .replace(/\btheirs\b/g, r.poss)
    .replace(/\bThem\b/g, r.Obj)
    .replace(/\bthem\b/g, r.obj)
    .replace(/\bThey\b/g, r.Sub)
    .replace(/\bthey\b/g, r.sub)
    .replace(/__BOTH_OF_THEM__/g, 'both of them')
    .replace(/__BETWEEN_THEM__/g, 'between them')
    .replace(/__EACH_OF_THEM__/g, 'each of them')
    .replace(/__BOTH_OF_THEIR_CAP__/g, 'Both of their')
    .replace(/__both_of_their__/g, 'both of their');

  if (scales) {
    text = applyImpactStrikeScaling(text, scales.impactStrikes);
    text = applyStrokeCountScaling(
      text,
      scales.analPenetrationCount,
      scales.penetrativeThrustCount
    );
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

/**
 * Adapts a personalized card prompt to reflect active Scene Memory state —
 * specifically clarifying for impact spanking cards whether strikes go over
 * the fastened diaper or after pulling the diaper down to bare skin, and
 * instructing partners to untie limb restraints when a restrained turn ends.
 */
export function applySceneStateToPrompt(
  renderedPrompt: string,
  card: ActionCard,
  receiver: PartnerProfile,
  recState?: PartnerSceneState
): string {
  const recName = receiver.name.trim() || 'Partner B';
  const recPossessive = possessiveName(recName);
  const r = getPronounForms(getPartnerPronouns(receiver));
  const escapedName = escapeRegExp(recName);
  const escapedPoss = escapeRegExp(recPossessive);

  const recRestrained = Boolean(
    recState && (recState.wristsBound !== 'none' || recState.anklesBound)
  );
  const appendAutoUntieIfNeeded = (promptText: string): string => {
    if (
      !recRestrained ||
      card.sceneEffects?.clearsWrists ||
      card.sceneEffects?.clearsAnkles ||
      /\b(untie|unties|unclip|unclips)\b/i.test(promptText)
    ) {
      return promptText;
    }
    return `${promptText} Keep ${recName} restrained for this prompt, then untie ${r.obj} once finished.`;
  };

  const mode = getImpactDiaperMode(card, recState);
  if (mode) {
    let text = renderedPrompt;

    if (mode === 'over_diaper') {
      text = text
        .replace(
          new RegExp(`\\b(bare|clothed)\\s+(${escapedName}|${escapedPoss})`, 'gi'),
          (_m, _adj: string, target: string) => `diapered ${target}`
        )
        .replace(/\bover clothes\b/gi, `right over ${recPossessive} diaper`)
        .replace(/\bclothed buttcheeks\b/gi, 'diapered buttcheeks')
        .replace(/\bbare buttcheeks\b/gi, 'diapered buttcheeks')
        .replace(/\b(?:blushing|flushed|bare) skin\b/gi, 'the padded diaper')
        .replace(/\bdiapered diapered\b/gi, 'diapered');

      return appendAutoUntieIfNeeded(
        `${text} Keep ${recPossessive} diaper fastened on—deliver every strike squarely over the diaper padding.`
      );
    }

    text = text
      .replace(
        new RegExp(`\\b(bare|clothed)\\s+(${escapedName}|${escapedPoss})`, 'gi'),
        (_m, _adj: string, target: string) => target
      )
      .replace(/\bover clothes\b/gi, 'onto bare skin')
      .replace(/\bclothed buttcheeks\b/gi, 'bare buttcheeks');

    if (recState?.diaperOpen) {
      const refastenTail = recState?.onesieOn
        ? ' and snap the onesie back shut afterward.'
        : ' afterward.';
      return appendAutoUntieIfNeeded(
        `${text} Since ${recPossessive} diaper is already unfastened/open, deliver strikes directly onto bare skin, then pull it back up and refasten${refastenTail}`
      );
    }

    const extraPrep = [
      recState?.onesieOn ? `unsnap ${recPossessive} onesie crotch` : '',
      recState?.plasticPantsOn ? 'slide down the plastic pants' : '',
    ]
      .filter(Boolean)
      .join(' and ');
    const prepLead = extraPrep ? `${extraPrep}, then ` : '';
    const refastenTail = recState?.onesieOn
      ? ' and snap the onesie back shut afterward.'
      : ' afterward.';

    return appendAutoUntieIfNeeded(
      `${text} Pull ${recPossessive} diaper down first (${prepLead}unfasten the front tabs and slide it below ${r.pos} hips) so strikes land on bare skin, then pull it back up and refasten${refastenTail}`
    );
  }

  if (
    recState?.diapered &&
    !card.sceneEffects?.clearsDiaper &&
    (card.category === 'anal' || card.sceneEffects?.adaptsDiaperPullDown)
  ) {
    const cleaned = renderedPrompt.replace(
      new RegExp(`\\b(bare|clothed)\\s+(${escapedName}|${escapedPoss})`, 'gi'),
      (_m, _adj: string, target: string) => target
    );
    const wetWord = recState.diaperWet ? 'wet ' : '';
    const postRestore = [
      recState.plasticPantsOn ? 'plastic pants' : '',
      recState.onesieOn ? 'onesie' : '',
    ].filter(Boolean);
    const restoreSuffix =
      postRestore.length > 0
        ? ` and put ${recPossessive} ${postRestore.join(' and ')} back in place afterward.`
        : ' afterward.';

    if (recState.diaperOpen) {
      return appendAutoUntieIfNeeded(
        `${cleaned} Since ${recPossessive} ${wetWord}diaper is already unfastened/open, go straight ahead—then pull it back up and refasten it cleanly${restoreSuffix}`
      );
    }

    const extraLayers = [
      recState.onesieOn ? `unsnap ${recPossessive} onesie` : '',
      recState.plasticPantsOn ? 'slide off the plastic pants' : '',
    ]
      .filter(Boolean)
      .join(', ');
    const layerPrefix = extraLayers ? `${extraLayers} and ` : '';

    return appendAutoUntieIfNeeded(
      `${cleaned} Since ${recName} is wearing a ${wetWord}diaper, ${layerPrefix}unfasten and pull the diaper down first for full access, then pull it back up and refasten it cleanly${restoreSuffix}`
    );
  }

  if (
    recState?.diapered &&
    (recState.diaperWet || recState.diaperOpen) &&
    card.sceneEffects?.setsDiaper &&
    !card.sceneEffects?.clearsDiaper &&
    !/\b(remove|unfasten|take off).{0,30}diaper\b/i.test(renderedPrompt)
  ) {
    return appendAutoUntieIfNeeded(
      `Remove ${recPossessive} current ${
        recState.diaperWet ? 'wet ' : ''
      }diaper and wipe clean first, then ${renderedPrompt.charAt(0).toLowerCase()}${renderedPrompt.slice(1)}`
    );
  }

  return appendAutoUntieIfNeeded(renderedPrompt);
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
  | 'cloth_top'
  | 'cloth_bra'
  | 'cloth_bottom'
  | 'cloth_underwear'
  | 'cloth_socks'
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
  if (clothes.includes('cloth_socks')) {
    list.push({ key: 'cloth_socks', label: 'Wearing Socks / Stockings' });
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

  if (recState.clampsOn && !eff?.clearsClamps) {
    notes.push(`Keep gentle nipple clips on (check 2-minute comfort)`);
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
