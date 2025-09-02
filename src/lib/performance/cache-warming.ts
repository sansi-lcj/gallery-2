/**
 * Cache warming and prefetching utilities
 * Requirements: 1.4, 2.1, 4.3, 6.6 - Performance optimization through strategic caching
 */

import { queryClient, prefetchUtils } from '../api/query-client';
import { CACHE_KEYS, CACHE_TIMES } from '../api/config';
import { contentServices } from '../api/services/content';
import { hybridDataService } from '../api/services/hybrid';

// Cache warming strategies
export class CacheWarmingManager {
  private warmingInProgress = new Set<string>();

  /**
   * Warm homepage cache on app initialization
   * Requirement 1.4: Fast homepage loading
   */
  async warmHomepageCache(): Promise<void> {
    const key = 'homepage-warming';
    if (this.warmingInProgress.has(key)) return;
    
    this.warmingInProgress.add(key);
    
    try {
      // Prefetch critical homepage data
      await Promise.allSettled([
        prefetchUtils.prefetchHomepage(),
        prefetchUtils.prefetchCategories(),
        this.warmPopularWorksCache(),
      ]);
      
      console.log('Homepage cache warmed successfully');
    } catch (error) {
      console.warn('Homepage cache warming failed:', error);
    } finally {
      this.warmingInProgress.delete(key);
    }
  }

  /**
   * Warm popular works cache
   * Requirement 1.4: Fast work discovery
   */
  async warmPopularWorksCache(): Promise<void> {
    const key = 'popular-works-warming';
    if (this.warmingInProgress.has(key)) return;
    
    this.warmingInProgress.add(key);
    
    try {
      // Prefetch popular works for each major category
      const categoriesResponse = await contentServices.categories.getCategories();
      
      if (categoriesResponse.success) {
        const topCategories = categoriesResponse.data.slice(0, 5); // Top 5 categories
        
        await Promise.allSettled(
          topCategories.map(async (category) => {
            await queryClient.prefetchQuery({
              queryKey: CACHE_KEYS.WORKS({ category: category.slug, sortBy: 'popular' }),
              queryFn: () => hybridDataService.getWorksWithAuthors({
                category: category.slug,
                sortBy: 'popular',
                limit: 20,
              }),
              staleTime: CACHE_TIMES.WORKS,
            });
          })
        );
      }
      
      console.log('Popular works cache warmed successfully');
    } catch (error) {
      console.warn('Popular works cache warming failed:', error);
    } finally {
      this.warmingInProgress.delete(key);
    }
  }

  /**
   * Warm category pages cache
   * Requirement 1.4: Fast category browsing
   */
  async warmCategoryPagesCache(): Promise<void> {
    const key = 'category-pages-warming';
    if (this.warmingInProgress.has(key)) return;
    
    this.warmingInProgress.add(key);
    
    try {
      const categoriesResponse = await contentServices.categories.getCategories();
      
      if (categoriesResponse.success) {
        // Warm cache for top categories
        const topCategories = categoriesResponse.data
          .sort((a, b) => b.workCount - a.workCount)
          .slice(0, 8);
        
        await Promise.allSettled(
          topCategories.map(async (category) => {
            await queryClient.prefetchQuery({
              queryKey: CACHE_KEYS.CATEGORY_DETAIL(category.slug),
              queryFn: () => hybridDataService.getCategoryPageData(category.slug, {
                page: 1,
                limit: 20,
                sortBy: 'editors_pick',
              }),
              staleTime: CACHE_TIMES.CATEGORIES,
            });
          })
        );
      }
      
      console.log('Category pages cache warmed successfully');
    } catch (error) {
      console.warn('Category pages cache warming failed:', error);
    } finally {
      this.warmingInProgress.delete(key);
    }
  }

  /**
   * Prefetch work detail on hover
   * Requirement 2.1: Fast work detail loading
   */
  async prefetchWorkDetail(workId: string): Promise<void> {
    const key = `work-detail-${workId}`;
    if (this.warmingInProgress.has(key)) return;
    
    this.warmingInProgress.add(key);
    
    try {
      await queryClient.prefetchQuery({
        queryKey: CACHE_KEYS.WORK_DETAIL(workId),
        queryFn: () => hybridDataService.getEnhancedWorkDetail(workId),
        staleTime: CACHE_TIMES.WORK_DETAIL,
      });
      
      // Also prefetch recommendations
      await queryClient.prefetchQuery({
        queryKey: CACHE_KEYS.WORK_RECOMMENDATIONS(workId),
        queryFn: () => contentServices.works.getWorkRecommendations(workId),
        staleTime: CACHE_TIMES.WORKS,
      });
    } catch (error) {
      console.warn(`Work detail prefetch failed for ${workId}:`, error);
    } finally {
      this.warmingInProgress.delete(key);
    }
  }

  /**
   * Prefetch author profile on hover
   * Requirement 4.3: Fast author profile loading
   */
  async prefetchAuthorProfile(authorId: string): Promise<void> {
    const key = `author-profile-${authorId}`;
    if (this.warmingInProgress.has(key)) return;
    
    this.warmingInProgress.add(key);
    
    try {
      await queryClient.prefetchQuery({
        queryKey: CACHE_KEYS.AUTHOR_DETAIL(authorId),
        queryFn: () => hybridDataService.getEnhancedAuthorProfile(authorId),
        staleTime: CACHE_TIMES.AUTHORS,
      });
      
      // Also prefetch author collections
      await queryClient.prefetchQuery({
        queryKey: CACHE_KEYS.AUTHOR_COLLECTIONS(authorId),
        queryFn: async () => {
          const profile = await hybridDataService.getEnhancedAuthorProfile(authorId);
          return profile.collections || [];
        },
        staleTime: CACHE_TIMES.AUTHORS,
      });
    } catch (error) {
      console.warn(`Author profile prefetch failed for ${authorId}:`, error);
    } finally {
      this.warmingInProgress.delete(key);
    }
  }

  /**
   * Intelligent prefetching based on user behavior
   * Requirement 6.6: Predictive caching
   */
  async intelligentPrefetch(context: {
    currentPage: string;
    userHistory: string[];
    currentWork?: string;
    currentCategory?: string;
  }): Promise<void> {
    const { currentPage, userHistory, currentWork, currentCategory } = context;
    
    try {
      // Prefetch based on current page context
      switch (currentPage) {
        case 'homepage':
          // Prefetch popular categories and featured works
          await this.warmPopularWorksCache();
          break;
          
        case 'category':
          if (currentCategory) {
            // Prefetch next page of results
            await queryClient.prefetchQuery({
              queryKey: CACHE_KEYS.WORKS({ category: currentCategory, page: 2 }),
              queryFn: () => hybridDataService.getWorksWithAuthors({
                category: currentCategory,
                page: 2,
                limit: 20,
              }),
              staleTime: CACHE_TIMES.WORKS,
            });
          }
          break;
          
        case 'work-detail':
          if (currentWork) {
            // Prefetch related works and author profile
            const workData = queryClient.getQueryData(CACHE_KEYS.WORK_DETAIL(currentWork));
            if (workData && (workData as any).authorId) {
              await this.prefetchAuthorProfile((workData as any).authorId);
            }
          }
          break;
      }
      
      // Prefetch based on user history patterns
      await this.prefetchBasedOnHistory(userHistory);
      
    } catch (error) {
      console.warn('Intelligent prefetch failed:', error);
    }
  }

  /**
   * Prefetch based on user browsing history
   */
  private async prefetchBasedOnHistory(history: string[]): Promise<void> {
    if (history.length < 2) return;
    
    // Analyze patterns in user history
    const categoryPattern = this.extractCategoryPattern(history);
    const authorPattern = this.extractAuthorPattern(history);
    
    // Prefetch likely next categories
    if (categoryPattern.length > 0) {
      await Promise.allSettled(
        categoryPattern.slice(0, 3).map(category =>
          queryClient.prefetchQuery({
            queryKey: CACHE_KEYS.WORKS({ category, sortBy: 'popular' }),
            queryFn: () => hybridDataService.getWorksWithAuthors({
              category,
              sortBy: 'popular',
              limit: 10,
            }),
            staleTime: CACHE_TIMES.WORKS,
          })
        )
      );
    }
    
    // Prefetch likely author profiles
    if (authorPattern.length > 0) {
      await Promise.allSettled(
        authorPattern.slice(0, 2).map(authorId =>
          this.prefetchAuthorProfile(authorId)
        )
      );
    }
  }

  /**
   * Extract category browsing patterns
   */
  private extractCategoryPattern(history: string[]): string[] {
    const categoryVisits = new Map<string, number>();
    
    history.forEach(url => {
      const categoryMatch = url.match(/\/categories\/([^\/]+)/);
      if (categoryMatch) {
        const category = categoryMatch[1];
        categoryVisits.set(category, (categoryVisits.get(category) || 0) + 1);
      }
    });
    
    return Array.from(categoryVisits.entries())
      .sort(([, a], [, b]) => b - a)
      .map(([category]) => category);
  }

  /**
   * Extract author browsing patterns
   */
  private extractAuthorPattern(history: string[]): string[] {
    const authorVisits = new Map<string, number>();
    
    history.forEach(url => {
      const authorMatch = url.match(/\/authors\/([^\/]+)/);
      if (authorMatch) {
        const authorId = authorMatch[1];
        authorVisits.set(authorId, (authorVisits.get(authorId) || 0) + 1);
      }
    });
    
    return Array.from(authorVisits.entries())
      .sort(([, a], [, b]) => b - a)
      .map(([authorId]) => authorId);
  }

  /**
   * Clear expired cache entries
   */
  async clearExpiredCache(): Promise<void> {
    try {
      // Get all queries from cache
      const queryCache = queryClient.getQueryCache();
      const queries = queryCache.getAll();
      
      // Remove expired queries
      queries.forEach(query => {
        if (query.isStale()) {
          queryClient.removeQueries({ queryKey: query.queryKey });
        }
      });
      
      console.log('Expired cache entries cleared');
    } catch (error) {
      console.warn('Cache cleanup failed:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    totalQueries: number;
    staleQueries: number;
    cacheSize: number;
  } {
    const queryCache = queryClient.getQueryCache();
    const queries = queryCache.getAll();
    
    return {
      totalQueries: queries.length,
      staleQueries: queries.filter(q => q.isStale()).length,
      cacheSize: queries.reduce((size, query) => {
        try {
          return size + JSON.stringify(query.state.data).length;
        } catch {
          return size;
        }
      }, 0),
    };
  }
}

// Export singleton instance
export const cacheWarmingManager = new CacheWarmingManager();

// React hooks for component usage
export function useCacheWarming() {
  return {
    warmHomepage: () => cacheWarmingManager.warmHomepageCache(),
    prefetchWork: (workId: string) => cacheWarmingManager.prefetchWorkDetail(workId),
    prefetchAuthor: (authorId: string) => cacheWarmingManager.prefetchAuthorProfile(authorId),
    intelligentPrefetch: (context: Parameters<typeof cacheWarmingManager.intelligentPrefetch>[0]) =>
      cacheWarmingManager.intelligentPrefetch(context),
    getCacheStats: () => cacheWarmingManager.getCacheStats(),
  };
}

// Initialize cache warming on app start
export function initializeCacheWarming(): void {
  // Warm critical caches on app initialization
  if (typeof window !== 'undefined') {
    // Wait for initial render to complete
    setTimeout(() => {
      cacheWarmingManager.warmHomepageCache();
    }, 1000);
    
    // Set up periodic cache cleanup
    setInterval(() => {
      cacheWarmingManager.clearExpiredCache();
    }, 5 * 60 * 1000); // Every 5 minutes
  }
}