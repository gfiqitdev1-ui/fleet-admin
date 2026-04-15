import { callFn } from '../firebase';

export function setEconomyConfig(patch: Record<string, unknown>, reason: string) {
  return callFn('setEconomyConfig')({ patch, reason });
}
