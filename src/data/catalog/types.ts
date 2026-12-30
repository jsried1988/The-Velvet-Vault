import {
  ActionCard,
  CardTag,
  CategoryId,
  ComboRule,
  EquipId,
  IntensityTier,
  SceneEffects,
  SubThemeId,
} from '../../types/game';
import { inferMutualComfort, inferSubThemesFromCard } from '../comfort';
import {
  inferRequiredItemAlternatives,
  inferRequiredItemsFromPrompt,
  inferSceneEffects,
} from '../items';

export interface BlueprintConfig {
  titlePrefixes: string[];
  titleNouns: string[];
  openings: string[];
  actions: string[];
  tags: CardTag[];
  cost: number;
  durationSec: number;
  desireGain: number;
  climaxGain: number;
  coolDownDelta: number;
  comboRule?: ComboRule;
  requiredItems?: EquipId[];
  subThemes?: SubThemeId[];
  mutualComfort?: boolean;
  sceneEffects?: SceneEffects;
}

export interface FlagshipCardSeed {
  title: string;
  tags: CardTag[];
  cost: number;
  durationSec: number;
  prompt: string;
  desireGain: number;
  climaxGain: number;
  coolDownDelta: number;
  comboRule?: ComboRule;
  requiredItems?: EquipId[];
  subThemes?: SubThemeId[];
  mutualComfort?: boolean;
  sceneEffects?: SceneEffects;
}

export function buildCardsFromBlueprints(
  category: CategoryId,
  tier: IntensityTier,
  blueprints: BlueprintConfig[],
  flagships: FlagshipCardSeed[] = []
): ActionCard[] {
  const cards: ActionCard[] = [];
  let seq = 1;

  for (const flag of flagships) {
    const sceneEffects = inferSceneEffects({
      prompt: flag.prompt,
      category,
      tags: flag.tags,
      intensity: tier,
      explicit: flag.sceneEffects,
    });
    const reqSet = new Set<EquipId>(
      inferRequiredItemsFromPrompt(flag.prompt, flag.requiredItems)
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
      flag.prompt,
      reqItems
    );
    cards.push({
      id: `${category}_t${tier}_f${seq}`,
      title: flag.title,
      category,
      intensity: tier,
      tags: flag.tags,
      cost: flag.cost,
      durationSec: flag.durationSec,
      prompt: flag.prompt,
      desireGain: flag.desireGain,
      climaxGain: flag.climaxGain,
      coolDownDelta: flag.coolDownDelta,
      comboRule: flag.comboRule,
      requiredItems: reqItems,
      ...(requiredItemAlternatives ? { requiredItemAlternatives } : {}),
      subThemes: inferSubThemesFromCard({
        category,
        prompt: flag.prompt,
        tags: flag.tags,
        requiredItems: reqItems,
        explicit: flag.subThemes,
      }),
      mutualComfort:
        flag.mutualComfort ??
        inferMutualComfort({ category, prompt: flag.prompt }),
      sceneEffects,
    });
    seq += 1;
  }

  for (let bIdx = 0; bIdx < blueprints.length; bIdx++) {
    const bp = blueprints[bIdx];
    const openLen = bp.openings.length;
    const actLen = bp.actions.length;
    let bpSeq = 1;

    for (let i = 0; i < openLen; i++) {
      for (let j = 0; j < actLen; j++) {
        const prefix = bp.titlePrefixes[i % bp.titlePrefixes.length];
        const noun = bp.titleNouns[j % bp.titleNouns.length];
        const title = `${prefix} ${noun}`;
        const prompt = `${bp.openings[i]} ${bp.actions[j]}`;

        const costOffset = (i + j) % 2 === 0 ? 0 : 1;
        const durationOffset = ((i + j) % 3) * 15;
        const sceneEffects = inferSceneEffects({
          prompt,
          category,
          tags: bp.tags,
          intensity: tier,
          explicit: bp.sceneEffects,
        });
        const reqSet = new Set<EquipId>(
          inferRequiredItemsFromPrompt(prompt, bp.requiredItems)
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
          prompt,
          reqItems
        );

        const explicitDurationSec = /\bfor three (?:full )?minutes\b/i.test(prompt)
          ? 180
          : /\bfor two (?:full )?minutes\b/i.test(prompt)
          ? 120
          : /\bfor one (?:full )?minute\b/i.test(prompt)
          ? 60
          : null;

        cards.push({
          id: `${category}_t${tier}_b${bIdx + 1}_${bpSeq}`,
          title,
          category,
          intensity: tier,
          tags: bp.tags,
          cost: Math.max(1, bp.cost + (tier >= 2 ? costOffset : 0)),
          durationSec: explicitDurationSec ?? bp.durationSec + durationOffset,
          prompt,
          desireGain: bp.desireGain + (j % 2),
          climaxGain: bp.climaxGain + (i % 2),
          coolDownDelta: bp.coolDownDelta,
          comboRule: bp.comboRule,
          requiredItems: reqItems,
          ...(requiredItemAlternatives ? { requiredItemAlternatives } : {}),
          subThemes: inferSubThemesFromCard({
            category,
            prompt,
            tags: bp.tags,
            requiredItems: reqItems,
            explicit: bp.subThemes,
          }),
          mutualComfort:
            bp.mutualComfort ?? inferMutualComfort({ category, prompt }),
          sceneEffects,
        });

        bpSeq += 1;
      }
    }
  }

  return cards;
}
