/**
 * Category Page
 * Dynamic category page with advanced filtering and work discovery
 * Requirements: 3.1, 3.2, 3.5, 3.6, 3.7 - Category browsing with filtering
 */

import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryPageContent } from '@/components/pages/category-page';
import { Breadcrumb, generateBreadcrumbs } from '@/components/navigation/breadcrumb';
import { StructuredDataScript } from '@/components/seo/structured-data';
import { generateCategoryMetadata } from '@/lib/seo/metadata';
import { generateBreadcrumbStructuredData } from '@/lib/seo/structured-data';
import { getCategory, getWorks, getCategories } from '@/lib/api/services/content';

interface CategoryPageProps {
  params: {
    slug: string;
  };
  searchParams: {
    countries?: string;
    tags?: string;
    areaMin?: string;
    areaMax?: string;
    areaUnit?: string;
    popularity?: string;
    search?: string;
    page?: string;
  };
}

// Static generation: Generate static params for all categories
export async function generateStaticParams() {
  try {
    const categoriesResponse = await getCategories();
    
    if (!categoriesResponse.success) {
      return [];
    }

    return categoriesResponse.data.map((category) => ({
      slug: category.slug,
    }));
  } catch (error) {
    console.error('Error generating static params for categories:', error);
    return [];
  }
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  try {
    const category = await getCategory(params.slug);
    
    if (!category) {
      return {
        title: 'Category Not Found - Gallery 2.0',
        description: 'The requested category could not be found.',
      };
    }

    const seoConfig = generateCategoryMetadata(category.name, category.description);
    
    return {
      title: seoConfig.title,
      description: seoConfig.description,
      keywords: seoConfig.keywords?.join(', '),
      openGraph: {
        title: seoConfig.openGraph?.title,
        description: seoConfig.openGraph?.description,
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: seoConfig.twitter?.title,
        description: seoConfig.twitter?.description,
      },
    };
  } catch (error) {
    return {
      title: 'Category Not Found - Gallery 2.0',
      description: 'The requested category could not be found.',
    };
  }
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  try {
    // Fetch category data
    const category = await getCategory(params.slug);
    
    if (!category) {
      notFound();
    }

    // Parse search parameters into filters
    const filters = {
      categories: [category.name],
      countries: searchParams.countries?.split(',').filter(Boolean),
      tags: searchParams.tags?.split(',').filter(Boolean),
      areaRange: searchParams.areaMin && searchParams.areaMax ? {
        min: parseInt(searchParams.areaMin),
        max: parseInt(searchParams.areaMax),
        unit: (searchParams.areaUnit as 'm2' | 'ft2') || 'm2'
      } : undefined,
      popularity: searchParams.popularity as 'hot' | 'newest' | 'most_liked' | 'most_viewed',
    };

    // Fetch initial works for this category
    const initialWorksData = await getWorks({
      page: parseInt(searchParams.page || '1'),
      limit: 20,
      category: category.name,
      country: filters.countries?.[0],
      tags: filters.tags,
      sortBy: filters.popularity as 'newest' | 'popular' | 'relevance' | 'editors_pick',
      search: searchParams.search,
    });

    const breadcrumbs = generateBreadcrumbs(`/categories/${params.slug}`);
    // Update breadcrumb with proper category name
    breadcrumbs[breadcrumbs.length - 1].name = category.name;

    return (
      <>
        <StructuredDataScript 
          data={generateBreadcrumbStructuredData(breadcrumbs.map(b => ({ name: b.name, url: b.href })))} 
        />
        
        <div className="container mx-auto px-4 py-6">
          <Breadcrumb items={breadcrumbs} className="mb-6" />
          <CategoryPageContent
            category={category}
            initialWorks={initialWorksData.data}
            initialPagination={initialWorksData.pagination}
            initialFilters={filters}
            searchQuery={searchParams.search}
          />
        </div>
      </>
    );
  } catch (error) {
    console.error('Error loading category page:', error);
    notFound();
  }
}