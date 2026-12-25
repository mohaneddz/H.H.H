'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  SAFETY_PLAN_EVENT,
  SAFETY_PLAN_STORAGE_KEY,
  parseSafetyPlan,
  readSafetyPlan,
  writeSafetyPlan,
  type SafetyPlanKey,
} from '@/utils/storage/safetyPlan';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(SAFETY_PLAN_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SAFETY_PLAN_EVENT, onChange);
  };
}

export function useSafetyPlan() {
  const raw = useSyncExternalStore(subscribe, () => window.localStorage.getItem(SAFETY_PLAN_STORAGE_KEY) ?? '', () => '');
  const plan = useMemo(() => parseSafetyPlan(raw), [raw]);

  const addItem = useCallback((key: SafetyPlanKey, text: string) => {
    const value = text.trim();
    const current = readSafetyPlan();
    if (!value || current[key].includes(value)) return;
    writeSafetyPlan({ ...current, [key]: [...current[key], value] });
  }, []);

  const removeItem = useCallback((key: SafetyPlanKey, value: string) => {
    const current = readSafetyPlan();
    writeSafetyPlan({ ...current, [key]: current[key].filter((item) => item !== value) });
  }, []);

  return { plan, addItem, removeItem };
}
