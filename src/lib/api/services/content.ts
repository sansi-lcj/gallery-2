/**
 * Content API service functions
 * Implements data fetching from existing content APIs
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { contentAPIClient } from '../client';
import { API_ENDPOINTS } from '../config';
import type {
  HeroBannerResponse,
  CategoriesResponse,
  WorksResponse,
  WorkDetailResponse,
  WorkSearchResponse,
  RecommendationResponse,
  WorksRequest,
} from '../../types/api';
import type { VRWork, WorkFilters } from '../../types/models';

// Hero banner service
export const heroBannerService = {
  /**
   * Fetch hero banner content for homepage carousel
   * Requirement 1.1: Homepage banner display
   */
  async getHeroBanner(): Promise<HeroBannerResponse> {
    const response = await contentAPIClient.get<HeroBannerResponse>(
      API_ENDPOINTS.HERO_BANNER
    );
    return response.data;
  },
};

// Categories service
export const categoriesService = {
  /**
   * Fetch all industry categories
   * Requirement 1.2: Category sections display
   */
  async getCategories(): Promise<CategoriesResponse> {
    const response = await contentAPIClient.get<CategoriesResponse>(
      API_ENDPOINTS.CATEGORIES
    );
    return response.data;
  },

  /**
   * Fetch category details by slug
   * Requirement 3.1: Category page display
   */
  async getCategoryBySlug(slug: string): Promise<CategoriesResponse> {
    const response = await contentAPIClient.get<CategoriesResponse>(
      API_ENDPOINTS.CATEGORY_DETAIL(slug)
    );
    return response.data;
  },
};

// Works service
export const worksService = {
  /**
   * Fetch VR works with filtering and pagination
   * Requirements: 1.1, 1.2, 3.1 - Work discovery and filtering
   */
  async getWorks(params: WorksRequest = {}): Promise<WorksResponse> {
    const searchParams = new URLSearchParams();
    
    // Add pagination parameters
    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());
    
    // Add filter parameters
    if (params.category) searchParams.set('category', params.category);
    if (params.country) searchParams.set('country', params.country);
    if (params.tags?.length) searchParams.set('tags', params.tags.join(','));
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.search) searchParams.set('search', params.search);

    const endpoint = `${API_ENDPOINTS.WORKS}?${searchParams.toString()}`;
    const response = await contentAPIClient.get<WorksResponse>(endpoint);
    return response.data;
  },

  /**
   * Fetch detailed information for a specific VR work
   * Requirement 2.1: VR work detail page display
   */
  async getWorkById(id: string): Promise<WorkDetailResponse> {
    const response = await contentAPIClient.get<WorkDetailResponse>(
      API_ENDPOINTS.WORK_DETAIL(id)
    );
    return response.data;
  },

  /**
   * Fetch recommended works for a specific work
   * Requirement 2.1: Related works recommendations
   */
  async getWorkRecommendations(id: string): Promise<RecommendationResponse> {
    const response = await contentAPIClient.get<RecommendationResponse>(
      API_ENDPOINTS.WORK_RECOMMENDATIONS(id)
    );
    return response.data;
  },

  /**
   * Search works with advanced filtering
   * Requirement 3.1: Advanced search and filtering
   */
  async searchWorks(query: string, filters?: WorkFilters, page = 1, limit = 20): Promise<WorkSearchResponse> {
    const searchParams = new URLSearchParams();
    
    searchParams.set('q', query);
    searchParams.set('page', page.toString());
    searchParams.set('limit', limit.toString());
    
    // Add filter parameters
    if (filters?.categories?.length) {
      searchParams.set('categories', filters.categories.join(','));
    }
    if (filters?.countries?.length) {
      searchParams.set('countries', filters.countries.join(','));
    }
    if (filters?.tags?.length) {
      searchParams.set('tags', filters.tags.join(','));
    }
    if (filters?.areaRange) {
      searchParams.set('areaMin', filters.areaRange.min.toString());
      searchParams.set('areaMax', filters.areaRange.max.toString());
      searchParams.set('areaUnit', filters.areaRange.unit);
    }
    if (filters?.popularity) {
      searchParams.set('popularity', filters.popularity);
    }

    const endpoint = `${API_ENDPOINTS.SEARCH}?${searchParams.toString()}`;
    const response = await contentAPIClient.get<WorkSearchResponse>(endpoint);
    return response.data;
  },

  /**
   * Get search suggestions for autocomplete
   * Requirement 1.1: Search functionality
   */
  async getSearchSuggestions(query: string): Promise<{ suggestions: string[] }> {
    const searchParams = new URLSearchParams({ q: query });
    const endpoint = `${API_ENDPOINTS.SEARCH_SUGGESTIONS}?${searchParams.toString()}`;
    
    const response = await contentAPIClient.get<{ suggestions: string[] }>(endpoint);
    return response.data;
  },

  /**
   * Get featured works for homepage sections
   * Requirement 1.1: Homepage category sections
   */
  async getFeaturedWorks(category?: string, limit = 8): Promise<WorksResponse> {
    const params: WorksRequest = {
      limit,
      sortBy: 'editors_pick',
    };
    
    if (category) {
      params.category = category;
    }
    
    return this.getWorks(params);
  },

  /**
   * Get popular works for category pages
   * Requirement 3.1: Category page content
   */
  async getPopularWorks(category?: string, limit = 20): Promise<WorksResponse> {
    const params: WorksRequest = {
      limit,
      sortBy: 'popular',
    };
    
    if (category) {
      params.category = category;
    }
    
    return this.getWorks(params);
  },
};

// Analytics service for tracking work interactions
export const analyticsService = {
  /**
   * Track work view for analytics
   * Requirement 2.1: Work interaction tracking
   */
  async trackWorkView(workId: string): Promise<void> {
    try {
      await contentAPIClient.post('/analytics/track', {
        event: 'work_view',
        workId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      // Analytics tracking should not break the user experience
      console.warn('Failed to track work view:', error);
    }
  },

  /**
   * Track work interaction (like, favorite, share)
   * Requirement 2.1: User engagement tracking
   */
  async trackWorkInteraction(workId: string, action: 'like' | 'favorite' | 'share'): Promise<void> {
    try {
      await contentAPIClient.post('/analytics/track', {
        event: 'work_interaction',
        workId,
        action,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.warn('Failed to track work interaction:', error);
    }
  },
};

// Convenience functions for easier imports
export const getHeroBanner = heroBannerService.getHeroBanner;
export const getCategories = categoriesService.getCategories;
export const getCategory = async (slug: string) => {
  const response = await categoriesService.getCategoryBySlug(slug);
  return response.data?.[0] || null;
};
export const getWorks = worksService.getWorks;
export const getWorkById = worksService.getWorkById;
export const searchWorks = worksService.searchWorks;
export const trackWorkView = analyticsService.trackWorkView;
export const trackWorkInteraction = analyticsService.trackWorkInteraction;

// Export all services
export const contentServices = {
  heroBanner: heroBannerService,
  categories: categoriesService,
  works: worksService,
  analytics: analyticsService,
};