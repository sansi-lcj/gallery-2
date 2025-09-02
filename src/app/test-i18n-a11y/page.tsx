/**
 * Test Page for Internationalization and Accessibility
 * Demonstrates i18n and a11y features working together
 * Requirements: 8.1, 8.2, 8.3, 8.4 - All internationalization and accessibility features
 */

'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from '@/components/layout/responsive-container';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { WorkCard } from '@/components/cards/work-card';
import { ContactForm } from '@/components/forms/contact-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatArea, formatDate, formatNumber, getPreferredAreaUnit } from '@/lib/utils/units';
import { type Locale } from '@/lib/i18n/config';
import { type VRWork } from '@/lib/types/models';

// Mock data for demonstration
const mockWork: VRWork = {
  id: 'test-work-1',
  title: 'Modern Architecture Showcase',
  summary: 'A stunning modern architectural space featuring clean lines and natural lighting.',
  categories: ['Architecture', 'Modern'],
  tags: ['Modern', 'Minimalist', 'Natural Light'],
  structured: {
    hasFloorplan: true,
    hasVideo: true,
    hasPointCloud: false,
    deviceModel: 'Matterport Pro2'
  },
  location: {
    country: 'United States',
    state: 'California'
  },
  metrics: {
    views: 12543,
    likes: 234,
    favorites: 89,
    hotScore: 0.85
  },
  area: {
    value: 250,
    unit: 'm2'
  },
  floors: 2,
  shootAt: '2024-01-15T10:00:00Z',
  uploadedAt: '2024-01-20T14:30:00Z',
  authorId: 'author-1',
  media: {
    cover: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop',
    tour3D: 'https://example.com/tour',
    images: [],
    videos: [],
    floorplan: [],
    pointCloudPreview: []
  },
  seo: {
    slug: 'modern-architecture-showcase',
    languages: ['en', 'zh', 'ja']
  },
  status: 'published'
};

export default function TestI18nA11yPage() {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const locale = useLocale() as Locale;
  const t = useTranslations('homepage');
  const tCommon = useTranslations('common');
  const tUnits = useTranslations('units');

  // Demonstrate unit conversion
  const preferredUnit = getPreferredAreaUnit(locale);
  const formattedArea = formatArea(mockWork.area, locale);
  const formattedDate = formatDate(mockWork.uploadedAt, locale);
  const formattedViews = formatNumber(mockWork.metrics.views, locale);

  return (
    <ResponsiveContainer size="xl" padding="lg">
      <div className="space-y-8">
        {/* Header with language switcher */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <ResponsiveText as="h1" size="3xl" className="font-bold">
              {t('title')}
            </ResponsiveText>
            <ResponsiveText as="p" size="lg" className="text-muted-foreground mt-2">
              {t('subtitle')}
            </ResponsiveText>
          </div>
          <LanguageSwitcher />
        </header>

        {/* Internationalization Demo */}
        <Card>
          <CardHeader>
            <CardTitle>Internationalization Demo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">Current Locale: {locale}</h3>
                <p>Preferred area unit: {preferredUnit}</p>
                <p>Area formatting: {formattedArea}</p>
                <p>Date formatting: {formattedDate}</p>
                <p>Number formatting: {formattedViews}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Unit Symbols</h3>
                <p>Square meters: {tUnits('squareMeters')}</p>
                <p>Square feet: {tUnits('squareFeet')}</p>
                <p>Meters: {tUnits('meters')}</p>
                <p>Feet: {tUnits('feet')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Accessibility Demo */}
        <Card>
          <CardHeader>
            <CardTitle>Accessibility Features Demo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p>✅ Skip navigation link (Tab to see at top of page)</p>
              <p>✅ Focus management and keyboard navigation</p>
              <p>✅ Screen reader announcements</p>
              <p>✅ ARIA labels and semantic HTML</p>
              <p>✅ High contrast and reduced motion support</p>
              <p>✅ Responsive design for mobile and tablet</p>
            </div>
            
            <Button 
              onClick={() => setIsContactOpen(true)}
              className="focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              {tCommon('contact')} (Test Focus Trap)
            </Button>
          </CardContent>
        </Card>

        {/* Responsive Grid Demo */}
        <div>
          <ResponsiveText as="h2" size="2xl" className="font-bold mb-6">
            Responsive Work Grid
          </ResponsiveText>
          <ResponsiveGrid 
            cols={{ default: 1, sm: 2, lg: 3 }}
            gap="lg"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <WorkCard
                key={i}
                work={{
                  ...mockWork,
                  id: `work-${i}`,
                  title: `${mockWork.title} ${i}`,
                  metrics: {
                    ...mockWork.metrics,
                    views: mockWork.metrics.views + i * 100
                  }
                }}
                priority={i <= 2}
              />
            ))}
          </ResponsiveGrid>
        </div>

        {/* Contact Form Demo */}
        <ContactForm
          isOpen={isContactOpen}
          onClose={() => setIsContactOpen(false)}
          type="directed"
          workTitle={mockWork.title}
          authorName="Test Author"
        />
      </div>
    </ResponsiveContainer>
  );
}