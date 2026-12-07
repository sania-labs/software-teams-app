import { RoleGuard } from '../components/RoleGuard';
import { DashboardScreen } from '../components/DashboardScreen';
import { W } from '../constants/wording';

export default function TeamMemberDashboard() {
  return (
    <RoleGuard allow="Team Member">
      <DashboardScreen title={W.screens.teamMemberDashboard} description={W.dashboards.teamMember} />
    </RoleGuard>
  );
}
