/**
 * Admin Works Management Page
 * Requirement 7.3: Works management interface with approval workflow and bulk operations
 */

import { Metadata } from 'next';
import { AdminWorksManagement } from '@/components/admin/works/admin-works-management';

export const metadata: Metadata = {
  title: 'Works Management - Gallery 2.0 Admin',
  description: 'Manage VR works with approval workflow and bulk operations',
};

export default function AdminWorksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Works Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage VR works with approval workflow and bulk operations
        </p>
      </div>

      <AdminWorksManagement />
    </div>
  );
}