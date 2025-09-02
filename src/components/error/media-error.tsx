'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageOff, RefreshCw, Play, FileImage } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface MediaErrorProps {
  type: 'image' | 'video' | '3d' | 'floorplan';
  onRetry?: () => void;
  className?: string;
  showRetry?: boolean;
}

export function MediaError({ type, onRetry, className = '', showRetry = true }: MediaErrorProps) {
  const t = useTranslations('errors.media');
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    if (!onRetry) return;
    
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'video':
        return <Play className="h-8 w-8 text-gray-400" />;
      case '3d':
        return <div className="h-8 w-8 rounded bg-gray-400 flex items-center justify-center text-white text-xs font-bold">3D</div>;
      case 'floorplan':
        return <FileImage className="h-8 w-8 text-gray-400" />;
      default:
        return <ImageOff className="h-8 w-8 text-gray-400" />;
    }
  };

  const getMessage = () => {
    switch (type) {
      case 'video':
        return t('video');
      case '3d':
        return t('3d');
      case 'floorplan':
        return t('floorplan');
      default:
        return t('image');
    }
  };

  return (
    <Card className={`border-dashed ${className}`}>
      <CardContent className="flex flex-col items-center justify-center p-8 text-center">
        <div className="mb-4">
          {getIcon()}
        </div>
        <p className="text-sm text-gray-600 mb-4">
          {getMessage()}
        </p>
        {showRetry && onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={isRetrying}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? t('retrying') : t('retry')}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  showError?: boolean;
  onError?: () => void;
}

export function SafeImage({ 
  src, 
  fallbackSrc, 
  showError = true, 
  onError,
  className = '',
  alt = '',
  ...props 
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setHasError(true);
    }
    onError?.();
  };

  const handleRetry = () => {
    setHasError(false);
    setCurrentSrc(src);
  };

  if (hasError && showError) {
    return (
      <MediaError
        type="image"
        onRetry={handleRetry}
        className={className}
      />
    );
  }

  return (
    <img
      {...props}
      src={currentSrc}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
}

interface SafeVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  fallbackSrc?: string;
  showError?: boolean;
  onError?: () => void;
}

export function SafeVideo({
  src,
  fallbackSrc,
  showError = true,
  onError,
  className = '',
  ...props
}: SafeVideoProps) {
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setHasError(true);
    }
    onError?.();
  };

  const handleRetry = () => {
    setHasError(false);
    setCurrentSrc(src);
  };

  if (hasError && showError) {
    return (
      <MediaError
        type="video"
        onRetry={handleRetry}
        className={className}
      />
    );
  }

  return (
    <video
      {...props}
      src={currentSrc}
      className={className}
      onError={handleError}
    />
  );
}