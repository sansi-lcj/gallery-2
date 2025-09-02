/**
 * Internationalization Request Handler
 * Locale detection and routing for Next.js App Router
 * Requirements: 8.1, 8.4 - Multi-language support
 */

import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';
import { locales, type Locale } from './config';

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as Locale)) notFound();

  return {
    messages: (await import(`../../../messages/${locale}.json`)).default
  };
});