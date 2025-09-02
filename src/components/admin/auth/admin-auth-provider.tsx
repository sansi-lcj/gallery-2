/**
 * Admin Authentication Provider
 * Requirement 7.1: Admin authentication and authorization
 */

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { AdminUser } from '@/lib/types/models';
import type { User } from '@supabase/supabase-js';

interface AdminAuthContextType {
  user: User | null;
  adminUser: AdminUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}

interface AdminAuthProviderProps {
  children: React.ReactNode;
}

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Get current session
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          // Redirect to login if not authenticated and not already on login page
          if (pathname !== '/admin/login') {
            router.push('/admin/login');
          }
          return;
        }

        setUser(session.user);

        // Check if user is an admin
        const { data: adminData, error: adminError } = await supabase
          .from('admin_users')
          .select('*')
          .eq('user_id', session.user.id)
          .single();

        if (adminError || !adminData) {
          // Sign out and redirect if not an admin
          await supabase.auth.signOut();
          router.push('/admin/login');
          return;
        }

        setAdminUser(adminData);

        // Redirect to dashboard if on login page and authenticated
        if (pathname === '/admin/login') {
          router.push('/admin/dashboard');
        }
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/admin/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || !session) {
          setUser(null);
          setAdminUser(null);
          router.push('/admin/login');
        } else if (event === 'SIGNED_IN' && session) {
          setUser(session.user);
          // Re-check admin status
          checkAuth();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [router, pathname, supabase]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!user || !adminUser) {
    if (pathname === '/admin/login') {
      return <>{children}</>;
    }
    return null; // Will redirect to login
  }

  return (
    <AdminAuthContext.Provider value={{ user, adminUser, loading, signOut }}>
      {children}
    </AdminAuthContext.Provider>
  );
}