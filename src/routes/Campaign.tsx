import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAdminGuard } from '../auth/useAdminGuard';
import { RoleGate } from '../auth/RoleGate';
import { useCampaignConfig } from '../hooks/useCampaignConfig';
import { ConfirmModal } from '../components/ConfirmModal';
import { DiffViewer } from '../components/DiffViewer';
import { setCampaignConfig } from '../api/campaign';

interface FormValues {
  maxPlayableLevel:   number;
  shipBattleCapLevel: number;
  paywallLevel:       number;
}

export function Campaign() {
  useAdminGuard();
  const { data, loading, error } = useCampaignConfig();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);

  const { register, handleSubmit, formState: { isDirty, errors } } = useForm<FormValues>({
    values: data ? {
      maxPlayableLevel:   data.maxPlayableLevel,
      shipBattleCapLevel: data.shipBattleCapLevel,
      paywallLevel:       data.paywallLevel,
    } : { maxPlayableLevel: 75, shipBattleCapLevel: 75, paywallLevel: 5 },
  });

  function onSubmit(values: FormValues) {
    setPendingValues(values);
    setConfirmOpen(true);
  }

  async function handleConfirm(reason: string) {
    if (!pendingValues) return;
    await setCampaignConfig({
      maxPlayableLevel:   pendingValues.maxPlayableLevel,
      shipBattleCapLevel: pendingValues.shipBattleCapLevel,
      paywallLevel:       pendingValues.paywallLevel,
    }, reason);
    setConfirmOpen(false);
  }

  if (loading) return <p className="text-gray-500 text-sm">Loading…</p>;
  if (error)   return <p className="text-red-400 text-sm">{error}</p>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Campaign Config</h1>
        <p className="text-gray-500 text-sm mt-1">
          v{data?.version ?? 0} · last edited by {data?.updatedByEmail ?? '—'}
        </p>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Update Campaign Config"
        confirmLabel="Apply"
        onConfirm={handleConfirm}
        onClose={() => setConfirmOpen(false)}
      >
        <DiffViewer
          before={{
            maxPlayableLevel:   data?.maxPlayableLevel,
            shipBattleCapLevel: data?.shipBattleCapLevel,
            paywallLevel:       data?.paywallLevel,
          }}
          after={pendingValues}
        />
      </ConfirmModal>

      <RoleGate role="content" fallback={<p className="text-gray-500 text-sm">Read-only — your role cannot edit config.</p>}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <ConfigField
            label="Max Playable Level"
            description="Levels above this render as 'Coming Soon' and are non-tappable. Raise to unlock more of the campaign. (max 200)"
            min={1} max={200}
            error={errors.maxPlayableLevel?.message}
            {...register('maxPlayableLevel', { valueAsNumber: true, min: 1, max: 200 })}
          />
          <ConfigField
            label="Ship Battle Cap Level"
            description="Levels above this run without ship-battle mechanics (salvo-only). Set to 200 to allow ship battles everywhere. (max 200)"
            min={1} max={200}
            error={errors.shipBattleCapLevel?.message}
            {...register('shipBattleCapLevel', { valueAsNumber: true, min: 1, max: 200 })}
          />
          <ConfigField
            label="Paywall Level"
            description="First level that requires a purchase. Levels ≤ this value are free. PAYWALL_BYPASS flag overrides this. (max 50)"
            min={1} max={50}
            error={errors.paywallLevel?.message}
            {...register('paywallLevel', { valueAsNumber: true, min: 1, max: 50 })}
          />

          <button
            type="submit"
            disabled={!isDirty}
            className="px-6 py-2.5 bg-navy-600 hover:bg-navy-500 disabled:bg-gray-800 disabled:text-gray-600 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Review Changes
          </button>
        </form>
      </RoleGate>
    </div>
  );
}

const ConfigField = React.forwardRef<
  HTMLInputElement,
  { label: string; description: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>
>(({ label, description, min, max, error, ...props }, ref) => (
  <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3">
    <div>
      <label className="text-white text-sm font-medium">{label}</label>
      <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{description}</p>
    </div>
    <input
      ref={ref}
      type="number"
      min={min}
      max={max}
      className="bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm w-32 outline-none transition-colors"
      {...props}
    />
    {error && <p className="text-red-400 text-xs">{error}</p>}
  </div>
));
ConfigField.displayName = 'ConfigField';
