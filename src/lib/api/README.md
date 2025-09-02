# API Integration Layer

This directory contains the complete API integration layer for the Gallery 2.0 platform, implementing requirements 1.1, 1.2, 2.1, and 3.1.

## Overview

The API integration layer provides:

- **Service functions** to fetch data from existing content APIs
- **Error handling and retry logic** for robust external API calls
- **React Query setup** for client-side caching and state management
- **Hybrid data merging** functions for API + Supabase data

## Architecture

```
src/lib/api/
├── config.ts              # API configuration and constants
├── client.ts               # HTTP client with error handling and retry logic
├── query-client.ts         # React Query client configuration
├── services/
│   ├── content.ts          # Content API service functions
│   ├── supabase.ts         # Supabase API service functions
│   └── hybrid.ts           # Hybrid data merging functions
├── hooks/
│   ├── content.ts          # React Query hooks for content API
│   ├── supabase.ts         # React Query hooks for Supabase API
│   └── hybrid.ts           # React Query hooks for hybrid data
├── examples/
│   └── usage.ts            # Example usage patterns
└── index.ts                # Main exports
```

## Key Features

### 1. HTTP Client with Error Handling

The `HTTPClient` class provides:

- **Automatic retries** with exponential backoff
- **Timeout handling** with configurable timeouts
- **Error classification** (APIError vs NetworkError)
- **Request/response interceptors**

```typescript
import { contentAPIClient } from '@/lib/api';

// Automatic retry on network errors
const response = await contentAPIClient.get('/works');
```

### 2. Service Functions

#### Content Services
- `heroBannerService` - Homepage banner content
- `categoriesService` - Industry categories
- `worksService` - VR works with filtering and search
- `analyticsService` - User interaction tracking

#### Supabase Services
- `supabaseAuthorsService` - Author profiles and collections
- `supabaseLeadsService` - Contact form submissions
- `supabaseAdminService` - Admin user management
- `supabaseRealtimeService` - Real-time subscriptions

#### Hybrid Services
- `hybridDataService` - Combines API and Supabase data
- Enhanced work details with author information
- Homepage data with featured works by category
- Search results with author profiles

### 3. React Query Integration

Provides caching, background updates, and optimistic updates:

```typescript
import { useHomepageData, useEnhancedWorkDetail } from '@/lib/api';

// Cached homepage data with automatic background refresh
const { data, isLoading, error } = useHomepageData();

// Work detail with author information
const { data: work } = useEnhancedWorkDetail(workId);
```

### 4. Error Handling Strategy

- **Client errors (4xx)**: No retry, immediate error response
- **Server errors (5xx)**: Automatic retry with exponential backoff
- **Network errors**: Automatic retry with circuit breaker pattern
- **Timeout errors**: Configurable timeout with retry logic

### 5. Caching Strategy

- **Static Generation**: Pre-build category pages
- **Incremental Static Regeneration**: Hourly updates for work details
- **Client-side Caching**: React Query with configurable stale times
- **Real-time Updates**: Supabase subscriptions for live data

## Usage Examples

### Basic API Calls

```typescript
import { contentServices, hybridDataService } from '@/lib/api';

// Fetch works with filters
const works = await contentServices.works.getWorks({
  category: 'real-estate',
  country: 'US',
  limit: 20,
});

// Get enhanced work detail with author info
const enhancedWork = await hybridDataService.getEnhancedWorkDetail(workId);
```

### React Query Hooks

```typescript
import { useWorksWithAuthors, useSubmitLead } from '@/lib/api';

function WorksPage() {
  const { data, isLoading } = useWorksWithAuthors({
    category: 'real-estate',
    limit: 20,
  });

  const submitLead = useSubmitLead();

  const handleContact = async (formData) => {
    await submitLead.mutateAsync({
      type: 'directed',
      sourcePage: 'work',
      workId: 'work123',
      form: formData,
    });
  };

  return (
    <div>
      {data?.works.map(work => (
        <WorkCard key={work.id} work={work} author={work.author} />
      ))}
    </div>
  );
}
```

### Error Handling

```typescript
import { APIError, NetworkError } from '@/lib/api';

try {
  const data = await contentServices.works.getWorkById(workId);
} catch (error) {
  if (error instanceof APIError) {
    // Handle API errors (4xx, 5xx)
    console.error('API Error:', error.status, error.message);
  } else if (error instanceof NetworkError) {
    // Handle network errors
    console.error('Network Error:', error.message);
  }
}
```

## Configuration

### Environment Variables

```env
# Content API
NEXT_PUBLIC_CONTENT_API_BASE=https://api.gallery.com/v1

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Algolia (optional)
NEXT_PUBLIC_ALGOLIA_APP_ID=your-algolia-app-id
NEXT_PUBLIC_ALGOLIA_SEARCH_KEY=your-algolia-search-key
```

### Cache Configuration

Cache times can be configured in `config.ts`:

```typescript
export const CACHE_TIMES = {
  HERO_BANNER: 1000 * 60 * 30, // 30 minutes
  CATEGORIES: 1000 * 60 * 60,  // 1 hour
  WORKS: 1000 * 60 * 10,       // 10 minutes
  WORK_DETAIL: 1000 * 60 * 15, // 15 minutes
  // ...
};
```

## Provider Setup

Add the QueryProvider to your app:

```typescript
import { QueryProvider } from '@/components/providers/query-provider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
```

## Testing

The API integration layer includes comprehensive tests:

- **Unit tests** for HTTP client and error handling
- **Integration tests** for service functions
- **Mock implementations** for external dependencies

Run tests:

```bash
npm test -- --testPathPatterns="api"
```

## Performance Considerations

- **Request deduplication** via React Query
- **Background refetching** for stale data
- **Optimistic updates** for user interactions
- **Prefetching** for critical user journeys
- **Error boundaries** for graceful degradation

## Requirements Fulfilled

- ✅ **1.1**: Homepage banner and category sections with caching
- ✅ **1.2**: Work discovery and filtering with pagination
- ✅ **2.1**: VR work detail pages with author information
- ✅ **3.1**: Category pages with advanced filtering and search

## Next Steps

1. **Add the QueryProvider** to your app layout
2. **Configure environment variables** for API endpoints
3. **Use the hooks** in your React components
4. **Implement error boundaries** for production error handling
5. **Set up monitoring** for API performance and errors