import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { AdminShell } from './layouts/AdminShell';
import { SignIn } from './routes/SignIn';
import { Dashboard } from './routes/Dashboard';
import { Flags } from './routes/Flags';
import { Campaign } from './routes/Campaign';
import { Economy } from './routes/Economy';
import { Audit } from './routes/Audit';
import { Roles } from './routes/Roles';
import { PlayersSearch } from './routes/Players/Search';
import { PlayersInactive } from './routes/Players/Inactive';
import { ReportsOverview } from './routes/Reports/Overview';

// ─────────────────────────────────────────────────────────────────────────────
// App — router root
//
// Base URL is /fleet-admin/ (GitHub Pages subpath, set in vite.config.ts).
// All routes are relative to that base.
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/fleet-admin">
        <Routes>
          {/* Public */}
          <Route path="/sign-in" element={<SignIn />} />

          {/* Admin shell — all children require auth (each page calls useAdminGuard) */}
          <Route element={<AdminShell />}>
            <Route index                element={<Dashboard />} />
            <Route path="flags"         element={<Flags />} />
            <Route path="campaign"      element={<Campaign />} />
            <Route path="economy"       element={<Economy />} />
            <Route path="players"       element={<PlayersSearch />} />
            <Route path="players/inactive" element={<PlayersInactive />} />
            <Route path="reports"       element={<ReportsOverview />} />
            <Route path="audit"         element={<Audit />} />
            <Route path="roles"         element={<Roles />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
