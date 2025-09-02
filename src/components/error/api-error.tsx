'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface ApiErrorProps {
  error?: Error | null;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
  variant?: 'card' | 'inline' | 'minimal';
}

export function ApiError({ 
  error, 
  onRetry, 
  isRetrying = false, 
  className = '',
  variant = 'card'
}: ApiErrorProps) {
  const t = useTranslations('errors.api');

  const getErrorType = (error?: Error | null) => {
    if (!error) return 'unknown';
    
    const message = error.message.toLowerCase();
    
    if (message.includes('network') || message.includes('fetch')) {
      return 'network';
    }
    if (message.includes('timeout')) {
      return 'timeout';
    }
    if (message.includes('404') || message.includes('not found')) {
      return 'notFound';
    }
    if (message.includes('500') || message.includes('server')) {
      return 'server';
    }
    if (message.includes('401') || message.includes('unauthorized')) {
      return 'unauthorized';
    }
    if (message.includes('403') || message.includes('forbidden')) {
      return 'forbidden';
    }
    
    return 'unknown';
  };

  const errorType = getErrorType(error);

  const getErrorMessage = () => {
    switch (errorType) {
      case 'network':
        return t('network');
      case 'timeout':
        return t('timeout');
      case 'notFound':
        return t('notFound');
      case 'server':
        return t('server');
      case 'unauthorized':
        return t('unauthorized');
      case 'forbidden':
        return t('forbidden');
      default:
        return t('unknown');
    }
  };

  const getIcon = () => {
    switch (errorType) {
      case 'network':
        return <WifiOff className="h-5 w-5 text-red-500" />;
      case 'timeout':
        return <Wifi className="h-5 w-5 text-orange-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-red-500" />;
    }
  };

  if (variant === 'minimal') {
    return (
      <div className={`flex items-center gap-2 text-sm text-red-600 ${className}`}>
        {getIcon()}
        <span>{getErrorMessage()}</span>
        {onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
            className="h-auto p-1 text-red-600 hover:text-red-700"
          >
            <RefreshCw className={`h-3 w-3 ${isRetrying ? 'animate-spin' : ''}`} />
          </Button>
        )}
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={`flex items-center justify-between rounded-md border border-red-200 bg-red-50 p-3 ${className}`}>
        <div className="flex items-center gap-2">
          {getIcon()}
          <span className="text-sm text-red-800">{getErrorMessage()}</span>
        </div>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
            className="border-red-300 text-red-700 hover:bg-red-100"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? t('retrying') : t('retry')}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className={`border-red-200 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          {getIcon()}
          <CardTitle className="text-base text-red-800">
            {t('title')}
          </CardTitle>
        </div>
        <CardDescription className="text-red-600">
          {getErrorMessage()}
        </CardDescription>
      </CardHeader>
      {onRetry && (
        <CardContent className="pt-0">
          <Button
            variant="outline"
            onClick={onRetry}
            disabled={isRetrying}
            className="w-full border-red-300 text-red-700 hover:bg-red-50"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? t('retrying') : t('retry')}
          </Button>
        </CardContent>
      )}
    </Card>
  );
}

interface NetworkStatusProps {
  className?: string;
}

export function NetworkStatus({ className = '' }: NetworkStatusProps) {
  const [isOnline, setIsOnline] = React.useState(true);
  const t = useTranslations('errors.network');

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    setIsOnline(navigator.onLine);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 bg-red-600 text-white p-2 text-center text-sm ${className}`}>
      <div className="flex items-center justify-center gap-2">
        <WifiOff className="h-4 w-4" />
        {t('offline')}
      </div>
    </div>
  );
}