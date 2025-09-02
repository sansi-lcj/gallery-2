/**
 * Utility functions for data transformation and validation
 * Based on requirements 2.2, 2.3, 5.2, 5.3
 */

import { VRWork, Author, Lead, Area, Location, Metrics } from './models';
import { LeadFormData } from './validation';

// Area conversion utilities
export function convertArea(area: Area, targetUnit: 'm2' | 'ft2'): Area {
  if (area.unit === targetUnit) {
    return area;
  }

  const conversionFactor = area.unit === 'm2' ? 10.764 : 1 / 10.764;
  return {
    value: Math.round(area.value * conversionFactor * 100) / 100,
    unit: targetUnit,
  };
}

export function formatArea(area: Area, locale: string = 'en-US'): string {
  const formatter = new Intl.NumberFormat(locale);
  const unit = area.unit === 'm2' ? 'm²' : 'ft²';
  return `${formatter.format(area.value)} ${unit}`;
}

// Location formatting utilities
export function formatLocation(location: Location): string {
  return `${location.state}, ${location.country}`;
}

export function getLocationDisplayName(location: Location, showState: boolean = true): string {
  return showState ? formatLocation(location) : location.country;
}

// Date formatting utilities
export function formatDate(dateString: string, locale: string = 'en-US'): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
  return `${Math.floor(diffInDays / 365)} years ago`;
}

// Metrics formatting utilities
export function formatMetrics(metrics: Metrics): {
  views: string;
  likes: string;
  favorites: string;
} {
  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return {
    views: formatNumber(metrics.views),
    likes: formatNumber(metrics.likes),
    favorites: formatNumber(metrics.favorites),
  };
}

// Work transformation utilities
export function transformWorkForDisplay(work: VRWork, userUnit: 'm2' | 'ft2' = 'm2'): VRWork {
  return {
    ...work,
    area: convertArea(work.area, userUnit),
  };
}

export function getWorkDisplayTitle(work: VRWork, maxLength: number = 60): string {
  if (work.title.length <= maxLength) return work.title;
  return work.title.substring(0, maxLength - 3) + '...';
}

export function getWorkDisplaySummary(work: VRWork, maxLength: number = 150): string {
  if (work.summary.length <= maxLength) return work.summary;
  return work.summary.substring(0, maxLength - 3) + '...';
}

// Author transformation utilities
export function getAuthorDisplayName(author: Author): string {
  return author.name;
}

export function getAuthorBadgeDisplay(badges: string[]): string[] {
  // Sort badges by priority (verified, featured, etc.)
  const priorityOrder = ['verified', 'featured', 'pro', 'premium'];
  return badges.sort((a, b) => {
    const aIndex = priorityOrder.indexOf(a.toLowerCase());
    const bIndex = priorityOrder.indexOf(b.toLowerCase());
    if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });
}

// Lead transformation utilities
export function transformLeadFormData(
  formData: LeadFormData,
  type: 'directed' | 'global',
  sourcePage: 'work' | 'author' | 'global_fab',
  workId?: string,
  authorId?: string
): Omit<Lead, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    type,
    sourcePage,
    workId,
    authorId,
    form: formData,
    status: 'submitted',
    wechatNotified: false,
  };
}

export function getLeadStatusDisplay(status: Lead['status']): {
  label: string;
  color: 'gray' | 'blue' | 'yellow' | 'green';
} {
  const statusMap = {
    submitted: { label: 'New', color: 'blue' as const },
    assigned: { label: 'Assigned', color: 'yellow' as const },
    contacted: { label: 'In Progress', color: 'yellow' as const },
    closed: { label: 'Closed', color: 'green' as const },
  };
  return statusMap[status];
}

// URL and slug utilities
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function generateWorkUrl(work: VRWork): string {
  return `/works/${work.seo.slug}`;
}

export function generateAuthorUrl(author: Author): string {
  const slug = generateSlug(author.name);
  return `/authors/${slug}`;
}

export function generateCategoryUrl(category: string): string {
  const slug = generateSlug(category);
  return `/categories/${slug}`;
}

// Validation utilities
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// Search and filter utilities
export function buildSearchQuery(
  query?: string,
  filters?: Record<string, any>
): URLSearchParams {
  const params = new URLSearchParams();
  
  if (query) params.set('q', query);
  
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v.toString()));
        } else {
          params.set(key, value.toString());
        }
      }
    });
  }
  
  return params;
}

export function parseSearchQuery(searchParams: URLSearchParams): {
  query?: string;
  filters: Record<string, any>;
} {
  const query = searchParams.get('q') || undefined;
  const filters: Record<string, any> = {};
  
  for (const [key, value] of searchParams.entries()) {
    if (key === 'q') continue;
    
    if (filters[key]) {
      if (Array.isArray(filters[key])) {
        filters[key].push(value);
      } else {
        filters[key] = [filters[key], value];
      }
    } else {
      filters[key] = value;
    }
  }
  
  return { query, filters };
}

// Error handling utilities
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unexpected error occurred';
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof Error && 
    (error.message.includes('fetch') || 
     error.message.includes('network') ||
     error.message.includes('connection'));
}