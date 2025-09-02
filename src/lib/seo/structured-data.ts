import { VRWork, Author } from '@/lib/types';

export interface StructuredData {
  '@context': string;
  '@type': string;
  [key: string]: unknown;
}

export function generateWorkStructuredData(work: VRWork, author?: Author): StructuredData {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: work.title,
    description: work.summary,
    url: `${baseUrl}/works/${work.seo.slug}`,
    image: work.media.cover,
    dateCreated: work.shootAt,
    datePublished: work.uploadedAt,
    creator: author ? {
      '@type': 'Person',
      name: author.name,
      url: `${baseUrl}/authors/${author.id}`,
      image: author.avatar,
      description: author.bio,
      address: {
        '@type': 'PostalAddress',
        addressCountry: author.location.country,
        addressRegion: author.location.state,
      },
      sameAs: [
        author.site,
        author.social.x,
        author.social.instagram,
        author.social.linkedin,
      ].filter(Boolean),
    } : undefined,
    keywords: [...work.categories, ...work.tags].join(', '),
    genre: work.categories.join(', '),
    contentLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressCountry: work.location.country,
        addressRegion: work.location.state,
      },
    },
    interactionStatistic: [
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/ViewAction',
        userInteractionCount: work.metrics.views,
      },
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/LikeAction',
        userInteractionCount: work.metrics.likes,
      },
    ],
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Area',
        value: `${work.area.value} ${work.area.unit}`,
      },
      {
        '@type': 'PropertyValue',
        name: 'Floors',
        value: work.floors,
      },
      {
        '@type': 'PropertyValue',
        name: 'Device Model',
        value: work.structured.deviceModel,
      },
    ],
  };
}

export function generateAuthorStructuredData(author: Author, works?: VRWork[]): StructuredData {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.name,
    description: author.bio,
    url: `${baseUrl}/authors/${author.id}`,
    image: author.avatar,
    address: {
      '@type': 'PostalAddress',
      addressCountry: author.location.country,
      addressRegion: author.location.state,
    },
    sameAs: [
      author.site,
      author.social.x,
      author.social.instagram,
      author.social.linkedin,
    ].filter(Boolean),
    knowsAbout: author.services,
    award: author.badges,
    workExample: works?.slice(0, 5).map(work => ({
      '@type': 'CreativeWork',
      name: work.title,
      url: `${baseUrl}/works/${work.seo.slug}`,
      image: work.media.cover,
      dateCreated: work.shootAt,
    })),
  };
}

export function generateBreadcrumbStructuredData(items: Array<{ name: string; url: string }>): StructuredData {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${baseUrl}${item.url}`,
    })),
  };
}

export function generateWebsiteStructuredData(): StructuredData {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Gallery 2.0',
    description: 'VR/3D Content Discovery Platform',
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function generateOrganizationStructuredData(): StructuredData {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Gallery 2.0',
    description: 'VR/3D Content Discovery Platform connecting creators with clients',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    sameAs: [
      // Add social media URLs when available
    ],
  };
}