import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { useAdminGuard } from '../../auth/useAdminGuard';
import { useMetrics, DailyMetrics } from '../../hooks/useMetrics';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  // "2026-04-15" → "Apr 15"
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function fmtMs(ms: number) {
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <p className="text-gray-500 text-xs uppercase tracking-wider">{label}</p>
      <p className="text-white text-2xl font-bold mt-1">{value}</p>
      {sub && <p className="text-gray-600 text-xs mt-0.5">{sub}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tooltip
// ─────────────────────────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: {
  active?:  boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?:   string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-950 border border-gray-700 rounded-xl px-4 py-3 shadow-lg">
      <p className="text-gray-400 text-xs mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} className="text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

type Range = 7 | 14 | 30 | 60 | 90;

export function ReportsOverview() {
  useAdminGuard();
  const [range, setRange] = useState<Range>(30);
  const { data, loading, error } = useMetrics(range);

  // Latest row for KPI cards
  const latest: DailyMetrics | undefined = data[data.length - 1];

  // Format dates for chart X-axis
  const chartData = data.map(d => ({
    ...d,
    dateLabel: fmtDate(d.date),
  }));

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-white text-2xl font-bold">Reports — Overview</h1>
          <p className="text-gray-500 text-sm mt-1">
            Aggregated by <code className="text-gray-400 text-xs">aggregateDailyMetrics</code> CF at 00:30 UTC.
          </p>
        </div>
        {/* Range picker */}
        <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1">
          {([7, 14, 30, 60, 90] as Range[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={[
                'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
                range === r ? 'bg-navy-700 text-white' : 'text-gray-500 hover:text-gray-300',
              ].join(' ')}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      {/* KPI cards */}
      {latest && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="DAU"       value={latest.dau.toLocaleString()}           sub={`as of ${fmtDate(latest.date)}`} />
          <StatCard label="WAU"       value={latest.wau.toLocaleString()}           />
          <StatCard label="MAU"       value={latest.mau.toLocaleString()}           />
          <StatCard label="Avg Session" value={fmtMs(latest.avgSessionMs)}          sub={`${latest.avgSessionsPerDAU?.toFixed(1) ?? '—'} sessions/DAU`} />
        </div>
      )}

      {loading && data.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-16">Loading metrics…</p>
      ) : data.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-10 text-center">
          <p className="text-gray-600 text-sm">No metrics yet.</p>
          <p className="text-gray-700 text-xs mt-1">
            The <code>aggregateDailyMetrics</code> CF runs nightly at 00:30 UTC.
            Data will appear after the first run.
          </p>
        </div>
      ) : (
        <>
          {/* DAU / WAU / MAU chart */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-white text-sm font-semibold mb-4">Active Users</h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#374151' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: 12, fontSize: 12, color: '#9ca3af' }}
                />
                <Line type="monotone" dataKey="dau"  name="DAU"  stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="wau"  name="WAU"  stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="mau"  name="MAU"  stroke="#6366f1" strokeWidth={2} dot={false} strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* New vs Returning */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-white text-sm font-semibold mb-4">New vs Returning Users (daily)</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#374151' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12, color: '#9ca3af' }} />
                <Bar dataKey="newUsers"       name="New"       fill="#10b981" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="returningUsers" name="Returning" fill="#3b82f6" stackId="a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sessions */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-white text-sm font-semibold mb-4">Total Sessions (daily)</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#374151' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="totalSessions" name="Sessions" fill="#f59e0b" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Raw data table — last 14 rows */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-800 bg-gray-950">
              <h2 className="text-white text-sm font-semibold">Raw Data (most recent {Math.min(14, data.length)} days)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-600 uppercase tracking-wider border-b border-gray-800">
                    <th className="text-left px-5 py-2">Date</th>
                    <th className="text-right px-3 py-2">DAU</th>
                    <th className="text-right px-3 py-2">WAU</th>
                    <th className="text-right px-3 py-2">MAU</th>
                    <th className="text-right px-3 py-2">New</th>
                    <th className="text-right px-3 py-2">Returning</th>
                    <th className="text-right px-5 py-2">Avg Session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {[...data].reverse().slice(0, 14).map(row => (
                    <tr key={row.date} className="text-gray-400 hover:bg-gray-800/40">
                      <td className="px-5 py-2 font-mono">{row.date}</td>
                      <td className="px-3 py-2 text-right text-white">{row.dau.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right">{row.wau.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right">{row.mau.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right text-emerald-500">{row.newUsers.toLocaleString()}</td>
                      <td className="px-3 py-2 text-right text-blue-400">{row.returningUsers.toLocaleString()}</td>
                      <td className="px-5 py-2 text-right">{fmtMs(row.avgSessionMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
