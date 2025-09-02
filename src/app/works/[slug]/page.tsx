import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumb, generateBreadcrumbs } from '@/components/navigation/breadcrumb';
import { StructuredDataScript } from '@/components/seo/structured-data';
import { generateWorkMetadata } from '@/lib/seo/metadata';
import { generateWorkStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo/structured-data';
import { MediaViewer, ActionButtons, Recommendations, Comments } from '@/components/work-detail';
import { VRWork, Author } from '@/lib/types';
import { hybridDataService } from '@/lib/api/services/hybrid';
import { contentServices } from '@/lib/api/services/content';

interface WorkPageProps {
  params: {
    slug: string;
  };
}

// Incremental Static Regeneration: Revalidate every hour
export const revalidate = 3600; // 1 hour in seconds

async function getWorkBySlug(slug: string): Promise<{ work: VRWork; author: Author } | null> {
  try {
    // First, try to get work by slug from content API
    // Note: This assumes the API supports slug-based lookup
    // If not, you might need to fetch all works and find by slug
    const worksResponse = await contentServices.works.getWorks({ search: slug, limit: 1 });
    
    if (!worksResponse.success || worksResponse.data.length === 0) {
      return null;
    }

    const work = worksResponse.data[0];
    
    // Get enhanced work detail with author information
    const enhancedWork = await hybridDataService.getEnhancedWorkDetail(work.id);
    
    return {
      work: enhancedWork,
      author: enhancedWork.author || {
        id: work.authorId || 'unknown',
        name: 'Unknown Author',
        avatar: '/placeholder-avatar.jpg',
        bio: '',
        location: { country: '', state: '' },
        site: '',
        social: { x: '', instagram: '', linkedin: '' },
        badges: [],
        services: [],
        collections: [],
        contactEnabled: false,
      },
    };
  } catch (error) {
    console.error('Error fetching work by slug:', error);
    return null;
  }
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const data = await getWorkBySlug(params.slug);
  
  if (!data) {
    return {
      title: 'Work Not Found - Gallery 2.0',
      description: 'The requested VR work could not be found.',
    };
  }

  const seoConfig = generateWorkMetadata(data.work);
  return {
    title: seoConfig.title,
    description: seoConfig.description,
    keywords: seoConfig.keywords?.join(', '),
    openGraph: {
      title: seoConfig.openGraph?.title,
      description: seoConfig.openGraph?.description,
      images: seoConfig.openGraph?.images?.map(img => ({ url: img })),
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: seoConfig.twitter?.title,
      description: seoConfig.twitter?.description,
      images: seoConfig.twitter?.images,
    },
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const data = await getWorkBySlug(params.slug);
  
  if (!data) {
    notFound();
  }

  const { work, author } = data;
  const breadcrumbs = generateBreadcrumbs(`/works/${params.slug}`);
  
  // Add work title to breadcrumbs
  breadcrumbs[breadcrumbs.length - 1].name = work.title;

  return (
    <>
      <StructuredDataScript 
        data={[
          generateWorkStructuredData(work, author),
          generateBreadcrumbStructuredData(breadcrumbs.map(b => ({ name: b.name, url: b.href })))
        ]} 
      />
      
      <div className="container mx-auto px-4 py-6">
        <Breadcrumb items={breadcrumbs} className="mb-6" />
        
        <article>
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-4">{work.title}</h1>
            <p className="text-lg text-muted-foreground mb-4">{work.summary}</p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {work.categories.map(category => (
                <span 
                  key={category}
                  className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                >
                  {category}
                </span>
              ))}
            </div>
          </header>

          {/* Media Viewer */}
          <MediaViewer 
            media={work.media} 
            workTitle={work.title}
            className="mb-8"
          />

          {/* Action Buttons */}
          <ActionButtons 
            work={work} 
            author={author}
            className="mb-8"
          />

          {/* Work Details */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-xl font-semibold mb-4">Details</h2>
              <dl className="space-y-2">
                <div>
                  <dt className="font-medium">Location</dt>
                  <dd className="text-muted-foreground">{work.location.country}, {work.location.state}</dd>
                </div>
                <div>
                  <dt className="font-medium">Area</dt>
                  <dd className="text-muted-foreground">{work.area.value} {work.area.unit}</dd>
                </div>
                <div>
                  <dt className="font-medium">Floors</dt>
                  <dd className="text-muted-foreground">{work.floors}</dd>
                </div>
                <div>
                  <dt className="font-medium">Capture Date</dt>
                  <dd className="text-muted-foreground">{new Date(work.shootAt).toLocaleDateString()}</dd>
                </div>
                <div>
                  <dt className="font-medium">Device</dt>
                  <dd className="text-muted-foreground">{work.structured.deviceModel}</dd>
                </div>
              </dl>
            </div>

            {/* Author Card */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Creator</h2>
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <img 
                    src={author.avatar} 
                    alt={author.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-medium">{author.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {author.location.country}, {author.location.state}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{author.bio}</p>
                {author.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {author.badges.map(badge => (
                      <span 
                        key={badge}
                        className="px-2 py-1 bg-primary/10 text-primary text-xs rounded"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                )}
                {author.site && (
                  <a 
                    href={author.site}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline block mb-3"
                  >
                    Visit Website
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Tags */}
          {work.tags.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {work.tags.map(tag => (
                  <span 
                    key={tag}
                    className="px-2 py-1 bg-muted text-muted-foreground rounded text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          <Recommendations 
            currentWork={work}
            author={author}
            className="mb-8"
          />

          {/* Comments */}
          <Comments 
            workId={work.id}
            className="mb-8"
          />
        </article>
      </div>
    </>
  );
}