/**
 * Internationalization Middleware
 * Locale detection and routing middleware
 * Requirements: 8.1 - International market support
 */

import { NextRequest } from 'next/server';
import { locales, defaultLocale } from './config';
import createIntlMiddleware from 'next-intl/middleware';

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