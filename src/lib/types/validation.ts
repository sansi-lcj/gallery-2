/**
 * Zod validation schemas for form validation
 * Based on requirements 5.2, 5.3
 */

import { z } from 'zod';

// Base validation schemas
export const locationSchema = z.object({
  country: z.string().min(1, 'Country is required'),
  state: z.string().min(1, 'State/Province is required'),
});

export const areaSchema = z.object({
  value: z.number().positive('Area must be positive'),
  unit: z.enum(['m2', 'ft2']),
});

export const socialLinksSchema = z.object({
  x: z.string().url('Invalid X/Twitter URL').optional(),
  instagram: z.string().url('Invalid Instagram URL').optional(),
  linkedin: z.string().url('Invalid LinkedIn URL').optional(),
});

// Lead form validation schema - Requirement 5.2
export const leadFormSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters'),
  company: z.string()
    .min(1, 'Company is required')
    .max(200, 'Company name must be less than 200 characters'),
  country: z.string().min(1, 'Country is required'),
  state: z.string().min(1, 'State/Province is required'),
  category: z.string().min(1, 'Project category is required'),
  budgetRange: z.enum([
    'under-10k',
    '10k-25k',
    '25k-50k',
    '50k-100k',
    '100k-250k',
    'over-250k',
    'not-specified'
  ], {
    message: 'Please select a budget range'
  }),
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters'),
});

// Contact form validation (simplified version for global contact)
export const contactFormSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters'),
  subject: z.string()
    .min(5, 'Subject must be at least 5 characters')
    .max(200, 'Subject must be less than 200 characters'),
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters'),
});

// VR Work validation schema
export const vrWorkSchema = z.object({
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title must be less than 200 characters'),
  summary: z.string()
    .min(20, 'Summary must be at least 20 characters')
    .max(1000, 'Summary must be less than 1000 characters'),
  categories: z.array(z.string()).min(1, 'At least one category is required'),
  tags: z.array(z.string()).max(20, 'Maximum 20 tags allowed'),
  location: locationSchema,
  area: areaSchema,
  floors: z.number().int().min(1, 'Must have at least 1 floor').max(200, 'Maximum 200 floors'),
  shootAt: z.string().datetime('Invalid shoot date'),
  media: z.object({
    cover: z.string().url('Invalid cover image URL'),
    tour3D: z.string().url('Invalid 3D tour URL'),
    images: z.array(z.string().url()).max(50, 'Maximum 50 images'),
    videos: z.array(z.string().url()).max(10, 'Maximum 10 videos'),
    floorplan: z.array(z.string().url()).max(20, 'Maximum 20 floor plans'),
    pointCloudPreview: z.array(z.string().url()).max(10, 'Maximum 10 point cloud previews'),
  }),
  structured: z.object({
    hasFloorplan: z.boolean(),
    hasVideo: z.boolean(),
    hasPointCloud: z.boolean(),
    deviceModel: z.string().min(1, 'Device model is required'),
  }),
  seo: z.object({
    slug: z.string()
      .min(3, 'Slug must be at least 3 characters')
      .max(100, 'Slug must be less than 100 characters')
      .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
    languages: z.array(z.string()).min(1, 'At least one language is required'),
  }),
});

// Author validation schema
export const authorSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  bio: z.string()
    .min(20, 'Bio must be at least 20 characters')
    .max(1000, 'Bio must be less than 1000 characters'),
  location: locationSchema,
  site: z.string().url('Invalid website URL').optional(),
  social: socialLinksSchema,
  badges: z.array(z.string()).max(10, 'Maximum 10 badges'),
  services: z.array(z.string()).min(1, 'At least one service is required').max(20, 'Maximum 20 services'),
  contactEnabled: z.boolean(),
});

// Collection validation schema
export const collectionSchema = z.object({
  name: z.string()
    .min(2, 'Collection name must be at least 2 characters')
    .max(100, 'Collection name must be less than 100 characters'),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  workIds: z.array(z.string()).max(100, 'Maximum 100 works per collection'),
  isPinned: z.boolean(),
  sortOrder: z.number().int().min(0),
});

// Search and filter validation schemas
export const workFiltersSchema = z.object({
  categories: z.array(z.string()).optional(),
  countries: z.array(z.string()).optional(),
  areaRange: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
    unit: z.enum(['m2', 'ft2']),
  }).optional(),
  tags: z.array(z.string()).optional(),
  popularity: z.enum(['hot', 'newest', 'most_liked', 'most_viewed']).optional(),
});

export const searchQuerySchema = z.object({
  query: z.string().max(200, 'Search query must be less than 200 characters').optional(),
  filters: workFiltersSchema.optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['newest', 'popular', 'relevance', 'editors_pick']).default('relevance'),
});

// Admin validation schemas
export const adminUserSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  role: z.string().min(1, 'Role is required'),
  wechatWebhookUrl: z.string().url('Invalid webhook URL').optional(),
  permissions: z.object({
    works: z.boolean(),
    authors: z.boolean(),
    leads: z.boolean(),
  }),
});

// Type inference from schemas
export type LeadFormData = z.infer<typeof leadFormSchema>;
export type ContactFormData = z.infer<typeof contactFormSchema>;
export type VRWorkData = z.infer<typeof vrWorkSchema>;
export type AuthorData = z.infer<typeof authorSchema>;
export type CollectionData = z.infer<typeof collectionSchema>;
export type WorkFiltersData = z.infer<typeof workFiltersSchema>;
export type SearchQueryData = z.infer<typeof searchQuerySchema>;
export type AdminUserData = z.infer<typeof adminUserSchema>;

// Validation helper functions
export function validateLeadForm(data: unknown): { success: true; data: LeadFormData } | { success: false; errors: z.ZodError } {
  const result = leadFormSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function validateContactForm(data: unknown): { success: true; data: ContactFormData } | { success: false; errors: z.ZodError } {
  const result = contactFormSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function validateWorkFilters(data: unknown): { success: true; data: WorkFiltersData } | { success: false; errors: z.ZodError } {
  const result = workFiltersSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function validateSearchQuery(data: unknown): { success: true; data: SearchQueryData } | { success: false; errors: z.ZodError } {
  const result = searchQuerySchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}