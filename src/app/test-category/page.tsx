/**
 * Test page for category functionality
 * This page demonstrates the category page components
 */

'use client';

import { CategoryPageContent } from '@/components/pages/category-page';
import { CategoryData } from '@/lib/types/api';
import { VRWork, Pagination } from '@/lib/types/models';

// Mock category data
const mockCategory: CategoryData = {
  id: '1',
  name: 'Real Estate',
  description: 'Explore stunning residential and commercial properties in immersive VR. From luxury homes to office spaces, discover architectural excellence and interior design.',
  slug: 'real-estate',
  icon: '🏠',
  workCount: 156,
  featuredWorks: ['1', '2', '3', '4', '5'],
};

// Mock works data
const mockWorks: VRWork[] = [
  {
    id: '1',
    title: 'Modern Luxury Villa',
    summary: 'A stunning 4-bedroom villa with panoramic ocean views, featuring contemporary design and premium finishes throughout.',
    categories: ['Real Estate', 'Residential'],
    tags: ['Modern', 'Luxury', 'Ocean View'],
    structured: {
      hasFloorplan: true,
      hasVideo: true,
      hasPointCloud: false,
      deviceModel: 'Matterport Pro2',
    },
    location: {
      country: 'United States',
      state: 'California',
    },
    metrics: {
      views: 1250,
      likes: 89,
      favorites: 34,
      hotScore: 0.85,
    },
    area: {
      value: 450,
      unit: 'm2',
    },
    floors: 2,
    shootAt: '2024-01-15T10:00:00Z',
    uploadedAt: '2024-01-16T14:30:00Z',
    authorId: 'author-1',
    media: {
      cover: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
      tour3D: 'https://example.com/tour/1',
      images: [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop',
      ],
      videos: [],
      floorplan: ['https://example.com/floorplan/1.pdf'],
      pointCloudPreview: [],
    },
    seo: {
      slug: 'modern-luxury-villa-california',
      languages: ['en'],
    },
    status: 'published',
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
  },
  {
    id: '2',
    title: 'Downtown Office Space',
    summary: 'Premium office space in the heart of downtown, perfect for modern businesses with flexible layouts and natural light.',
    categories: ['Real Estate', 'Commercial'],
    tags: ['Office', 'Downtown', 'Modern'],
    structured: {
      hasFloorplan: true,
      hasVideo: false,
      hasPointCloud: true,
      deviceModel: 'Matterport Pro3',
    },
    location: {
      country: 'United States',
      state: 'New York',
    },
    metrics: {
      views: 890,
      likes: 45,
      favorites: 12,
      hotScore: 0.72,
    },
    area: {
      value: 320,
      unit: 'm2',
    },
    floors: 1,
    shootAt: '2024-01-10T09:00:00Z',
    uploadedAt: '2024-01-11T16:45:00Z',
    authorId: 'author-2',
    media: {
      cover: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop',
      tour3D: 'https://example.com/tour/2',
      images: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=600&fit=crop',
      ],
      videos: [],
      floorplan: ['https://example.com/floorplan/2.pdf'],
      pointCloudPreview: ['https://example.com/pointcloud/2.ply'],
    },
    seo: {
      slug: 'downtown-office-space-new-york',
      languages: ['en'],
    },
    status: 'published',
    createdAt: '2024-01-11T16:45:00Z',
    updatedAt: '2024-01-11T16:45:00Z',
  },
];

const mockPagination: Pagination = {
  page: 1,
  limit: 20,
  total: 156,
  hasMore: true,
};

const mockFilters = {
  categories: ['Real Estate'],
};

export default function TestCategoryPage() {
  return (
    <CategoryPageContent
      category={mockCategory}
      initialWorks={mockWorks}
      initialPagination={mockPagination}
      initialFilters={mockFilters}
      searchQuery=""
    />
  );
}