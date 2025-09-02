/**
 * Admin Authors Management Page
 * Requirement 7.5: Author management with verification status and profile moderation
 */

import { Metadata } from 'next';
import { AdminAuthorsManagement } from '@/components/admin/authors/admin-authors-management';

export const metadata: Metadata = {
  title: 'Authors Management - Gallery 2.0 Admin',
  description: 'Manage authors with verification status and profile moderation',
};

export default function AdminAuthorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Authors Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage author profiles with verification status and content moderation
        </p>
      </div>

      <AdminAuthorsManagement />
    </div>
  );
}