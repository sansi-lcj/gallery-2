/**
 * API integration layer main export
 * Centralized exports for all API functionality
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

// Configuration
export * from './config';

// HTTP client and error handling
export * from './client';

// Query client setup
export { default as queryClient, createQueryClient, prefetchUtils, cacheUtils } from './query-client';

// Services
export * from './services/content';
export * from './services/supabase';
export * from './services/hybrid';

// React Query hooks
export * from './hooks/content';
export * from './hooks/supabase';
export * from './hooks/hybrid';

// Re-export types for convenience
export type {
  APIResponse,
  PaginatedAPIResponse,
  HeroBannerResponse,
  CategoriesResponse,
  WorksResponse,
  WorkDetailResponse,
  WorkSearchResponse,
  RecommendationResponse,
  AuthorsResponse,
  AuthorDetailResponse,
  CollectionsResponse,
  LeadsResponse,
  FormSubmissionResponse,
  WorksRequest,
  AuthorsRequest,
  LeadsRequest,
} from '../types/api';

export type {
  VRWork,
  Author,
  Collection,
  Lead,
  LeadFormData,
  AdminUser,
  WorkFilters,
  Pagination,
  Location,
  Area,
  Media,
  Metrics,
} from '../types/models';

// Enhanced types from hybrid service
export type { EnhancedVRWork, EnhancedAuthor } from './services/hybrid';