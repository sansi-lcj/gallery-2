/**
 * Prefetching hooks for performance optimization
 * Requirements: 1.4, 2.1, 4.3 - Intelligent prefetching on user interactions
 */

'use client';

import { useCallback, useRef } from 'react';
import { useCacheWarming } from '../performance/cache-warming';
import { performanceUtils } from '../performance/monitoring';

// Prefetch configuration
interface PrefetchConfig {
  delay?: number; // Delay before prefetching (ms)
  threshold?: number; // Minimum hover time before prefetching (ms)
  enabled?: boolean; // Whether prefetching is enabled
}

const DEFAULT_CONFIG: Required<PrefetchConfig> = {
  delay: 100,
  threshold: 150,
  enabled: true,
};

/**
 * Hook for prefetching work details on hover
 */
export function usePrefetchWork(workId: string, config: PrefetchConfig = {}) {
  const { prefetchWork } = useCacheWarming();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hoverStartRef = useRef<number | null>(null);
  const prefetchedRef = useRef<boolean>(false);
  
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  const handleMouseEnter = useCallback(() => {
    if (!finalConfig.enabled || !workId || prefetchedRef.current) return;
    
    hoverStartRef.current = Date.now();
    
    timeoutRef.current = setTimeout(() => {
      const hoverDuration = Date.now() - (hoverStartRef.current || 0);
      
      if (hoverDuration >= finalConfig.threshold) {
        const endTiming = performanceUtils.measureDataFetch('Work Prefetch');
        
        prefetchWork(workId)
          .then(() => {
            prefetchedRef.current = true;
            endTiming();
          })
          .catch((error) => {
            console.warn('Work prefetch failed:', error);
            endTiming();
          });
      }
    }, finalConfig.delay);
  }, [workId, prefetchWork, finalConfig]);

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    hoverStartRef.current = undefined;
  }, []);

  const reset = useCallback(() => {
    prefetchedRef.current = false;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    reset,
    isPrefetched: prefetchedRef.current,
  };
}

/**
 * Hook for prefetching author profiles on hover
 */
export function usePrefetchAuthor(authorId: string, config: PrefetchConfig = {}) {
  const { prefetchAuthor } = useCacheWarming();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hoverStartRef = useRef<number | null>(null);
  const prefetchedRef = useRef<boolean>(false);
  
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  const handleMouseEnter = useCallback(() => {
    if (!finalConfig.enabled || !authorId || prefetchedRef.current) return;
    
    hoverStartRef.current = Date.now();
    
    timeoutRef.current = setTimeout(() => {
      const hoverDuration = Date.now() - (hoverStartRef.current || 0);
      
      if (hoverDuration >= finalConfig.threshold) {
        const endTiming = performanceUtils.measureDataFetch('Author Prefetch');
        
        prefetchAuthor(authorId)
          .then(() => {
            prefetchedRef.current = true;
            endTiming();
          })
          .catch((error) => {
            console.warn('Author prefetch failed:', error);
            endTiming();
          });
      }
    }, finalConfig.delay);
  }, [authorId, prefetchAuthor, finalConfig]);

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    hoverStartRef.current = undefined;
  }, []);

  const reset = useCallback(() => {
    prefetchedRef.current = false;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    reset,
    isPrefetched: prefetchedRef.current,
  };
}

/**
 * Hook for intelligent prefetching based on user behavior
 */
export function useIntelligentPrefetch() {
  const { intelligentPrefetch } = useCacheWarming();
  const userHistoryRef = useRef<string[]>([]);
  const currentPageRef = useRef<string>('');

  const trackPageVisit = useCallback((page: string) => {
    currentPageRef.current = page;
    userHistoryRef.current = [...userHistoryRef.current.slice(-9), page]; // Keep last 10 pages
  }, []);

  const triggerIntelligentPrefetch = useCallback((context: {
    currentWork?: string;
    currentCategory?: string;
  } = {}) => {
    const prefetchContext = {
      currentPage: currentPageRef.current,
      userHistory: userHistoryRef.current,
      ...context,
    };

    intelligentPrefetch(prefetchContext).catch((error) => {
      console.warn('Intelligent prefetch failed:', error);
    });
  }, [intelligentPrefetch]);

  return {
    trackPageVisit,
    triggerIntelligentPrefetch,
    getUserHistory: () => [...userHistoryRef.current],
  };
}

/**
 * Hook for prefetching on scroll (for infinite scroll scenarios)
 */
export function usePrefetchOnScroll(
  prefetchFn: () => Promise<void>,
  config: {
    threshold?: number; // Distance from bottom to trigger prefetch (px)
    enabled?: boolean;
  } = {}
) {
  const { threshold = 1000, enabled = true } = config;
  const prefetchingRef = useRef<boolean>(false);
  const lastScrollRef = useRef<number>(0);

  const handleScroll = useCallback(() => {
    if (!enabled || prefetchingRef.current) return;

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight;
    const clientHeight = window.innerHeight;
    
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
    
    // Only prefetch if scrolling down and near bottom
    if (scrollTop > lastScrollRef.current && distanceFromBottom < threshold) {
      prefetchingRef.current = true;
      
      const endTiming = performanceUtils.measureDataFetch('Scroll Prefetch');
      
      prefetchFn()
        .then(() => {
          endTiming();
        })
        .catch((error) => {
          console.warn('Scroll prefetch failed:', error);
          endTiming();
        })
        .finally(() => {
          prefetchingRef.current = false;
        });
    }
    
    lastScrollRef.current = scrollTop;
  }, [prefetchFn, threshold, enabled]);

  const reset = useCallback(() => {
    prefetchingRef.current = false;
  }, []);

  return {
    onScroll: handleScroll,
    reset,
    isPrefetching: prefetchingRef.current,
  };
}

/**
 * Hook for prefetching based on intersection observer
 */
export function usePrefetchOnIntersection(
  prefetchFn: () => Promise<void>,
  config: {
    threshold?: number; // Intersection threshold (0-1)
    rootMargin?: string; // Root margin for intersection observer
    enabled?: boolean;
  } = {}
) {
  const { threshold = 0.1, rootMargin = '100px', enabled = true } = config;
  const observerRef = useRef<IntersectionObserver | null>(null);
  const prefetchedRef = useRef<boolean>(false);

  const observe = useCallback((element: Element | null) => {
    if (!element || !enabled || prefetchedRef.current) return;

    // Disconnect previous observer
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !prefetchedRef.current) {
            prefetchedRef.current = true;
            
            const endTiming = performanceUtils.measureDataFetch('Intersection Prefetch');
            
            prefetchFn()
              .then(() => {
                endTiming();
              })
              .catch((error) => {
                console.warn('Intersection prefetch failed:', error);
                endTiming();
              });
          }
        });
      },
      {
        threshold,
        rootMargin,
      }
    );

    observerRef.current.observe(element);
  }, [prefetchFn, threshold, rootMargin, enabled]);

  const disconnect = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }
  }, []);

  const reset = useCallback(() => {
    prefetchedRef.current = false;
  }, []);

  return {
    observe,
    disconnect,
    reset,
    isPrefetched: prefetchedRef.current,
  };
}

/**
 * Hook for managing multiple prefetch strategies
 */
export function usePrefetchManager() {
  const prefetchStrategies = useRef<Map<string, () => void>>(new Map());

  const registerStrategy = useCallback((key: string, cleanup: () => void) => {
    // Clean up existing strategy
    const existing = prefetchStrategies.current.get(key);
    if (existing) {
      existing();
    }
    
    prefetchStrategies.current.set(key, cleanup);
  }, []);

  const unregisterStrategy = useCallback((key: string) => {
    const cleanup = prefetchStrategies.current.get(key);
    if (cleanup) {
      cleanup();
      prefetchStrategies.current.delete(key);
    }
  }, []);

  const cleanupAll = useCallback(() => {
    prefetchStrategies.current.forEach((cleanup) => cleanup());
    prefetchStrategies.current.clear();
  }, []);

  return {
    registerStrategy,
    unregisterStrategy,
    cleanupAll,
  };
}