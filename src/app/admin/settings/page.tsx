/**
 * Admin Settings Page
 * Requirement 7.1: Admin settings and configuration
 */

import { Metadata } from 'next';
import { AdminSettings } from '@/components/admin/settings/admin-settings';

export const metadata: Metadata = {
  title: 'Settings - Gallery 2.0 Admin',
  description: 'Admin settings and platform configuration',
};

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage admin settings and platform configuration
        </p>
      </div>

      <AdminSettings />
    </div>
  );
}