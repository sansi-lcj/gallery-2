# Gallery 2.0 Platform - Technical Stack

## Core Technologies
- **Framework**: Next.js 15 with App Router
- **Runtime**: React 19, TypeScript 5
- **Styling**: Tailwind CSS v4 with CSS variables
- **UI Components**: Shadcn/ui with Radix UI primitives
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **State Management**: TanStack Query (React Query)
- **Search**: Algolia for content discovery
- **Internationalization**: next-intl
- **Notifications**: WeChat Work integration

## Development Tools
- **Package Manager**: npm
- **Build Tool**: Turbopack (Next.js built-in)
- **Testing**: Jest + Testing Library (unit), Cypress (e2e)
- **Linting**: ESLint with Next.js config
- **Type Checking**: TypeScript strict mode

## Common Commands

### Development
```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production with Turbopack
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Testing
```bash
npm run test         # Run Jest unit tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
npm run test:e2e     # Run Cypress e2e tests
npm run test:e2e:open # Open Cypress UI
npm run test:all     # Run all tests (unit + e2e)
```

## Key Dependencies
- **UI**: @radix-ui/react-* components, lucide-react icons, class-variance-authority
- **Data**: @supabase/supabase-js, @tanstack/react-query
- **Validation**: zod schemas
- **Utilities**: clsx, tailwind-merge, date-fns
- **Search**: algoliasearch client

## Performance Features
- **Turbopack**: Fast development and production builds
- **Image Optimization**: Next.js Image with WebP/AVIF support
- **Caching**: API response caching, static page generation
- **Code Splitting**: Automatic with Next.js App Router
- **Bundle Analysis**: Package import optimization