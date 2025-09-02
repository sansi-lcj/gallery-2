/**
 * React Query hooks for hybrid data (API + Supabase)
 * Combines content API and Supabase data with caching
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hybridDataService } from '../services/hybrid';
import { CACHE_KEYS, CACHE_TIMES } from '../config';
import type { WorkFilters } from '../../types/models';

// Enhanced work detail hook
export const useEnhancedWorkDetail = (workId: string) => {
  return useQuery({
    queryKey: ['works', 'enhanced', workId],
    queryFn: () => hybridDataService.getEnhancedWorkDetail(workId),
    staleTime: CACHE_TIMES.WORK_DETAIL,
    enabled: !!workId,
  });
};

// Enhanced author profile hook
export const useEnhancedAuthorProfile = (authorId: string) => {
  return useQuery({
    queryKey: ['authors', 'enhanced', authorId],
    queryFn: () => hybridDataService.getEnhancedAuthorProfile(authorId),
    staleTime: CACHE_TIMES.AUTHORS,
    enabled: !!authorId,
  });
};

// Works with authors hook for listing pages
export const useWorksWithAuthors = (params: {
  page?: number;
  limit?: number;
  category?: string;
  country?: string;
  tags?: string[];
  sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
} = {}) => {
  return useQuery({
    queryKey: ['works', 'with-authors', params],
    queryFn: () => hybridDataService.getWorksWithAuthors(params),
    staleTime: CACHE_TIMES.WORKS,
  });
};

// Homepage data hook
export const useHomepageData = () => {
  return useQuery({
    queryKey: ['homepage', 'data'],
    queryFn: () => hybridDataService.getHomepageData(),
    staleTime: CACHE_TIMES.HERO_BANNER,
  });
};

// Category page data hook
export const useCategoryPageData = (
  categorySlug: string,
  params: {
    page?: number;
    limit?: number;
    country?: string;
    tags?: string[];
    sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
  } = {}
) => {
  return useQuery({
    queryKey: ['category', 'page-data', categorySlug, params],
    queryFn: () => hybridDataService.getCategoryPageData(categorySlug, params),
    staleTime: CACHE_TIMES.CATEGORIES,
    enabled: !!categorySlug,
  });
};

// Search works with authors hook
export const useSearchWorksWithAuthors = (
  query: string,
  filters?: WorkFilters,
  page = 1,
  limit = 20
) => {
  return useQuery({
    queryKey: ['search', 'with-authors', query, filters, page, limit],
    queryFn: () => hybridDataService.searchWorksWithAuthors(query, filters, page, limit),
    staleTime: CACHE_TIMES.SEARCH,
    enabled: !!query.trim(),
  });
};

// Infinite scroll hook for works with authors
export const useInfiniteWorksWithAuthors = (params: {
  category?: string;
  country?: string;
  tags?: string[];
  sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
  limit?: number;
} = {}) => {
  return useQuery({
    queryKey: ['works', 'infinite-with-authors', params],
    queryFn: async () => {
      const response = await hybridDataService.getWorksWithAuthors({
        ...params,
        page: 1,
        limit: params.limit || 20,
      });
      
      return {
        works: response.works,
        pagination: response.pagination,
        nextPage: response.pagination.hasMore ? 2 : null,
      };
    },
    staleTime: CACHE_TIMES.WORKS,
  });
};

// Load more works with authors mutation for infinite scroll
export const useLoadMoreWorksWithAuthors = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      params, 
      page 
    }: { 
      params: {
        category?: string;
        country?: string;
        tags?: string[];
        sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
        limit?: number;
      }; 
      page: number;
    }) => {
      const response = await hybridDataService.getWorksWithAuthors({
        ...params,
        page,
      });
      
      return {
        works: response.works,
        pagination: response.pagination,
        page,
      };
    },
    onSuccess: (data, { params }) => {
      // Update infinite query cache
      queryClient.setQueryData(
        ['works', 'infinite-with-authors', params],
        (oldData: any) => {
          if (!oldData) return oldData;
          
          return {
            works: [...oldData.works, ...data.works],
            pagination: data.pagination,
            nextPage: data.pagination.hasMore ? data.page + 1 : null,
          };
        }
      );
    },
  });
};

// Prefetch utilities for hybrid data
export const useHybridPrefetch = () => {
  const queryClient = useQueryClient();

  return {
    prefetchWorkDetail: async (workId: string) => {
      await queryClient.prefetchQuery({
        queryKey: ['works', 'enhanced', workId],
        queryFn: () => hybridDataService.getEnhancedWorkDetail(workId),
        staleTime: CACHE_TIMES.WORK_DETAIL,
      });
    },

    prefetchAuthorProfile: async (authorId: string) => {
      await queryClient.prefetchQuery({
        queryKey: ['authors', 'enhanced', authorId],
        queryFn: () => hybridDataService.getEnhancedAuthorProfile(authorId),
        staleTime: CACHE_TIMES.AUTHORS,
      });
    },

    prefetchHomepage: async () => {
      await queryClient.prefetchQuery({
        queryKey: ['homepage', 'data'],
        queryFn: () => hybridDataService.getHomepageData(),
        staleTime: CACHE_TIMES.HERO_BANNER,
      });
    },

    prefetchCategoryPage: async (categorySlug: string) => {
      await queryClient.prefetchQuery({
        queryKey: ['category', 'page-data', categorySlug, {}],
        queryFn: () => hybridDataService.getCategoryPageData(categorySlug),
        staleTime: CACHE_TIMES.CATEGORIES,
      });
    },
  };
};

// Cache invalidation utilities for hybrid data
export const useHybridCacheUtils = () => {
  const queryClient = useQueryClient();

  return {
    invalidateWorkDetail: (workId: string) => {
      queryClient.invalidateQueries({ queryKey: ['works', 'enhanced', workId] });
      queryClient.invalidateQueries({ queryKey: ['works', 'with-authors'] });
    },

    invalidateAuthorProfile: (authorId: string) => {
      queryClient.invalidateQueries({ queryKey: ['authors', 'enhanced', authorId] });
      queryClient.invalidateQueries({ queryKey: ['works', 'with-authors'] });
    },

    invalidateHomepage: () => {
      queryClient.invalidateQueries({ queryKey: ['homepage', 'data'] });
    },

    invalidateCategoryPage: (categorySlug?: string) => {
      if (categorySlug) {
        queryClient.invalidateQueries({ queryKey: ['category', 'page-data', categorySlug] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['category', 'page-data'] });
      }
    },

    invalidateSearch: () => {
      queryClient.invalidateQueries({ queryKey: ['search', 'with-authors'] });
    },

    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: ['works'] });
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      queryClient.invalidateQueries({ queryKey: ['homepage'] });
      queryClient.invalidateQueries({ queryKey: ['category'] });
      queryClient.invalidateQueries({ queryKey: ['search'] });
    },
  };
};

// Optimistic updates for hybrid data
export const useHybridOptimisticUpdates = () => {
  const queryClient = useQueryClient();

  return {
    updateWorkMetrics: (workId: string, metrics: Partial<any>) => {
      // Update enhanced work detail
      queryClient.setQueryData(
        ['works', 'enhanced', workId],
        (oldData: any) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            metrics: { ...oldData.metrics, ...metrics },
          };
        }
      );

      // Update works with authors queries
      queryClient.setQueriesData(
        { queryKey: ['works', 'with-authors'] },
        (oldData: any) => {
          if (!oldData?.works) return oldData;
          return {
            ...oldData,
            works: oldData.works.map((work: any) =>
              work.id === workId
                ? { ...work, metrics: { ...work.metrics, ...metrics } }
                : work
            ),
          };
        }
      );
    },

    updateAuthorInfo: (authorId: string, updates: Partial<any>) => {
      // Update enhanced author profile
      queryClient.setQueryData(
        ['authors', 'enhanced', authorId],
        (oldData: any) => {
          if (!oldData) return oldData;
          return { ...oldData, ...updates };
        }
      );

      // Update works with authors queries
      queryClient.setQueriesData(
        { queryKey: ['works', 'with-authors'] },
        (oldData: any) => {
          if (!oldData?.works) return oldData;
          return {
            ...oldData,
            works: oldData.works.map((work: any) =>
              work.author?.id === authorId
                ? { ...work, author: { ...work.author, ...updates } }
                : work
            ),
          };
        }
      );
    },
  };
};