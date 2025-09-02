/**
 * No More Results Component
 * Display component for end of infinite scroll results
 * Requirements: 3.7 - "No more results" messaging
 */

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUp, RefreshCw } from 'lucide-react';

interface NoMoreResultsProps {
  totalResults: number;
  onScrollToTop?: () => void;
  onRefresh?: () => void;
  className?: string;
}

export function NoMoreResults({ 
  totalResults, 
  onScrollToTop,
  onRefresh,
  className 
}: NoMoreResultsProps) {
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onScrollToTop?.();
  };

  return (
    <div className={className}>
      <Card className="border-dashed">
        <CardContent className="p-8 text-center">
          {/* Icon */}
          <div className="text-4xl mb-4">🎉</div>
          
          {/* Message */}
          <h3 className="text-lg font-semibold mb-2">
            You've reached the end!
          </h3>
          
          <p className="text-muted-foreground mb-4">
            You've viewed all {totalResults.toLocaleString()} available work{totalResults !== 1 ? 's' : ''} 
            {totalResults > 0 && ' that match your criteria'}.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              variant="outline" 
              onClick={handleScrollToTop}
              className="gap-2"
            >
              <ArrowUp className="h-4 w-4" />
              Back to Top
            </Button>
            
            {onRefresh && (
              <Button 
                variant="outline" 
                onClick={onRefresh}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Results
              </Button>
            )}
          </div>

          {/* Additional Info */}
          <div className="mt-6 pt-6 border-t text-sm text-muted-foreground">
            <p>
              Looking for something specific?{' '}
              <Button variant="link" className="p-0 h-auto text-sm">
                Try adjusting your filters
              </Button>
              {' '}or{' '}
              <Button variant="link" className="p-0 h-auto text-sm">
                browse other categories
              </Button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}