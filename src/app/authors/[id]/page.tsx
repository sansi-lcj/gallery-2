import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb, generateBreadcrumbs } from '@/components/navigation/breadcrumb';
import { StructuredDataScript } from '@/components/seo/structured-data';
import { generateAuthorMetadata } from '@/lib/seo/metadata';
import { generateAuthorStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo/structured-data';
import { AuthorProfile } from '@/components/pages/author-profile';
import { VRWork, Author } from '@/lib/types';

interface AuthorPageProps {
  params: {
    id: string;
  };
}

// Get author data with works from hybrid service
async function getAuthorById(id: string): Promise<{ author: Author; works: VRWork[] } | null> {
  try {
    const { hybridDataService } = await import('@/lib/api/services/hybrid');
    const enhancedAuthor = await hybridDataService.getEnhancedAuthorProfile(id);
    
    return {
      author: enhancedAuthor,
      works: enhancedAuthor.featuredWorks,
    };
  } catch (error) {
    console.error('Failed to fetch author:', error);
    return null;
  }
}

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const data = await getAuthorById(params.id);
  
  if (!data) {
    return {
      title: 'Author Not Found - Gallery 2.0',
      description: 'The requested author profile could not be found.',
    };
  }

  const seoConfig = generateAuthorMetadata(data.author);
  return {
    title: seoConfig.title,
    description: seoConfig.description,
    keywords: seoConfig.keywords?.join(', '),
    openGraph: {
      title: seoConfig.openGraph?.title,
      description: seoConfig.openGraph?.description,
      images: seoConfig.openGraph?.images?.map(img => ({ url: img })),
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title: seoConfig.twitter?.title,
      description: seoConfig.twitter?.description,
      images: seoConfig.twitter?.images,
    },
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const data = await getAuthorById(params.id);
  
  if (!data) {
    notFound();
  }

  const { author, works } = data;
  const breadcrumbs = generateBreadcrumbs(`/authors/${params.id}`);
  
  // Add author name to breadcrumbs
  breadcrumbs[breadcrumbs.length - 1].name = author.name;

  return (
    <>
      <StructuredDataScript 
        data={[
          generateAuthorStructuredData(author, works),
          generateBreadcrumbStructuredData(breadcrumbs.map(b => ({ name: b.name, url: b.href })))
        ]} 
      />
      
      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} className="mb-6" />
        
        <article>
          {/* Author Profile Component */}
          <AuthorProfile author={author} works={works} />
        </article>
      </div>
    </>
  );
}