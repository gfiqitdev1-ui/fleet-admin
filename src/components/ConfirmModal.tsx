import React, { useId } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// ConfirmModal
//
// Required wrapper for every destructive admin action.
// Blocks confirm until the reason field has ≥ 10 chars.
//
// Usage:
//   const [open, setOpen] = useState(false);
//   <ConfirmModal
//     open={open}
//     title="Ban player"
//     description="This will disable the user's Firebase Auth account."
//     confirmLabel="Ban"
//     danger
//     onConfirm={async (reason) => { await banPlayer(uid, reason); }}
//     onClose={() => setOpen(false)}
//   />
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  open:         boolean;
  title:        string;
  description?: string;
  /** Label on the confirm button */
  confirmLabel?: string;
  /** Red confirm button styling */
  danger?:      boolean;
  /** Async handler — modal stays open with spinner until it resolves/rejects */
  onConfirm:    (reason: string) => Promise<void>;
  onClose:      () => void;
  children?:    React.ReactNode;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onClose,
  children,
}: Props) {
  const reasonId = useId();
  const [reason, setReason]   = React.useState('');
  const [busy,   setBusy]     = React.useState(false);
  const [error,  setError]    = React.useState<string | null>(null);

  const canConfirm = reason.trim().length >= 10;

  async function handleConfirm() {
    if (!canConfirm) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      setReason('');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setBusy(false);
    }
  }

  function handleClose() {
    if (busy) return;
    setReason('');
    setError(null);
    onClose();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-white font-bold text-lg">{title}</h2>

        {description && (
          <p className="text-gray-400 text-sm">{description}</p>
        )}

        {children && <div>{children}</div>}

        {error && (
          <div className="bg-red-950 border border-red-800 rounded-lg px-4 py-2 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Reason input — required */}
        <div className="space-y-1.5">
          <label
            htmlFor={reasonId}
            className="text-gray-400 text-xs uppercase tracking-wider font-medium"
          >
            Reason <span className="text-red-500">*</span>
            <span className="text-gray-600 ml-1 normal-case">(min 10 chars)</span>
          </label>
          <textarea
            id={reasonId}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={busy}
            rows={3}
            placeholder="Describe why this action is being taken…"
            className="w-full bg-gray-800 border border-gray-700 focus:border-navy-500 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-600 resize-none outline-none transition-colors disabled:opacity-50"
          />
          <p className="text-right text-xs text-gray-600">
            {reason.trim().length} / 10
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end pt-1">
          <button
            onClick={handleClose}
            disabled={busy}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!canConfirm || busy}
            className={[
              'px-5 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed',
              danger
                ? 'bg-red-700 hover:bg-red-600 text-white'
                : 'bg-navy-600 hover:bg-navy-500 text-white',
            ].join(' ')}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
