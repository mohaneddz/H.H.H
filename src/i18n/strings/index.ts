import type { Dictionary } from '@/i18n/dictionary';
import { appStrings } from '@/i18n/strings/app';
import { pageStrings } from '@/i18n/strings/pages';
import { toolStrings } from '@/i18n/strings/tools';

export const dictionaries: Dictionary = { ...pageStrings, ...appStrings, ...toolStrings };
