import { MetadataRoute } from 'next';
import { 
  generateSitemapUrls, 
  generateWorkSitemapUrls, 
  generateAuthorSitemapUrls,
  generateCategorySitemapUrls 
} from '@/lib/seo/sitemap';

// Mock functions - replace with actual API calls
async function getWorks() {
  // This would fetch from your existing content API
  return [];
}

async function getAuthors() {
  // This would fetch from Supabase
  return [];
}

async function getCategories() {
  // This would fetch available categories
  return ['Architecture', 'Real Estate', 'Retail', 'Hospitality', 'Interior Design'];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    // Fetch all data
    const [works, authors, categories] = await Promise.all([
      getWorks(),
      getAuthors(),
      getCategories(),
    ]);

    // Generate all sitemap URLs
    const allUrls = [
      ...generateSitemapUrls(),
      ...generateWorkSitemapUrls(works),
      ...generateAuthorSitemapUrls(authors),
      ...generateCategorySitemapUrls(categories),
    ];

    // Convert to Next.js sitemap format
    return allUrls.map(url => ({
      url: url.url,
      lastModified: url.lastModified,
      changeFrequency: url.changeFrequency,
      priority: url.priority,
    }));
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    // Return basic sitemap on error
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
      {
        url: `${baseUrl}/categories`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      },
    ];
  }
}