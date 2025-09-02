'use client';

import React, { useCallback, useState } from 'react';
import { logError, logApiError, logMediaError } from '@/lib/error/monitoring';

interface UseErrorHandlerOptions {
  onError?: (error: Error) => void;
  showToast?: boolean;
  logError?: boolean;
}

interface ErrorState {
  error: Error | null;
  isError: boolean;
  errorId?: string;
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}) {
  const { onError, showToast = false, logError: shouldLog = true } = options;
  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    isError: false
  });

  const handleError = useCallback((error: Error, context?: Record<string, any>) => {
    const errorId = `err_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    setErrorState({
      error,
      isError: true,
      errorId
    });

    if (shouldLog) {
      logError(error, { ...context, errorId });
    }

    if (onError) {
      onError(error);
    }

    if (showToast && typeof window !== 'undefined') {
      // You can integrate with your toast system here
      console.error('Error occurred:', error.message);
    }
  }, [onError, showToast, shouldLog]);

  const handleApiError = useCallback((
    error: Error,
    endpoint: string,
    method: string,
    statusCode?: number,
    responseTime?: number
  ) => {
    const errorId = `api_err_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    setErrorState({
      error,
      isError: true,
      errorId
    });

    if (shouldLog) {
      logApiError(error, endpoint, method, statusCode, responseTime);
    }

    if (onError) {
      onError(error);
    }
  }, [onError, shouldLog]);

  const handleMediaError = useCallback((
    error: Error,
    mediaType: 'image' | 'video' | '3d' | 'floorplan',
    mediaUrl: string,
    fileSize?: number
  ) => {
    const errorId = `media_err_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    setErrorState({
      error,
      isError: true,
      errorId
    });

    if (shouldLog) {
      logMediaError(error, mediaType, mediaUrl, fileSize);
    }

    if (onError) {
      onError(error);
    }
  }, [onError, shouldLog]);

  const clearError = useCallback(() => {
    setErrorState({
      error: null,
      isError: false,
      errorId: undefined
    });
  }, []);

  const retry = useCallback((retryFn: () => void | Promise<void>) => {
    clearError();
    try {
      const result = retryFn();
      if (result instanceof Promise) {
        result.catch(handleError);
      }
    } catch (error) {
      handleError(error as Error);
    }
  }, [clearError, handleError]);

  return {
    ...errorState,
    handleError,
    handleApiError,
    handleMediaError,
    clearError,
    retry
  };
}

// Hook for API calls with automatic error handling
export function useApiCall<T = any>(
  apiCall: () => Promise<T>,
  options: UseErrorHandlerOptions & {
    endpoint?: string;
    method?: string;
  } = {}
) {
  const { endpoint = 'unknown', method = 'GET', ...errorOptions } = options;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<T | null>(null);
  const { handleApiError, ...errorHandler } = useErrorHandler(errorOptions);

  const execute = useCallback(async () => {
    setLoading(true);
    const startTime = Date.now();
    
    try {
      const result = await apiCall();
      setData(result);
      return result;
    } catch (error) {
      const responseTime = Date.now() - startTime;
      const statusCode = (error as any)?.status || (error as any)?.statusCode;
      
      handleApiError(
        error as Error,
        endpoint,
        method,
        statusCode,
        responseTime
      );
      throw error;
    } finally {
      setLoading(false);
    }
  }, [apiCall, endpoint, method, handleApiError]);

  const retry = useCallback(() => {
    errorHandler.clearError();
    return execute();
  }, [errorHandler, execute]);

  return {
    loading,
    data,
    execute,
    retry,
    ...errorHandler
  };
}

// Hook for media loading with error handling
export function useMediaLoader(
  mediaUrl: string,
  mediaType: 'image' | 'video' | '3d' | 'floorplan',
  options: UseErrorHandlerOptions = {}
) {
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const { handleMediaError, ...errorHandler } = useErrorHandler(options);

  const load = useCallback(() => {
    setLoading(true);
    setLoaded(false);
    errorHandler.clearError();

    if (mediaType === 'image') {
      const img = new Image();
      img.onload = () => {
        setLoaded(true);
        setLoading(false);
      };
      img.onerror = () => {
        const error = new Error(`Failed to load image: ${mediaUrl}`);
        handleMediaError(error, mediaType, mediaUrl);
        setLoading(false);
      };
      img.src = mediaUrl;
    } else if (mediaType === 'video') {
      const video = document.createElement('video');
      video.onloadeddata = () => {
        setLoaded(true);
        setLoading(false);
      };
      video.onerror = () => {
        const error = new Error(`Failed to load video: ${mediaUrl}`);
        handleMediaError(error, mediaType, mediaUrl);
        setLoading(false);
      };
      video.src = mediaUrl;
    } else {
      // For 3D and floorplan, we'll assume they load successfully
      // You can implement specific loading logic for these types
      setTimeout(() => {
        setLoaded(true);
        setLoading(false);
      }, 100);
    }
  }, [mediaUrl, mediaType, handleMediaError, errorHandler]);

  const retry = useCallback(() => {
    load();
  }, [load]);

  // Auto-load on mount and when URL changes
  React.useEffect(() => {
    if (mediaUrl) {
      load();
    }
  }, [mediaUrl, load]);

  return {
    loading,
    loaded,
    retry,
    ...errorHandler
  };
}