import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';
import { QueryProvider } from "@/components/providers/query-provider";
import { ErrorProvider } from "@/components/providers/error-provider";
import { SkipNavigation } from "@/components/ui/skip-navigation";
import { StructuredDataScript } from "@/components/seo/structured-data";
import { generateWebsiteStructuredData, generateOrganizationStructuredData } from "@/lib/seo/structured-data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gallery 2.0 - VR/3D Content Discovery Platform",
  description: "Discover stunning VR and 3D content from creators worldwide. Connect with architects, designers, and spatial content creators for your next project.",
  keywords: "VR, 3D, virtual reality, architecture, real estate, spatial content, creators",
  authors: [{ name: "Gallery 2.0 Team" }],
  creator: "Gallery 2.0",
  publisher: "Gallery 2.0",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_BASE_URL || 'https://gallery2.example.com',
    siteName: 'Gallery 2.0',
    title: 'Gallery 2.0 - VR/3D Content Discovery Platform',
    description: 'Discover stunning VR and 3D content from creators worldwide. Connect with architects, designers, and spatial content creators for your next project.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gallery 2.0 - VR/3D Content Discovery Platform',
    description: 'Discover stunning VR and 3D content from creators worldwide. Connect with architects, designers, and spatial content creators for your next project.',
  },
  verification: {
    // Add verification codes when available
    // google: 'your-google-verification-code',
    // bing: 'your-bing-verification-code',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <StructuredDataScript 
          data={[
            generateWebsiteStructuredData(),
            generateOrganizationStructuredData()
          ]} 
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SkipNavigation />
        <NextIntlClientProvider messages={messages}>
          <ErrorProvider>
            <QueryProvider>
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
            </QueryProvider>
          </ErrorProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
