import type { Dictionary } from '@/i18n/dictionary';
import { appStrings } from '@/i18n/strings/app';
import { contentStrings } from '@/i18n/strings/content';
import { pageStrings } from '@/i18n/strings/pages';
import { resultStrings } from '@/i18n/strings/results';
import { toolStrings } from '@/i18n/strings/tools';

export const dictionaries: Dictionary = { ...contentStrings, ...resultStrings, ...pageStrings, ...appStrings, ...toolStrings };
