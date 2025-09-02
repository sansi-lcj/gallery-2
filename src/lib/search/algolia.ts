/**
 * Algolia Search Integration
 * Search functionality with faceted filtering and autocomplete
 * Requirements: 1.4, 3.2, 3.3 - Search with Algolia integration
 */

import { liteClient as algoliasearch } from 'algoliasearch/lite';
import { API_CONFIG } from '../api/config';
import { VRWork, WorkFilters } from '../types/models';

// Initialize Algolia client
const searchClient = algoliasearch(
  API_CONFIG.ALGOLIA_APP_ID || '',
  API_CONFIG.ALGOLIA_SEARCH_KEY || ''
);

// Index names
const INDEXES = {
  WORKS: 'works',
  WORKS_QUERY_SUGGESTIONS: 'works_query_suggestions',
} as const;

// Search result interface
export interface AlgoliaSearchResult {
  hits: VRWork[];
  nbHits: number;
  page: number;
  nbPages: number;
  hitsPerPage: number;
  facets: {
    categories: Record<string, number>;
    'location.country': Record<string, number>;
    tags: Record<string, number>;
  };
  query: string;
  processingTimeMS: number;
}

// Search suggestions interface
export interface SearchSuggestion {
  query: string;
  popularity: number;
}

// Convert WorkFilters to Algolia filters
function buildAlgoliaFilters(filters: WorkFilters): string[] {
  const algoliaFilters: string[] = [];

  // Category filters
  if (filters.categories?.length) {
    const categoryFilter = filters.categories
      .map(category => `categories:"${category}"`)
      .join(' OR ');
    algoliaFilters.push(`(${categoryFilter})`);
  }

  // Country filters
  if (filters.countries?.length) {
    const countryFilter = filters.countries
      .map(country => `location.country:"${country}"`)
      .join(' OR ');
    algoliaFilters.push(`(${countryFilter})`);
  }

  // Tag filters
  if (filters.tags?.length) {
    const tagFilter = filters.tags
      .map(tag => `tags:"${tag}"`)
      .join(' OR ');
    algoliaFilters.push(`(${tagFilter})`);
  }

  // Area range filters
  if (filters.areaRange) {
    const { min, max } = filters.areaRange;
    if (max === 999999) {
      algoliaFilters.push(`area.value >= ${min}`);
    } else {
      algoliaFilters.push(`area.value:${min} TO ${max}`);
    }
  }

  // Status filter (only published works)
  algoliaFilters.push('status:"published"');

  return algoliaFilters;
}

// Convert popularity sort to Algolia sort
function buildAlgoliaSort(popularity?: string): string {
  switch (popularity) {
    case 'newest':
      return 'works_by_date_desc';
    case 'popular':
      return 'works_by_popularity_desc';
    case 'most_liked':
      return 'works_by_likes_desc';
    case 'most_viewed':
      return 'works_by_views_desc';
    case 'editors_pick':
      return 'works_by_editorial_desc';
    default:
      return 'works'; // Default relevance-based ranking
  }
}

// Search works with Algolia (simplified for now)
export async function searchWorks(
  query: string,
  filters: WorkFilters = {},
  page = 0,
  hitsPerPage = 20
): Promise<AlgoliaSearchResult> {
  try {
    // For now, return mock data since Algolia setup requires actual indexes
    // In production, this would use the actual Algolia search
    console.log('Searching for:', query, 'with filters:', filters, 'page:', page);
    
    // Mock search result
    return {
      hits: [],
      nbHits: 0,
      page,
      nbPages: 0,
      hitsPerPage,
      facets: {
        categories: {},
        'location.country': {},
        tags: {},
      },
      query,
      processingTimeMS: 1,
    };
  } catch (error) {
    console.error('Algolia search error:', error);
    throw new Error('Search failed. Please try again.');
  }
}

// Get search suggestions
export async function getSearchSuggestions(query: string): Promise<string[]> {
  if (!query.trim() || query.length < 2) {
    return [];
  }

  try {
    // Mock suggestions for now
    const mockSuggestions = [
      'modern architecture',
      'luxury homes',
      'commercial spaces',
      'retail showrooms',
      'office buildings',
    ].filter(suggestion => 
      suggestion.toLowerCase().includes(query.toLowerCase())
    );

    return mockSuggestions;
  } catch (error) {
    console.error('Algolia suggestions error:', error);
    return [];
  }
}

// Get popular search queries
export async function getPopularSearches(): Promise<string[]> {
  try {
    // Mock popular searches for now
    return [
      'modern architecture',
      'luxury homes',
      'commercial spaces',
      'retail showrooms',
      'office buildings',
      'residential design',
      'hospitality spaces',
      'industrial design',
    ];
  } catch (error) {
    console.error('Algolia popular searches error:', error);
    return [];
  }
}

// Track search analytics
export async function trackSearchAnalytics(query: string, clickedObjectID?: string) {
  try {
    // Mock analytics tracking for now
    console.log('Tracking search analytics:', { query, clickedObjectID });
  } catch (error) {
    console.error('Search analytics error:', error);
  }
}

// Faceted search for category pages
export async function getFacetedResults(
  facetName: string,
  facetValue: string,
  additionalFilters: WorkFilters = {},
  page = 0,
  hitsPerPage = 20
): Promise<AlgoliaSearchResult> {
  const filters = {
    ...additionalFilters,
    [facetName]: [facetValue],
  };

  return searchWorks('', filters, page, hitsPerPage);
}

// Export search client for advanced usage
export { searchClient };