import { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Role } from '../constants/wording';
import { dashboardPath } from '../lib/roles';
import { Loading } from './ui';

// Protects a route.
// Signed out -> Sign In. Wrong role -> the user's own dashboard.
// (Firestore Security Rules enforce the same thing for data on the server.)
export function RoleGuard({ allow, children }: { allow: Role | readonly Role[]; children: ReactNode }) {
  const { user, role, loading } = useAuth();
  const allowed: readonly Role[] = typeof allow === 'string' ? [allow] : allow;
  if (loading) return <Loading />;
  if (!user || !role) return <Redirect href="/sign-in" />;
  if (!allowed.includes(role)) return <Redirect href={dashboardPath(role)} />;
  return <>{children}</>;
}
