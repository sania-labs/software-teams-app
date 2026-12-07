import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { Role, ROLES } from '../constants/wording';

type AuthState = {
  user: User | null;
  role: Role | null;
  loading: boolean;
  signOut: () => Promise<void>;
  /** Re-reads the signed-in user's role (used right after Sign Up creates the profile). */
  refreshRole: () => Promise<Role | null>;
};

const AuthContext = createContext<AuthState | null>(null);

async function readRole(uid: string): Promise<Role | null> {
  try {
    const stored = (await getDoc(doc(db, 'users', uid))).data()?.role;
    return ROLES.includes(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);
  // Only the newest role lookup is applied, so a slow, older lookup can't overwrite a newer one.
  const lookup = useRef(0);

  useEffect(() => {
    return onAuthStateChanged(auth, async (next) => {
      const id = ++lookup.current;
      if (!next) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      const nextRole = await readRole(next.uid);
      if (id !== lookup.current) return;
      setUser(next);
      setRole(nextRole);
      setLoading(false);
    });
  }, []);

  const refreshRole = async () => {
    const current = auth.currentUser;
    if (!current) return null;
    const id = ++lookup.current;
    const nextRole = await readRole(current.uid);
    if (id === lookup.current) {
      setUser(current);
      setRole(nextRole);
      setLoading(false);
    }
    return nextRole;
  };

  const signOut = () => firebaseSignOut(auth);

  return (
    <AuthContext.Provider value={{ user, role, loading, signOut, refreshRole }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
