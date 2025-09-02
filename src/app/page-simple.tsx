import { HeroBanner } from "@/components/layout/hero-banner";
import { CategorySection } from "@/components/layout/category-section";
import { StickyFilterBar } from "@/components/layout/sticky-filter-bar";
import { GlobalContactFAB } from "@/components/layout/global-contact-fab";

// Mock categories for the homepage
const mockCategories = [
  {
    id: '1',
    name: 'Architecture',
    slug: 'architecture',
    description: 'Stunning architectural visualizations and building designs'
  },
  {
    id: '2',
    name: 'Real Estate',
    slug: 'real-estate',
    description: 'Immersive property tours and real estate showcases'
  },
  {
    id: '3',
    name: 'Retail',
    slug: 'retail',
    description: 'Interactive retail spaces and shopping experiences'
  },
  {
    id: '4',
    name: 'Hospitality',
    slug: 'hospitality',
    description: 'Hotels, restaurants, and hospitality venue tours'
  },
  {
    id: '5',
    name: 'Office',
    slug: 'office',
    description: 'Modern office spaces and workplace environments'
  },
  {
    id: '6',
    name: 'Residential',
    slug: 'residential',
    description: 'Beautiful homes and residential property tours'
  }
];

export default function SimpleHomepage() {
  const handleFiltersChange = (filters: any) => {
    console.log('Filters changed:', filters);
    // This would normally update the displayed content
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Filter Bar */}
      <StickyFilterBar 
        onFiltersChange={handleFiltersChange}
      />

      {/* Hero Banner */}
      <section className="mb-12">
        <HeroBanner />
      </section>

      {/* Category Sections */}
      <main>
        <div className="space-y-16">
          {mockCategories.map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              limit={8}
            />
          ))}
        </div>
      </main>

      {/* Global Contact FAB */}
      <GlobalContactFAB />

      {/* Footer Spacer */}
      <div className="h-24" />
    </div>
  );
}