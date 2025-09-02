'use client';

import { useState, useCallback } from 'react';
import { HeroBanner } from './hero-banner';
import { CategorySection } from './category-section';
import { StickyFilterBar } from './sticky-filter-bar';
import { GlobalContactFAB } from './global-contact-fab';
import { useCategories } from '@/lib/api/hooks/content';

interface FilterState {
  categories: string[];
  countries: string[];
  areaRange: {
    min: number;
    max: number;
    unit: 'm2' | 'ft2';
  } | null;
  popularity: 'hot' | 'newest' | 'most_liked' | 'most_viewed' | null;
  search: string;
}

export function Homepage() {
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    countries: [],
    areaRange: null,
    popularity: null,
    search: ''
  });

  // Temporarily disable API calls to focus on UI functionality
  // const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
  const categoriesLoading = false;

  // Mock categories for development
  const mockCategories = [
    {
      id: '1',
      name: 'Architecture',
      slug: 'architecture',
      description: 'Stunning architectural visualizations and building designs'
    },
    {
      id: '2',
      name: 'Real Estate',
      slug: 'real-estate',
      description: 'Immersive property tours and real estate showcases'
    },
    {
      id: '3',
      name: 'Retail',
      slug: 'retail',
      description: 'Interactive retail spaces and shopping experiences'
    },
    {
      id: '4',
      name: 'Hospitality',
      slug: 'hospitality',
      description: 'Hotels, restaurants, and hospitality venue tours'
    },
    {
      id: '5',
      name: 'Office',
      slug: 'office',
      description: 'Modern office spaces and workplace environments'
    },
    {
      id: '6',
      name: 'Residential',
      slug: 'residential',
      description: 'Beautiful homes and residential property tours'
    }
  ];

  // Use mock categories for now
  const categories = mockCategories;

  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
    // Here you could also update URL parameters to maintain filter state
    // updateURLParams(newFilters);
  }, []);

  // Filter categories based on active filters
  const getFilteredCategories = () => {
    if (filters.categories.length === 0) {
      return categories;
    }
    return categories.filter(category => 
      filters.categories.includes(category.slug)
    );
  };

  const filteredCategories = getFilteredCategories();

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Filter Bar */}
      <StickyFilterBar 
        onFiltersChange={handleFiltersChange}
        initialFilters={filters}
      />

      {/* Hero Banner */}
      <section className="mb-12">
        <HeroBanner />
      </section>

      {/* Search Results or Category Sections */}
      <main>
        {filters.search ? (
          // Search Results Section
          <section className="py-12">
            <div className="container mx-auto px-4">
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  Search Results for "{filters.search}"
                </h2>
                <p className="text-muted-foreground">
                  {filters.categories.length > 0 && (
                    <>Filtered by: {filters.categories.join(', ')}</>
                  )}
                </p>
              </div>
              
              {/* This would be replaced with actual search results */}
              <div className="text-center py-12 text-muted-foreground">
                <p>Search functionality will be implemented with Algolia integration</p>
                <p className="text-sm mt-2">Currently showing category sections below</p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Category Sections */}
        {!filters.search && (
          <div className="space-y-16">
            {categoriesLoading ? (
              // Loading state
              <div className="space-y-16">
                {Array.from({ length: 3 }).map((_, i) => (
                  <section key={i} className="py-12">
                    <div className="container mx-auto px-4">
                      <div className="h-8 bg-muted animate-pulse rounded mb-8 max-w-xs" />
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {Array.from({ length: 8 }).map((_, j) => (
                          <div key={j} className="aspect-[4/3] bg-muted animate-pulse rounded-lg" />
                        ))}
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              // Category sections
              filteredCategories.map((category) => (
                <CategorySection
                  key={category.id}
                  category={category}
                  limit={8}
                />
              ))
            )}
          </div>
        )}

        {/* Filtered Category Sections */}
        {filters.search && filteredCategories.length > 0 && (
          <div className="space-y-16 mt-12">
            <div className="container mx-auto px-4">
              <h3 className="text-2xl font-bold mb-8">Browse by Category</h3>
            </div>
            {filteredCategories.map((category) => (
              <CategorySection
                key={category.id}
                category={category}
                limit={4}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {filters.search && filteredCategories.length === 0 && (
          <section className="py-24">
            <div className="container mx-auto px-4 text-center">
              <h3 className="text-2xl font-bold mb-4">No results found</h3>
              <p className="text-muted-foreground mb-8">
                Try adjusting your search terms or filters to find what you're looking for.
              </p>
              <button
                onClick={() => handleFiltersChange({
                  categories: [],
                  countries: [],
                  areaRange: null,
                  popularity: null,
                  search: ''
                })}
                className="text-primary hover:underline"
              >
                Clear all filters
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Global Contact FAB */}
      <GlobalContactFAB />

      {/* Footer Spacer */}
      <div className="h-24" />
    </div>
  );
}