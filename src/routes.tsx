import { Navigate, Route, Routes } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { useRole } from '@/auth/RoleContext';
import { indexPathFor } from '@/auth/nav';
import SignIn from '@/pages/SignIn';
import NotFound from '@/pages/NotFound';
import Profile from '@/pages/Profile';
import Placeholder from '@/pages/Placeholder';

import AdminOverview from '@/pages/admin/Overview';
import AdminUsers from '@/pages/admin/Users';
import AdminDevices from '@/pages/admin/DeviceInventory';
import AdminAreas from '@/pages/admin/Areas';
import AdminHealth from '@/pages/admin/SystemHealth';
import AdminAudit from '@/pages/admin/AuditLog';
import AdminModel from '@/pages/admin/DiagnosisModel';
import AdminCrops from '@/pages/admin/CropTemplates';
import AdminFarmPlans from '@/pages/admin/FarmPlans';
import FarmerPilotPlan from '@/pages/farmer/PilotPlan';
import AdminBroadcasts from '@/pages/admin/Broadcasts';
import AdminConsent from '@/pages/admin/Consent';

import TechOverview from '@/pages/technician/Overview';
import TechDevices from '@/pages/technician/Devices';
import TechDeviceDetail from '@/pages/technician/DeviceDetail';
import TechFarmers from '@/pages/technician/Farmers';
import TechFarmerDetail from '@/pages/technician/FarmerDetail';
import TechActivate from '@/pages/technician/ActivateDevice';

import OfficerArea from '@/pages/officer/AreaDashboard';
import OfficerPlots from '@/pages/officer/Plots';
import OfficerReview from '@/pages/officer/DiagnosisReview';
import OfficerCropTemplates from '@/pages/officer/CropTemplateReview';
import OfficerDevices from '@/pages/officer/DeviceHealth';
import OfficerBroadcasts from '@/pages/officer/Broadcasts';
import OfficerFarmers from '@/pages/officer/Farmers';

export function AppRoutes() {
  const { role, signedIn, user } = useRole();

  if (!signedIn) return <SignIn />;

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to={indexPathFor(role)} replace />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/admin" element={<AdminOverview />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/devices" element={<AdminDevices />} />
        <Route path="/admin/areas" element={<AdminAreas />} />
        <Route path="/admin/health" element={<AdminHealth />} />
        <Route path="/admin/audit" element={<AdminAudit />} />
        <Route path="/admin/model" element={<AdminModel />} />
        <Route path="/admin/crops" element={<AdminCrops />} />
        <Route path="/admin/farm-plans" element={<AdminFarmPlans />} />
        <Route path="/farmer/plan" element={<FarmerPilotPlan key={user.id} />} />
        <Route path="/admin/broadcasts" element={<AdminBroadcasts />} />
        <Route path="/admin/consent" element={<AdminConsent />} />

        <Route path="/technician" element={<TechOverview />} />
        <Route path="/technician/devices" element={<TechDevices />} />
        <Route path="/technician/devices/:id" element={<TechDeviceDetail />} />
        <Route path="/technician/farmers" element={<TechFarmers />} />
        <Route path="/technician/farmers/:id" element={<TechFarmerDetail />} />
        <Route path="/technician/activate" element={<TechActivate />} />

        <Route path="/officer" element={<OfficerArea />} />
        <Route path="/officer/plots" element={<OfficerPlots />} />
        <Route path="/officer/review" element={<OfficerReview />} />
        <Route path="/officer/review/:id" element={<OfficerReview />} />
        <Route path="/officer/crop-templates" element={<OfficerCropTemplates />} />
        <Route path="/officer/devices" element={<OfficerDevices />} />
        <Route path="/officer/broadcasts" element={<OfficerBroadcasts />} />
        <Route path="/officer/farmers" element={<OfficerFarmers />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export { Placeholder };
