/** Follows the language chosen in the app; the server always renders English. */
export function dateLocale() {
  const language = typeof document === 'undefined' ? 'en' : document.documentElement.lang;
  if (language === 'fr') return 'fr-FR';
  if (language === 'ar') return 'ar-DZ';
  return 'en-US';
}

export function formatDate(dateIso: string) {
  return new Intl.DateTimeFormat(dateLocale(), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateIso));
}

export function formatShortDate(dateIso: string) {
  return new Intl.DateTimeFormat(dateLocale(), { month: 'short', day: 'numeric' }).format(new Date(dateIso));
}

export function formatDateTime(dateIso: string) {
  return new Intl.DateTimeFormat(dateLocale(), {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateIso));
}
