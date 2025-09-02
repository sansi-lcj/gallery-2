/**
 * Simple Demo Page for Internationalization and Accessibility
 * Demonstrates core i18n and a11y features
 * Requirements: 8.1, 8.2, 8.3, 8.4 - All internationalization and accessibility features
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScreenReaderOnly } from '@/components/ui/screen-reader-only';
import { formatArea, formatDate, formatNumber, getPreferredAreaUnit } from '@/lib/utils/units';
import { announceToScreenReader, generateAccessibleId } from '@/lib/utils/accessibility';

export default function DemoI18nA11yPage() {
  const [currentLocale, setCurrentLocale] = useState<'en' | 'zh' | 'ja'>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<'m2' | 'ft2'>('m2');

  // Demo data
  const demoArea = { value: 150, unit: 'm2' as const };
  const demoDate = '2024-03-15T10:30:00Z';
  const demoNumber = 12345;

  // Generate accessible IDs
  const searchId = generateAccessibleId('search');
  const unitId = generateAccessibleId('unit');

  const handleLocaleChange = (locale: 'en' | 'zh' | 'ja') => {
    setCurrentLocale(locale);
    announceToScreenReader(`Language changed to ${locale === 'en' ? 'English' : locale === 'zh' ? 'Chinese' : 'Japanese'}`);
  };

  const handleUnitToggle = () => {
    const newUnit = selectedUnit === 'm2' ? 'ft2' : 'm2';
    setSelectedUnit(newUnit);
    announceToScreenReader(`Unit changed to ${newUnit === 'm2' ? 'square meters' : 'square feet'}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    announceToScreenReader(`Searching for: ${searchQuery}`);
  };

  // Format values according to current locale
  const formattedArea = formatArea(demoArea, currentLocale, { preferredUnit: selectedUnit });
  const formattedDate = formatDate(demoDate, currentLocale);
  const formattedNumber = formatNumber(demoNumber, currentLocale);
  const preferredUnit = getPreferredAreaUnit(currentLocale);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Skip Navigation */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded z-50"
      >
        Skip to main content
      </a>

      <main id="main-content" tabIndex={-1}>
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-4">
            Internationalization & Accessibility Demo
          </h1>
          <p className="text-lg text-muted-foreground">
            Demonstrating i18n and a11y features for Gallery 2.0 platform
          </p>
        </header>

        <div className="space-y-8">
          {/* Language Switcher */}
          <Card>
            <CardHeader>
              <CardTitle>Language Selection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2" role="radiogroup" aria-label="Language selection">
                {(['en', 'zh', 'ja'] as const).map((locale) => (
                  <Button
                    key={locale}
                    variant={currentLocale === locale ? 'default' : 'outline'}
                    onClick={() => handleLocaleChange(locale)}
                    role="radio"
                    aria-checked={currentLocale === locale}
                    aria-label={`Switch to ${locale === 'en' ? 'English' : locale === 'zh' ? 'Chinese' : 'Japanese'}`}
                  >
                    {locale === 'en' ? 'English' : locale === 'zh' ? '中文' : '日本語'}
                    {currentLocale === locale && (
                      <ScreenReaderOnly> (current language)</ScreenReaderOnly>
                    )}
                  </Button>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Current locale: <strong>{currentLocale}</strong>
              </p>
            </CardContent>
          </Card>

          {/* Unit Conversion Demo */}
          <Card>
            <CardHeader>
              <CardTitle>Unit Conversion & Formatting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Locale-based Formatting</h3>
                  <ul className="space-y-1 text-sm">
                    <li>Preferred unit for {currentLocale}: <strong>{preferredUnit}</strong></li>
                    <li>Area: <strong>{formattedArea}</strong></li>
                    <li>Date: <strong>{formattedDate}</strong></li>
                    <li>Number: <strong>{formattedNumber}</strong></li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Unit Conversion</h3>
                  <Button
                    onClick={handleUnitToggle}
                    aria-describedby={unitId}
                    className="focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    Toggle Unit ({selectedUnit})
                  </Button>
                  <p id={unitId} className="text-sm text-muted-foreground mt-2">
                    Currently showing area in {selectedUnit === 'm2' ? 'square meters' : 'square feet'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Accessibility Features Demo */}
          <Card>
            <CardHeader>
              <CardTitle>Accessibility Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Keyboard Navigation</h3>
                  <ul className="text-sm space-y-1">
                    <li>✅ Tab navigation support</li>
                    <li>✅ Focus indicators</li>
                    <li>✅ Skip navigation link</li>
                    <li>✅ Keyboard shortcuts</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Screen Reader Support</h3>
                  <ul className="text-sm space-y-1">
                    <li>✅ ARIA labels and descriptions</li>
                    <li>✅ Semantic HTML structure</li>
                    <li>✅ Live announcements</li>
                    <li>✅ Screen reader only text</li>
                  </ul>
                </div>
              </div>

              {/* Interactive Search Demo */}
              <div className="mt-6">
                <h3 className="font-semibold mb-2">Accessible Search Form</h3>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="flex-1">
                    <label htmlFor={searchId} className="sr-only">
                      Search works and categories
                    </label>
                    <Input
                      id={searchId}
                      type="search"
                      placeholder="Search works, categories, or locations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-describedby={`${searchId}-help`}
                      className="focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    />
                    <div id={`${searchId}-help`} className="sr-only">
                      Enter keywords to search for VR works, categories, or locations
                    </div>
                  </div>
                  <Button 
                    type="submit"
                    aria-label="Submit search"
                    className="focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    Search
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* Responsive Design Demo */}
          <Card>
            <CardHeader>
              <CardTitle>Responsive Design</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
                    tabIndex={0}
                    role="article"
                    aria-label={`Demo card ${i}`}
                  >
                    <h4 className="font-semibold mb-2">Card {i}</h4>
                    <p className="text-sm text-muted-foreground">
                      Responsive grid item that adapts to screen size
                    </p>
                    <ScreenReaderOnly>
                      This is card number {i} in a responsive grid layout
                    </ScreenReaderOnly>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* High Contrast and Reduced Motion */}
          <Card>
            <CardHeader>
              <CardTitle>Accessibility Preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Supported Preferences</h3>
                  <ul className="text-sm space-y-1">
                    <li>✅ prefers-reduced-motion: Respects user motion preferences</li>
                    <li>✅ prefers-contrast: Enhanced contrast in high contrast mode</li>
                    <li>✅ prefers-color-scheme: Dark/light mode support</li>
                    <li>✅ RTL support: Right-to-left text direction for Arabic</li>
                  </ul>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm">
                    <strong>Note:</strong> These features are implemented in CSS and will automatically 
                    adapt based on user system preferences and browser settings.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}