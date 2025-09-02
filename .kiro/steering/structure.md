# Gallery 2.0 Platform - Project Structure

## Directory Organization

### Application Structure (`src/app/`)
```
src/app/
├── (pages)/                 # Route groups
│   ├── page.tsx            # Homepage
│   ├── categories/         # Category browsing
│   ├── works/              # Work detail pages
│   └── authors/            # Author profiles
├── admin/                  # Admin dashboard
│   ├── dashboard/          # Admin overview
│   ├── works/              # Content management
│   ├── authors/            # Author management
│   └── leads/              # Lead management
└── api/                    # API routes
    ├── comments/           # Comment endpoints
    ├── interactions/       # User interaction tracking
    └── recommendations/    # Content recommendations
```

### Component Architecture (`src/components/`)
```
src/components/
├── ui/                     # Shadcn/ui base components
├── layout/                 # Layout components (header, footer, nav)
├── cards/                  # Content display cards
├── forms/                  # Form components (contact, search)
├── filters/                # Filtering and sorting
├── grids/                  # Content grid layouts
├── pages/                  # Page-specific components
├── work-detail/            # Work detail page components
├── admin/                  # Admin-specific components
└── providers/              # Context providers
```

### Library Structure (`src/lib/`)
```
src/lib/
├── api/                    # API integration layer
│   ├── client.ts          # HTTP client with retry logic
│   ├── services/          # Service layer for different APIs
│   └── hooks/             # React Query hooks
├── types/                  # TypeScript definitions
│   ├── models.ts          # Core data models
│   ├── api.ts             # API response types
│   └── validation.ts      # Zod schemas
├── supabase/              # Database integration
├── i18n/                  # Internationalization
├── seo/                   # SEO utilities
└── utils/                 # Shared utilities
```

## Naming Conventions

### Files and Directories
- **kebab-case** for directories: `work-detail/`, `admin-dashboard/`
- **kebab-case** for component files: `work-card.tsx`, `contact-form.tsx`
- **camelCase** for utility files: `apiClient.ts`, `errorHandling.ts`
- **PascalCase** for component names: `WorkCard`, `ContactForm`

### Components
- **Descriptive names**: `AdminLeadsManagement` not `LeadsList`
- **Feature prefixes**: `admin-*` for admin components
- **Test files**: `*.test.tsx` in `__tests__/` directories

### API and Types
- **Interfaces**: PascalCase with descriptive names (`VRWork`, `LeadFormData`)
- **API endpoints**: RESTful naming (`/api/works`, `/api/authors/:id`)
- **Database types**: Match Supabase conventions with `DB` prefix

## Architecture Patterns

### Component Patterns
- **Server Components**: Default for data fetching and static content
- **Client Components**: Only when interactivity is needed (`'use client'`)
- **Compound Components**: For complex UI like work detail pages
- **Provider Pattern**: For shared state (error handling, queries)

### Data Flow
- **Server → Client**: Server Components fetch data, pass to Client Components
- **API Layer**: Services abstract external APIs, hooks manage React Query
- **Type Safety**: Zod validation at API boundaries, TypeScript throughout

### Testing Strategy
- **Unit Tests**: Components and utilities in `__tests__/` directories
- **Integration Tests**: API routes and complex component interactions
- **E2E Tests**: Critical user flows in `cypress/e2e/`

## Import Conventions
- **Absolute imports**: Use `@/` alias for src directory
- **Relative imports**: Only for same-directory files
- **Barrel exports**: Use `index.ts` files for clean imports
- **Type imports**: Use `import type` for TypeScript types