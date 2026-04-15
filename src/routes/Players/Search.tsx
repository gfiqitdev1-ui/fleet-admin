import { useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { useAdminGuard } from '../../auth/useAdminGuard';
import { RoleGate } from '../../auth/RoleGate';
import { ConfirmModal } from '../../components/ConfirmModal';
import { db } from '../../firebase';
import { advancePlayerLevel, banPlayer, unbanPlayer, grantCurrency, resetPlayerLevel } from '../../api/players';

interface PlayerDoc {
  uid:                string;
  displayName?:       string;
  email?:             string;
  currentLevel?:      number;
  maxUnlockedLevel?:  number;
  totalScore?:        number;
  banned?:            boolean;
  bannedReason?:      string;
  createdAt?:         unknown;
  lastActiveAt?:      unknown;
}

type PlayerOp = 'advance' | 'ban' | 'unban' | 'grant' | 'resetLevel';

export function PlayersSearch() {
  useAdminGuard();

  const [query_,    setQuery]    = useState('');
  const [player,    setPlayer]   = useState<PlayerDoc | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchErr, setSearchErr] = useState<string | null>(null);

  const [activeOp,     setActiveOp]     = useState<PlayerOp | null>(null);
  const [advanceLevel, setAdvanceLevel] = useState(1);
  const [resetLevelId, setResetLevelId] = useState(1);
  const [grantRes,     setGrantRes]     = useState<Record<string, number>>({});

  async function handleSearch() {
    if (!query_.trim()) return;
    setSearching(true);
    setSearchErr(null);
    setPlayer(null);
    try {
      // Try direct UID lookup first
      const directSnap = await getDoc(doc(db, 'users', query_.trim()));
      if (directSnap.exists()) {
        setPlayer({ uid: directSnap.id, ...(directSnap.data() as Omit<PlayerDoc, 'uid'>) });
        return;
      }
      // Fall back to email query
      const emailQuery = query(collection(db, 'users'), where('email', '==', query_.trim()));
      const snap = await getDocs(emailQuery);
      if (!snap.empty) {
        const d = snap.docs[0];
        setPlayer({ uid: d.id, ...(d.data() as Omit<PlayerDoc, 'uid'>) });
      } else {
        setSearchErr('No player found with that UID or email.');
      }
    } catch (err: unknown) {
      setSearchErr(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setSearching(false);
    }
  }

  async function handleOp(reason: string) {
    if (!player || !activeOp) return;
    switch (activeOp) {
      case 'advance':
        await advancePlayerLevel(player.uid, advanceLevel, reason);
        setPlayer(p => p ? { ...p, maxUnlockedLevel: advanceLevel } : p);
        break;
      case 'ban':
        await banPlayer(player.uid, reason);
        setPlayer(p => p ? { ...p, banned: true, bannedReason: reason } : p);
        break;
      case 'unban':
        await unbanPlayer(player.uid, reason);
        setPlayer(p => p ? { ...p, banned: false, bannedReason: undefined } : p);
        break;
      case 'grant':
        await grantCurrency(player.uid, grantRes, reason);
        break;
      case 'resetLevel':
        await resetPlayerLevel(player.uid, resetLevelId, reason);
        break;
    }
    setActiveOp(null);
  }

  const opTitle: Record<PlayerOp, string> = {
    advance:    `Advance to Level ${advanceLevel}`,
    ban:        'Ban Player',
    unban:      'Unban Player',
    grant:      'Grant Currency',
    resetLevel: `Reset Level ${resetLevelId} Progress`,
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-white text-2xl font-bold">Player Search</h1>
        <p className="text-gray-500 text-sm mt-1">Search by UID or email address.</p>
      </div>

      {/* Search bar */}
      <div className="flex gap-3">
        <input
          value={query_}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="Firebase UID or email…"
          className="flex-1 bg-gray-900 border border-gray-700 focus:border-navy-500 rounded-xl px-4 py-2.5 text-white text-sm outline-none transition-colors"
        />
        <button
          onClick={handleSearch}
          disabled={searching || !query_.trim()}
          className="px-5 py-2.5 bg-navy-600 hover:bg-navy-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          {searching ? 'Searching…' : 'Search'}
        </button>
      </div>

      {searchErr && <p className="text-red-400 text-sm">{searchErr}</p>}

      {/* Player card */}
      {player && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
          {/* Profile */}
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white font-semibold text-lg">
                {player.displayName ?? '(no name)'}
              </p>
              <p className="text-gray-500 text-sm">{player.email ?? '—'}</p>
              <p className="text-gray-600 text-xs font-mono mt-1">{player.uid}</p>
            </div>
            {player.banned && (
              <span className="bg-red-900 text-red-300 text-xs font-semibold px-3 py-1 rounded-full">
                BANNED
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 text-sm">
            <Stat label="Level"     value={player.currentLevel ?? '—'} />
            <Stat label="Max Level" value={player.maxUnlockedLevel ?? player.currentLevel ?? '—'} />
            <Stat label="Score"     value={(player.totalScore ?? 0).toLocaleString()} />
          </div>

          {player.bannedReason && (
            <div className="bg-red-950/50 border border-red-900/50 rounded-lg px-4 py-2 text-red-300 text-sm">
              Ban reason: {player.bannedReason}
            </div>
          )}

          {/* Action buttons */}
          <RoleGate role="support">
            <div className="flex flex-wrap gap-2 pt-2">
              <ActionButton label="Advance Level" color="blue" onClick={() => setActiveOp('advance')} />
              {player.banned
                ? <ActionButton label="Unban" color="green" onClick={() => setActiveOp('unban')} />
                : <ActionButton label="Ban"   color="red"   onClick={() => setActiveOp('ban')} />
              }
              <ActionButton label="Grant Currency" color="emerald" onClick={() => setActiveOp('grant')} />
              <ActionButton label="Reset Level"    color="amber"   onClick={() => setActiveOp('resetLevel')} />
            </div>
          </RoleGate>
        </div>
      )}

      {/* Op modals */}
      <ConfirmModal
        open={activeOp !== null}
        title={activeOp ? opTitle[activeOp] : ''}
        danger={activeOp === 'ban'}
        confirmLabel={activeOp === 'ban' ? 'Ban' : activeOp === 'unban' ? 'Unban' : 'Confirm'}
        onConfirm={handleOp}
        onClose={() => setActiveOp(null)}
      >
        {activeOp === 'advance' && (
          <div className="mb-3">
            <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">
              Target Level
            </label>
            <input
              type="number"
              min={1} max={200}
              value={advanceLevel}
              onChange={e => setAdvanceLevel(Number(e.target.value))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm w-24 outline-none"
            />
          </div>
        )}
        {activeOp === 'grant' && (
          <div className="mb-3 space-y-2">
            <p className="text-gray-400 text-xs uppercase tracking-wider">Amounts (0 = skip)</p>
            {[
              ['steelTonnage', 'Steel Tonnage', 10000],
              ['navalExperience', 'Naval XP', 10000],
              ['commendationMedals', 'Commendation Medals', 500],
              ['requisitionPoints', 'Requisition Points', 1000],
              ['intelligenceCredits', 'Intel Credits', 100],
              ['instantCompletes', 'Instant Completes', 10],
            ].map(([key, label, cap]) => (
              <div key={key as string} className="flex items-center gap-3">
                <span className="text-gray-400 text-xs w-40 shrink-0">{label as string}</span>
                <input
                  type="number"
                  min={0}
                  max={cap as number}
                  value={grantRes[key as string] ?? 0}
                  onChange={e => setGrantRes(r => ({ ...r, [key as string]: Number(e.target.value) }))}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm w-24 outline-none"
                />
              </div>
            ))}
          </div>
        )}
        {activeOp === 'resetLevel' && (
          <div className="mb-3">
            <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">Level ID</label>
            <input
              type="number" min={1} max={75}
              value={resetLevelId}
              onChange={e => setResetLevelId(Number(e.target.value))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm w-24 outline-none"
            />
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-gray-800 rounded-xl p-3">
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="text-white font-semibold text-sm mt-0.5">{value}</p>
    </div>
  );
}

function ActionButton({ label, color, onClick }: { label: string; color: string; onClick: () => void }) {
  const colorMap: Record<string, string> = {
    blue:    'border-blue-800  text-blue-400  hover:bg-blue-950',
    green:   'border-green-800 text-green-400 hover:bg-green-950',
    red:     'border-red-800   text-red-400   hover:bg-red-950',
    emerald: 'border-emerald-800 text-emerald-400 hover:bg-emerald-950',
    amber:   'border-amber-800 text-amber-400 hover:bg-amber-950',
  };
  return (
    <button
      onClick={onClick}
      className={`border rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors ${colorMap[color] ?? ''}`}
    >
      {label}
    </button>
  );
}
