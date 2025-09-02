// Optional: configure or set up a testing framework before each test.
// If you delete this file, remove `setupFilesAfterEnv` from `jest.config.js`

// Used for __tests__/testing-library.js
// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'

// Set up environment variables for testing
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key'
process.env.NEXT_PUBLIC_ALGOLIA_APP_ID = 'test-algolia-app-id'
process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY = 'test-algolia-search-key'
process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TEST123456'

// Mock window.gtag for analytics tracking
global.window = global.window || {};
global.window.gtag = jest.fn();