
// ─────────────────────────────────────────────────────────────────────────────
// DiffViewer — inline before/after diff for config changes
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  before: unknown;
  after:  unknown;
  label?: string;
}

export function DiffViewer({ before, after, label }: Props) {
  if (before === undefined && after === undefined) return null;

  return (
    <div className="space-y-2">
      {label && <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">{label}</p>}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-red-500 font-mono mb-1">− Before</p>
          <pre className="bg-red-950/30 border border-red-900/40 rounded-lg p-3 text-xs text-red-200 overflow-auto max-h-48">
            {JSON.stringify(before, null, 2)}
          </pre>
        </div>
        <div>
          <p className="text-xs text-green-500 font-mono mb-1">+ After</p>
          <pre className="bg-green-950/30 border border-green-900/40 rounded-lg p-3 text-xs text-green-200 overflow-auto max-h-48">
            {JSON.stringify(after, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
