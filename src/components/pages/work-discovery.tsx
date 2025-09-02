/**
 * Work Discovery Page Component
 * Main component that combines filtering, search, and work grid
 * Requirements: 1.4, 1.5, 1.6, 3.2, 3.3, 3.4 - Complete work discovery experience
 */

'use client';

import { useState, useCallback } from 'react';
import { WorkFilters } from '@/components/filters/work-filters';
import { WorkGrid } from '@/components/grids/work-grid';
import { SearchBar } from '@/components/search/search-bar';
import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutGrid, 
  LayoutList, 
  SlidersHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WorkFilters as WorkFiltersType } from '@/lib/types/models';

interface WorkDiscoveryProps {
  title?: string;
  description?: string;
  initialFilters?: WorkFiltersType;
  showSearch?: boolean;
  showFilters?: boolean;
  className?: string;
  category?: string;
}

type ViewMode = 'grid' | 'list';
type GridColumns = 2 | 3 | 4;

export function WorkDiscovery({
  title = "Discover VR Works",
  description = "Explore our collection of immersive VR experiences from creators around the world.",
  initialFilters = {},
  showSearch = true,
  showFilters = true,
  className,
  category
}: WorkDiscoveryProps) {
  const [filters, setFilters] = useState<WorkFiltersType>(initialFilters);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [gridColumns, setGridColumns] = useState<GridColumns>(3);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Handle filter changes
  const handleFiltersChange = useCallback((newFilters: WorkFiltersType) => {
    setFilters(newFilters);
  }, []);

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Get active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.categories?.length) count += filters.categories.length;
    if (filters.countries?.length) count += filters.countries.length;
    if (filters.tags?.length) count += filters.tags.length;
    if (filters.areaRange) count += 1;
    if (filters.popularity) count += 1;
    if (searchQuery) count += 1;
    return count;
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            {description && (
              <p className="text-muted-foreground mt-2">{description}</p>
            )}
          </div>
          
          {/* View Controls */}
          <div className="flex items-center gap-2">
            {/* Grid Column Controls */}
            {viewMode === 'grid' && (
              <div className="hidden md:flex items-center gap-1 border rounded-md p-1">
                {[2, 3, 4].map((cols) => (
                  <Button
                    key={cols}
                    variant={gridColumns === cols ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setGridColumns(cols as GridColumns)}
                    className="h-8 w-8 p-0"
                  >
                    {cols}
                  </Button>
                ))}
              </div>
            )}
            
            {/* View Mode Toggle */}
            <div className="flex items-center border rounded-md p-1">
              <Button
                variant={viewMode === 'grid' ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="h-8 w-8 p-0"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode('list')}
                className="h-8 w-8 p-0"
              >
                <LayoutList className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Category Badge */}
        {category && (
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              Category: {category}
            </Badge>
          </div>
        )}
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="max-w-2xl">
          <SearchBar
            placeholder="Search works, categories, locations..."
            onSearch={handleSearch}
            defaultValue={searchQuery}
            showSuggestions={true}
          />
        </div>
      )}

      {/* Mobile Filter Toggle */}
      {showFilters && (
        <div className="md:hidden">
          <Button
            variant="outline"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full justify-between"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFilterCount}
                </Badge>
              )}
            </div>
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar Filters - Desktop */}
        {showFilters && (
          <div className="hidden md:block w-80 flex-shrink-0">
            <WorkFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              sticky={true}
            />
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Mobile Filters */}
          {showFilters && showMobileFilters && (
            <div className="md:hidden mb-6">
              <WorkFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
              />
            </div>
          )}

          {/* Results Summary */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              {activeFilterCount > 0 && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Active filters:</span>
                  <Badge variant="outline">
                    {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''}
                  </Badge>
                </div>
              )}
            </div>
            
            {/* Results count would go here */}
            <div className="text-sm text-muted-foreground">
              {/* This would show actual results count from the API */}
            </div>
          </div>

          {/* Work Grid */}
          <WorkGrid
            filters={filters}
            columns={gridColumns}
            showAuthor={true}
            enableInfiniteScroll={true}
          />
        </div>
      </div>
    </div>
  );
}