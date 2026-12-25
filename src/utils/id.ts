/** Ids for things created on this device; unique enough for one person's browser. */
export const createId = (prefix: string) => `${prefix}-${Date.now()}`;
