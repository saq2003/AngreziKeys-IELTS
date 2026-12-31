export const AMOUNTS = [6, 12, 36, 50, 66, 'custom'] as const
export type Amount = (typeof AMOUNTS)[number]
export const SERVER_COST_PER_DAY = 0
