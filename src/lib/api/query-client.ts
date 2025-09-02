/**
 * React Query client configuration
 * Sets up caching and state management for API calls
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { QueryClient } from '@tanstack/react-query';
import { CACHE_TIMES } from './config';

// Default query options with enhanced caching
const defaultQueryOptions = {
  queries: {
    // Default stale time - data is considered fresh for this duration
    staleTime: CACHE_TIMES.WORKS,
    
    // Default cache time - data stays in cache for this duration after becoming unused
    gcTime: CACHE_TIMES.WORKS * 2,
    
    // Retry failed requests
    retry: (failureCount: number, error: any) => {
      // Don't retry on 4xx errors (client errors)
      if (error?.status >= 400 && error?.status < 500) {
        return false;
      }
      
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    
    // Retry delay with exponential backoff
    retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000),
    
    // Refetch on window focus for important data
    refetchOnWindowFocus: (query) => {
      // Only refetch critical data on window focus
      const criticalKeys = ['leads', 'analytics'];
      return criticalKeys.some(key => 
        Array.isArray(query.queryKey) && query.queryKey.includes(key)
      );
    },
    
    // Refetch on reconnect
    refetchOnReconnect: true,
    
    // Background refetch interval for real-time data
    refetchInterval: (query) => {
      // Auto-refresh leads and analytics data
      if (Array.isArray(query.queryKey)) {
        if (query.queryKey.includes('leads')) return 30000; // 30 seconds
        if (query.queryKey.includes('analytics')) return 60000; // 1 minute
      }
      return false;
    },
    
    // Network mode for better offline support
    networkMode: 'online' as const,
    
    // Persist queries to localStorage for better UX
    persister: typeof window !== 'undefined' ? {
      persistClient: async (client) => {
        try {
          localStorage.setItem('react-query-cache', JSON.stringify(client));
        } catch (error) {
          console.warn('Failed to persist query cache:', error);
        }
      },
      restoreClient: async () => {
        try {
          const cached = localStorage.getItem('react-query-cache');
          return cached ? JSON.parse(cached) : undefined;
        } catch (error) {
          console.warn('Failed to restore query cache:', error);
          return undefined;
        }
      },
      removeClient: async () => {
        try {
          localStorage.removeItem('react-query-cache');
        } catch (error) {
          console.warn('Failed to remove query cache:', error);
        }
      },
    } : undefined,
  },
  mutations: {
    // Retry mutations once
    retry: 1,
    
    // Retry delay for mutations
    retryDelay: 1000,
    
    // Network mode for mutations
    networkMode: 'online' as const,
  },
};

// Create and configure the query client
export const queryClient = new QueryClient({
  defaultOptions: defaultQueryOptions,
});

// Query client with custom error handling
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      ...defaultQueryOptions,
      queries: {
        ...defaultQueryOptions.queries,
      },
      mutations: {
        ...defaultQueryOptions.mutations,
        // Global mutation error handler
        onError: (error: any) => {
          console.error('Mutation error:', error);
          
          // Handle mutation errors globally
          if (error?.status === 401) {
            console.warn('Unauthorized mutation attempt');
          }
        },
      },
    },
  });
};

// Prefetch utilities
export const prefetchUtils = {
  /**
   * Prefetch homepage data
   */
  async prefetchHomepage() {
    const { CACHE_KEYS } = await import('./config');
    const { hybridDataService } = await import('./services/hybrid');
    
    await queryClient.prefetchQuery({
      queryKey: ['homepage'],
      queryFn: () => hybridDataService.getHomepageData(),
      staleTime: CACHE_TIMES.HERO_BANNER,
    });
  },

  /**
   * Prefetch category data
   */
  async prefetchCategories() {
    const { CACHE_KEYS } = await import('./config');
    const { contentServices } = await import('./services/content');
    
    await queryClient.prefetchQuery({
      queryKey: CACHE_KEYS.CATEGORIES,
      queryFn: () => contentServices.categories.getCategories(),
      staleTime: CACHE_TIMES.CATEGORIES,
    });
  },

  /**
   * Prefetch work detail
   */
  async prefetchWorkDetail(workId: string) {
    const { CACHE_KEYS } = await import('./config');
    const { hybridDataService } = await import('./services/hybrid');
    
    await queryClient.prefetchQuery({
      queryKey: CACHE_KEYS.WORK_DETAIL(workId),
      queryFn: () => hybridDataService.getEnhancedWorkDetail(workId),
      staleTime: CACHE_TIMES.WORK_DETAIL,
    });
  },
};

// Cache invalidation utilities
export const cacheUtils = {
  /**
   * Invalidate all work-related queries
   */
  invalidateWorks() {
    queryClient.invalidateQueries({ queryKey: ['works'] });
  },

  /**
   * Invalidate specific work detail
   */
  invalidateWorkDetail(workId: string) {
    const { CACHE_KEYS } = require('./config');
    queryClient.invalidateQueries({ queryKey: CACHE_KEYS.WORK_DETAIL(workId) });
  },

  /**
   * Invalidate author-related queries
   */
  invalidateAuthors() {
    queryClient.invalidateQueries({ queryKey: ['authors'] });
  },

  /**
   * Invalidate specific author
   */
  invalidateAuthor(authorId: string) {
    const { CACHE_KEYS } = require('./config');
    queryClient.invalidateQueries({ queryKey: CACHE_KEYS.AUTHOR_DETAIL(authorId) });
  },

  /**
   * Invalidate leads queries
   */
  invalidateLeads() {
    queryClient.invalidateQueries({ queryKey: ['leads'] });
  },

  /**
   * Clear all cache
   */
  clearAll() {
    queryClient.clear();
  },
};

// Export the configured query client
export default queryClient;