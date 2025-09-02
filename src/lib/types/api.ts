/**
 * API response types for existing content APIs
 * Based on requirements 2.2, 2.3
 */

import { VRWork, Author, Collection, Lead, WorkFilters, Pagination } from './models';

// Generic API response wrapper
export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// Paginated API response
export interface PaginatedAPIResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
  message?: string;
  error?: string;
}

// Hero banner content from existing API
export interface HeroBannerItem {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  ctaText: string;
  ctaUrl: string;
  workId?: string;
  order: number;
}

export type HeroBannerResponse = APIResponse<HeroBannerItem[]>;

// Category data from existing API
export interface CategoryData {
  id: string;
  name: string;
  description: string;
  slug: string;
  icon?: string;
  workCount: number;
  featuredWorks: string[]; // Work IDs
}

export type CategoriesResponse = APIResponse<CategoryData[]>;

// VR Works API responses
export type WorksResponse = PaginatedAPIResponse<VRWork>;
export type WorkDetailResponse = APIResponse<VRWork>;

// Author API responses
export type AuthorsResponse = PaginatedAPIResponse<Author>;
export type AuthorDetailResponse = APIResponse<Author>;

// Collection API responses
export type CollectionsResponse = APIResponse<Collection[]>;
export type CollectionDetailResponse = APIResponse<Collection>;

// Lead API responses
export type LeadsResponse = PaginatedAPIResponse<Lead>;
export type LeadDetailResponse = APIResponse<Lead>;

// Search API responses
export interface SearchResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
  facets?: {
    categories: Array<{ name: string; count: number }>;
    countries: Array<{ name: string; count: number }>;
    tags: Array<{ name: string; count: number }>;
  };
  query?: string;
  filters?: WorkFilters;
}

export type WorkSearchResponse = SearchResponse<VRWork>;

// Recommendation API response
export interface RecommendationResponse {
  success: boolean;
  data: {
    works: VRWork[];
    reason: 'category' | 'location' | 'author' | 'tags' | 'editorial';
    title: string;
  }[];
}

// Analytics API response
export interface AnalyticsData {
  workViews: number;
  totalLikes: number;
  totalFavorites: number;
  leadSubmissions: number;
  conversionRate: number;
  topCategories: Array<{ category: string; count: number }>;
  topCountries: Array<{ country: string; count: number }>;
}

export type AnalyticsResponse = APIResponse<AnalyticsData>;

// Form submission responses
export interface FormSubmissionResponse {
  success: boolean;
  leadId?: string;
  message: string;
  error?: string;
}

// File upload response
export interface FileUploadResponse {
  success: boolean;
  url: string;
  filename: string;
  size: number;
  error?: string;
}

// Batch operation response
export interface BatchOperationResponse {
  success: boolean;
  processed: number;
  failed: number;
  errors?: Array<{ id: string; error: string }>;
}

// API error response
export interface APIError {
  success: false;
  error: string;
  code?: string;
  details?: Record<string, any>;
}

// Type guards for API responses
export function isAPIError(response: any): response is APIError {
  return response && response.success === false && typeof response.error === 'string';
}

export function isSuccessResponse<T>(response: APIResponse<T> | APIError): response is APIResponse<T> {
  return response.success === true;
}

// Request types for API calls
export interface WorksRequest {
  page?: number;
  limit?: number;
  category?: string;
  country?: string;
  tags?: string[];
  sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
  search?: string;
}

export interface AuthorsRequest {
  page?: number;
  limit?: number;
  country?: string;
  verified?: boolean;
  hasWorks?: boolean;
}

export interface LeadsRequest {
  page?: number;
  limit?: number;
  status?: Lead['status'];
  type?: Lead['type'];
  assignedTo?: string;
  dateFrom?: string;
  dateTo?: string;
}