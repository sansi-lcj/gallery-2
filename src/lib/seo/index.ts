// SEO utilities exports
export * from './metadata';
export * from './structured-data';
export * from './sitemap';

// Re-export components
export { StructuredDataScript } from '@/components/seo/structured-data';
export { Breadcrumb, generateBreadcrumbs } from '@/components/navigation/breadcrumb';

// SEO constants
export const SEO_CONSTANTS = {
  SITE_NAME: 'Gallery 2.0',
  SITE_DESCRIPTION: 'VR/3D Content Discovery Platform connecting creators with clients',
  DEFAULT_OG_IMAGE: '/og-image.jpg',
  TWITTER_HANDLE: '@gallery2platform',
  FACEBOOK_APP_ID: '', // Add when available
} as const;

// Common SEO patterns
export const SEO_PATTERNS = {
  WORK_TITLE: (title: string) => `${title} - Gallery 2.0`,
  AUTHOR_TITLE: (name: string) => `${name} - Gallery 2.0`,
  CATEGORY_TITLE: (category: string) => `${category} VR Content - Gallery 2.0`,
  SEARCH_TITLE: (query: string) => `Search: ${query} - Gallery 2.0`,
} as const;