/**
 * Main exports for Gallery 2.0 types and utilities
 */

// Core models
export type {
  BaseModel,
  Location,
  Area,
  Media,
  Metrics,
  StructuredData,
  SEOData,
  SocialLinks,
  VRWork,
  Author,
  Collection,
  LeadFormData,
  Lead,
  AdminUser,
  WorkFilters,
  Pagination,
  SearchResult,
} from './models';

// API types
export type {
  APIResponse,
  PaginatedAPIResponse,
  HeroBannerItem,
  HeroBannerResponse,
  CategoryData,
  CategoriesResponse,
  WorksResponse,
  WorkDetailResponse,
  AuthorsResponse,
  AuthorDetailResponse,
  CollectionsResponse,
  CollectionDetailResponse,
  LeadsResponse,
  LeadDetailResponse,
  SearchResponse,
  WorkSearchResponse,
  RecommendationResponse,
  AnalyticsData,
  AnalyticsResponse,
  FormSubmissionResponse,
  FileUploadResponse,
  BatchOperationResponse,
  APIError,
  WorksRequest,
  AuthorsRequest,
  LeadsRequest,
} from './api';

// Validation schemas and types
export {
  locationSchema,
  areaSchema,
  socialLinksSchema,
  leadFormSchema,
  contactFormSchema,
  vrWorkSchema,
  authorSchema,
  collectionSchema,
  workFiltersSchema,
  searchQuerySchema,
  adminUserSchema,
  validateLeadForm,
  validateContactForm,
  validateWorkFilters,
  validateSearchQuery,
} from './validation';

export type {
  ContactFormData,
  VRWorkData,
  AuthorData,
  CollectionData,
  WorkFiltersData,
  SearchQueryData,
  AdminUserData,
} from './validation';

// Utility functions
export {
  convertArea,
  formatArea,
  formatLocation,
  getLocationDisplayName,
  formatDate,
  formatRelativeDate,
  formatMetrics,
  transformWorkForDisplay,
  getWorkDisplayTitle,
  getWorkDisplaySummary,
  getAuthorDisplayName,
  getAuthorBadgeDisplay,
  transformLeadFormData,
  getLeadStatusDisplay,
  generateSlug,
  generateWorkUrl,
  generateAuthorUrl,
  generateCategoryUrl,
  isValidEmail,
  isValidUrl,
  buildSearchQuery,
  parseSearchQuery,
  getErrorMessage,
  isNetworkError,
} from './utils';

// Database types
export type {
  Database,
  Author as DBAuthor,
  AuthorInsert,
  AuthorUpdate,
  Collection as DBCollection,
  CollectionInsert,
  CollectionUpdate,
  Lead as DBLead,
  LeadInsert,
  LeadUpdate,
  LeadFormData as DBLeadFormData,
  AdminUser as DBAdminUser,
  AdminUserInsert,
  AdminUserUpdate,
  AdminUserPermissions,
  AuthorWithCollections,
  LeadWithAuthor,
  CollectionWithAuthor,
  WeChatWorkNotificationPayload,
  IsAdminFunction,
  HasPermissionFunction,
} from './database';

// Type guards
export { isAPIError, isSuccessResponse } from './api';