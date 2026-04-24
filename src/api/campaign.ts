import { callFn } from '../firebase';
import type { ParTurnsConfig } from '../hooks/useCampaignConfig';

interface CampaignPatch {
  maxPlayableLevel?:   number;
  shipBattleCapLevel?: number;
  paywallLevel?:       number;
  parTurns?:           ParTurnsConfig;
}

export function setCampaignConfig(patch: CampaignPatch, reason: string) {
  return callFn<{ patch: CampaignPatch; reason: string }, { success: boolean; version: number }>(
    'setCampaignConfig'
  )({ patch, reason });
}

export function rollbackConfig(config: 'featureFlags' | 'economy' | 'campaign', version: string, reason: string) {
  return callFn<{ config: string; version: string; reason: string }, { success: boolean }>(
    'rollbackConfig'
  )({ config, version, reason });
}
