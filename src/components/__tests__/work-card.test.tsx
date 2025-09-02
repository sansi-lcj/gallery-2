/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WorkCard } from '../cards/work-card';
import { VRWork } from '@/lib/types/models';

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => <img src={src} alt={alt} {...props} />,
}));

// Mock next-intl
jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => 'en',
}));

// Mock utils
jest.mock('@/lib/utils/units', () => ({
  formatArea: (area: any) => `${area.value} ${area.unit}`,
}), { virtual: true });

const mockWork: VRWork = {
  id: 'work-1',
  title: 'Modern Apartment',
  summary: 'A beautiful modern apartment in downtown',
  categories: ['real-estate'],
  tags: ['modern', 'apartment'],
  location: {
    country: 'United States',
    state: 'California'
  },
  metrics: {
    views: 1500,
    likes: 45,
    favorites: 12,
    hotScore: 85
  },
  area: {
    value: 120,
    unit: 'm2'
  },
  floors: 2,
  shootAt: '2024-01-15',
  uploadedAt: '2024-01-16',
  authorId: 'author-1',
  media: {
    cover: 'https://example.com/cover.jpg',
    tour3D: 'https://example.com/tour.html',
    images: ['image1.jpg', 'image2.jpg'],
    videos: [],
    floorplan: ['floor1.jpg'],
    pointCloudPreview: []
  },
  structured: {
    hasFloorplan: true,
    hasVideo: false,
    hasPointCloud: false,
    deviceModel: 'Camera Pro'
  },
  seo: {
    slug: 'modern-apartment',
    languages: ['en']
  },
  status: 'published',
  createdAt: '2024-01-16',
  updatedAt: '2024-01-16'
};

describe('WorkCard', () => {
  it('renders work information correctly', () => {
    render(<WorkCard work={mockWork} />);

    expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
    expect(screen.getByText('A beautiful modern apartment in downtown')).toBeInTheDocument();
    expect(screen.getByText('120 m2')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument(); // likes count
  });

  it('displays cover image with correct alt text', () => {
    render(<WorkCard work={mockWork} />);

    const image = screen.getByAltText('Modern Apartment');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/cover.jpg');
  });

  it('shows author information when showAuthor is true', () => {
    render(<WorkCard work={mockWork} showAuthor={true} />);
    
    // Author info should be displayed (mocked as author-1)
    expect(screen.getByText('author-1')).toBeInTheDocument();
  });

  it('hides author information when showAuthor is false', () => {
    render(<WorkCard work={mockWork} showAuthor={false} />);
    
    // Author info should not be displayed
    expect(screen.queryByText('author-1')).not.toBeInTheDocument();
  });

  it('handles like button interaction', async () => {
    render(<WorkCard work={mockWork} />);

    const likeButton = screen.getByRole('button', { name: /like/i });
    
    fireEvent.click(likeButton);

    await waitFor(() => {
      expect(screen.getByText('46')).toBeInTheDocument(); // likes count increased
    });
  });

  it('handles favorite button interaction', async () => {
    render(<WorkCard work={mockWork} />);

    const favoriteButton = screen.getByRole('button', { name: /favorite/i });
    
    fireEvent.click(favoriteButton);

    await waitFor(() => {
      // Should show visual feedback for favorited state
      expect(favoriteButton).toHaveClass('text-red-500');
    });
  });

  it('applies hover effects correctly', async () => {
    render(<WorkCard work={mockWork} />);

    const card = screen.getByRole('article');
    
    fireEvent.mouseEnter(card);

    await waitFor(() => {
      expect(card).toHaveClass('scale-105');
    });

    fireEvent.mouseLeave(card);

    await waitFor(() => {
      expect(card).not.toHaveClass('scale-105');
    });
  });

  it('displays category badges', () => {
    render(<WorkCard work={mockWork} />);

    expect(screen.getByText('real-estate')).toBeInTheDocument();
  });

  it('shows structured data indicators', () => {
    render(<WorkCard work={mockWork} />);

    // Should show floorplan indicator since hasFloorplan is true
    expect(screen.getByTitle(/floorplan/i)).toBeInTheDocument();
    
    // Should not show video indicator since hasVideo is false
    expect(screen.queryByTitle(/video/i)).not.toBeInTheDocument();
  });

  it('handles missing media gracefully', () => {
    const workWithoutCover = {
      ...mockWork,
      media: {
        ...mockWork.media,
        cover: ''
      }
    };

    render(<WorkCard work={workWithoutCover} />);

    // Should still render without crashing
    expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
  });

  it('applies priority loading for above-the-fold cards', () => {
    render(<WorkCard work={mockWork} priority={true} />);

    const image = screen.getByAltText('Modern Apartment');
    expect(image).toHaveAttribute('loading', 'eager');
  });

  it('applies custom className', () => {
    render(<WorkCard work={mockWork} className="custom-class" />);

    const card = screen.getByRole('article');
    expect(card).toHaveClass('custom-class');
  });
});