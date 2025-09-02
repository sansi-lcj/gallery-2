interface ErrorData {
  message: string;
  stack?: string;
  componentStack?: string;
  errorId?: string;
  timestamp: string;
  url: string;
  userAgent: string;
  level: 'page' | 'component' | 'api' | 'media';
  userId?: string;
  sessionId?: string;
  buildId?: string;
  context?: Record<string, any>;
}

interface ApiErrorData extends Omit<ErrorData, 'level'> {
  level: 'api';
  endpoint: string;
  method: string;
  statusCode?: number;
  responseTime?: number;
}

interface MediaErrorData extends Omit<ErrorData, 'level'> {
  level: 'media';
  mediaType: 'image' | 'video' | '3d' | 'floorplan';
  mediaUrl: string;
  fileSize?: number;
}

class ErrorMonitoring {
  private static instance: ErrorMonitoring;
  private sessionId: string;
  private userId?: string;
  private buildId?: string;

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.buildId = process.env.NEXT_PUBLIC_BUILD_ID;
    this.setupGlobalErrorHandlers();
  }

  static getInstance(): ErrorMonitoring {
    if (!ErrorMonitoring.instance) {
      ErrorMonitoring.instance = new ErrorMonitoring();
    }
    return ErrorMonitoring.instance;
  }

  setUserId(userId: string) {
    this.userId = userId;
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(7)}`;
  }

  private setupGlobalErrorHandlers() {
    if (typeof window === 'undefined') return;

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.logError({
        message: `Unhandled Promise Rejection: ${event.reason}`,
        stack: event.reason?.stack,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: window.navigator.userAgent,
        level: 'api',
        context: { type: 'unhandledrejection' }
      });
    });

    // Handle global JavaScript errors
    window.addEventListener('error', (event) => {
      this.logError({
        message: event.message,
        stack: event.error?.stack,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: window.navigator.userAgent,
        level: 'page',
        context: { 
          type: 'javascript',
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno
        }
      });
    });

    // Handle resource loading errors
    window.addEventListener('error', (event) => {
      const target = event.target as HTMLElement;
      if (target && target !== window) {
        const tagName = target.tagName?.toLowerCase();
        if (['img', 'video', 'script', 'link'].includes(tagName)) {
          this.logMediaError({
            message: `Failed to load ${tagName}: ${(target as any).src || (target as any).href}`,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: window.navigator.userAgent,
            level: 'media',
            mediaType: tagName === 'img' ? 'image' : tagName === 'video' ? 'video' : 'image',
            mediaUrl: (target as any).src || (target as any).href,
            context: { type: 'resource_loading' }
          });
        }
      }
    }, true);
  }

  logError(errorData: ErrorData) {
    const enrichedError = {
      ...errorData,
      sessionId: this.sessionId,
      userId: this.userId,
      buildId: this.buildId,
      errorId: errorData.errorId || this.generateErrorId()
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', enrichedError);
    }

    // Send to monitoring service
    this.sendToMonitoringService(enrichedError);

    // Store locally for offline scenarios
    this.storeErrorLocally(enrichedError);
  }

  logApiError(errorData: ApiErrorData) {
    this.logError(errorData);
  }

  logMediaError(errorData: MediaErrorData) {
    this.logError(errorData);
  }

  private generateErrorId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  private async sendToMonitoringService(errorData: any) {
    try {
      // Only send to monitoring service in browser environment
      if (typeof window === 'undefined') {
        return;
      }

      // Send to your monitoring service (e.g., Sentry, LogRocket, custom endpoint)
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorData),
      });
    } catch (error) {
      console.error('Failed to send error to monitoring service:', error);
    }
  }

  private storeErrorLocally(errorData: any) {
    try {
      // Only store locally in browser environment
      if (typeof window === 'undefined') {
        return;
      }

      const errors = this.getStoredErrors();
      errors.push(errorData);
      
      // Keep only last 50 errors
      const recentErrors = errors.slice(-50);
      
      localStorage.setItem('gallery_errors', JSON.stringify(recentErrors));
    } catch (error) {
      console.error('Failed to store error locally:', error);
    }
  }

  getStoredErrors(): any[] {
    try {
      // Only access localStorage in browser environment
      if (typeof window === 'undefined') {
        return [];
      }

      const stored = localStorage.getItem('gallery_errors');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  clearStoredErrors() {
    try {
      // Only clear localStorage in browser environment
      if (typeof window === 'undefined') {
        return;
      }

      localStorage.removeItem('gallery_errors');
    } catch (error) {
      console.error('Failed to clear stored errors:', error);
    }
  }

  // Send stored errors when connection is restored
  async syncStoredErrors() {
    const errors = this.getStoredErrors();
    if (errors.length === 0) return;

    try {
      await fetch('/api/errors/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ errors }),
      });
      
      this.clearStoredErrors();
    } catch (error) {
      console.error('Failed to sync stored errors:', error);
    }
  }
}

// Export singleton instance
export const errorMonitoring = ErrorMonitoring.getInstance();

// Convenience functions
export function logError(error: Error, context?: Record<string, any>) {
  errorMonitoring.logError({
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
    level: 'component',
    context
  });
}

export function logApiError(
  error: Error, 
  endpoint: string, 
  method: string, 
  statusCode?: number,
  responseTime?: number
) {
  errorMonitoring.logApiError({
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
    level: 'api',
    endpoint,
    method,
    statusCode,
    responseTime
  });
}

export function logMediaError(
  error: Error,
  mediaType: 'image' | 'video' | '3d' | 'floorplan',
  mediaUrl: string,
  fileSize?: number
) {
  errorMonitoring.logMediaError({
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
    level: 'media',
    mediaType,
    mediaUrl,
    fileSize
  });
}