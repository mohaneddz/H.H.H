import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { effectWords } from '@/components/tools/energyDrainFinderTool';
import { intensityWords as wheelIntensity } from '@/components/tools/emotionWheelTool';
import { crisisRegions } from '@/data/crisisResources';
import { breathingPatterns } from '@/utils/wellbeing/breathing';
import { checkInDimensions } from '@/utils/checkIns';
import { conflictFeelings, landedFeelings, repairMoves } from '@/utils/reflection/conflict';
import { bodyRegions, intensityWords, needs, tinySteps } from '@/utils/reflection/feelings';
import { cueOptions, rewardOptions, suggestRoutines } from '@/utils/reflection/habits';
import { thinkingTraps, zones } from '@/utils/reflection/overthinking';
import { scoreTestForDefinition, toResultSummaryFromBreakdown } from '@/utils/scoring';
import { safetyPlanSections } from '@/utils/storage/safetyPlan';
import { buildTestCatalog } from '@/utils/tests/catalog';
import { siteConfig } from '@/config/site';
import { collectionsData } from '@/data/collections';
import { learnData } from '@/data/learn';
import { reflectionTestsData } from '@/data/reflectionTests';
import { emotionFamilies, reflectionToolsData, valueOptions } from '@/data/reflectionTools';
import { testsData } from '@/data/tests';
import { dictionaries } from '@/i18n/strings';

/** Sentences passed straight to `tx`, `msg` or `<Tx>` anywhere in the app. */
function literalStrings() {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
    );
  const patterns = [/\b(?:tx|msg)\(\s*'((?:[^'\\]|\\.)+)'/g, /\b(?:tx|msg)\(\s*"((?:[^"\\]|\\.)+)"/g, /<Tx>([^<{}]+)<\/Tx>/g];

  return files('src')
    .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
    .flatMap((file) => {
      const source = readFileSync(file, 'utf8');
      return patterns.flatMap((pattern) => [...source.matchAll(pattern)].map((match) => match[1].replace(/\\'/g, "'")));
    });
}

/** Text written for this app that lives in data files. Published questionnaires stay in English on purpose. */
function contentStrings() {
  const originalIds = new Set(reflectionTestsData.map((test) => test.id));
  const strings: Array<string | undefined> = [];

  for (const test of testsData) {
    strings.push(test.title, test.description, test.category, test.depth, test.tone, test.status, test.licenseNote, ...test.tags);
    for (const band of test.scoring.cutoffBands ?? []) strings.push(band.label, band.description);
    for (const domain of test.scoring.domains ?? []) {
      strings.push(domain.label, domain.description, domain.tip);
      for (const band of domain.cutoffBands ?? []) strings.push(band.label);
    }
    for (const profile of test.scoring.profiles ?? []) strings.push(profile.label, profile.description);
    if (originalIds.has(test.id)) {
      for (const question of test.questions) {
        strings.push(question.prompt, question.helperText, question.placeholder);
        for (const choice of question.choices ?? []) strings.push(choice.label, choice.helperText);
      }
    }
  }

  for (const article of learnData) {
    strings.push(article.title, article.summary, article.topic);
    for (const section of article.sections) strings.push(section.heading, ...section.paragraphs, ...(section.steps ?? []));
  }
  for (const guide of collectionsData) strings.push(guide.title, guide.intro);
  for (const tool of reflectionToolsData) strings.push(tool.title, tool.description);
  for (const family of emotionFamilies) {
    strings.push(family.label);
    for (const feeling of family.feelings) strings.push(feeling.label, ...feeling.nuances);
  }
  strings.push(...valueOptions);

  return strings.filter((value): value is string => Boolean(value));
}

const missing = (strings: string[]) => [...new Set(strings)].filter((value) => /\p{L}{2}/u.test(value) && !dictionaries[value]);

describe('dictionary', () => {
  it('has French and Arabic for every interface sentence', () => {
    expect(missing(literalStrings())).toEqual([]);
  });

  it('has French and Arabic for every piece of app-written content', () => {
    expect(missing(contentStrings())).toEqual([]);
  });

  it('has French and Arabic for every label held in code', () => {
    const catalog = buildTestCatalog(testsData);
    const regions = crisisRegions.filter((region) => region.code !== 'fr');
    expect(
      missing([
        ...catalog.map((entry) => entry.title),
        ...regions.flatMap((region) => [region.label, region.short, ...region.resources.flatMap((item) => [item.label, item.detail])]),
        ...checkInDimensions.flatMap((item) => [item.label, item.low, item.high]),
        ...safetyPlanSections.flatMap((item) => [item.title, item.hint, item.placeholder]),
        ...breathingPatterns.flatMap((item) => [item.label, item.note]),
        ...bodyRegions.map((item) => item.label),
        ...intensityWords,
        ...needs,
        ...Object.values(tinySteps).flat(),
        ...zones.flatMap((item) => [item.label, item.hint]),
        ...thinkingTraps.flatMap((item) => [item.label, item.example]),
        ...cueOptions,
        ...rewardOptions,
        ...suggestRoutines([...rewardOptions]),
        ...conflictFeelings,
        ...landedFeelings,
        ...repairMoves,
        ...Object.values(effectWords),
        ...wheelIntensity,
        '7 days', '30 days', 'Year', 'all', 'quick', 'medium', 'deep', 'fun', 'serious', 'reflective', 'active', 'caution', 'licensed',
      ]),
    ).toEqual([]);
  });

  it('translates everything the scoring engine can say', () => {
    const said: string[] = [];
    for (const test of testsData.filter((item) => item.questions.length)) {
      // Lowest, highest and middle answers reach the different bands and crisis paths.
      for (const pick of [0, 0.5, 1]) {
        const answers = Object.fromEntries(
          test.questions.map((question) => [question.id, question.choices?.[Math.round(pick * (question.choices.length - 1))]?.value ?? null]),
        );
        const summary = toResultSummaryFromBreakdown(test, scoreTestForDefinition(test, answers), answers);
        const parts = summary.i18n!;
        said.push(...summary.nonMeaning);
        for (const part of [parts.pattern, ...parts.meaning, ...parts.strengths, ...parts.growthAreas]) {
          said.push(part.text);
          for (const [name, value] of Object.entries(part.values ?? {})) if (typeof value === 'string' && name !== 'names') said.push(value);
        }
      }
    }
    // Labels are sometimes embedded in lower case; match them back to their entry.
    const known = new Set(Object.keys(dictionaries).map((key) => key.toLowerCase()));
    expect(missing(said).filter((value) => !known.has(value.toLowerCase()))).toEqual([]);
  });

  it('has French and Arabic for every tab title and search description', () => {
    const files = readdirSync('src/app', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('page.tsx'));
    const fields = files.flatMap((file) =>
      [...readFileSync(join('src/app', file), 'utf8').matchAll(/pageMetadata\([^{]*\{([^}]*)\}/g)].flatMap((call) =>
        [...call[1].matchAll(/(?:title|description): '([^']+)'/g)].map((match) => match[1]),
      ),
    );
    expect(fields.length).toBeGreaterThan(15);
    expect(missing([...fields, siteConfig.title, siteConfig.description])).toEqual([]);
  });

  it('keeps the same placeholders in every language', () => {
    const holes = (text: string) => [...text.matchAll(/\{\w+\}/g)].map((match) => match[0]).sort();
    for (const [english, translations] of Object.entries(dictionaries)) {
      for (const translation of translations) {
        expect(translation.trim(), english).not.toBe('');
        expect(holes(translation), english).toEqual(holes(english));
      }
    }
  });
});
