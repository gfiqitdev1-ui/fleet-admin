import { callFn } from '../firebase';

export function setFeatureFlag(key: string, value: boolean, reason: string) {
  return callFn<{ key: string; value: boolean; reason: string }, { success: boolean; version: number }>(
    'setFeatureFlag'
  )({ key, value, reason });
}
