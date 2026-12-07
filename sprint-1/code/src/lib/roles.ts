import { Role } from '../constants/wording';

export function dashboardPath(role: Role) {
  switch (role) {
    case 'Manager':
      return '/manager-dashboard' as const;
    case 'Admin':
      return '/admin-dashboard' as const;
    default:
      return '/team-member-dashboard' as const;
  }
}
