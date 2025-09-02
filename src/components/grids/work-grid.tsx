/**
 * Work Grid Component
 * Grid layout with infinite scroll pagination for work discovery
 * Requirements: 1.4, 1.5, 1.6 - Work grid with infinite scroll
 */

'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WorkCard } from '@/components/cards/work-card';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VRWork, WorkFilters } from '@/lib/types/models';
import { useWorks, useLoadMoreWorks } from '@/lib/api/hooks/content';

interface WorkGridProps {
  filters?: WorkFilters;
  initialWorks?: VRWork[];
  className?: string;
  columns?: 2 | 3 | 4;
  showAuthor?: boolean;
  enableInfiniteScroll?: boolean;
}

export function WorkGrid({ 
  filters = {}, 
  initialWorks = [],
  className,
  columns = 3,
  showAuthor = true,
  enableInfiniteScroll = true
}: WorkGridProps) {
  const [works, setWorks] = useState<VRWork[]>(initialWorks);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastWorkElementRef = useRef<HTMLDivElement>(null);

  // Convert filters to API request parameters
  const apiParams = useMemo(() => ({
    page: 1,
    limit: 20,
    category: filters.categories?.[0],
    country: filters.countries?.[0],
    tags: filters.tags,
    sortBy: filters.popularity as 'newest' | 'popular' | 'relevance' | 'editors_pick',
  }), [filters]);

  const { 
    data: worksData, 
    isLoading, 
    error, 
    refetch 
  } = useWorks(apiParams);

  const loadMoreMutation = useLoadMoreWorks();

  // Update works when data changes
  useEffect(() => {
    if (worksData?.works) {
      setWorks(worksData.works);
      setHasMore(worksData.pagination?.hasMore ?? false);
      setPage(1);
    }
  }, [worksData]);

  // Reset when filters change
  useEffect(() => {
    setPage(1);
    setWorks([]);
    setHasMore(true);
    refetch();
  }, [filters, refetch]);

  // Load more works
  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    
    try {
      const nextPage = page + 1;
      const result = await loadMoreMutation.mutateAsync({
        params: { ...apiParams, page: nextPage },
        page: nextPage
      });

      if (result.works.length > 0) {
        setWorks(prev => [...prev, ...result.works]);
        setPage(nextPage);
        setHasMore(result.pagination?.hasMore ?? false);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Failed to load more works:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [page, hasMore, isLoadingMore, loadMoreMutation, apiParams]);

  // Intersection observer for infinite scroll
  useEffect(() => {
    if (!enableInfiniteScroll) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '100px',
      }
    );

    if (lastWorkElementRef.current) {
      observerRef.current.observe(lastWorkElementRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [enableInfiniteScroll, hasMore, isLoadingMore, loadMore]);

  // Grid column classes
  const gridClasses = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  if (isLoading && works.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading works...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to load works</h3>
        <p className="text-muted-foreground mb-4">
          There was an error loading the works. Please try again.
        </p>
        <Button onClick={() => refetch()} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  if (works.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-lg font-semibold mb-2">No works found</h3>
        <p className="text-muted-foreground">
          Try adjusting your filters or search terms to find more works.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Works Grid */}
      <div className={cn(
        "grid gap-6",
        gridClasses[columns]
      )}>
        {works.map((work, index) => (
          <div
            key={work.id}
            ref={index === works.length - 1 ? lastWorkElementRef : undefined}
          >
            <WorkCard 
              work={work} 
              showAuthor={showAuthor}
              priority={index < 6} // Prioritize first 6 images
            />
          </div>
        ))}
      </div>

      {/* Loading More Indicator */}
      {isLoadingMore && (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading more works...</span>
          </div>
        </div>
      )}

      {/* Load More Button (fallback for infinite scroll) */}
      {!enableInfiniteScroll && hasMore && !isLoadingMore && (
        <div className="flex justify-center py-8">
          <Button 
            onClick={loadMore}
            variant="outline"
            size="lg"
          >
            Load More Works
          </Button>
        </div>
      )}

      {/* End of Results */}
      {!hasMore && works.length > 0 && (
        <div className="py-8">
          <div className="text-center text-muted-foreground">
            <div className="text-4xl mb-4">🎉</div>
            <p className="text-lg font-medium mb-2">You've reached the end!</p>
            <p className="text-sm">
              Showing all {works.length} work{works.length !== 1 ? 's' : ''} that match your criteria.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}