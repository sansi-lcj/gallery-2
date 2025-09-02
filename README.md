# Gallery 2.0 Platform

VR/3D gallery platform for showcasing spatial content to international audiences. The primary goal is lead generation by connecting content creators with potential clients through an intuitive discovery experience.

## Tech Stack

- **Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS v4
- **UI Components**: Shadcn/ui with Radix UI primitives
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **Search**: Algolia for fast content discovery
- **Analytics**: Google Analytics 4
- **Notifications**: WeChat Work integration

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/
│   ├── ui/                # Shadcn/ui components
│   ├── layout/            # Layout components
│   ├── forms/             # Form components
│   └── cards/             # Card components
├── lib/
│   ├── api/               # API integration layer
│   ├── types/             # TypeScript type definitions
│   ├── hooks/             # Custom React hooks
│   └── supabase/          # Supabase client configuration
└── ...
```

## Getting Started

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update `.env.local` with your actual values:
   - Supabase project URL and keys
   - External API endpoints
   - Algolia search credentials
   - Google Analytics measurement ID
   - WeChat Work webhook URL

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open [http://localhost:3000](http://localhost:3000) to view the application**

## Development Commands

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Features

### Core Pages
- **Homepage**: Discovery with featured content and category sections
- **Category Pages**: Filtered browsing with advanced search
- **VR Detail Pages**: 3D content viewing with contact forms
- **Author Pages**: Creator portfolios and collections

### Key Functionality
- VR/3D content discovery and filtering
- Lead generation through contact forms
- Author profile management
- Admin content management
- Real-time notifications via WeChat Work
- International support with multi-language capabilities
- SEO optimization with server-side rendering

## Environment Configuration

### Required Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# External APIs
NEXT_PUBLIC_CONTENT_API_URL=your_existing_content_api_url
CONTENT_API_KEY=your_content_api_key

# Search
NEXT_PUBLIC_ALGOLIA_APP_ID=your_algolia_app_id
NEXT_PUBLIC_ALGOLIA_SEARCH_KEY=your_algolia_search_key
ALGOLIA_ADMIN_KEY=your_algolia_admin_key

# Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=your_ga4_measurement_id

# Notifications
WECHAT_WORK_WEBHOOK_URL=your_wechat_work_webhook_url
```

## Next Steps

This completes Task 1 of the implementation plan. The project foundation is now set up with:

✅ Next.js 15 with TypeScript and Tailwind CSS v4  
✅ Supabase client configuration  
✅ Shadcn/ui component library setup  
✅ Project directory structure  
✅ Environment configuration  
✅ Build verification  

Ready to proceed with Task 2: Implementing data models and TypeScript interfaces.
