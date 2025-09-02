/**
 * Next.js Middleware for Internationalization
 * Handles locale detection and routing
 * Requirements: 8.1 - International market support
 */

import createIntlMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './src/lib/i18n/config';

export default createIntlMiddleware({
  // A list of all locales that are supported
  locales,

  // Used when no locale matches
  defaultLocale,

  // Always use locale prefix for cleaner URLs
  localePrefix: 'as-needed'
});

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(de|en|zh|ja|ko|fr|ar)/:path*']
};