# Fleet & Grid — Admin Panel

Static React + Vite admin site for the Fleet & Grid game, deployed to GitHub Pages.

**URL:** `https://gfiqitdev1-ui.github.io/fleet-admin`  
**Firebase project:** `fleet-n-grid`

---

## Tech stack

- React 18 + TypeScript
- Vite 5 (base path `/fleet-admin/`)
- Tailwind CSS v3
- React Router v6
- Firebase Web SDK v10
- Zod (shared schemas with Cloud Functions — Phase 1+)
- Recharts (Phase 4 dashboards)

---

## Local development

```bash
npm install
npm run dev          # starts Vite at http://localhost:5173/fleet-admin/
```

To hit local Firebase emulators instead of production:

```bash
cp .env.local.example .env.local
# set VITE_USE_EMULATOR=true
firebase emulators:start --only firestore,functions  # from fleet-n-grid repo
npm run dev
```

---

## Deploy

Push to `main` → GitHub Action builds and deploys to `gh-pages` branch automatically.  
Manual trigger: Actions → Deploy to GitHub Pages → Run workflow.

### One-time setup (new repo)
1. Create the GitHub repo `fleet-admin` under `gfiqitdev1-ui`
2. Push this code to `main`
3. In GitHub Settings → Pages → Source → **Deploy from a branch** → select `gh-pages`
4. In Firebase Console → Authentication → Settings → Authorized Domains → add `gfiqitdev1-ui.github.io`

---

## Bootstrapping admin access

Run this once with your Firebase service account key to grant the first admin claim.

```bash
# 1. Download service account key from:
#    Firebase Console → fleet-n-grid → Project Settings → Service Accounts → Generate New Private Key
#    Store it somewhere safe (NOT in this repo).

# 2. Find your Firebase UID:
#    Firebase Console → Authentication → Users → your account → copy UID

# 3. Grant owner claim:
SA_KEY_PATH=/path/to/your-service-account.json \
  npx ts-node --project tsconfig.scripts.json scripts/setAdminClaim.ts <your-uid> owner

# 4. Sign out of the admin site and sign back in — claims take effect on re-auth.
```

### Role reference

| Role | Permissions |
|---|---|
| `owner` | Everything: flags, economy, campaign, player ops, roles management |
| `content` | Config edits (flags, economy, campaign) + view reports/audit |
| `support` | Player ops only (advance level, ban/unban, grant currency) + view reports/audit |

To grant a role to another admin after first bootstrap, use the **Roles** page in the admin UI (owner-only).

To revoke access:
```bash
SA_KEY_PATH=... npx ts-node --project tsconfig.scripts.json scripts/setAdminClaim.ts <uid> revoke
```

---

## Phase roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 | Foundation: auth, shell, deploy | **Complete** |
| 1 | Feature flags + Campaign config + Audit log | Next |
| 2 | Player ops: search, ban, advance, grant + Roles UI | Pending |
| 3 | Economy tuning with structured forms + diff viewer | Pending |
| 4 | Reporting: DAU/WAU/MAU, session charts | Pending |
| 5 | Inactive cohort list + comeback bonus push | Pending |

---

## Security notes

- **Google Sign-In only** — email/password is disabled on the admin site Firebase Auth config
- Every mutation CF verifies `admin: true` + `adminRole` custom claim server-side
- Every mutation is logged to `adminAuditLog` in Firestore with before/after snapshots
- Config changes are snapshotted to `configHistory` for one-click rollback
- Service account keys must **never** be committed — they are .gitignored globally
