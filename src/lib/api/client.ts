/**
 * HTTP client with error handling and retry logic
 * Implements requirements 1.1, 1.2, 2.1, 3.1 for robust API integration
 */

import { API_CONFIG } from './config';
import { logApiError } from '@/lib/error/monitoring';

// Custom error class for API errors
export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'APIError';
  }
}

// Network error class for connection issues
export class NetworkError extends Error {
  constructor(message: string, public originalError?: Error) {
    super(message);
    this.name = 'NetworkError';
  }
}

// Request options interface
export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

// Response wrapper interface
export interface APIResponse<T = any> {
  data: T;
  status: number;
  headers: Headers;
}

// Sleep utility for retry delays
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Exponential backoff calculation
const calculateRetryDelay = (attempt: number, baseDelay: number): number => {
  return baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000;
};

// Check if error is retryable
const isRetryableError = (error: Error | APIError): boolean => {
  if (error instanceof APIError) {
    // Retry on server errors and rate limiting
    return error.status >= 500 || error.status === 429;
  }
  
  if (error instanceof NetworkError) {
    return true;
  }
  
  // Retry on network errors
  return error.message.includes('fetch') || 
         error.message.includes('network') ||
         error.message.includes('timeout');
};

// Main HTTP client class
export class HTTPClient {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private defaultTimeout: number;

  constructor(baseURL: string, defaultHeaders: Record<string, string> = {}) {
    this.baseURL = baseURL.replace(/\/$/, ''); // Remove trailing slash
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...defaultHeaders,
    };
    this.defaultTimeout = API_CONFIG.DEFAULT_TIMEOUT;
  }

  // Main request method with retry logic
  async request<T = any>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<APIResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      timeout = this.defaultTimeout,
      retries = API_CONFIG.RETRY_ATTEMPTS,
      retryDelay = API_CONFIG.RETRY_DELAY,
    } = options;

    const url = `${this.baseURL}${endpoint}`;
    const requestHeaders = { ...this.defaultHeaders, ...headers };

    // Prepare request configuration
    const requestConfig: RequestInit = {
      method,
      headers: requestHeaders,
      signal: AbortSignal.timeout(timeout),
    };

    // Add body for non-GET requests
    if (body && method !== 'GET') {
      requestConfig.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    let lastError: Error = new Error('Unknown error');

    // Retry loop
    for (let attempt = 1; attempt <= retries + 1; attempt++) {
      try {
        const response = await fetch(url, requestConfig);
        
        // Handle HTTP errors
        if (!response.ok) {
          const errorData = await this.parseErrorResponse(response);
          throw new APIError(
            errorData.message || `HTTP ${response.status}: ${response.statusText}`,
            response.status,
            errorData.code,
            errorData.details
          );
        }

        // Parse successful response
        const data = await this.parseSuccessResponse<T>(response);
        
        return {
          data,
          status: response.status,
          headers: response.headers,
        };

      } catch (error) {
        lastError = error as Error;

        // Log error to monitoring system
        const statusCode = lastError instanceof APIError ? lastError.status : undefined;
        logApiError(lastError, endpoint, method, statusCode);

        // Don't retry on the last attempt or non-retryable errors
        if (attempt > retries || !isRetryableError(lastError)) {
          break;
        }

        // Calculate delay for next retry
        const delay = calculateRetryDelay(attempt, retryDelay);
        console.warn(`API request failed (attempt ${attempt}/${retries + 1}), retrying in ${delay}ms:`, error);
        
        await sleep(delay);
      }
    }

    // Transform final error
    if (lastError instanceof APIError) {
      throw lastError;
    }

    // Wrap other errors as NetworkError
    throw new NetworkError(
      `Request failed after ${retries + 1} attempts: ${lastError.message}`,
      lastError
    );
  }

  // Parse error response
  private async parseErrorResponse(response: Response): Promise<{
    message: string;
    code?: string;
    details?: Record<string, any>;
  }> {
    try {
      const contentType = response.headers.get('content-type');
      
      if (contentType?.includes('application/json')) {
        const errorData = await response.json();
        return {
          message: errorData.message || errorData.error || 'Unknown error',
          code: errorData.code,
          details: errorData.details,
        };
      }
      
      return {
        message: await response.text() || `HTTP ${response.status}`,
      };
    } catch {
      return {
        message: `HTTP ${response.status}: ${response.statusText}`,
      };
    }
  }

  // Parse successful response
  private async parseSuccessResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      return await response.json();
    }
    
    if (contentType?.includes('text/')) {
      return await response.text() as unknown as T;
    }
    
    return await response.blob() as unknown as T;
  }

  // Convenience methods
  async get<T = any>(endpoint: string, options?: Omit<RequestOptions, 'method'>): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T = any>(endpoint: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  async put<T = any>(endpoint: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  async patch<T = any>(endpoint: string, body?: any, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  }

  async delete<T = any>(endpoint: string, options?: Omit<RequestOptions, 'method'>): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

// Create default client instance for content API
export const contentAPIClient = new HTTPClient(API_CONFIG.CONTENT_API_BASE, {
  'User-Agent': 'Gallery-2.0-Platform/1.0',
});

// Error classes are already exported above