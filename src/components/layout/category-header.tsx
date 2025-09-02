/**
 * Category Header Component
 * Page header for category pages with title, description, and breadcrumbs
 * Requirements: 3.1 - Category page header with description
 */

import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CategoryData } from '@/lib/types/api';

interface CategoryHeaderProps {
  category: CategoryData;
  totalWorks: number;
}

export function CategoryHeader({ category, totalWorks }: CategoryHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b">
      <div className="container mx-auto px-4 py-12">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link 
            href="/" 
            className="flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link 
            href="/categories" 
            className="hover:text-foreground transition-colors"
          >
            Categories
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground font-medium">{category.name}</span>
        </nav>

        {/* Category Info */}
        <div className="flex items-start justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-4xl font-bold tracking-tight">
                {category.name}
              </h1>
              {category.icon && (
                <div className="text-3xl">{category.icon}</div>
              )}
            </div>
            
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              {category.description}
            </p>

            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="text-sm">
                {totalWorks.toLocaleString()} work{totalWorks !== 1 ? 's' : ''}
              </Badge>
              
              {category.featuredWorks.length > 0 && (
                <Badge variant="outline" className="text-sm">
                  {category.featuredWorks.length} featured
                </Badge>
              )}
            </div>
          </div>

          {/* Category Stats */}
          <div className="hidden md:block">
            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold mb-4">Category Stats</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Works:</span>
                  <span className="font-medium">{totalWorks.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Featured:</span>
                  <span className="font-medium">{category.featuredWorks.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Category:</span>
                  <span className="font-medium">{category.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}