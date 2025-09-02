import { NextResponse } from 'next/server';
import { 
  generateSitemapUrls, 
  generateWorkSitemapUrls, 
  generateAuthorSitemapUrls,
  generateCategorySitemapUrls,
  type SitemapUrl 
} from '@/lib/seo/sitemap';

// Mock data - replace with actual API calls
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

function generateSitemapXML(urls: SitemapUrl[]): string {
  const urlElements = urls.map(({ url, lastModified, changeFrequency, priority }) => `
  <url>
    <loc>${url}</loc>
    ${lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : ''}
    ${changeFrequency ? `<changefreq>${changeFrequency}</changefreq>` : ''}
    ${priority ? `<priority>${priority}</priority>` : ''}
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urlElements}
</urlset>`;
}

export async function GET() {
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

    const sitemapXML = generateSitemapXML(allUrls);

    return new NextResponse(sitemapXML, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600', // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return new NextResponse('Error generating sitemap', { status: 500 });
  }
}