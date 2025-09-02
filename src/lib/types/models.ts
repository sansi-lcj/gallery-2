/**
 * Core data models for Gallery 2.0 platform
 * Based on requirements 2.2, 2.3, 5.2, 5.3
 */

// Base interfaces for common properties
export interface BaseModel {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// Location interface used across multiple models
export interface Location {
  country: string;
  state: string;
}

// Area measurement interface
export interface Area {
  value: number;
  unit: 'm2' | 'ft2';
}

// Media interface for VR works
export interface Media {
  cover: string;
  tour3D: string;
  images: string[];
  videos: string[];
  floorplan: string[];
  pointCloudPreview: string[];
}

// Metrics interface for engagement data
export interface Metrics {
  views: number;
  likes: number;
  favorites: number;
  hotScore: number;
}

// Structured data for VR works
export interface StructuredData {
  hasFloorplan: boolean;
  hasVideo: boolean;
  hasPointCloud: boolean;
  deviceModel: string;
}

// SEO data interface
export interface SEOData {
  slug: string;
  languages: string[];
}

// Social media links interface
export interface SocialLinks {
  x?: string;
  instagram?: string;
  linkedin?: string;
}

// VRWork model - Requirement 2.2
export interface VRWork extends BaseModel {
  title: string;
  summary: string;
  categories: string[];
  tags: string[];
  structured: StructuredData;
  location: Location;
  metrics: Metrics;
  area: Area;
  floors: number;
  shootAt: string;
  uploadedAt: string;
  authorId: string;
  media: Media;
  seo: SEOData;
  status: 'draft' | 'review' | 'published' | 'archived';
}

// Author model - Requirement 2.3
export interface Author extends BaseModel {
  avatar: string;
  name: string;
  bio: string;
  location: Location;
  site?: string;
  social: SocialLinks;
  badges: string[];
  services: string[];
  collections: Collection[];
  contactEnabled: boolean;
}

// Collection model for author portfolios
export interface Collection extends BaseModel {
  name: string;
  description?: string;
  authorId: string;
  workIds: string[];
  isPinned: boolean;
  sortOrder: number;
}

// Lead form data interface - Requirement 5.2
export interface LeadFormData {
  name: string;
  email: string;
  company: string;
  country: string;
  state: string;
  category: string;
  budgetRange: string;
  message: string;
}

// Lead model - Requirement 5.3
export interface Lead extends BaseModel {
  type: 'directed' | 'global';
  sourcePage: 'work' | 'author' | 'global_fab';
  workId?: string;
  authorId?: string;
  form: LeadFormData;
  status: 'submitted' | 'assigned' | 'contacted' | 'closed';
  assignedTo?: string;
  wechatNotified: boolean;
}

// Admin user model
export interface AdminUser extends BaseModel {
  userId: string;
  name: string;
  role: string;
  wechatWebhookUrl?: string;
  permissions: {
    works: boolean;
    authors: boolean;
    leads: boolean;
  };
}

// Filter interfaces for search and discovery
export interface WorkFilters {
  categories?: string[];
  countries?: string[];
  areaRange?: {
    min: number;
    max: number;
    unit: 'm2' | 'ft2';
  };
  tags?: string[];
  popularity?: 'hot' | 'newest' | 'most_liked' | 'most_viewed';
}

// Pagination interface
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

// Search result interface
export interface SearchResult<T> {
  data: T[];
  pagination: Pagination;
  filters?: WorkFilters;
}