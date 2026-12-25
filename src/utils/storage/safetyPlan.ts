export const safetyPlanSections = [
  { key: 'warningSigns', title: 'Warning signs', hint: 'Thoughts, moods or situations that tell you a hard stretch is starting.', placeholder: 'e.g. I stop answering messages' },
  { key: 'copingAlone', title: 'Things I can do on my own', hint: 'Ways to take your mind off it without needing anyone.', placeholder: 'e.g. walk around the block' },
  { key: 'distractions', title: 'People and places that distract me', hint: 'Company or settings that lift you out of your head.', placeholder: 'e.g. the café near home' },
  { key: 'peopleToAsk', title: 'People I can ask for help', hint: 'Names and numbers of people you trust.', placeholder: 'e.g. Sam, 0555 00 00 00' },
  { key: 'professionals', title: 'Professionals and services', hint: 'A doctor, therapist, clinic or crisis line.', placeholder: 'e.g. my GP, clinic address' },
  { key: 'saferSurroundings', title: 'Making my surroundings safer', hint: 'What to put out of reach, or hand to someone, during a crisis.', placeholder: 'e.g. give spare medication to a relative' },
  { key: 'reasons', title: 'What matters to me', hint: 'People, plans and things worth staying for.', placeholder: 'e.g. my sister’s wedding' },
] as const;

export type SafetyPlanKey = (typeof safetyPlanSections)[number]['key'];
export type SafetyPlan = Record<SafetyPlanKey, string[]>;

export const SAFETY_PLAN_STORAGE_KEY = 'happy-healthy-human.safety-plan.v1';
export const SAFETY_PLAN_EVENT = 'happy-healthy-human:safety-plan';

/** Reads anything (stored text or an imported file) into a well-formed plan. */
export function parseSafetyPlan(raw: unknown): SafetyPlan {
  let source: Record<string, unknown> = {};
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (value && typeof value === 'object') source = value as Record<string, unknown>;
  } catch {
    // Unreadable storage is treated as an empty plan.
  }

  return Object.fromEntries(
    safetyPlanSections.map(({ key }) => {
      const list = source[key];
      return [key, Array.isArray(list) ? list.filter((item): item is string => typeof item === 'string' && item.trim() !== '') : []];
    }),
  ) as SafetyPlan;
}

export function mergeSafetyPlans(current: SafetyPlan, incoming: SafetyPlan): SafetyPlan {
  return Object.fromEntries(
    safetyPlanSections.map(({ key }) => [key, [...new Set([...current[key], ...incoming[key]])]]),
  ) as SafetyPlan;
}

export function readSafetyPlan() {
  return parseSafetyPlan(typeof window === 'undefined' ? '' : window.localStorage.getItem(SAFETY_PLAN_STORAGE_KEY));
}

export function writeSafetyPlan(plan: SafetyPlan) {
  window.localStorage.setItem(SAFETY_PLAN_STORAGE_KEY, JSON.stringify(plan));
  window.dispatchEvent(new Event(SAFETY_PLAN_EVENT));
}

export function clearSafetyPlan() {
  window.localStorage.removeItem(SAFETY_PLAN_STORAGE_KEY);
  window.dispatchEvent(new Event(SAFETY_PLAN_EVENT));
}
