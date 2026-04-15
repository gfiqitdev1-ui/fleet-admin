import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { auth, onAuthStateChanged, type User } from '../firebase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type AdminRole = 'owner' | 'support' | 'content';

export interface AdminUser {
  uid:        string;
  email:      string | null;
  displayName: string | null;
  photoURL:   string | null;
  role:       AdminRole;
}

interface AuthState {
  /** null = not signed in, undefined = loading */
  user:    AdminUser | null | undefined;
  fbUser:  User      | null | undefined;
}

interface AuthContextValue extends AuthState {
  isLoading: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user:   undefined, // undefined = still loading
    fbUser: undefined,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setState({ user: null, fbUser: null });
        return;
      }

      // Read custom claims from the ID token
      const tokenResult = await fbUser.getIdTokenResult(/* forceRefresh */ false);
      const isAdmin  = tokenResult.claims['admin'] === true;
      const role     = tokenResult.claims['adminRole'] as AdminRole | undefined;

      if (!isAdmin || !role) {
        // Signed-in but not an admin — treat as unauthenticated
        setState({ user: null, fbUser });
        return;
      }

      const adminUser: AdminUser = {
        uid:         fbUser.uid,
        email:       fbUser.email,
        displayName: fbUser.displayName,
        photoURL:    fbUser.photoURL,
        role,
      };

      setState({ user: adminUser, fbUser });
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...state, isLoading: state.user === undefined }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
