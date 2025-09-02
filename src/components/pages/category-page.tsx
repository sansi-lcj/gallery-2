/**
 * Category Page Content Component
 * Main content component for category pages with filtering and work discovery
 * Requirements: 3.1, 3.2, 3.5, 3.6, 3.7 - Category page layout and filtering
 */

'use client';

import { useState, useEffect } from 'react';
import { CategoryHeader } from '@/components/layout/category-header';
import { CategoryFilters } from '@/components/filters/category-filters';
import { WorkGrid } from '@/components/grids/work-grid';
import { CategoryEmptyState } from '@/components/layout/category-empty-state';
import { VRWork, WorkFilters, Pagination } from '@/lib/types/models';
import { CategoryData } from '@/lib/types/api';

interface CategoryPageContentProps {
  category: CategoryData;
  initialWorks: VRWork[];
  initialPagination: Pagination;
  initialFilters: WorkFilters;
  searchQuery?: string;
}

export function CategoryPageContent({
  category,
  initialWorks,
  initialPagination,
  initialFilters,
  searchQuery = ''
}: CategoryPageContentProps) {
  const [filters, setFilters] = useState<WorkFilters>(initialFilters);
  const [works, setWorks] = useState<VRWork[]>(initialWorks);
  const [pagination, setPagination] = useState<Pagination>(initialPagination);
  const [isLoading, setIsLoading] = useState(false);

  // Handle filter changes
  const handleFiltersChange = (newFilters: WorkFilters) => {
    setFilters(newFilters);
  };

  // Show empty state if no works found
  const showEmptyState = works.length === 0 && !isLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* Category Header */}
      <CategoryHeader 
        category={category}
        totalWorks={pagination.total}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="mb-8">
          <CategoryFilters
            category={category}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            searchQuery={searchQuery}
            sticky
          />
        </div>

        {/* Content */}
        {showEmptyState ? (
          <CategoryEmptyState 
            category={category}
            filters={filters}
            onClearFilters={() => handleFiltersChange({ categories: [category.name] })}
          />
        ) : (
          <WorkGrid
            filters={filters}
            initialWorks={works}
            enableInfiniteScroll
            showAuthor
          />
        )}
      </div>
    </div>
  );
}