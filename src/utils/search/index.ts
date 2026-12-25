export interface SearchEntry {
  href: string;
  title: string;
  kind: string;
  /** Extra text that should match but is not shown. */
  keywords?: string;
}

const fold = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '');

/** Every typed word must appear somewhere; title matches rank above keyword matches. */
export function searchEntries(entries: SearchEntry[], query: string, limit = 8) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return entries.slice(0, limit);

  return entries
    .map((entry) => {
      const title = fold(entry.title);
      const all = `${title} ${fold(entry.keywords ?? '')} ${fold(entry.kind)}`;
      if (!words.every((word) => all.includes(word))) return null;
      const score = words.filter((word) => title.includes(word)).length * 2 + (title.startsWith(words[0]) ? 1 : 0);
      return { entry, score };
    })
    .filter((item) => item !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.entry);
}
