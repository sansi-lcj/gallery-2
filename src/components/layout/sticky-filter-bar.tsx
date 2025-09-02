'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Filter, 
  Search, 
  X, 
  ChevronDown,
  MapPin,
  Grid3X3,
  TrendingUp,
  Building
} from 'lucide-react';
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

interface StickyFilterBarProps {
  onFiltersChange: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
}

export function StickyFilterBar({ onFiltersChange, initialFilters = {} }: StickyFilterBarProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    countries: [],
    areaRange: null,
    popularity: null,
    search: '',
    ...initialFilters
  });

  // Temporarily disable API calls to focus on UI functionality
  // const { data: categoriesData } = useCategories();

  // Mock data for development
  const mockCategories = [
    { id: '1', name: 'Architecture', slug: 'architecture' },
    { id: '2', name: 'Real Estate', slug: 'real-estate' },
    { id: '3', name: 'Retail', slug: 'retail' },
    { id: '4', name: 'Hospitality', slug: 'hospitality' },
    { id: '5', name: 'Office', slug: 'office' },
    { id: '6', name: 'Residential', slug: 'residential' }
  ];

  const mockCountries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 
    'France', 'Australia', 'Japan', 'Singapore'
  ];

  // Use mock categories for now
  const categories = mockCategories;
  const countries = mockCountries;

  // Show/hide filter bar based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsVisible(scrollY > 400); // Show after scrolling past hero section
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Notify parent of filter changes
  useEffect(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const updateFilters = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleCategory = (categorySlug: string) => {
    const newCategories = filters.categories.includes(categorySlug)
      ? filters.categories.filter(c => c !== categorySlug)
      : [...filters.categories, categorySlug];
    updateFilters('categories', newCategories);
  };

  const toggleCountry = (country: string) => {
    const newCountries = filters.countries.includes(country)
      ? filters.countries.filter(c => c !== country)
      : [...filters.countries, country];
    updateFilters('countries', newCountries);
  };

  const clearFilters = () => {
    setFilters({
      categories: [],
      countries: [],
      areaRange: null,
      popularity: null,
      search: ''
    });
  };

  const getActiveFilterCount = () => {
    return filters.categories.length + 
           filters.countries.length + 
           (filters.areaRange ? 1 : 0) + 
           (filters.popularity ? 1 : 0) +
           (filters.search ? 1 : 0);
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
      isVisible ? 'translate-y-0' : '-translate-y-full'
    }`}>
      <div className="bg-background/95 backdrop-blur-sm border-b shadow-sm">
        <div className="container mx-auto px-4 py-3">
          {/* Main Filter Bar */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search VR works..."
                value={filters.search}
                onChange={(e) => updateFilters('search', e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setIsExpanded(!isExpanded)}
              className="relative"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 text-xs">
                  {activeFilterCount}
                </Badge>
              )}
              <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${
                isExpanded ? 'rotate-180' : ''
              }`} />
            </Button>

            {/* Clear Filters */}
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear All
              </Button>
            )}
          </div>

          {/* Expanded Filters */}
          {isExpanded && (
            <div className="mt-4 space-y-4 border-t pt-4">
              {/* Categories */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Building className="w-4 h-4" />
                  <span className="font-medium text-sm">Categories</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Badge
                      key={category.id}
                      variant={filters.categories.includes(category.slug) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleCategory(category.slug)}
                    >
                      {category.name}
                      {filters.categories.includes(category.slug) && (
                        <X className="w-3 h-3 ml-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Countries */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span className="font-medium text-sm">Location</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {countries.map((country) => (
                    <Badge
                      key={country}
                      variant={filters.countries.includes(country) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleCountry(country)}
                    >
                      {country}
                      {filters.countries.includes(country) && (
                        <X className="w-3 h-3 ml-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Area Range */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Grid3X3 className="w-4 h-4" />
                  <span className="font-medium text-sm">Area Range</span>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    className="w-24"
                    value={filters.areaRange?.min || ''}
                    onChange={(e) => {
                      const min = parseInt(e.target.value) || 0;
                      updateFilters('areaRange', {
                        min,
                        max: filters.areaRange?.max || 10000,
                        unit: filters.areaRange?.unit || 'm2'
                      });
                    }}
                  />
                  <span className="text-muted-foreground">to</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    className="w-24"
                    value={filters.areaRange?.max || ''}
                    onChange={(e) => {
                      const max = parseInt(e.target.value) || 10000;
                      updateFilters('areaRange', {
                        min: filters.areaRange?.min || 0,
                        max,
                        unit: filters.areaRange?.unit || 'm2'
                      });
                    }}
                  />
                  <select
                    value={filters.areaRange?.unit || 'm2'}
                    onChange={(e) => {
                      updateFilters('areaRange', {
                        min: filters.areaRange?.min || 0,
                        max: filters.areaRange?.max || 10000,
                        unit: e.target.value as 'm2' | 'ft2'
                      });
                    }}
                    className="px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="m2">m²</option>
                    <option value="ft2">ft²</option>
                  </select>
                </div>
              </div>

              {/* Popularity */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="font-medium text-sm">Sort By</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'hot', label: 'Hot' },
                    { value: 'newest', label: 'Newest' },
                    { value: 'most_liked', label: 'Most Liked' },
                    { value: 'most_viewed', label: 'Most Viewed' }
                  ].map((option) => (
                    <Badge
                      key={option.value}
                      variant={filters.popularity === option.value ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => updateFilters('popularity', 
                        filters.popularity === option.value ? null : option.value
                      )}
                    >
                      {option.label}
                      {filters.popularity === option.value && (
                        <X className="w-3 h-3 ml-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}