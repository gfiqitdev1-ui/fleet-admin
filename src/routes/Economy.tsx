import { useState } from 'react';
import { useAdminGuard } from '../auth/useAdminGuard';
import { RoleGate } from '../auth/RoleGate';
import { useEconomyConfig } from '../hooks/useEconomyConfig';
import { ConfirmModal } from '../components/ConfirmModal';
import { DiffViewer } from '../components/DiffViewer';
import { setEconomyConfig } from '../api/economy';

// ─────────────────────────────────────────────────────────────────────────────
// Bundled defaults (mirrors constants.ts so the form works on first deploy)
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_SHIP_COSTS: Record<string, number> = {
  PATROL_BOAT:   0,
  CORVETTE:      500,
  FRIGATE:       1500,
  DESTROYER:     3500,
  CRUISER:       8000,
  BATTLECRUISER: 15000,
  AMPHIBIOUS:    30000,
  SUBMARINE:     5000,
  CARRIER:       100000,
};

interface ExchangeRate { from: string; to: string; rate: number }
const DEFAULT_EXCHANGE_RATES: ExchangeRate[] = [
  { from: 'ST',  to: 'CM',  rate: 0.02  },
  { from: 'CM',  to: 'ST',  rate: 100   },
  { from: 'ST',  to: 'NXP', rate: 0.2   },
  { from: 'NXP', to: 'ST',  rate: 3     },
  { from: 'ST',  to: 'RP',  rate: 0.1   },
  { from: 'NXP', to: 'RP',  rate: 0.05  },
  { from: 'CM',  to: 'RP',  rate: 8     },
  { from: 'RP',  to: 'ST',  rate: 8     },
  { from: 'ST',  to: 'IC',  rate: 0.04  },
  { from: 'NXP', to: 'IC',  rate: 0.025 },
  { from: 'IC',  to: 'RP',  rate: 0.2   },
  { from: 'IC',  to: 'CM',  rate: 0.1   },
];

interface CurrencyBundle { st: number; cm: number; nxp: number; rp: number }
const DEFAULT_DAILY_BONUSES: Record<string, CurrencyBundle> = {
  LOGIN:            { st: 100, cm: 0, nxp: 20,  rp: 10 },
  DAILY_CHALLENGE:  { st: 200, cm: 2, nxp: 50,  rp: 25 },
  HARD_FIRST_3STAR: { st: 200, cm: 0, nxp: 0,   rp: 0  },
};
const DEFAULT_WEEKLY_BONUS: CurrencyBundle = { st: 500, cm: 5, nxp: 100, rp: 50 };

interface ResourceFormulas {
  ST_SCORE_DIVISOR:      number;
  ST_EASY_MULT:          number;
  ST_MEDIUM_MULT:        number;
  ST_HARD_MULT:          number;
  ST_STAR1_BONUS:        number;
  ST_STAR2_BONUS:        number;
  ST_STAR3_BONUS:        number;
  NXP_XP_MULTIPLIER:     number;
  REPLAY_ST_MULTIPLIER:  number;
  REPLAY_NXP_MULTIPLIER: number;
  REPLAY_RP_MULTIPLIER:  number;
}
const DEFAULT_FORMULAS: ResourceFormulas = {
  ST_SCORE_DIVISOR:      20,
  ST_EASY_MULT:          1.0,
  ST_MEDIUM_MULT:        1.5,
  ST_HARD_MULT:          2.0,
  ST_STAR1_BONUS:        1.0,
  ST_STAR2_BONUS:        1.25,
  ST_STAR3_BONUS:        1.5,
  NXP_XP_MULTIPLIER:     2,
  REPLAY_ST_MULTIPLIER:  0.5,
  REPLAY_NXP_MULTIPLIER: 0.25,
  REPLAY_RP_MULTIPLIER:  0.5,
};

// ─────────────────────────────────────────────────────────────────────────────
// Tabs
// ─────────────────────────────────────────────────────────────────────────────

type Tab = 'shipCosts' | 'exchangeRates' | 'dailyBonuses' | 'formulas';

const TABS: { id: Tab; label: string }[] = [
  { id: 'shipCosts',     label: 'Ship Costs'     },
  { id: 'exchangeRates', label: 'Exchange Rates'  },
  { id: 'dailyBonuses',  label: 'Daily Bonuses'   },
  { id: 'formulas',      label: 'Reward Formulas' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Main Economy page
// ─────────────────────────────────────────────────────────────────────────────

export function Economy() {
  useAdminGuard();
  const { data, loading, error } = useEconomyConfig();

  const [activeTab,     setActiveTab]     = useState<Tab>('shipCosts');
  const [confirmOpen,   setConfirmOpen]   = useState(false);
  const [pendingBefore, setPendingBefore] = useState<Record<string, unknown> | null>(null);
  const [pendingAfter,  setPendingAfter]  = useState<Record<string, unknown> | null>(null);
  const [saveError,     setSaveError]     = useState<string | null>(null);

  const [shipCosts,    setShipCosts]    = useState<Record<string, number>>(
    (data?.shipCosts    as Record<string, number>    | undefined) ?? DEFAULT_SHIP_COSTS
  );
  const [exRates,      setExRates]      = useState<ExchangeRate[]>(
    (data?.exchangeRates as ExchangeRate[]           | undefined) ?? DEFAULT_EXCHANGE_RATES
  );
  const [dailyBonuses, setDailyBonuses] = useState<Record<string, CurrencyBundle>>(
    (data?.dailyBonuses  as Record<string, CurrencyBundle> | undefined) ?? DEFAULT_DAILY_BONUSES
  );
  const [weeklyBonus,  setWeeklyBonus]  = useState<CurrencyBundle>(
    (data?.weeklyBonus   as CurrencyBundle           | undefined) ?? DEFAULT_WEEKLY_BONUS
  );
  const [formulas,     setFormulas]     = useState<ResourceFormulas>(
    (data?.resourceFormulas as ResourceFormulas      | undefined) ?? DEFAULT_FORMULAS
  );

  function requestSave(before: Record<string, unknown>, after: Record<string, unknown>) {
    setPendingBefore(before);
    setPendingAfter(after);
    setSaveError(null);
    setConfirmOpen(true);
  }

  async function handleConfirm(reason: string) {
    if (!pendingAfter) return;
    try {
      await setEconomyConfig(pendingAfter, reason);
      setConfirmOpen(false);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Save failed');
      setConfirmOpen(false);
    }
  }

  if (loading) return <p className="text-gray-500 text-sm">Loading…</p>;
  if (error)   return <p className="text-red-400 text-sm">{error}</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Economy Config</h1>
        <p className="text-gray-500 text-sm mt-1">
          v{data?.version ?? 0} · last edited by {data?.updatedByEmail ?? '—'}
        </p>
      </div>

      {saveError && (
        <div className="bg-red-950 border border-red-800 rounded-xl px-4 py-3 text-red-300 text-sm">
          {saveError}
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Update Economy Config"
        confirmLabel="Apply"
        onConfirm={handleConfirm}
        onClose={() => setConfirmOpen(false)}
      >
        <DiffViewer before={pendingBefore} after={pendingAfter} />
      </ConfirmModal>

      {/* Tab bar */}
      <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={[
              'flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors',
              activeTab === t.id
                ? 'bg-navy-700 text-white'
                : 'text-gray-500 hover:text-gray-300',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      <RoleGate
        role="content"
        fallback={<p className="text-gray-500 text-sm">Read-only — your role cannot edit config.</p>}
      >
        {activeTab === 'shipCosts' && (
          <ShipCostsTab
            costs={shipCosts}
            onChange={setShipCosts}
            onSave={after => requestSave(
              { shipCosts: (data?.shipCosts   ?? DEFAULT_SHIP_COSTS) as Record<string, unknown> },
              { shipCosts: after              as Record<string, unknown> }
            )}
          />
        )}
        {activeTab === 'exchangeRates' && (
          <ExchangeRatesTab
            rates={exRates}
            onChange={setExRates}
            onSave={after => requestSave(
              { exchangeRates: (data?.exchangeRates ?? DEFAULT_EXCHANGE_RATES) as unknown as Record<string, unknown> },
              { exchangeRates: after                                            as unknown as Record<string, unknown> }
            )}
          />
        )}
        {activeTab === 'dailyBonuses' && (
          <DailyBonusesTab
            bonuses={dailyBonuses}
            weeklyBonus={weeklyBonus}
            onChangeBonuses={setDailyBonuses}
            onChangeWeekly={setWeeklyBonus}
            onSave={after => requestSave(
              {
                dailyBonuses: (data?.dailyBonuses ?? DEFAULT_DAILY_BONUSES) as Record<string, unknown>,
                weeklyBonus:  (data?.weeklyBonus  ?? DEFAULT_WEEKLY_BONUS)  as Record<string, unknown>,
              },
              after as Record<string, unknown>
            )}
          />
        )}
        {activeTab === 'formulas' && (
          <FormulasTab
            formulas={formulas}
            onChange={setFormulas}
            onSave={after => requestSave(
              { resourceFormulas: (data?.resourceFormulas ?? DEFAULT_FORMULAS) as unknown as Record<string, unknown> },
              { resourceFormulas: after                                         as unknown as Record<string, unknown> }
            )}
          />
        )}
      </RoleGate>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab: Ship Costs
// ─────────────────────────────────────────────────────────────────────────────

function ShipCostsTab({
  costs,
  onChange,
  onSave,
}: {
  costs:    Record<string, number>;
  onChange: (c: Record<string, number>) => void;
  onSave:   (after: Record<string, number>) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-gray-500 text-xs">
        Steel Tonnage cost to start construction. Set to 0 for free (starter ship).
      </p>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-800 bg-gray-950">
              <th className="text-left px-5 py-2">Ship Class</th>
              <th className="text-right px-5 py-2 w-40">ST Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {Object.keys(DEFAULT_SHIP_COSTS).map(id => (
              <tr key={id}>
                <td className="px-5 py-3 text-gray-300 font-mono text-xs">{id}</td>
                <td className="px-5 py-3 text-right">
                  <input
                    type="number"
                    min={0}
                    max={999999}
                    value={costs[id] ?? 0}
                    onChange={e => onChange({ ...costs, [id]: Number(e.target.value) })}
                    className="bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-1.5 text-white text-sm w-32 text-right outline-none transition-colors"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={() => onSave(costs)}
        className="px-6 py-2.5 bg-navy-600 hover:bg-navy-500 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        Review Changes
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab: Exchange Rates
// ─────────────────────────────────────────────────────────────────────────────

function ExchangeRatesTab({
  rates,
  onChange,
  onSave,
}: {
  rates:    ExchangeRate[];
  onChange: (r: ExchangeRate[]) => void;
  onSave:   (after: ExchangeRate[]) => void;
}) {
  function setRate(idx: number, val: number) {
    const next = [...rates];
    next[idx] = { ...next[idx], rate: val };
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <p className="text-gray-500 text-xs">
        Rate: 1 unit of FROM produces rate units of TO.
        Example: ST{'\u2192'}CM at 0.02 means 50 ST = 1 CM.
      </p>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-800 bg-gray-950">
              <th className="text-left px-5 py-2">From</th>
              <th className="text-left px-5 py-2">To</th>
              <th className="text-right px-5 py-2 w-48">Rate (per 1 FROM)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {rates.map((r, idx) => (
              <tr key={`${r.from}-${r.to}`}>
                <td className="px-5 py-3">
                  <span className="bg-gray-800 text-navy-300 text-xs font-mono px-2 py-0.5 rounded">{r.from}</span>
                </td>
                <td className="px-5 py-3">
                  <span className="bg-gray-800 text-emerald-400 text-xs font-mono px-2 py-0.5 rounded">{r.to}</span>
                </td>
                <td className="px-5 py-3 text-right">
                  <input
                    type="number"
                    min={0}
                    step={0.001}
                    value={r.rate}
                    onChange={e => setRate(idx, Number(e.target.value))}
                    className="bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-1.5 text-white text-sm w-32 text-right outline-none transition-colors"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={() => onSave(rates)}
        className="px-6 py-2.5 bg-navy-600 hover:bg-navy-500 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        Review Changes
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab: Daily / Weekly Bonuses
// ─────────────────────────────────────────────────────────────────────────────

function DailyBonusesTab({
  bonuses,
  weeklyBonus,
  onChangeBonuses,
  onChangeWeekly,
  onSave,
}: {
  bonuses:         Record<string, CurrencyBundle>;
  weeklyBonus:     CurrencyBundle;
  onChangeBonuses: (b: Record<string, CurrencyBundle>) => void;
  onChangeWeekly:  (w: CurrencyBundle) => void;
  onSave:          (after: { dailyBonuses: Record<string, CurrencyBundle>; weeklyBonus: CurrencyBundle }) => void;
}) {
  const currencies: (keyof CurrencyBundle)[] = ['st', 'cm', 'nxp', 'rp'];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-white text-sm font-semibold">Daily Events</h3>
        {Object.keys(DEFAULT_DAILY_BONUSES).map(key => (
          <BundleRow
            key={key}
            label={key}
            bundle={bonuses[key] ?? DEFAULT_DAILY_BONUSES[key]}
            currencies={currencies}
            onChange={(c, v) => onChangeBonuses({ ...bonuses, [key]: { ...bonuses[key], [c]: v } })}
          />
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="text-white text-sm font-semibold">Weekly Bonus (3-star 5+ levels/week)</h3>
        <BundleRow
          label="WEEKLY"
          bundle={weeklyBonus}
          currencies={currencies}
          onChange={(c, v) => onChangeWeekly({ ...weeklyBonus, [c]: v })}
        />
      </div>

      <button
        onClick={() => onSave({ dailyBonuses: bonuses, weeklyBonus })}
        className="px-6 py-2.5 bg-navy-600 hover:bg-navy-500 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        Review Changes
      </button>
    </div>
  );
}

function BundleRow({
  label,
  bundle,
  currencies,
  onChange,
}: {
  label:      string;
  bundle:     CurrencyBundle;
  currencies: (keyof CurrencyBundle)[];
  onChange:   (c: keyof CurrencyBundle, v: number) => void;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <p className="text-gray-400 text-xs font-mono mb-3">{label}</p>
      <div className="grid grid-cols-4 gap-3">
        {currencies.map(c => (
          <div key={c}>
            <label className="text-gray-600 text-xs uppercase mb-1 block">{c.toUpperCase()}</label>
            <input
              type="number"
              min={0}
              value={bundle[c]}
              onChange={e => onChange(c, Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-1.5 text-white text-sm outline-none transition-colors"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab: Resource Formulas
// ─────────────────────────────────────────────────────────────────────────────

const FORMULA_FIELDS: { key: keyof ResourceFormulas; label: string; description: string; step: number }[] = [
  { key: 'ST_SCORE_DIVISOR',      label: 'ST Score Divisor',    description: 'ST = floor(score ÷ divisor) × mults. Lower = more ST per match.',    step: 1    },
  { key: 'ST_EASY_MULT',          label: 'ST Easy Mult',         description: 'Difficulty multiplier applied on Easy.',                              step: 0.1  },
  { key: 'ST_MEDIUM_MULT',        label: 'ST Medium Mult',       description: 'Difficulty multiplier applied on Medium.',                            step: 0.1  },
  { key: 'ST_HARD_MULT',          label: 'ST Hard Mult',         description: 'Difficulty multiplier applied on Hard.',                              step: 0.1  },
  { key: 'ST_STAR1_BONUS',        label: '1-Star Bonus',         description: 'Applied after difficulty mult. 1.0 = no bonus.',                     step: 0.05 },
  { key: 'ST_STAR2_BONUS',        label: '2-Star Bonus',         description: '2-star completion bonus multiplier.',                                 step: 0.05 },
  { key: 'ST_STAR3_BONUS',        label: '3-Star Bonus',         description: '3-star completion bonus multiplier.',                                 step: 0.05 },
  { key: 'NXP_XP_MULTIPLIER',     label: 'NXP XP Multiplier',   description: 'NXP = level.rewards.xp × this value.',                               step: 0.5  },
  { key: 'REPLAY_ST_MULTIPLIER',  label: 'Replay ST %',          description: 'ST on replay vs first-clear (0.5 = 50%).',                           step: 0.05 },
  { key: 'REPLAY_NXP_MULTIPLIER', label: 'Replay NXP %',         description: 'NXP on replay vs first-clear.',                                      step: 0.05 },
  { key: 'REPLAY_RP_MULTIPLIER',  label: 'Replay RP %',          description: 'RP on replay vs first-clear.',                                       step: 0.05 },
];

function FormulasTab({
  formulas,
  onChange,
  onSave,
}: {
  formulas: ResourceFormulas;
  onChange: (f: ResourceFormulas) => void;
  onSave:   (after: ResourceFormulas) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {FORMULA_FIELDS.map(f => (
          <div key={f.key} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium">{f.label}</p>
              <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{f.description}</p>
            </div>
            <input
              type="number"
              min={0}
              step={f.step}
              value={formulas[f.key]}
              onChange={e => onChange({ ...formulas, [f.key]: Number(e.target.value) })}
              className="bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm w-28 text-right outline-none transition-colors shrink-0"
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => onSave(formulas)}
        className="px-6 py-2.5 bg-navy-600 hover:bg-navy-500 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        Review Changes
      </button>
    </div>
  );
}
