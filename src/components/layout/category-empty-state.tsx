/**
 * Category Empty State Component
 * Empty state display for category pages with no results
 * Requirements: 3.6, 3.7 - Empty states and "no more results" messaging
 */

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  RefreshCw, 
  MapPin, 
  Tag, 
  TrendingUp,
  X
} from 'lucide-react';
import { WorkFilters } from '@/lib/types/models';
import { CategoryData } from '@/lib/types/api';

interface CategoryEmptyStateProps {
  category: CategoryData;
  filters: WorkFilters;
  onClearFilters: () => void;
  searchQuery?: string;
}

export function CategoryEmptyState({ 
  category, 
  filters, 
  onClearFilters,
  searchQuery 
}: CategoryEmptyStateProps) {
  const hasActiveFilters = Object.keys(filters).some(key => {
    if (key === 'categories') return false; // Category is always active
    const value = filters[key as keyof WorkFilters];
    return Array.isArray(value) ? value.length > 0 : value !== undefined;
  }) || Boolean(searchQuery);

  const getEmptyStateContent = () => {
    if (hasActiveFilters) {
      return {
        icon: '🔍',
        title: 'No works match your filters',
        description: `We couldn't find any ${category.name.toLowerCase()} works that match your current search criteria. Try adjusting your filters or search terms.`,
        suggestions: [
          'Remove some filters to see more results',
          'Try different search keywords',
          'Check if your area range is too restrictive',
          'Browse other countries or regions'
        ]
      };
    }

    return {
      icon: '📭',
      title: `No ${category.name.toLowerCase()} works available`,
      description: `There are currently no works available in the ${category.name} category. Check back later or explore other categories.`,
      suggestions: [
        'Browse other categories',
        'Check back later for new content',
        'Contact us if you have works to submit'
      ]
    };
  };

  const content = getEmptyStateContent();

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Card className="max-w-2xl w-full">
        <CardContent className="p-12 text-center">
          {/* Icon */}
          <div className="text-8xl mb-6">
            {content.icon}
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold mb-4">
            {content.title}
          </h2>

          {/* Description */}
          <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
            {content.description}
          </p>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="mb-8">
              <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                Current filters:
              </h3>
              <div className="flex flex-wrap gap-2 justify-center">
                {/* Search query */}
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    <Search className="h-3 w-3" />
                    "{searchQuery}"
                  </Badge>
                )}
                
                {/* Country filters */}
                {filters.countries?.map((country) => (
                  <Badge key={country} variant="secondary" className="gap-1">
                    <MapPin className="h-3 w-3" />
                    {country}
                  </Badge>
                ))}
                
                {/* Tag filters */}
                {filters.tags?.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    <Tag className="h-3 w-3" />
                    {tag}
                  </Badge>
                ))}
                
                {/* Area range filter */}
                {filters.areaRange && (
                  <Badge variant="secondary" className="gap-1">
                    📐 {filters.areaRange.min}-{filters.areaRange.max === 999999 ? '∞' : filters.areaRange.max} {filters.areaRange.unit}
                  </Badge>
                )}
                
                {/* Sort filter */}
                {filters.popularity && filters.popularity !== 'editors_pick' && (
                  <Badge variant="secondary" className="gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {filters.popularity}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Suggestions */}
          <div className="mb-8">
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">
              Suggestions:
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              {content.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-center justify-center gap-2">
                  <span className="w-1 h-1 bg-muted-foreground rounded-full" />
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {hasActiveFilters && (
              <Button 
                onClick={onClearFilters}
                variant="default"
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Clear All Filters
              </Button>
            )}
            
            <Button 
              variant="outline"
              onClick={() => window.location.reload()}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Page
            </Button>
          </div>

          {/* Additional Help */}
          <div className="mt-8 pt-8 border-t">
            <p className="text-sm text-muted-foreground">
              Can't find what you're looking for?{' '}
              <Button variant="link" className="p-0 h-auto text-sm">
                Browse all categories
              </Button>
              {' '}or{' '}
              <Button variant="link" className="p-0 h-auto text-sm">
                contact support
              </Button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}