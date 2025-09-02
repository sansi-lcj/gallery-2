/**
 * React Query Provider with Enhanced Caching
 * Provides React Query client with optimized caching strategies
 * Requirements: 1.1, 1.2, 2.1, 3.1, 1.4, 4.3, 6.6
 */

'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, useEffect } from 'react';
import { createQueryClient } from '../../lib/api/query-client';
import { initializeCacheWarming } from '../../lib/performance/cache-warming';
import { realtimeManager } from '../../lib/supabase/realtime';

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  // Create a stable query client instance
  const [queryClient] = useState(() => createQueryClient());

  useEffect(() => {
    // Initialize cache warming strategies
    initializeCacheWarming();

    // Set up global error handling
    const handleGlobalError = (error: Error) => {
      console.error('Global query error:', error);
      
      // Handle specific error types
      if (error.message.includes('Network Error')) {
        // Show offline notification
        console.warn('Network error detected, switching to offline mode');
      }
    };

    // Set up query client error handling
    queryClient.setMutationDefaults(['leads'], {
      onError: (error) => {
        console.error('Lead mutation error:', error);
        // Handle lead submission errors specifically
      },
    });

    // Set up periodic cache optimization
    const cacheOptimizationInterval = setInterval(() => {
      // Remove unused queries to free memory
      const queryCache = queryClient.getQueryCache();
      const queries = queryCache.getAll();
      
      // Remove stale queries older than 30 minutes
      queries.forEach(query => {
        const lastUpdated = query.state.dataUpdatedAt;
        const thirtyMinutesAgo = Date.now() - (30 * 60 * 1000);
        
        if (lastUpdated < thirtyMinutesAgo && query.isStale()) {
          queryClient.removeQueries({ queryKey: query.queryKey });
        }
      });
    }, 10 * 60 * 1000); // Every 10 minutes

    // Set up network status monitoring
    const handleOnline = () => {
      console.log('Network back online, invalidating stale queries');
      queryClient.invalidateQueries({ stale: true });
    };

    const handleOffline = () => {
      console.log('Network offline, enabling offline mode');
      // Could implement offline queue here
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup
    return () => {
      clearInterval(cacheOptimizationInterval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      realtimeManager.unsubscribeAll();
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Show React Query DevTools in development */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools 
          initialIsOpen={false}
          buttonPosition="bottom-left"
        />
      )}
    </QueryClientProvider>
  );
}