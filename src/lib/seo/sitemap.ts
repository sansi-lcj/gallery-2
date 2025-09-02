import { VRWork, Author } from '@/lib/types';

export interface SitemapUrl {
  url: string;
  lastModified?: Date;
  changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

export function generateSitemapUrls(): SitemapUrl[] {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  const staticUrls: SitemapUrl[] = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/categories`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];
  
  return staticUrls;
}

export function generateWorkSitemapUrls(works: VRWork[]): SitemapUrl[] {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return works.map(work => ({
    url: `${baseUrl}/works/${work.seo.slug}`,
    lastModified: new Date(work.uploadedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));
}

export function generateAuthorSitemapUrls(authors: Author[]): SitemapUrl[] {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return authors.map(author => ({
    url: `${baseUrl}/authors/${author.id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));
}

export function generateCategorySitemapUrls(categories: string[]): SitemapUrl[] {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return categories.map(category => ({
    url: `${baseUrl}/categories/${category.toLowerCase().replace(/\s+/g, '-')}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));
}