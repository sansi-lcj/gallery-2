import type { Metadata } from 'next';
import { VRWork, Author } from '@/lib/types';

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  canonical?: string;
  openGraph?: {
    title?: string;
    description?: string;
    images?: string[];
    type?: 'website' | 'article';
  };
  twitter?: {
    card?: 'summary' | 'summary_large_image';
    title?: string;
    description?: string;
    images?: string[];
  };
}

export function generateMetadata(config: SEOConfig): Metadata {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return {
    title: config.title,
    description: config.description,
    keywords: config.keywords?.join(', '),
    canonical: config.canonical ? `${baseUrl}${config.canonical}` : undefined,
    openGraph: {
      title: config.openGraph?.title || config.title,
      description: config.openGraph?.description || config.description,
      images: config.openGraph?.images?.map(img => ({
        url: img.startsWith('http') ? img : `${baseUrl}${img}`,
        width: 1200,
        height: 630,
        alt: config.openGraph?.title || config.title,
      })),
      type: config.openGraph?.type || 'website',
      siteName: 'Gallery 2.0',
      locale: 'en_US',
    },
    twitter: {
      card: config.twitter?.card || 'summary_large_image',
      title: config.twitter?.title || config.title,
      description: config.twitter?.description || config.description,
      images: config.twitter?.images || config.openGraph?.images,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export function generateWorkMetadata(work: VRWork): SEOConfig {
  const title = `${work.title} - Gallery 2.0`;
  const description = work.summary || `Explore ${work.title}, a ${work.categories.join(', ')} VR experience from ${work.location.country}`;
  
  return {
    title,
    description,
    keywords: [...work.categories, ...work.tags, work.location.country, 'VR', '3D', 'virtual reality'],
    canonical: `/works/${work.seo.slug}`,
    openGraph: {
      title,
      description,
      images: [work.media.cover],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [work.media.cover],
    },
  };
}

export function generateAuthorMetadata(author: Author): SEOConfig {
  const title = `${author.name} - Gallery 2.0`;
  const description = author.bio || `Discover VR and 3D content by ${author.name} from ${author.location.country}`;
  
  return {
    title,
    description,
    keywords: ['VR creator', '3D artist', author.location.country, ...author.services],
    canonical: `/authors/${author.id}`,
    openGraph: {
      title,
      description,
      images: [author.avatar],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [author.avatar],
    },
  };
}

export function generateCategoryMetadata(category: string, description?: string): SEOConfig {
  const title = `${category} VR Content - Gallery 2.0`;
  const desc = description || `Explore ${category} VR and 3D content from creators worldwide`;
  
  return {
    title,
    description: desc,
    keywords: [category, 'VR', '3D', 'virtual reality', 'spatial content'],
    canonical: `/categories/${category.toLowerCase().replace(/\s+/g, '-')}`,
    openGraph: {
      title,
      description: desc,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
    },
  };
}