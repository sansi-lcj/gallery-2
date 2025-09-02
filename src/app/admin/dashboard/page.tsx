/**
 * Admin Dashboard Page
 * Requirement 7.1, 7.2: Admin dashboard with overview metrics and recent activity
 */

import { Metadata } from 'next';
import { AdminDashboardOverview } from '@/components/admin/dashboard/admin-dashboard-overview';
import { AdminRecentActivity } from '@/components/admin/dashboard/admin-recent-activity';
import { AdminMetricsCards } from '@/components/admin/dashboard/admin-metrics-cards';

export const metadata: Metadata = {
  title: 'Dashboard - Gallery 2.0 Admin',
  description: 'Admin dashboard with overview metrics and recent activity',
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of platform activity and key metrics
        </p>
      </div>

      {/* Metrics Cards */}
      <AdminMetricsCards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overview Charts */}
        <AdminDashboardOverview />
        
        {/* Recent Activity */}
        <AdminRecentActivity />
      </div>
    </div>
  );
}