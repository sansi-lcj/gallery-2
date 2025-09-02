/**
 * Example usage of the API integration layer
 * Demonstrates how to use the services and hooks
 * Requirements: 1.1, 1.2, 2.1, 3.1
 */

import { 
  contentServices, 
  supabaseServices, 
  hybridDataService,
  useHomepageData,
  useEnhancedWorkDetail,
  useWorksWithAuthors,
  useSubmitLead
} from '../index';

// Example 1: Fetching homepage data using hybrid service
export async function fetchHomepageExample() {
  try {
    const homepageData = await hybridDataService.getHomepageData();
    
    console.log('Hero Banner:', homepageData.heroBanner);
    console.log('Categories:', homepageData.categories);
    console.log('Featured Works by Category:', homepageData.featuredWorksByCategory);
    
    return homepageData;
  } catch (error) {
    console.error('Failed to fetch homepage data:', error);
    throw error;
  }
}

// Example 2: Fetching work detail with author information
export async function fetchWorkDetailExample(workId: string) {
  try {
    const enhancedWork = await hybridDataService.getEnhancedWorkDetail(workId);
    
    console.log('Work Details:', {
      title: enhancedWork.title,
      summary: enhancedWork.summary,
      author: enhancedWork.author?.name,
      location: enhancedWork.location,
      metrics: enhancedWork.metrics,
    });
    
    return enhancedWork;
  } catch (error) {
    console.error('Failed to fetch work detail:', error);
    throw error;
  }
}

// Example 3: Searching works with filters
export async function searchWorksExample() {
  try {
    const searchResults = await hybridDataService.searchWorksWithAuthors(
      'apartment',
      {
        categories: ['real-estate'],
        countries: ['US'],
        areaRange: { min: 500, max: 2000, unit: 'm2' },
      },
      1,
      20
    );
    
    console.log('Search Results:', {
      totalWorks: searchResults.works.length,
      pagination: searchResults.pagination,
      facets: searchResults.facets,
    });
    
    return searchResults;
  } catch (error) {
    console.error('Failed to search works:', error);
    throw error;
  }
}

// Example 4: Submitting a contact form
export async function submitContactFormExample() {
  try {
    const leadData = {
      type: 'directed' as const,
      sourcePage: 'work' as const,
      workId: 'work123',
      authorId: 'author456',
      form: {
        name: 'John Doe',
        email: 'john@example.com',
        company: 'Example Corp',
        country: 'US',
        state: 'CA',
        category: 'real-estate',
        budgetRange: '10k-50k',
        message: 'Interested in your VR work for our project.',
      },
    };
    
    const result = await supabaseServices.leads.submitLead(leadData);
    
    console.log('Lead Submission Result:', result);
    
    return result;
  } catch (error) {
    console.error('Failed to submit lead:', error);
    throw error;
  }
}

// Example 5: Using React Query hooks in a component
export function HomepageComponent() {
  // This would be used in a React component
  const { data: homepageData, isLoading, error } = useHomepageData();
  
  if (isLoading) return 'Loading...';
  if (error) return 'Error loading homepage data';
  
  return {
    heroBanner: homepageData?.heroBanner || [],
    categories: homepageData?.categories || [],
    featuredWorks: homepageData?.featuredWorksByCategory || {},
  };
}

// Example 6: Using enhanced work detail hook
export function WorkDetailComponent({ workId }: { workId: string }) {
  const { data: work, isLoading, error } = useEnhancedWorkDetail(workId);
  
  if (isLoading) return 'Loading work details...';
  if (error) return 'Error loading work details';
  if (!work) return 'Work not found';
  
  return {
    work,
    hasAuthor: !!work.author,
    authorName: work.author?.name,
    collections: work.authorCollections || [],
  };
}

// Example 7: Using works with authors hook for category pages
export function CategoryPageComponent({ category }: { category: string }) {
  const { data, isLoading, error } = useWorksWithAuthors({
    category,
    limit: 20,
    sortBy: 'popular',
  });
  
  if (isLoading) return 'Loading works...';
  if (error) return 'Error loading works';
  
  return {
    works: data?.works || [],
    pagination: data?.pagination,
    hasMore: data?.pagination?.hasMore || false,
  };
}

// Example 8: Using lead submission hook
export function ContactFormComponent() {
  const submitLead = useSubmitLead();
  
  const handleSubmit = async (formData: any) => {
    try {
      const result = await submitLead.mutateAsync({
        type: 'global',
        sourcePage: 'global_fab',
        form: formData,
      });
      
      console.log('Lead submitted successfully:', result);
      return result;
    } catch (error) {
      console.error('Failed to submit lead:', error);
      throw error;
    }
  };
  
  return {
    handleSubmit,
    isSubmitting: submitLead.isPending,
    error: submitLead.error,
    success: submitLead.isSuccess,
  };
}

// Example 9: Error handling patterns
export async function robustAPICallExample() {
  try {
    // Try to fetch data with automatic retries
    const works = await contentServices.works.getWorks({
      page: 1,
      limit: 10,
      category: 'real-estate',
    });
    
    if (!works.success) {
      throw new Error('API returned unsuccessful response');
    }
    
    return works.data;
  } catch (error) {
    // Handle different types of errors
    if (error instanceof Error) {
      if (error.message.includes('Network')) {
        console.error('Network error - check connection');
      } else if (error.message.includes('timeout')) {
        console.error('Request timeout - try again later');
      } else {
        console.error('Unexpected error:', error.message);
      }
    }
    
    // Return fallback data or re-throw
    return [];
  }
}

// Example 10: Caching and performance optimization
export async function optimizedDataFetchingExample() {
  // Prefetch data for better performance
  const { prefetchUtils } = await import('../query-client');
  
  // Prefetch homepage data
  await prefetchUtils.prefetchHomepage();
  
  // Prefetch specific work details
  await prefetchUtils.prefetchWorkDetail('popular-work-id');
  
  console.log('Data prefetched successfully');
}

// Export all examples
export const apiExamples = {
  fetchHomepageExample,
  fetchWorkDetailExample,
  searchWorksExample,
  submitContactFormExample,
  HomepageComponent,
  WorkDetailComponent,
  CategoryPageComponent,
  ContactFormComponent,
  robustAPICallExample,
  optimizedDataFetchingExample,
};