/**
 * Admin Leads Management Page
 * Requirement 7.4: Leads management system with status tracking, assignment, and follow-up
 */

import { Metadata } from 'next';
import { AdminLeadsManagement } from '@/components/admin/leads/admin-leads-management';

export const metadata: Metadata = {
  title: 'Leads Management - Gallery 2.0 Admin',
  description: 'Manage leads with status tracking, assignment, and follow-up',
};

export default function AdminLeadsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leads Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track and manage contact form submissions with assignment and follow-up
        </p>
      </div>

      <AdminLeadsManagement />
    </div>
  );
}