'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ComponentErrorBoundary } from '@/components/error/error-boundary';
import { ApiError } from '@/components/error/api-error';
import { SafeImage, SafeVideo, MediaError } from '@/components/error/media-error';
import { useErrorHandler, useApiCall, useMediaLoader } from '@/lib/hooks/use-error-handler';
import { contentAPIClient } from '@/lib/api/client';

// Component that throws an error for testing
function ErrorThrowingComponent() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('This is a test error from ErrorThrowingComponent');
  }

  return (
    <div className="p-4 border rounded">
      <h3 className="font-semibold mb-2">Error Boundary Test</h3>
      <p className="text-sm text-gray-600 mb-4">
        This component will throw an error when you click the button, demonstrating error boundary functionality.
      </p>
      <Button onClick={() => setShouldThrow(true)} variant="destructive">
        Throw Error
      </Button>
    </div>
  );
}

// API error demonstration
function ApiErrorDemo() {
  const { execute, loading, error, isError, retry } = useApiCall(
    () => contentAPIClient.get('/nonexistent-endpoint').then(res => res.data),
    { endpoint: '/nonexistent-endpoint', method: 'GET' }
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button onClick={execute} disabled={loading}>
          {loading ? 'Loading...' : 'Test API Error'}
        </Button>
        {isError && (
          <Button onClick={retry} variant="outline">
            Retry
          </Button>
        )}
      </div>
      
      {isError && (
        <ApiError 
          error={error} 
          onRetry={retry}
          isRetrying={loading}
          variant="inline"
        />
      )}
    </div>
  );
}

// Media error demonstration
function MediaErrorDemo() {
  const [imageUrl, setImageUrl] = useState('https://invalid-url.com/image.jpg');
  const [videoUrl, setVideoUrl] = useState('https://invalid-url.com/video.mp4');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="font-medium mb-2">Image Error Handling</h4>
          <SafeImage
            src={imageUrl}
            alt="Test image"
            className="w-full h-32 object-cover rounded"
            fallbackSrc="/placeholder-image.jpg"
          />
          <Button 
            onClick={() => setImageUrl('https://picsum.photos/300/200')}
            size="sm"
            className="mt-2"
          >
            Load Valid Image
          </Button>
        </div>
        
        <div>
          <h4 className="font-medium mb-2">Video Error Handling</h4>
          <SafeVideo
            src={videoUrl}
            className="w-full h-32 rounded"
            controls
          />
          <Button 
            onClick={() => setVideoUrl('https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4')}
            size="sm"
            className="mt-2"
          >
            Load Valid Video
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MediaError type="3d" showRetry={false} />
        <MediaError type="floorplan" showRetry={false} />
      </div>
    </div>
  );
}

// Custom error handler demonstration
function CustomErrorDemo() {
  const { handleError, error, isError, clearError } = useErrorHandler({
    onError: (error) => {
      console.log('Custom error handler called:', error.message);
    },
    showToast: true
  });

  const triggerError = () => {
    const error = new Error('This is a custom error for demonstration');
    handleError(error, { component: 'CustomErrorDemo', action: 'triggerError' });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button onClick={triggerError}>
          Trigger Custom Error
        </Button>
        {isError && (
          <Button onClick={clearError} variant="outline">
            Clear Error
          </Button>
        )}
      </div>
      
      {isError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded">
          <p className="text-sm text-red-800">
            <strong>Error:</strong> {error?.message}
          </p>
        </div>
      )}
    </div>
  );
}

// Main demo component
export function ErrorHandlingDemo() {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Error Handling Demo</h1>
        <p className="text-gray-600">
          Comprehensive demonstration of error handling features in Gallery 2.0
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Error Boundaries</CardTitle>
            <CardDescription>
              Error boundaries catch JavaScript errors in component trees and display fallback UI
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ComponentErrorBoundary>
              <ErrorThrowingComponent />
            </ComponentErrorBoundary>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Error Handling</CardTitle>
            <CardDescription>
              Automatic error handling for API calls with retry functionality
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ApiErrorDemo />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Media Error Handling</CardTitle>
            <CardDescription>
              Graceful fallbacks for failed media loading (images, videos, 3D content)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MediaErrorDemo />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Custom Error Handling</CardTitle>
            <CardDescription>
              Custom error handlers with logging and user feedback
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CustomErrorDemo />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}