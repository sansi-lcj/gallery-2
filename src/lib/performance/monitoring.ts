/**
 * Performance monitoring utilities
 * Requirements: 1.4, 2.1, 6.6 - Performance tracking and optimization
 */

// Performance metrics interface
interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  timeToInteractive: number;
}

// Performance monitoring class
export class PerformanceMonitor {
  private metrics: Partial<PerformanceMetrics> = {};
  private observers: PerformanceObserver[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeObservers();
    }
  }

  /**
   * Initialize performance observers
   */
  private initializeObservers(): void {
    // Observe Core Web Vitals
    this.observeWebVitals();
    
    // Observe navigation timing
    this.observeNavigationTiming();
    
    // Observe resource timing
    this.observeResourceTiming();
  }

  /**
   * Observe Core Web Vitals (LCP, FID, CLS)
   */
  private observeWebVitals(): void {
    try {
      // Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as PerformanceEntry & {
          startTime: number;
        };
        
        this.metrics.largestContentfulPaint = lastEntry.startTime;
        this.reportMetric('LCP', lastEntry.startTime);
      });
      
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);

      // First Input Delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
          this.reportMetric('FID', this.metrics.firstInputDelay);
        });
      });
      
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        
        this.metrics.cumulativeLayoutShift = clsValue;
        this.reportMetric('CLS', clsValue);
      });
      
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);

    } catch (error) {
      console.warn('Web Vitals observation not supported:', error);
    }
  }

  /**
   * Observe navigation timing
   */
  private observeNavigationTiming(): void {
    try {
      const navigationObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.metrics.pageLoadTime = entry.loadEventEnd - entry.fetchStart;
          this.reportMetric('Page Load Time', this.metrics.pageLoadTime);
        });
      });
      
      navigationObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(navigationObserver);

    } catch (error) {
      console.warn('Navigation timing observation not supported:', error);
    }
  }

  /**
   * Observe resource timing for critical resources
   */
  private observeResourceTiming(): void {
    try {
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          // Track slow resources
          const loadTime = entry.responseEnd - entry.startTime;
          
          if (loadTime > 1000) { // Resources taking more than 1 second
            console.warn(`Slow resource detected: ${entry.name} (${loadTime}ms)`);
            this.reportSlowResource(entry.name, loadTime);
          }
        });
      });
      
      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.push(resourceObserver);

    } catch (error) {
      console.warn('Resource timing observation not supported:', error);
    }
  }

  /**
   * Report performance metric
   */
  private reportMetric(name: string, value: number): void {
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`Performance Metric - ${name}: ${value}ms`);
    }

    // Send to analytics in production
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'performance_metric', {
        metric_name: name,
        metric_value: Math.round(value),
        page_path: window.location.pathname,
      });
    }

    // Dispatch custom event for other components to listen
    window.dispatchEvent(new CustomEvent('performanceMetric', {
      detail: { name, value },
    }));
  }

  /**
   * Report slow resource
   */
  private reportSlowResource(resourceUrl: string, loadTime: number): void {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'slow_resource', {
        resource_url: resourceUrl,
        load_time: Math.round(loadTime),
        page_path: window.location.pathname,
      });
    }
  }

  /**
   * Measure custom timing
   */
  measureTiming(name: string, startTime: number): number {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    this.reportMetric(name, duration);
    return duration;
  }

  /**
   * Start timing measurement
   */
  startTiming(name: string): () => number {
    const startTime = performance.now();
    
    return () => this.measureTiming(name, startTime);
  }

  /**
   * Measure API call performance
   */
  measureApiCall(url: string, method: string, startTime: number): void {
    const duration = performance.now() - startTime;
    
    // Log slow API calls
    if (duration > 2000) {
      console.warn(`Slow API call: ${method} ${url} (${duration}ms)`);
    }

    // Report to analytics
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'api_performance', {
        api_url: url,
        api_method: method,
        response_time: Math.round(duration),
        is_slow: duration > 2000,
      });
    }
  }

  /**
   * Get current metrics
   */
  getMetrics(): Partial<PerformanceMetrics> {
    return { ...this.metrics };
  }

  /**
   * Get performance score based on Core Web Vitals
   */
  getPerformanceScore(): {
    score: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    details: Record<string, { value: number; score: number; threshold: string }>;
  } {
    const details: Record<string, { value: number; score: number; threshold: string }> = {};
    let totalScore = 0;
    let metricCount = 0;

    // LCP scoring (Good: <2.5s, Needs Improvement: 2.5-4s, Poor: >4s)
    if (this.metrics.largestContentfulPaint) {
      const lcp = this.metrics.largestContentfulPaint;
      let score = 100;
      if (lcp > 4000) score = 0;
      else if (lcp > 2500) score = 50;
      
      details.LCP = {
        value: lcp,
        score,
        threshold: lcp <= 2500 ? 'Good' : lcp <= 4000 ? 'Needs Improvement' : 'Poor',
      };
      totalScore += score;
      metricCount++;
    }

    // FID scoring (Good: <100ms, Needs Improvement: 100-300ms, Poor: >300ms)
    if (this.metrics.firstInputDelay) {
      const fid = this.metrics.firstInputDelay;
      let score = 100;
      if (fid > 300) score = 0;
      else if (fid > 100) score = 50;
      
      details.FID = {
        value: fid,
        score,
        threshold: fid <= 100 ? 'Good' : fid <= 300 ? 'Needs Improvement' : 'Poor',
      };
      totalScore += score;
      metricCount++;
    }

    // CLS scoring (Good: <0.1, Needs Improvement: 0.1-0.25, Poor: >0.25)
    if (this.metrics.cumulativeLayoutShift !== undefined) {
      const cls = this.metrics.cumulativeLayoutShift;
      let score = 100;
      if (cls > 0.25) score = 0;
      else if (cls > 0.1) score = 50;
      
      details.CLS = {
        value: cls,
        score,
        threshold: cls <= 0.1 ? 'Good' : cls <= 0.25 ? 'Needs Improvement' : 'Poor',
      };
      totalScore += score;
      metricCount++;
    }

    const averageScore = metricCount > 0 ? totalScore / metricCount : 0;
    let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
    
    if (averageScore >= 90) grade = 'A';
    else if (averageScore >= 80) grade = 'B';
    else if (averageScore >= 70) grade = 'C';
    else if (averageScore >= 60) grade = 'D';

    return {
      score: Math.round(averageScore),
      grade,
      details,
    };
  }

  /**
   * Cleanup observers
   */
  cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for performance monitoring
export function usePerformanceMonitor() {
  return {
    measureTiming: performanceMonitor.measureTiming.bind(performanceMonitor),
    startTiming: performanceMonitor.startTiming.bind(performanceMonitor),
    measureApiCall: performanceMonitor.measureApiCall.bind(performanceMonitor),
    getMetrics: performanceMonitor.getMetrics.bind(performanceMonitor),
    getPerformanceScore: performanceMonitor.getPerformanceScore.bind(performanceMonitor),
  };
}

// Utility functions for common performance measurements
export const performanceUtils = {
  /**
   * Measure component render time
   */
  measureComponentRender: (componentName: string) => {
    return performanceMonitor.startTiming(`${componentName} Render`);
  },

  /**
   * Measure data fetching time
   */
  measureDataFetch: (dataType: string) => {
    return performanceMonitor.startTiming(`${dataType} Fetch`);
  },

  /**
   * Measure user interaction response time
   */
  measureInteraction: (interactionType: string) => {
    return performanceMonitor.startTiming(`${interactionType} Interaction`);
  },

  /**
   * Report page transition time
   */
  reportPageTransition: (fromPage: string, toPage: string, duration: number) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'page_transition', {
        from_page: fromPage,
        to_page: toPage,
        transition_time: Math.round(duration),
      });
    }
  },
};

// Initialize performance monitoring
export function initializePerformanceMonitoring(): void {
  if (typeof window !== 'undefined') {
    // Set up page visibility change tracking
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        // Report final metrics when page becomes hidden
        const score = performanceMonitor.getPerformanceScore();
        
        if (window.gtag) {
          window.gtag('event', 'page_performance_score', {
            performance_score: score.score,
            performance_grade: score.grade,
            page_path: window.location.pathname,
          });
        }
      }
    });

    // Set up beforeunload to report final metrics
    window.addEventListener('beforeunload', () => {
      const metrics = performanceMonitor.getMetrics();
      
      // Send final metrics using sendBeacon for reliability
      if (navigator.sendBeacon && window.gtag) {
        const data = JSON.stringify({
          event: 'page_unload_metrics',
          metrics,
          page_path: window.location.pathname,
        });
        
        navigator.sendBeacon('/api/analytics/performance', data);
      }
    });
  }
}

// Global type declaration for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}