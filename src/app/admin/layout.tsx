/**
 * Admin Layout Component
 * Requirement 7.1: Admin authentication and layout structure
 */

import { Metadata } from 'next';
import { AdminAuthProvider } from '@/components/admin/auth/admin-auth-provider';
import { AdminSidebar } from '@/components/admin/layout/admin-sidebar';
import { AdminHeader } from '@/components/admin/layout/admin-header';

export const metadata: Metadata = {
  title: 'Admin Dashboard - Gallery 2.0',
  description: 'Gallery 2.0 admin management dashboard',
  robots: 'noindex, nofollow',
};

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminAuthProvider>
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar />
        <div className="lg:pl-64">
          <AdminHeader />
          <main className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AdminAuthProvider>
  );
}