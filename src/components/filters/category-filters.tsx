/**
 * Category Filters Component
 * Advanced filtering system for category pages with chips and sort options
 * Requirements: 3.2, 3.5, 3.6 - Filter chips, sort options, clear filters
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { 
  X, 
  Search, 
  MapPin, 
  Tag, 
  TrendingUp,
  Filter,
  SortAsc
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkFilters } from '@/lib/types/models';
import type { CategoryData } from '@/lib/types/api';

interface CategoryFiltersProps {
  category: CategoryData;
  filters: WorkFilters;
  onFiltersChange: (filters: WorkFilters) => void;
  searchQuery?: string;
  className?: string;
  sticky?: boolean;
}

// Mock data - in real app, these would come from API
const COUNTRIES = [
  'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 
  'Australia', 'Japan', 'Singapore', 'China', 'South Korea'
];

const POPULAR_TAGS = [
  'Modern', 'Luxury', 'Minimalist', 'Industrial', 'Residential',
  'Commercial', 'Retail', 'Hospitality', 'Office', 'Showroom'
];

const AREA_RANGES = [
  { label: 'Any Size', min: 0, max: Infinity },
  { label: 'Small (< 100 m²)', min: 0, max: 100 },
  { label: 'Medium (100-500 m²)', min: 100, max: 500 },
  { label: 'Large (500-1000 m²)', min: 500, max: 1000 },
  { label: 'Extra Large (> 1000 m²)', min: 1000, max: Infinity },
];

const SORT_OPTIONS = [
  { value: 'editors_pick', label: "Editor's Pick", icon: '⭐' },
  { value: 'newest', label: 'Newest', icon: '🕒' },
  { value: 'popular', label: 'Popular', icon: '🔥' },
  { value: 'relevance', label: 'Relevance', icon: '🎯' },
];

export function CategoryFilters({ 
  category,
  filters, 
  onFiltersChange, 
  searchQuery = '',
  className,
  sticky = false 
}: CategoryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentSort, setCurrentSort] = useState(filters.popularity || 'editors_pick');

  // Sync with URL parameters
  useEffect(() => {
    const urlFilters: WorkFilters = { ...filters };
    
    const countriesParam = searchParams.get('countries');
    if (countriesParam) {
      urlFilters.countries = countriesParam.split(',');
    }
    
    const tagsParam = searchParams.get('tags');
    if (tagsParam) {
      urlFilters.tags = tagsParam.split(',');
    }
    
    const areaMinParam = searchParams.get('areaMin');
    const areaMaxParam = searchParams.get('areaMax');
    const areaUnitParam = searchParams.get('areaUnit');
    
    if (areaMinParam && areaMaxParam) {
      urlFilters.areaRange = {
        min: parseInt(areaMinParam),
        max: parseInt(areaMaxParam),
        unit: (areaUnitParam as 'm2' | 'ft2') || 'm2'
      };
    }
    
    const popularityParam = searchParams.get('popularity');
    if (popularityParam) {
      urlFilters.popularity = popularityParam as 'hot' | 'newest' | 'most_liked' | 'most_viewed';
      setCurrentSort(popularityParam);
    }
    
    const searchParam = searchParams.get('search');
    if (searchParam) {
      setLocalSearchQuery(searchParam);
    }
    
    onFiltersChange(urlFilters);
  }, [searchParams, onFiltersChange, filters]);

  // Update URL when filters change
  const updateURL = useCallback((newFilters: WorkFilters, search?: string) => {
    const params = new URLSearchParams();
    
    // Always include category
    if (newFilters.categories?.length) {
      params.set('categories', newFilters.categories.join(','));
    }
    
    if (newFilters.countries?.length) {
      params.set('countries', newFilters.countries.join(','));
    }
    
    if (newFilters.tags?.length) {
      params.set('tags', newFilters.tags.join(','));
    }
    
    if (newFilters.areaRange) {
      params.set('areaMin', newFilters.areaRange.min.toString());
      params.set('areaMax', newFilters.areaRange.max.toString());
      params.set('areaUnit', newFilters.areaRange.unit);
    }
    
    if (newFilters.popularity && newFilters.popularity !== 'editors_pick') {
      params.set('popularity', newFilters.popularity);
    }
    
    if (search) {
      params.set('search', search);
    }
    
    const queryString = params.toString();
    const newURL = queryString ? `${pathname}?${queryString}` : pathname;
    
    router.push(newURL, { scroll: false });
  }, [router, pathname]);

  const handleFilterChange = (key: keyof WorkFilters, value: unknown) => {
    const newFilters = { ...filters, [key]: value };
    onFiltersChange(newFilters);
    updateURL(newFilters, localSearchQuery);
  };

  const handleSearch = (query: string) => {
    setLocalSearchQuery(query);
    updateURL(filters, query);
  };

  const handleSortChange = (sortValue: string) => {
    setCurrentSort(sortValue);
    handleFilterChange('popularity', sortValue);
  };

  const addFilter = (key: keyof WorkFilters, value: string) => {
    const currentValues = (filters[key] as string[]) || [];
    if (!currentValues.includes(value)) {
      handleFilterChange(key, [...currentValues, value]);
    }
  };

  const removeFilter = (key: keyof WorkFilters, value: string) => {
    const currentValues = (filters[key] as string[]) || [];
    handleFilterChange(key, currentValues.filter(v => v !== value));
  };

  const clearAllFilters = () => {
    const emptyFilters: WorkFilters = { 
      categories: [category.name] // Keep category filter
    };
    onFiltersChange(emptyFilters);
    setLocalSearchQuery('');
    setCurrentSort('editors_pick');
    router.push(pathname);
  };

  const hasActiveFilters = Object.keys(filters).some(key => {
    if (key === 'categories') return false; // Category is always active
    const value = filters[key as keyof WorkFilters];
    return Array.isArray(value) ? value.length > 0 : value !== undefined;
  }) || localSearchQuery.length > 0 || currentSort !== 'editors_pick';

  const activeFilterCount = [
    filters.countries?.length || 0,
    filters.tags?.length || 0,
    filters.areaRange ? 1 : 0,
    localSearchQuery ? 1 : 0,
    currentSort !== 'editors_pick' ? 1 : 0
  ].reduce((sum, count) => sum + count, 0);

  return (
    <Card className={cn(
      "w-full",
      sticky && "sticky top-4 z-10 shadow-lg",
      className
    )}>
      <CardContent className="p-4">
        {/* Top Row: Search, Sort, and Advanced Filters */}
        <div className="flex gap-3 mb-4">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={`Search ${category.name.toLowerCase()} works...`}
              value={localSearchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          
          {/* Sort Dropdown */}
          <Select value={currentSort} onValueChange={handleSortChange}>
            <SelectTrigger className="w-48">
              <div className="flex items-center gap-2">
                <SortAsc className="h-4 w-4" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <span>{option.icon}</span>
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Advanced Filters Toggle */}
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="relative">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs flex items-center justify-center"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Advanced Filters</h4>
                  {hasActiveFilters && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearAllFilters}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Clear all
                    </Button>
                  )}
                </div>
                
                {/* Countries */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Countries</label>
                  <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                    {COUNTRIES.map((country) => (
                      <Badge
                        key={country}
                        variant={filters.countries?.includes(country) ? "default" : "outline"}
                        className="cursor-pointer text-xs"
                        onClick={() => {
                          if (filters.countries?.includes(country)) {
                            removeFilter('countries', country);
                          } else {
                            addFilter('countries', country);
                          }
                        }}
                      >
                        <MapPin className="h-3 w-3 mr-1" />
                        {country}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Area Range */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Area Range</label>
                  <Select
                    value={
                      filters.areaRange 
                        ? `${filters.areaRange.min}-${filters.areaRange.max}`
                        : 'any'
                    }
                    onValueChange={(value) => {
                      if (value === 'any') {
                        handleFilterChange('areaRange', undefined);
                      } else {
                        const range = AREA_RANGES.find(r => `${r.min}-${r.max}` === value);
                        if (range) {
                          handleFilterChange('areaRange', {
                            min: range.min,
                            max: range.max === Infinity ? 999999 : range.max,
                            unit: 'm2' as const
                          });
                        }
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select area range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any Size</SelectItem>
                      {AREA_RANGES.slice(1).map((range) => (
                        <SelectItem key={`${range.min}-${range.max}`} value={`${range.min}-${range.max}`}>
                          {range.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Tags */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Tags</label>
                  <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                    {POPULAR_TAGS.map((tag) => (
                      <Badge
                        key={tag}
                        variant={filters.tags?.includes(tag) ? "default" : "outline"}
                        className="cursor-pointer text-xs"
                        onClick={() => {
                          if (filters.tags?.includes(tag)) {
                            removeFilter('tags', tag);
                          } else {
                            addFilter('tags', tag);
                          }
                        }}
                      >
                        <Tag className="h-3 w-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            
            {/* Search query */}
            {localSearchQuery && (
              <Badge variant="secondary" className="gap-1">
                <Search className="h-3 w-3" />
                "{localSearchQuery}"
                <X 
                  className="h-3 w-3 cursor-pointer hover:text-destructive" 
                  onClick={() => handleSearch('')}
                />
              </Badge>
            )}
            
            {/* Sort filter (if not default) */}
            {currentSort !== 'editors_pick' && (
              <Badge variant="secondary" className="gap-1">
                <TrendingUp className="h-3 w-3" />
                {SORT_OPTIONS.find(opt => opt.value === currentSort)?.label}
                <X 
                  className="h-3 w-3 cursor-pointer hover:text-destructive" 
                  onClick={() => handleSortChange('editors_pick')}
                />
              </Badge>
            )}
            
            {/* Country filters */}
            {filters.countries?.map((country) => (
              <Badge key={country} variant="secondary" className="gap-1">
                <MapPin className="h-3 w-3" />
                {country}
                <X 
                  className="h-3 w-3 cursor-pointer hover:text-destructive" 
                  onClick={() => removeFilter('countries', country)}
                />
              </Badge>
            ))}
            
            {/* Tag filters */}
            {filters.tags?.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                <Tag className="h-3 w-3" />
                {tag}
                <X 
                  className="h-3 w-3 cursor-pointer hover:text-destructive" 
                  onClick={() => removeFilter('tags', tag)}
                />
              </Badge>
            ))}
            
            {/* Area range filter */}
            {filters.areaRange && (
              <Badge variant="secondary" className="gap-1">
                📐 {filters.areaRange.min}-{filters.areaRange.max === 999999 ? '∞' : filters.areaRange.max} {filters.areaRange.unit}
                <X 
                  className="h-3 w-3 cursor-pointer hover:text-destructive" 
                  onClick={() => handleFilterChange('areaRange', undefined)}
                />
              </Badge>
            )}
            
            {/* Clear all button */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearAllFilters}
              className="text-muted-foreground hover:text-foreground ml-2"
            >
              Clear all
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}