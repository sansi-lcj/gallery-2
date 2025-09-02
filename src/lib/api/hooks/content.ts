/**
 * React Query hooks for content API
 * Client-side caching and state management for content data
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentServices } from '../services/content';
import { CACHE_KEYS, CACHE_TIMES } from '../config';
import type { WorksRequest } from '../../types/api';
import type { WorkFilters } from '../../types/models';

// Hero banner hooks
export const useHeroBanner = () => {
  return useQuery({
    queryKey: CACHE_KEYS.HERO_BANNER,
    queryFn: () => contentServices.heroBanner.getHeroBanner(),
    staleTime: CACHE_TIMES.HERO_BANNER,
    select: (data) => data.success ? data.data : [],
  });
};

// Categories hooks
export const useCategories = () => {
  return useQuery({
    queryKey: CACHE_KEYS.CATEGORIES,
    queryFn: () => contentServices.categories.getCategories(),
    staleTime: CACHE_TIMES.CATEGORIES,
    select: (data) => data.success ? data.data : [],
  });
};

export const useCategoryBySlug = (slug: string) => {
  return useQuery({
    queryKey: CACHE_KEYS.CATEGORY_DETAIL(slug),
    queryFn: () => contentServices.categories.getCategoryBySlug(slug),
    staleTime: CACHE_TIMES.CATEGORIES,
    select: (data) => data.success ? data.data : null,
    enabled: !!slug,
  });
};

// Works hooks
export const useWorks = (params: WorksRequest = {}) => {
  return useQuery({
    queryKey: CACHE_KEYS.WORKS(params),
    queryFn: () => contentServices.works.getWorks(params),
    staleTime: CACHE_TIMES.WORKS,
    select: (data) => ({
      works: data.success ? data.data : [],
      pagination: data.success ? data.pagination : null,
    }),
  });
};

export const useWorkDetail = (workId: string) => {
  return useQuery({
    queryKey: CACHE_KEYS.WORK_DETAIL(workId),
    queryFn: () => contentServices.works.getWorkById(workId),
    staleTime: CACHE_TIMES.WORK_DETAIL,
    select: (data) => data.success ? data.data : null,
    enabled: !!workId,
  });
};

export const useWorkRecommendations = (workId: string) => {
  return useQuery({
    queryKey: CACHE_KEYS.WORK_RECOMMENDATIONS(workId),
    queryFn: () => contentServices.works.getWorkRecommendations(workId),
    staleTime: CACHE_TIMES.WORK_DETAIL,
    select: (data) => data.success ? data.data : [],
    enabled: !!workId,
  });
};

// Featured works hook for homepage
export const useFeaturedWorks = (category?: string, limit = 8) => {
  return useQuery({
    queryKey: ['works', 'featured', category, limit],
    queryFn: () => contentServices.works.getFeaturedWorks(category, limit),
    staleTime: CACHE_TIMES.WORKS,
    select: (data) => ({
      works: data.success ? data.data : [],
      pagination: data.success ? data.pagination : null,
    }),
  });
};

// Popular works hook for category pages
export const usePopularWorks = (category?: string, limit = 20) => {
  return useQuery({
    queryKey: ['works', 'popular', category, limit],
    queryFn: () => contentServices.works.getPopularWorks(category, limit),
    staleTime: CACHE_TIMES.WORKS,
    select: (data) => ({
      works: data.success ? data.data : [],
      pagination: data.success ? data.pagination : null,
    }),
  });
};

// Search hooks
export const useSearchWorks = (
  query: string,
  filters?: WorkFilters,
  page = 1,
  limit = 20
) => {
  return useQuery({
    queryKey: CACHE_KEYS.SEARCH(query, { filters, page, limit }),
    queryFn: () => contentServices.works.searchWorks(query, filters, page, limit),
    staleTime: CACHE_TIMES.SEARCH,
    select: (data) => ({
      works: data.success ? data.data : [],
      pagination: data.success ? data.pagination : null,
      facets: data.success ? data.facets : null,
    }),
    enabled: !!query.trim(),
  });
};

export const useSearchSuggestions = (query: string) => {
  return useQuery({
    queryKey: CACHE_KEYS.SEARCH_SUGGESTIONS(query),
    queryFn: () => contentServices.works.getSearchSuggestions(query),
    staleTime: CACHE_TIMES.SEARCH,
    select: (data) => data.suggestions || [],
    enabled: !!query.trim() && query.length >= 2,
  });
};

// Analytics mutation hooks
export const useTrackWorkView = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (workId: string) => contentServices.analytics.trackWorkView(workId),
    onSuccess: (_, workId) => {
      // Optionally update work metrics in cache
      queryClient.setQueryData(
        CACHE_KEYS.WORK_DETAIL(workId),
        (oldData: any) => {
          if (oldData?.success && oldData.data) {
            return {
              ...oldData,
              data: {
                ...oldData.data,
                metrics: {
                  ...oldData.data.metrics,
                  views: oldData.data.metrics.views + 1,
                },
              },
            };
          }
          return oldData;
        }
      );
    },
  });
};

export const useTrackWorkInteraction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workId, action }: { workId: string; action: 'like' | 'favorite' | 'share' }) =>
      contentServices.analytics.trackWorkInteraction(workId, action),
    onSuccess: (_, { workId, action }) => {
      // Update work metrics in cache
      queryClient.setQueryData(
        CACHE_KEYS.WORK_DETAIL(workId),
        (oldData: any) => {
          if (oldData?.success && oldData.data) {
            const metrics = { ...oldData.data.metrics };
            
            if (action === 'like') {
              metrics.likes += 1;
            } else if (action === 'favorite') {
              metrics.favorites += 1;
            }
            
            return {
              ...oldData,
              data: {
                ...oldData.data,
                metrics,
              },
            };
          }
          return oldData;
        }
      );
    },
  });
};

// Infinite query hook for works with pagination
export const useInfiniteWorks = (params: WorksRequest = {}) => {
  return useQuery({
    queryKey: ['works', 'infinite', params],
    queryFn: async () => {
      const response = await contentServices.works.getWorks({
        ...params,
        page: 1,
        limit: params.limit || 20,
      });
      
      return {
        works: response.success ? response.data : [],
        pagination: response.success ? response.pagination : null,
        nextPage: response.success && response.pagination.hasMore ? 2 : null,
      };
    },
    staleTime: CACHE_TIMES.WORKS,
  });
};

// Load more works mutation for infinite scroll
export const useLoadMoreWorks = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ params, page }: { params: WorksRequest; page: number }) => {
      const response = await contentServices.works.getWorks({
        ...params,
        page,
      });
      
      return {
        works: response.success ? response.data : [],
        pagination: response.success ? response.pagination : null,
        page,
      };
    },
    onSuccess: (data, { params }) => {
      // Update infinite query cache
      queryClient.setQueryData(
        ['works', 'infinite', params],
        (oldData: any) => {
          if (!oldData) return oldData;
          
          return {
            works: [...oldData.works, ...data.works],
            pagination: data.pagination,
            nextPage: data.pagination?.hasMore ? data.page + 1 : null,
          };
        }
      );
    },
  });
};