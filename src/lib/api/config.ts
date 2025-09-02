/**
 * API configuration and constants
 * Centralized configuration for external API endpoints and settings
 */

// API base URLs - these should be set via environment variables
export const API_CONFIG = {
  // Existing content APIs
  CONTENT_API_BASE: process.env.NEXT_PUBLIC_CONTENT_API_BASE || 'https://api.gallery.com/v1',
  
  // Supabase configuration (handled by Supabase client)
  SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL!,
  SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  
  // External services
  ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
  ALGOLIA_SEARCH_KEY: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY,
  
  // Request timeouts and retry settings
  DEFAULT_TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second base delay
} as const;

// API endpoints
export const API_ENDPOINTS = {
  // Hero banner content
  HERO_BANNER: '/hero-banner',
  
  // Categories
  CATEGORIES: '/categories',
  CATEGORY_DETAIL: (slug: string) => `/categories/${slug}`,
  
  // VR Works
  WORKS: '/works',
  WORK_DETAIL: (id: string) => `/works/${id}`,
  WORK_RECOMMENDATIONS: (id: string) => `/works/${id}/recommendations`,
  
  // Authors (from existing API)
  AUTHORS: '/authors',
  AUTHOR_DETAIL: (id: string) => `/authors/${id}`,
  
  // Search
  SEARCH: '/search',
  SEARCH_SUGGESTIONS: '/search/suggestions',
  
  // Analytics
  ANALYTICS: '/analytics',
} as const;

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Cache keys for React Query
export const CACHE_KEYS = {
  HERO_BANNER: ['hero-banner'],
  CATEGORIES: ['categories'],
  CATEGORY_DETAIL: (slug: string) => ['categories', slug],
  WORKS: (params?: Record<string, any>) => ['works', params],
  WORK_DETAIL: (id: string) => ['works', id],
  WORK_RECOMMENDATIONS: (id: string) => ['works', id, 'recommendations'],
  AUTHORS: (params?: Record<string, any>) => ['authors', params],
  AUTHOR_DETAIL: (id: string) => ['authors', id],
  AUTHOR_COLLECTIONS: (id: string) => ['authors', id, 'collections'],
  SEARCH: (query: string, filters?: Record<string, any>) => ['search', query, filters],
  SEARCH_SUGGESTIONS: (query: string) => ['search', 'suggestions', query],
  LEADS: (params?: Record<string, any>) => ['leads', params],
  ANALYTICS: ['analytics'],
} as const;

// Cache times (in milliseconds)
export const CACHE_TIMES = {
  HERO_BANNER: 1000 * 60 * 30, // 30 minutes
  CATEGORIES: 1000 * 60 * 60, // 1 hour
  WORKS: 1000 * 60 * 10, // 10 minutes
  WORK_DETAIL: 1000 * 60 * 15, // 15 minutes
  AUTHORS: 1000 * 60 * 15, // 15 minutes
  SEARCH: 1000 * 60 * 5, // 5 minutes
  LEADS: 1000 * 60 * 2, // 2 minutes
  ANALYTICS: 1000 * 60 * 5, // 5 minutes
} as const;