import { RoleGuard } from '../components/RoleGuard';
import { DashboardScreen } from '../components/DashboardScreen';
import { W } from '../constants/wording';

export default function ManagerDashboard() {
  return (
    <RoleGuard allow="Manager">
      <DashboardScreen title={W.screens.managerDashboard} description={W.dashboards.manager} />
    </RoleGuard>
  );
}
