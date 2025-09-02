'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'component';
}

interface State {
  hasError: boolean;
  error?: Error;
  errorId?: string;
}

class ErrorBoundaryClass extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorId: Math.random().toString(36).substring(7)
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to monitoring service
    this.logError(error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private logError = (error: Error, errorInfo: ErrorInfo) => {
    const errorData = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
      level: this.props.level || 'component'
    };

    // Send to monitoring service (implement based on your monitoring solution)
    if (typeof window !== 'undefined') {
      console.error('Error Boundary Caught:', errorData);
      
      // Send to external monitoring service
      try {
        fetch('/api/errors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(errorData)
        }).catch(console.error);
      } catch (e) {
        console.error('Failed to log error:', e);
      }
    }
  };

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorId: undefined });
  };

  private handleGoHome = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return <ErrorFallback 
        error={this.state.error}
        errorId={this.state.errorId}
        level={this.props.level}
        onRetry={this.handleRetry}
        onGoHome={this.handleGoHome}
      />;
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error?: Error;
  errorId?: string;
  level?: 'page' | 'component';
  onRetry: () => void;
  onGoHome: () => void;
}

function ErrorFallback({ error, errorId, level = 'component', onRetry, onGoHome }: ErrorFallbackProps) {
  const t = useTranslations('errors');
  
  const isPageLevel = level === 'page';

  return (
    <div className={`flex items-center justify-center ${isPageLevel ? 'min-h-screen' : 'min-h-[200px]'} p-4`}>
      <Card className={`w-full ${isPageLevel ? 'max-w-md' : 'max-w-sm'}`}>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-lg">
            {isPageLevel ? t('pageError.title') : t('componentError.title')}
          </CardTitle>
          <CardDescription>
            {isPageLevel ? t('pageError.description') : t('componentError.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {process.env.NODE_ENV === 'development' && error && (
            <div className="rounded-md bg-gray-50 p-3">
              <p className="text-sm font-medium text-gray-900">Error Details:</p>
              <p className="text-xs text-gray-600 mt-1">{error.message}</p>
              {errorId && (
                <p className="text-xs text-gray-500 mt-1">Error ID: {errorId}</p>
              )}
            </div>
          )}
          
          <div className="flex flex-col gap-2">
            <Button onClick={onRetry} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              {t('actions.retry')}
            </Button>
            
            {isPageLevel && (
              <Button variant="outline" onClick={onGoHome} className="w-full">
                <Home className="mr-2 h-4 w-4" />
                {t('actions.goHome')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Wrapper component to handle translations
export function ErrorBoundary(props: Props) {
  return <ErrorBoundaryClass {...props} />;
}

// Convenience components for different levels
export function PageErrorBoundary({ children, onError }: { children: ReactNode; onError?: (error: Error, errorInfo: ErrorInfo) => void }) {
  return (
    <ErrorBoundary level="page" onError={onError}>
      {children}
    </ErrorBoundary>
  );
}

export function ComponentErrorBoundary({ children, fallback, onError }: { children: ReactNode; fallback?: ReactNode; onError?: (error: Error, errorInfo: ErrorInfo) => void }) {
  return (
    <ErrorBoundary level="component" fallback={fallback} onError={onError}>
      {children}
    </ErrorBoundary>
  );
}