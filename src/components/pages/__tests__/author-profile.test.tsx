/**
 * Author Profile Component Tests
 * Tests for the complete author profile system implementation
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { AuthorProfile } from '../author-profile';
import type { Author, VRWork } from '@/lib/types/models';

// Mock the contact form component
jest.mock('@/components/forms/contact-form', () => ({
  ContactForm: ({ isOpen, onClose, type, authorId, authorName }: any) => (
    <div data-testid="contact-form">
      {isOpen && (
        <div>
          <span>Contact Form Open</span>
          <span>Type: {type}</span>
          <span>Author ID: {authorId}</span>
          <span>Author Name: {authorName}</span>
          <button onClick={onClose}>Close</button>
        </div>
      )}
    </div>
  ),
}));

// Mock the work card component
jest.mock('@/components/cards/work-card', () => ({
  WorkCard: ({ work }: { work: VRWork }) => (
    <div data-testid="work-card">
      <h3>{work.title}</h3>
      <p>{work.summary}</p>
    </div>
  ),
}));

const mockAuthor: Author = {
  id: 'author-1',
  avatar: 'https://example.com/avatar.jpg',
  name: 'John Doe',
  bio: 'Professional VR content creator with 10+ years of experience.',
  location: {
    country: 'United States',
    state: 'California',
  },
  site: 'https://johndoe.com',
  social: {
    x: 'https://x.com/johndoe',
    instagram: 'https://instagram.com/johndoe',
    linkedin: 'https://linkedin.com/in/johndoe',
  },
  badges: ['Verified Creator', 'Top Rated'],
  services: ['3D Modeling', 'VR Tours', 'Architectural Visualization'],
  collections: [
    {
      id: 'collection-1',
      name: 'Featured Projects',
      description: 'My best work showcasing modern architecture',
      authorId: 'author-1',
      workIds: ['work-1', 'work-2'],
      isPinned: true,
      sortOrder: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 'collection-2',
      name: 'Residential Projects',
      description: 'Beautiful homes and apartments',
      authorId: 'author-1',
      workIds: ['work-3'],
      isPinned: false,
      sortOrder: 2,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  ],
  contactEnabled: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockWorks: VRWork[] = [
  {
    id: 'work-1',
    title: 'Modern Apartment',
    summary: 'A beautiful modern apartment in downtown',
    categories: ['residential'],
    tags: ['modern', 'apartment'],
    structured: {
      hasFloorplan: true,
      hasVideo: false,
      hasPointCloud: true,
      deviceModel: 'Matterport Pro2',
    },
    location: {
      country: 'United States',
      state: 'California',
    },
    metrics: {
      views: 1250,
      likes: 45,
      favorites: 12,
      hotScore: 85,
    },
    area: {
      value: 120,
      unit: 'm2',
    },
    floors: 1,
    shootAt: '2024-01-15T00:00:00Z',
    uploadedAt: '2024-01-20T00:00:00Z',
    authorId: 'author-1',
    media: {
      cover: 'https://example.com/cover1.jpg',
      tour3D: 'https://example.com/tour1',
      images: ['https://example.com/img1.jpg'],
      videos: [],
      floorplan: ['https://example.com/floor1.jpg'],
      pointCloudPreview: ['https://example.com/pc1.jpg'],
    },
    seo: {
      slug: 'modern-apartment-downtown',
      languages: ['en'],
    },
    status: 'published',
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'work-2',
    title: 'Luxury Villa',
    summary: 'Stunning luxury villa with ocean views',
    categories: ['residential'],
    tags: ['luxury', 'villa', 'ocean'],
    structured: {
      hasFloorplan: true,
      hasVideo: true,
      hasPointCloud: false,
      deviceModel: 'Matterport Pro3',
    },
    location: {
      country: 'United States',
      state: 'California',
    },
    metrics: {
      views: 2100,
      likes: 78,
      favorites: 25,
      hotScore: 92,
    },
    area: {
      value: 350,
      unit: 'm2',
    },
    floors: 2,
    shootAt: '2024-02-01T00:00:00Z',
    uploadedAt: '2024-02-05T00:00:00Z',
    authorId: 'author-1',
    media: {
      cover: 'https://example.com/cover2.jpg',
      tour3D: 'https://example.com/tour2',
      images: ['https://example.com/img2.jpg'],
      videos: ['https://example.com/video2.mp4'],
      floorplan: ['https://example.com/floor2.jpg'],
      pointCloudPreview: [],
    },
    seo: {
      slug: 'luxury-villa-ocean-views',
      languages: ['en'],
    },
    status: 'published',
    createdAt: '2024-02-05T00:00:00Z',
    updatedAt: '2024-02-05T00:00:00Z',
  },
];

describe('AuthorProfile', () => {
  it('renders author information correctly', () => {
    render(<AuthorProfile author={mockAuthor} works={mockWorks} />);
    
    // Check author name and location
    expect(screen.getByText('John Doe')).toBeDefined();
    expect(screen.getByText('United States, California')).toBeDefined();
    
    // Check bio
    expect(screen.getByText('Professional VR content creator with 10+ years of experience.')).toBeDefined();
    
    // Check badges
    expect(screen.getByText('Verified Creator')).toBeDefined();
    expect(screen.getByText('Top Rated')).toBeDefined();
    
    // Check services
    expect(screen.getByText('3D Modeling')).toBeDefined();
    expect(screen.getByText('VR Tours')).toBeDefined();
    expect(screen.getByText('Architectural Visualization')).toBeDefined();
  });

  it('displays works count correctly', () => {
    render(<AuthorProfile author={mockAuthor} works={mockWorks} />);
    
    expect(screen.getByText('Works (2)')).toBeDefined();
  });

  it('shows collection tabs', () => {
    render(<AuthorProfile author={mockAuthor} works={mockWorks} />);
    
    expect(screen.getByText('Collections')).toBeDefined();
    expect(screen.getByText('Newest')).toBeDefined();
    expect(screen.getByText('Popular')).toBeDefined();
  });

  it('displays collections in collections view', () => {
    render(<AuthorProfile author={mockAuthor} works={mockWorks} />);
    
    // Should show collection names
    expect(screen.getByText('Featured Projects')).toBeDefined();
    expect(screen.getByText('My best work showcasing modern architecture')).toBeDefined();
    
    // Should show pinned badge
    expect(screen.getByText('Pinned')).toBeDefined();
  });

  it('shows contact button when contact is enabled', () => {
    render(<AuthorProfile author={mockAuthor} works={mockWorks} />);
    
    expect(screen.getByText('Contact John Doe')).toBeDefined();
  });

  it('hides contact button when contact is disabled', () => {
    const authorWithoutContact = { ...mockAuthor, contactEnabled: false };
    render(<AuthorProfile author={authorWithoutContact} works={mockWorks} />);
    
    expect(screen.queryByText('Contact John Doe')).toBeNull();
  });

  it('displays social media links', () => {
    render(<AuthorProfile author={mockAuthor} works={mockWorks} />);
    
    // Check for social media link elements (they should be rendered as links)
    const socialLinks = screen.getAllByRole('link');
    expect(socialLinks.length).toBeGreaterThan(0);
  });

  it('shows empty state when no works available', () => {
    render(<AuthorProfile author={mockAuthor} works={[]} />);
    
    expect(screen.getByText('Works (0)')).toBeDefined();
    expect(screen.getByText('No works available yet.')).toBeDefined();
  });

  it('shows empty collections state when no collections available', () => {
    const authorWithoutCollections = { ...mockAuthor, collections: [] };
    render(<AuthorProfile author={authorWithoutCollections} works={mockWorks} />);
    
    expect(screen.getByText('No collections available yet.')).toBeDefined();
  });
});