/**
 * Hybrid data merging functions for API + Supabase data
 * Combines existing content APIs with Supabase user-generated content
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { contentServices } from './content';
import { supabaseServices } from './supabase';
import type { VRWork, Author, Collection } from '../../types/models';
import type { WorkDetailResponse, AuthorDetailResponse } from '../../types/api';

// Enhanced work interface with author data
export interface EnhancedVRWork extends VRWork {
  author?: Author;
  authorCollections?: Collection[];
}

// Enhanced author interface with work counts
export interface EnhancedAuthor extends Author {
  workCount: number;
  featuredWorks: VRWork[];
}

// Hybrid data service
export const hybridDataService = {
  /**
   * Get work detail with merged author data from Supabase
   * Requirement 2.1: VR work detail page with author information
   */
  async getEnhancedWorkDetail(workId: string): Promise<EnhancedVRWork> {
    try {
      // Fetch work data from content API
      const workResponse = await contentServices.works.getWorkById(workId);
      
      if (!workResponse.success) {
        throw new Error('Failed to fetch work details');
      }

      const work = workResponse.data;
      let enhancedWork: EnhancedVRWork = { ...work };

      // Try to fetch author data from Supabase if authorId exists
      if (work.authorId) {
        try {
          const authorResponse = await supabaseServices.authors.getAuthorById(work.authorId);
          if (authorResponse.success) {
            enhancedWork.author = authorResponse.data;
            enhancedWork.authorCollections = authorResponse.data.collections;
          }
        } catch (error) {
          // Author data is optional, don't fail if not found
          console.warn(`Author data not found for work ${workId}:`, error);
        }
      }

      // Track work view for analytics
      await contentServices.analytics.trackWorkView(workId);

      return enhancedWork;
    } catch (error) {
      throw new Error(`Failed to fetch enhanced work detail: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * Get author profile with work data from content API
   * Requirement 2.1: Author profile with portfolio
   */
  async getEnhancedAuthorProfile(authorId: string): Promise<EnhancedAuthor> {
    try {
      // Fetch author data from Supabase
      const authorResponse = await supabaseServices.authors.getAuthorById(authorId);
      
      if (!authorResponse.success) {
        throw new Error('Author not found');
      }

      const author = authorResponse.data;

      // Fetch author's works from content API
      const worksResponse = await contentServices.works.getWorks({
        // Note: This assumes the content API supports filtering by authorId
        // Adjust the parameter name based on actual API implementation
        page: 1,
        limit: 50, // Get more works for author profile
      });

      // Filter works by authorId (if API doesn't support direct filtering)
      const authorWorks = worksResponse.success 
        ? worksResponse.data.filter(work => work.authorId === authorId)
        : [];

      // Get featured works (first 8 works sorted by popularity or editor's pick)
      const featuredWorks = authorWorks
        .sort((a, b) => b.metrics.hotScore - a.metrics.hotScore)
        .slice(0, 8);

      const enhancedAuthor: EnhancedAuthor = {
        ...author,
        workCount: authorWorks.length,
        featuredWorks,
      };

      return enhancedAuthor;
    } catch (error) {
      throw new Error(`Failed to fetch enhanced author profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * Get works with author information for listing pages
   * Requirements: 1.1, 1.2, 3.1 - Work listings with author data
   */
  async getWorksWithAuthors(params: {
    page?: number;
    limit?: number;
    category?: string;
    country?: string;
    tags?: string[];
    sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
  } = {}): Promise<{
    works: EnhancedVRWork[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      hasMore: boolean;
    };
  }> {
    try {
      // Fetch works from content API
      const worksResponse = await contentServices.works.getWorks(params);
      
      if (!worksResponse.success) {
        throw new Error('Failed to fetch works');
      }

      // Get unique author IDs
      const authorIds = [...new Set(
        worksResponse.data
          .map(work => work.authorId)
          .filter(Boolean)
      )];

      // Fetch author data from Supabase for all unique authors
      const authorsMap = new Map<string, Author>();
      
      await Promise.allSettled(
        authorIds.map(async (authorId) => {
          try {
            const authorResponse = await supabaseServices.authors.getAuthorById(authorId);
            if (authorResponse.success) {
              authorsMap.set(authorId, authorResponse.data);
            }
          } catch (error) {
            // Individual author fetch failures shouldn't break the whole request
            console.warn(`Failed to fetch author ${authorId}:`, error);
          }
        })
      );

      // Merge work and author data
      const enhancedWorks: EnhancedVRWork[] = worksResponse.data.map(work => ({
        ...work,
        author: work.authorId ? authorsMap.get(work.authorId) : undefined,
      }));

      return {
        works: enhancedWorks,
        pagination: worksResponse.pagination,
      };
    } catch (error) {
      throw new Error(`Failed to fetch works with authors: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * Get homepage data with merged content
   * Requirement 1.1: Homepage with hero banner, categories, and featured works
   */
  async getHomepageData(): Promise<{
    heroBanner: any[];
    categories: any[];
    featuredWorksByCategory: Record<string, EnhancedVRWork[]>;
  }> {
    try {
      // Fetch hero banner and categories in parallel
      const [heroBannerResponse, categoriesResponse] = await Promise.all([
        contentServices.heroBanner.getHeroBanner(),
        contentServices.categories.getCategories(),
      ]);

      if (!heroBannerResponse.success || !categoriesResponse.success) {
        throw new Error('Failed to fetch homepage base data');
      }

      // Fetch featured works for each category
      const featuredWorksByCategory: Record<string, EnhancedVRWork[]> = {};
      
      await Promise.allSettled(
        categoriesResponse.data.map(async (category) => {
          try {
            const worksWithAuthors = await this.getWorksWithAuthors({
              category: category.slug,
              limit: 8,
              sortBy: 'editors_pick',
            });
            featuredWorksByCategory[category.slug] = worksWithAuthors.works;
          } catch (error) {
            console.warn(`Failed to fetch featured works for category ${category.slug}:`, error);
            featuredWorksByCategory[category.slug] = [];
          }
        })
      );

      return {
        heroBanner: heroBannerResponse.data,
        categories: categoriesResponse.data,
        featuredWorksByCategory,
      };
    } catch (error) {
      throw new Error(`Failed to fetch homepage data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * Get category page data with works and author information
   * Requirement 3.1: Category pages with filtered works
   */
  async getCategoryPageData(categorySlug: string, params: {
    page?: number;
    limit?: number;
    country?: string;
    tags?: string[];
    sortBy?: 'newest' | 'popular' | 'relevance' | 'editors_pick';
  } = {}): Promise<{
    category: any;
    works: EnhancedVRWork[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      hasMore: boolean;
    };
  }> {
    try {
      // Fetch category details and works in parallel
      const [categoryResponse, worksWithAuthors] = await Promise.all([
        contentServices.categories.getCategoryBySlug(categorySlug),
        this.getWorksWithAuthors({
          ...params,
          category: categorySlug,
        }),
      ]);

      if (!categoryResponse.success) {
        throw new Error('Category not found');
      }

      return {
        category: categoryResponse.data,
        works: worksWithAuthors.works,
        pagination: worksWithAuthors.pagination,
      };
    } catch (error) {
      throw new Error(`Failed to fetch category page data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * Search works with author information
   * Requirement 3.1: Search functionality with author data
   */
  async searchWorksWithAuthors(
    query: string,
    filters?: any,
    page = 1,
    limit = 20
  ): Promise<{
    works: EnhancedVRWork[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      hasMore: boolean;
    };
    facets?: any;
  }> {
    try {
      // Search works using content API
      const searchResponse = await contentServices.works.searchWorks(query, filters, page, limit);
      
      if (!searchResponse.success) {
        throw new Error('Search failed');
      }

      // Get unique author IDs from search results
      const authorIds = [...new Set(
        searchResponse.data
          .map(work => work.authorId)
          .filter(Boolean)
      )];

      // Fetch author data for search results
      const authorsMap = new Map<string, Author>();
      
      await Promise.allSettled(
        authorIds.map(async (authorId) => {
          try {
            const authorResponse = await supabaseServices.authors.getAuthorById(authorId);
            if (authorResponse.success) {
              authorsMap.set(authorId, authorResponse.data);
            }
          } catch (error) {
            console.warn(`Failed to fetch author ${authorId} for search:`, error);
          }
        })
      );

      // Merge search results with author data
      const enhancedWorks: EnhancedVRWork[] = searchResponse.data.map(work => ({
        ...work,
        author: work.authorId ? authorsMap.get(work.authorId) : undefined,
      }));

      return {
        works: enhancedWorks,
        pagination: searchResponse.pagination,
        facets: searchResponse.facets,
      };
    } catch (error) {
      throw new Error(`Failed to search works with authors: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

// Service is already exported above