'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { WorkCard } from '@/components/cards/work-card';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { useFeaturedWorks } from '@/lib/api/hooks/content';
import type { VRWork } from '@/lib/types/models';

interface CategorySectionProps {
  category: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    icon?: string;
  };
  limit?: number;
}

export function CategorySection({ category, limit = 8 }: CategorySectionProps) {
  // Temporarily disable API calls to focus on UI functionality
  // const { data, isLoading, error } = useFeaturedWorks(category.slug, limit);
  const isLoading = false;
  const error = null;

  // Mock data for development
  const mockWorks: VRWork[] = Array.from({ length: limit }, (_, i) => ({
    id: `${category.slug}-${i + 1}`,
    title: `${category.name} Project ${i + 1}`,
    summary: `A stunning ${category.name.toLowerCase()} project showcasing modern design and innovative spatial solutions.`,
    categories: [category.name],
    tags: ['modern', 'innovative', 'premium'],
    structured: {
      hasFloorplan: true,
      hasVideo: i % 2 === 0,
      hasPointCloud: i % 3 === 0,
      deviceModel: 'Matterport Pro2'
    },
    location: {
      country: i % 2 === 0 ? 'United States' : 'Canada',
      state: i % 2 === 0 ? 'California' : 'Ontario'
    },
    metrics: {
      views: Math.floor(Math.random() * 10000) + 1000,
      likes: Math.floor(Math.random() * 500) + 50,
      favorites: Math.floor(Math.random() * 200) + 20,
      hotScore: Math.random() * 100
    },
    area: {
      value: Math.floor(Math.random() * 5000) + 1000,
      unit: 'm2' as const
    },
    floors: Math.floor(Math.random() * 3) + 1,
    shootAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    uploadedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    authorId: `author-${i + 1}`,
    media: {
      cover: `/api/placeholder/400/300?text=${category.name}+${i + 1}`,
      tour3D: `/tours/${category.slug}-${i + 1}`,
      images: [`/api/placeholder/800/600?text=Image+${i + 1}`],
      videos: i % 2 === 0 ? [`/videos/${category.slug}-${i + 1}.mp4`] : [],
      floorplan: [`/floorplans/${category.slug}-${i + 1}.pdf`],
      pointCloudPreview: i % 3 === 0 ? [`/pointclouds/${category.slug}-${i + 1}`] : []
    },
    seo: {
      slug: `${category.slug}-project-${i + 1}`,
      languages: ['en']
    },
    status: 'published' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));

  // Use mock works for now
  const works = mockWorks;

  if (error) {
    return (
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="text-center text-muted-foreground">
            Failed to load {category.name} works
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">{category.name}</h2>
            {category.description && (
              <p className="text-muted-foreground max-w-2xl">
                {category.description}
              </p>
            )}
          </div>
          
          <Button asChild variant="outline" className="hidden md:flex">
            <Link href={`/category/${category.slug}`}>
              View All
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>

        {/* Works Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {works.slice(0, limit).map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}

        {/* Mobile View All Button */}
        <div className="mt-8 text-center md:hidden">
          <Button asChild variant="outline">
            <Link href={`/category/${category.slug}`}>
              View All {category.name}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>

        {/* Stats */}
        {!isLoading && works.length > 0 && (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Showing {Math.min(limit, works.length)} of {works.length} {category.name.toLowerCase()} works
          </div>
        )}
      </div>
    </section>
  );
}