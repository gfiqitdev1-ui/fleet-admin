import { callFn } from '../firebase';

export function advancePlayerLevel(uid: string, targetLevel: number, reason: string) {
  return callFn('advancePlayerLevel')({ uid, targetLevel, reason });
}

export function banPlayer(uid: string, reason: string) {
  return callFn('banPlayer')({ uid, reason });
}

export function unbanPlayer(uid: string, reason: string) {
  return callFn('unbanPlayer')({ uid, reason });
}

export function grantCurrency(uid: string, resources: Record<string, number>, reason: string) {
  return callFn('grantCurrency')({ uid, resources, reason });
}

export function resetPlayerLevel(uid: string, levelId: number, reason: string) {
  return callFn('resetPlayerLevel')({ uid, levelId, reason });
}

export function listInactivePlayers(thresholdDays: number, limit = 100) {
  return callFn<{ thresholdDays: number; limit: number }, {
    players: Array<{ uid: string; displayName: string | null; email: string | null; lastActiveAt: string | null; fcmToken: string | null }>;
    count: number;
    thresholdDays: number;
  }>('listInactivePlayers')({ thresholdDays, limit });
}

export function sendComebackBonus(
  uids: string[],
  bonus: Record<string, number>,
  message: string,
  reason: string,
) {
  return callFn('sendComebackBonus')({ uids, bonus, message, reason });
}
