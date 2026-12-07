import { RoleGuard } from '../components/RoleGuard';
import { DashboardScreen } from '../components/DashboardScreen';
import { W } from '../constants/wording';

export default function AdminDashboard() {
  return (
    <RoleGuard allow="Admin">
      <DashboardScreen title={W.screens.adminDashboard} description={W.dashboards.admin} />
    </RoleGuard>
  );
}
