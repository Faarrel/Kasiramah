import type { PointsRow } from '../types';

export const pointsEarned = (total: number, spendPerPoint: number) => (spendPerPoint > 0 ? Math.floor(total / spendPerPoint) : 0);
export const pointsBalance = (rows: Pick<PointsRow, 'delta'>[]) => rows.reduce((s, r) => s + r.delta, 0);
export const pointsValue = (points: number, pointValue: number) => points * pointValue;

/** Max points usable on a bill: limited by balance and by the amount due. */
export function maxRedeemable(balance: number, due: number, pointValue: number, minRedeem: number) {
  if (balance < minRedeem || pointValue <= 0) return 0;
  return Math.min(balance, Math.floor(due / pointValue));
}
