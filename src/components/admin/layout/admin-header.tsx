/**
 * Admin Header Component
 * Requirement 7.1: Admin dashboard header with user info and logout
 */

'use client';

import { useAdminAuth } from '@/components/admin/auth/admin-auth-provider';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';

export function AdminHeader() {
  const { adminUser, signOut } = useAdminAuth();

  return (
    <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1"></div>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* User info */}
          <div className="flex items-center gap-x-2">
            <User className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">
              {adminUser?.name}
            </span>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {adminUser?.role}
            </span>
          </div>

          {/* Logout button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            className="flex items-center gap-x-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}