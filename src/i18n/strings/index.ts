import type { Dictionary } from '@/i18n/dictionary';
import { appStrings } from '@/i18n/strings/app';
import { pageStrings } from '@/i18n/strings/pages';

export const dictionaries: Dictionary = { ...pageStrings, ...appStrings };
