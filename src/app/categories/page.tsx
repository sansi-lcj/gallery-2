/**
 * Categories Index Page
 * Lists all available categories for browsing
 * Requirements: 3.1 - Category navigation
 */

import { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, Home } from 'lucide-react';
import { Breadcrumb, generateBreadcrumbs } from '@/components/navigation/breadcrumb';
import { StructuredDataScript } from '@/components/seo/structured-data';
import { generateBreadcrumbStructuredData } from '@/lib/seo/structured-data';
import { getCategories } from '@/lib/api/services/content';

export const metadata: Metadata = {
  title: 'Browse Categories | Gallery 2.0',
  description: 'Explore VR works across different industries and categories including real estate, architecture, retail, and hospitality.',
  keywords: 'VR categories, 3D content, architecture, real estate, retail, hospitality, spatial content',
  openGraph: {
    title: 'Browse Categories | Gallery 2.0',
    description: 'Explore VR works across different industries and categories',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Browse Categories | Gallery 2.0',
    description: 'Explore VR works across different industries and categories',
  },
};

export default async function CategoriesPage() {
  try {
    const categoriesResponse = await getCategories();
    const categories = categoriesResponse.data || [];
    const breadcrumbs = generateBreadcrumbs('/categories');

    return (
      <>
        <StructuredDataScript 
          data={generateBreadcrumbStructuredData(breadcrumbs.map(b => ({ name: b.name, url: b.href })))} 
        />
        
        <div className="min-h-screen bg-background">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b">
            <div className="container mx-auto px-4 py-12">
              {/* Breadcrumbs */}
              <Breadcrumb items={breadcrumbs} className="mb-6" />

            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold tracking-tight mb-4">
                Browse Categories
              </h1>
              <p className="text-lg text-muted-foreground">
                Discover VR works across different industries and use cases. 
                From real estate and architecture to retail and hospitality, 
                find the perfect spatial content for your needs.
              </p>
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link key={category.id} href={`/categories/${category.slug}`}>
                <Card className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {category.icon && (
                          <div className="text-2xl">{category.icon}</div>
                        )}
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {category.name}
                        </CardTitle>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-muted-foreground mb-4 line-clamp-3">
                      {category.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">
                        {category.workCount.toLocaleString()} work{category.workCount !== 1 ? 's' : ''}
                      </Badge>
                      
                      {category.featuredWorks.length > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {category.featuredWorks.length} featured
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Empty State */}
          {categories.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📂</div>
              <h2 className="text-2xl font-bold mb-4">No categories available</h2>
              <p className="text-muted-foreground mb-8">
                Categories are being loaded. Please check back later.
              </p>
              <Button asChild>
                <Link href="/">
                  Return to Homepage
                </Link>
              </Button>
            </div>
          )}
        </div>
        </div>
      </>
    );
  } catch (error) {
    console.error('Error loading categories:', error);
    
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold mb-4">Failed to load categories</h1>
          <p className="text-muted-foreground mb-8">
            There was an error loading the categories. Please try again later.
          </p>
          <Button asChild>
            <Link href="/">
              Return to Homepage
            </Link>
          </Button>
        </div>
      </div>
    );
  }
}