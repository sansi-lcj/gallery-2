# Design Document

## Overview

Gallery 2.0 is a VR/3D content discovery platform designed to generate leads by connecting content creators with potential clients. The system follows a modern web architecture with server-side rendering for SEO, responsive design for international audiences, and integrated contact forms for lead capture.

The platform consists of four main page types: Homepage (discovery and featured content), Category Pages (filtered browsing), VR Detail Pages (content viewing and contact), and Author Pages (creator portfolios). All pages are optimized for lead generation with prominent contact forms and clear calls-to-action.

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Next.js 15 App Router]
        B[Shadcn/ui Components]
        C[Tailwind CSS Styling]
        D[Framer Motion Animations]
    end
    
    subgraph "Supabase Backend"
        D[Supabase API]
        E[Supabase Auth]
        F[Supabase Storage]
        G[Edge Functions]
    end
    
    subgraph "Business Logic"
        H[Content Management]
        I[Recommendation Engine]
        J[Lead Processing]
        K[Analytics Tracking]
    end
    
    subgraph "Supabase Data Layer"
        L[PostgreSQL Database]
        M[Built-in Caching]
        N[Realtime Subscriptions]
    end
    
    subgraph "External Services"
        O[Algolia Search]
        P[Google Analytics]
        Q[WeChat Work API]
    end
    
    subgraph "External Services"
        N[3D Player Service]
        O[Ticketing System]
        P[Analytics Service]
    end
    
    A --> D
    A --> E
    A --> O
    D --> H
    D --> I
    D --> J
    E --> A
    G --> H
    H --> L
    I --> Q
    J --> L
    K --> P
    F --> C
    N --> A
    O --> A
```

### Technology Stack

- **Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS, Shadcn/ui components
- **Backend**: Supabase (PostgreSQL database, Auth, Storage, Edge Functions)
- **Database**: Supabase PostgreSQL with built-in caching
- **Storage**: Supabase Storage for media files (images, videos, 3D content)
- **Authentication**: Supabase Auth with existing system integration
- **Real-time**: Supabase Realtime for live updates
- **Search**: Algolia for fast and relevant content search
- **Analytics**: Google Analytics 4 (GA4) for event tracking and user behavior analysis
- **3D Player**: Existing internal 3D player component

## Components and Interfaces

### Core Data Models

#### VRWork Model
```typescript
interface VRWork {
  id: string;
  title: string;
  summary: string;
  categories: string[];
  tags: string[];
  structured: {
    hasFloorplan: boolean;
    hasVideo: boolean;
    hasPointCloud: boolean;
    deviceModel: string;
  };
  location: {
    country: string;
    state: string;
  };
  metrics: {
    views: number;
    likes: number;
    favorites: number;
    hotScore: number;
  };
  area: {
    value: number;
    unit: 'm2' | 'ft2';
  };
  floors: number;
  shootAt: string;
  uploadedAt: string;
  authorId: string;
  media: {
    cover: string;
    tour3D: string;
    images: string[];
    videos: string[];
    floorplan: string[];
    pointCloudPreview: string[];
  };
  seo: {
    slug: string;
    languages: string[];
  };
  status: 'draft' | 'review' | 'published' | 'archived';
}
```

#### Author Model
```typescript
interface Author {
  id: string;
  avatar: string;
  name: string;
  bio: string;
  location: {
    country: string;
    state: string;
  };
  site: string;
  social: {
    x: string;
    instagram: string;
    linkedin: string;
  };
  badges: string[];
  services: string[];
  collections: Collection[];
  contactEnabled: boolean;
}
```

#### Lead Model
```typescript
interface Lead {
  id: string;
  type: 'directed' | 'global';
  sourcePage: 'work' | 'author' | 'global_fab';
  workId?: string;
  authorId?: string;
  form: {
    name: string;
    email: string;
    company: string;
    country: string;
    state: string;
    category: string;
    budgetRange: string;
    message: string;
  };
  status: 'submitted' | 'assigned' | 'contacted' | 'closed';
  assignedTo?: string;
  wechatNotified: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Page Components

#### Homepage Components
- **HeroBanner**: Full-width carousel with gradient overlays and animated call-to-action buttons
- **SearchBar**: Instant search with autocomplete suggestions and search history
- **CategorySections**: Grid layout with industry-based content cards (8 per section)
- **EditorialPicks**: Horizontal scrolling section for curated content
- **StickyFilters**: Floating filter bar that appears on scroll with chip-based selections
- **GlobalContactFAB**: Fixed floating action button for general inquiries

#### Category Page Components
- **CategoryHeader**: Page title, description, and breadcrumb navigation
- **SearchBar**: Category-specific search with real-time results and suggestions
- **FilterBar**: Sticky filter interface with multi-select options and clear actions
- **WorkGrid**: Masonry layout with infinite scroll and progressive loading
- **WorkCard**: Interactive cards with hover effects and metadata display

#### VR Detail Page Components
- **MediaViewer**: Tabbed interface for 3D player, images, videos, floor plans, and point cloud data
- **WorkInfo**: Structured metadata display with categories, location, area, and technical details
- **AuthorCard**: Creator profile with avatar, bio, contact information, and social links
- **ActionBar**: Like, favorite, share, and contact action buttons
- **RecommendationFeed**: Horizontal carousel of related works
- **CommentSection**: User comments with pagination and moderation

#### Author Page Components
- **AuthorHeader**: Profile information and contact button
- **CollectionTabs**: Switch between collections, newest, popular views
- **WorkCollection**: Horizontal scrolling work groups
- **ContactForm**: Directed contact form for author inquiries

#### Admin Management Components
- **AdminDashboard**: Overview dashboard with key metrics, charts, and recent activity
- **WorksManagement**: Data table with sorting, filtering, search, and bulk operations
- **AuthorsManagement**: Author profile management with verification status and contact info
- **LeadsManagement**: Lead tracking with status updates, assignment, and follow-up actions
- **ContentApproval**: Review queue for submitted content with approval/rejection workflow
- **AnalyticsDashboard**: Performance metrics, conversion tracking, and export functionality

### API Interfaces

#### API Integration Strategy

**Existing Content APIs**
- Hero Banner content from existing API endpoint
- Category data from existing API endpoint  
- VR Works data from existing API endpoint with pagination support

**Supabase APIs (User-Generated Content)**
- Author profiles and collections management
- Contact form submissions and lead tracking
- User authentication and authorization
- Admin management and content approval

**Search Integration**
- Algolia search indexes populated from existing API data
- Real-time search with faceted filtering and autocomplete
- Search analytics and query optimization

#### Supabase Edge Functions
- **Lead Processing**: Handle form submissions and trigger WeChat Work notifications
- **Author Management**: Profile creation, updates, and collection management
- **Notification Service**: WeChat Work webhook integration for real-time alerts
- **Search Sync**: Periodic synchronization of API data to Algolia search index

#### Data Integration Strategy
- **Hybrid Data Sources**: Combine existing API content with Supabase user data
- **Work Details**: Merge work data from API with author profiles from Supabase
- **Recommendations**: Generate suggestions using existing API category and location data
- **Search Index**: Transform and sync API data to Algolia for fast search capabilities

## Data Models

### Database Schema Design

#### Core Tables (Supabase)

**Authors Table**
- Stores creator profiles and portfolio information
- Links to Supabase Auth for user management
- Includes social media links, badges, and services offered
- Row Level Security policies for public read, author self-management

**Collections Table** 
- Author-curated work groupings for portfolio organization
- References work IDs from existing API data
- Support for pinned collections and custom sorting
- Linked to authors with proper access controls

**Leads Table**
- Captures all contact form submissions (directed and global)
- Stores form data as JSONB for flexibility
- Tracks lead status, assignment, and notification history
- Automated WeChat Work notifications via database triggers

**Admin Users Table**
- Role-based access control for platform management
- Configurable permissions for different admin functions
- WeChat webhook configuration per admin user

#### Security Policies
- Public read access for authors and collections
- Author self-management for profiles and collections  
- Lead visibility based on author ownership and admin roles
- Admin-only access for user management functions
CREATE POLICY "Admins can view all leads" ON leads
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE id = auth.uid() 
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Policy for assigned users to view their assigned leads
CREATE POLICY "Users can view assigned leads" ON leads
  FOR SELECT USING (assigned_to = auth.uid());

-- Trigger for WeChat Work notifications on new leads
CREATE OR REPLACE FUNCTION notify_wechat_work()
RETURNS TRIGGER AS $$
BEGIN
  -- Call Edge Function to send WeChat Work notification
  PERFORM net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/notify-wechat-work',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.jwt_token') || '"}',
    body := json_build_object(
      'leadId', NEW.id,
      'action', 'new_lead',
      'leadData', NEW
    )::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER lead_wechat_notification
  AFTER INSERT ON leads
  FOR EACH ROW
  EXECUTE FUNCTION notify_wechat_work();

-- Note: Algolia sync for existing API data will be handled via scheduled jobs
-- since the work data comes from external APIs, not Supabase tables
```

#### Admin Users Table
```sql
CREATE TABLE admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) UNIQUE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  wechat_webhook_url TEXT,
  permissions JSONB DEFAULT '{"works": true, "authors": true, "leads": true}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policy for admins to manage admin users
CREATE POLICY "Admins can manage admin users" ON admin_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM auth.users 
### Caching Strategy

#### Multi-Layer Caching Approach
- **Static Generation**: Pre-build category pages using existing API data
- **Incremental Static Regeneration**: Hourly updates for work detail pages
- **Client-side Caching**: React Query for API responses with 5-10 minute stale times
- **Supabase Realtime**: Live updates for author profiles and lead notifications
- **Algolia Sync**: Scheduled hourly synchronization of API data to search index

## Error Handling

### Error Handling Strategy

#### Error Categories
- **Client Errors (4xx)**: Invalid filters, missing resources, malformed requests
- **Server Errors (5xx)**: Database issues, external service failures, maintenance mode

### Error Handling Strategy

#### Frontend Error Boundaries
- **Page Level**: Catch and display full page error states
- **Component Level**: Graceful degradation for individual components
- **Media Loading**: Fallback to placeholder images when media fails
- **3D Player**: Fallback to cover image with retry option

#### Backend Error Handling
- **Database Errors**: Connection pooling and retry logic
- **External Service Failures**: Circuit breaker pattern for 3D player
- **Validation Errors**: Detailed field-level error messages
- **Rate Limiting**: Graceful throttling with retry-after headers

## Testing Strategy

### Frontend Testing
- **Unit Tests**: Component logic and utility functions (Jest + React Testing Library)
- **Integration Tests**: Page interactions and form submissions (Cypress)
- **Visual Regression**: Screenshot comparison for UI consistency (Percy/Chromatic)
- **Performance Tests**: Core Web Vitals monitoring (Lighthouse CI)

### Backend Testing
- **Unit Tests**: API endpoints and business logic (Jest)
- **Integration Tests**: Database operations and external service calls
- **Load Tests**: API performance under expected traffic (Artillery)
- **Security Tests**: Input validation and SQL injection prevention

### End-to-End Testing
- **Critical User Journeys**: Homepage → Category → Work Detail → Contact Form
- **Cross-browser Testing**: Chrome, Firefox, Safari, Edge
- **Mobile Testing**: iOS Safari, Android Chrome
- **Accessibility Testing**: Screen reader compatibility and keyboard navigation

### Performance Monitoring
- **Core Web Vitals**: LCP, FID, CLS tracking
- **API Response Times**: Database query performance
- **Error Rates**: 4xx/5xx response monitoring
- **User Analytics**: Conversion funnel analysis

## Deployment and Infrastructure

### Hosting Architecture
- **Frontend**: Vercel for Next.js deployment with automatic deployments
- **Backend**: Supabase managed infrastructure (auto-scaling)
- **Database**: Supabase PostgreSQL with automatic backups
- **Storage**: Supabase Storage with CDN
- **Edge Functions**: Supabase Edge Functions for serverless compute
- **Monitoring**: Supabase Dashboard + Vercel Analytics + Google Analytics 4

### Environment Configuration
- **Development**: Local Supabase instance or Supabase cloud dev project
- **Staging**: Dedicated Supabase project with production data subset
- **Production**: Supabase production project with auto-scaling enabled

### Security Considerations
- **Data Privacy**: GDPR compliance for EU users with Supabase's built-in compliance
- **Content Security**: CSP headers and XSS protection
- **API Security**: Supabase Row Level Security (RLS) policies for data access control
- **Authentication**: Supabase Auth with JWT tokens and refresh token rotation
- **Media Security**: Supabase Storage with signed URLs for sensitive content
- **Admin Access**: Role-based access control for admin management features
- **WeChat Integration**: Secure webhook URLs and token validation for notifications

### Google Analytics 4 Integration

#### Event Tracking Configuration
```typescript
// GA4 event tracking setup
import { gtag } from 'ga-gtag';

// Initialize GA4
export function initGA4() {
  gtag('config', process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, {
    page_title: document.title,
    page_location: window.location.href,
  });
}

// Track page views
export function trackPageView(url: string, title: string) {
  gtag('event', 'page_view', {
    page_title: title,
    page_location: url,
    page_type: getPageType(url),
    language: getCurrentLanguage(),
    country: getUserCountry(),
  });
}

// Track work interactions
export function trackWorkInteraction(action: string, workId: string, position?: number) {
  gtag('event', action, {
    event_category: 'work_interaction',
    work_id: workId,
    position: position,
    value: 1,
  });
}

// Track lead submissions
export function trackLeadSubmission(leadType: 'directed' | 'global', workId?: string, authorId?: string) {
  gtag('event', 'lead_submit', {
    event_category: 'conversion',
    lead_type: leadType,
    work_id: workId,
    author_id: authorId,
    value: 1,
  });
}

// Track search queries
export function trackSearch(query: string, resultsCount: number) {
  gtag('event', 'search', {
    search_term: query,
    event_category: 'search',
    results_count: resultsCount,
  });
}

// Track filter usage
export function trackFilterApply(filters: Record<string, any>) {
  gtag('event', 'filter_apply', {
    event_category: 'search',
    filter_category: filters.category,
    filter_country: filters.country,
    filter_count: Object.keys(filters).length,
  });
}

// Track media interactions
export function trackMediaInteraction(mediaType: string, workId: string) {
  gtag('event', 'media_interaction', {
#### Analytics Integration

**Google Analytics 4 Setup**
- Comprehensive event tracking for user interactions
- Custom dimensions for page types, work categories, and lead sources
- Enhanced ecommerce tracking to measure lead value by budget range
- Conversion funnel analysis from discovery to contact form submission

**Key Tracking Events**
- Page views with context (page type, language, country)
- Work interactions (views, likes, favorites, shares)
- Search queries and filter applications
- Media interactions (3D player, images, videos)
- Lead submissions with source attribution

### WeChat Work Integration

**Notification System**
- Automated notifications for new lead submissions
- Markdown-formatted messages with lead details
- Configurable webhook URLs per admin user
- Integration with lead status updates and assignments