/**
 * Admin Root Page - Redirect to Dashboard
 * Requirement 7.1: Admin authentication and navigation
 */

import { redirect } from 'next/navigation';

export default function AdminPage() {
  redirect('/admin/dashboard');
}