/**
 * Integration tests for ActionButtons component with interactions
 * Requirements: 6.1, 6.2
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ActionButtons } from '../action-buttons';
import type { VRWork, Author } from '@/lib/types/models';

// Mock fetch
global.fetch = jest.fn();

// Mock work data
const mockWork: VRWork = {
  id: 'test-work-id',
  title: 'Test VR Work',
  summary: 'A test VR work',
  categories: ['architecture'],
  tags: ['modern', 'residential'],
  structured: {
    hasFloorplan: true,
    hasVideo: true,
    hasPointCloud: false,
    deviceModel: 'Test Camera',
  },
  location: {
    country: 'US',
    state: 'CA',
  },
  metrics: {
    views: 100,
    likes: 5,
    favorites: 3,
    hotScore: 85,
  },
  area: {
    value: 2500,
    unit: 'ft2',
  },
  floors: 2,
  shootAt: '2023-01-01T00:00:00Z',
  uploadedAt: '2023-01-02T00:00:00Z',
  authorId: 'test-author-id',
  media: {
    cover: '/test-cover.jpg',
    tour3D: '/test-tour.html',
    images: ['/test-image.jpg'],
    videos: ['/test-video.mp4'],
    floorplan: ['/test-floorplan.jpg'],
    pointCloudPreview: [],
  },
  seo: {
    slug: 'test-vr-work',
    languages: ['en'],
  },
  status: 'published',
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-02T00:00:00Z',
};

const mockAuthor: Author = {
  id: 'test-author-id',
  avatar: '/test-avatar.jpg',
  name: 'Test Author',
  bio: 'A test author',
  location: {
    country: 'US',
    state: 'CA',
  },
  site: 'https://test-author.com',
  social: {
    x: '@testauthor',
    instagram: '@testauthor',
    linkedin: 'testauthor',
  },
  badges: ['verified'],
  services: ['architecture', 'interior'],
  collections: [],
  contactEnabled: true,
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-02T00:00:00Z',
};

// Create test wrapper
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('ActionButtons Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render action buttons with initial state', async () => {
    // Mock initial interaction state
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          isLiked: false,
          isFavorited: false,
          likeCount: 5,
          favoriteCount: 3,
          viewCount: 100,
        },
      }),
    });

    const Wrapper = createWrapper();
    render(
      <Wrapper>
        <ActionButtons work={mockWork} author={mockAuthor} />
      </Wrapper>
    );

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument(); // Like count
      expect(screen.getByText('3')).toBeInTheDocument(); // Favorite count
    });

    // Check buttons are rendered
    expect(screen.getByRole('button', { name: /5/ })).toBeInTheDocument(); // Like button
    expect(screen.getByRole('button', { name: /3/ })).toBeInTheDocument(); // Favorite button
    expect(screen.getByRole('button', { name: /share/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /contact creator/i })).toBeInTheDocument();
  });

  it('should handle like button click', async () => {
    // Mock initial state
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            isLiked: false,
            isFavorited: false,
            likeCount: 5,
            favoriteCount: 3,
            viewCount: 100,
          },
        }),
      })
      // Mock like action
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          metrics: {
            isLiked: true,
            isFavorited: false,
            likeCount: 6,
            favoriteCount: 3,
            viewCount: 100,
          },
        }),
      });

    const Wrapper = createWrapper();
    render(
      <Wrapper>
        <ActionButtons work={mockWork} author={mockAuthor} />
      </Wrapper>
    );

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    // Click like button
    const likeButton = screen.getByRole('button', { name: /5/ });
    fireEvent.click(likeButton);

    // Verify API call
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workId: 'test-work-id', action: 'like' }),
      });
    });
  });

  it('should handle favorite button click', async () => {
    // Mock initial state
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            isLiked: false,
            isFavorited: false,
            likeCount: 5,
            favoriteCount: 3,
            viewCount: 100,
          },
        }),
      })
      // Mock favorite action
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          metrics: {
            isLiked: false,
            isFavorited: true,
            likeCount: 5,
            favoriteCount: 4,
            viewCount: 100,
          },
        }),
      });

    const Wrapper = createWrapper();
    render(
      <Wrapper>
        <ActionButtons work={mockWork} author={mockAuthor} />
      </Wrapper>
    );

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    // Click favorite button
    const favoriteButton = screen.getByRole('button', { name: /3/ });
    fireEvent.click(favoriteButton);

    // Verify API call
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workId: 'test-work-id', action: 'favorite' }),
      });
    });
  });

  it('should open share dialog', async () => {
    // Mock initial state
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          isLiked: false,
          isFavorited: false,
          likeCount: 5,
          favoriteCount: 3,
          viewCount: 100,
        },
      }),
    });

    const Wrapper = createWrapper();
    render(
      <Wrapper>
        <ActionButtons work={mockWork} author={mockAuthor} />
      </Wrapper>
    );

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /share/i })).toBeInTheDocument();
    });

    // Click share button
    const shareButton = screen.getByRole('button', { name: /share/i });
    fireEvent.click(shareButton);

    // Check if share dialog opens
    await waitFor(() => {
      expect(screen.getByText('Share this work')).toBeInTheDocument();
    });

    // Check social media buttons
    expect(screen.getByRole('button', { name: /twitter/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /facebook/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /linkedin/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /whatsapp/i })).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    // Don't mock fetch to simulate loading state
    const Wrapper = createWrapper();
    render(
      <Wrapper>
        <ActionButtons work={mockWork} author={mockAuthor} />
      </Wrapper>
    );

    // Check for loading skeletons
    const skeletons = screen.getAllByRole('generic');
    expect(skeletons.some(el => el.className.includes('animate-pulse'))).toBe(true);
  });
});