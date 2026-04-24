import React, { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { useAdminGuard } from '../auth/useAdminGuard';
import { RoleGate } from '../auth/RoleGate';
import { useCampaignConfig, PAR_TURNS_DEFAULTS } from '../hooks/useCampaignConfig';
import { ConfirmModal } from '../components/ConfirmModal';
import { DiffViewer } from '../components/DiffViewer';
import { setCampaignConfig } from '../api/campaign';

const TIER_LABELS = ['L1–10', 'L11–20', 'L21–30', 'L31–40', 'L41–50'];
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

interface FormValues {
  maxPlayableLevel:   number;
  shipBattleCapLevel: number;
  paywallLevel:       number;
  parTurns: {
    easy:   number[];
    medium: number[];
    hard:   number[];
  };
}

export function Campaign() {
  useAdminGuard();
  const { data, loading, error } = useCampaignConfig();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);

  const { register, handleSubmit, control, formState: { isDirty, errors } } = useForm<FormValues>({
    values: data ? {
      maxPlayableLevel:   data.maxPlayableLevel,
      shipBattleCapLevel: data.shipBattleCapLevel,
      paywallLevel:       data.paywallLevel,
      parTurns:           data.parTurns,
    } : {
      maxPlayableLevel:   75,
      shipBattleCapLevel: 75,
      paywallLevel:       5,
      parTurns:           PAR_TURNS_DEFAULTS,
    },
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
      parTurns: {
        easy:   pendingValues.parTurns.easy.map(Number),
        medium: pendingValues.parTurns.medium.map(Number),
        hard:   pendingValues.parTurns.hard.map(Number),
      },
    }, reason);
    setConfirmOpen(false);
  }

  if (loading) return <p className="text-gray-500 text-sm">Loading…</p>;
  if (error)   return <p className="text-red-400 text-sm">{error}</p>;

  return (
    <div className="max-w-3xl space-y-6">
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
            parTurns:           data?.parTurns,
          }}
          after={pendingValues}
        />
      </ConfirmModal>

      <RoleGate role="content" fallback={<p className="text-gray-500 text-sm">Read-only — your role cannot edit config.</p>}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* ── Standard fields ─────────────────────────────────────────── */}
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

          {/* ── Par Turns ────────────────────────────────────────────────── */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
            <div>
              <label className="text-white text-sm font-medium">Par Turns</label>
              <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                Maximum turns before mission fails (plus difficulty grace turns: Easy +3, Medium +1, Hard +0).
                Each column is a 10-level tier.
              </p>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left text-gray-500 font-medium pb-2 pr-4 w-20">Difficulty</th>
                    {TIER_LABELS.map(t => (
                      <th key={t} className="text-center text-gray-500 font-medium pb-2 px-2">{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="space-y-2">
                  {DIFFICULTIES.map((diff) => (
                    <tr key={diff}>
                      <td className="pr-4 py-1.5">
                        <span className={`text-xs font-semibold uppercase tracking-wide ${
                          diff === 'easy'   ? 'text-green-400'  :
                          diff === 'medium' ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {diff}
                        </span>
                      </td>
                      {[0, 1, 2, 3, 4].map((tierIdx) => (
                        <td key={tierIdx} className="px-2 py-1.5 text-center">
                          <Controller
                            control={control}
                            name={`parTurns.${diff}.${tierIdx}` as `parTurns.easy.${number}`}
                            rules={{ required: true, min: 1, max: 200 }}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="number"
                                min={1}
                                max={200}
                                onChange={e => field.onChange(parseInt(e.target.value, 10) || 1)}
                                className="bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-2 py-1.5 text-white text-sm w-16 text-center outline-none transition-colors"
                              />
                            )}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-gray-600 text-xs">
              Defaults: Easy [8,10,12,14,16] · Medium [9,11,13,15,18] · Hard [10,13,16,20,25]
            </p>
          </div>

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
