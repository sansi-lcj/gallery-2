'use client';

import React, { ReactNode, useEffect } from 'react';
import { PageErrorBoundary } from '@/components/error/error-boundary';
import { NetworkStatus } from '@/components/error/api-error';
import { errorMonitoring } from '@/lib/error/monitoring';

interface ErrorProviderProps {
  children: ReactNode;
}

export function ErrorProvider({ children }: ErrorProviderProps) {
  useEffect(() => {
    // Initialize error monitoring
    if (typeof window !== 'undefined') {
      // Set up online/offline event listeners for error syncing
      const handleOnline = () => {
        errorMonitoring.syncStoredErrors();
      };

      window.addEventListener('online', handleOnline);

      return () => {
        window.removeEventListener('online', handleOnline);
      };
    }
  }, []);

  const handlePageError = (error: Error, errorInfo: React.ErrorInfo) => {
    // Additional page-level error handling
    console.error('Page-level error caught:', error, errorInfo);
    
    // You can add additional error reporting here
    // For example, send to analytics or show user feedback form
  };

  return (
    <>
      <NetworkStatus />
      <PageErrorBoundary onError={handlePageError}>
        {children}
      </PageErrorBoundary>
    </>
  );
}

// Hook to access error monitoring from components
export function useErrorMonitoring() {
  const setUserId = (userId: string) => {
    errorMonitoring.setUserId(userId);
  };

  const getStoredErrors = () => {
    return errorMonitoring.getStoredErrors();
  };

  const clearStoredErrors = () => {
    errorMonitoring.clearStoredErrors();
  };

  const syncStoredErrors = () => {
    return errorMonitoring.syncStoredErrors();
  };

  return {
    setUserId,
    getStoredErrors,
    clearStoredErrors,
    syncStoredErrors
  };
}