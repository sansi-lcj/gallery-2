/**
 * Tests for API services
 */

import { contentServices } from '../services/content';
import { supabaseServices } from '../services/supabase';
import { hybridDataService } from '../services/hybrid';

// Mock the HTTP client
jest.mock('../client', () => ({
  contentAPIClient: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

// Mock Supabase
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      single: jest.fn(),
    })),
    channel: jest.fn(() => ({
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
    })),
    removeChannel: jest.fn(),
  })),
}));

describe('Content Services', () => {
  const mockClient = require('../client').contentAPIClient;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('heroBannerService', () => {
    it('should fetch hero banner data', async () => {
      const mockData = {
        success: true,
        data: [
          { id: '1', title: 'Banner 1', image: 'image1.jpg', ctaText: 'View', ctaUrl: '/work/1', order: 1 }
        ]
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const result = await contentServices.heroBanner.getHeroBanner();

      expect(mockClient.get).toHaveBeenCalledWith('/hero-banner');
      expect(result).toEqual(mockData);
    });
  });

  describe('categoriesService', () => {
    it('should fetch categories', async () => {
      const mockData = {
        success: true,
        data: [
          { id: '1', name: 'Real Estate', slug: 'real-estate', workCount: 10 }
        ]
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const result = await contentServices.categories.getCategories();

      expect(mockClient.get).toHaveBeenCalledWith('/categories');
      expect(result).toEqual(mockData);
    });

    it('should fetch category by slug', async () => {
      const mockData = {
        success: true,
        data: { id: '1', name: 'Real Estate', slug: 'real-estate', workCount: 10 }
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const result = await contentServices.categories.getCategoryBySlug('real-estate');

      expect(mockClient.get).toHaveBeenCalledWith('/categories/real-estate');
      expect(result).toEqual(mockData);
    });
  });

  describe('worksService', () => {
    it('should fetch works with default parameters', async () => {
      const mockData = {
        success: true,
        data: [
          { id: '1', title: 'Work 1', authorId: 'author1' }
        ],
        pagination: { page: 1, limit: 20, total: 1, hasMore: false }
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const result = await contentServices.works.getWorks();

      expect(mockClient.get).toHaveBeenCalledWith('/works?');
      expect(result).toEqual(mockData);
    });

    it('should fetch works with filters', async () => {
      const mockData = {
        success: true,
        data: [],
        pagination: { page: 1, limit: 10, total: 0, hasMore: false }
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const params = {
        page: 1,
        limit: 10,
        category: 'real-estate',
        country: 'US',
        tags: ['modern', 'luxury'],
        sortBy: 'popular' as const,
        search: 'apartment'
      };

      const result = await contentServices.works.getWorks(params);

      expect(mockClient.get).toHaveBeenCalledWith(
        '/works?page=1&limit=10&category=real-estate&country=US&tags=modern%2Cluxury&sortBy=popular&search=apartment'
      );
      expect(result).toEqual(mockData);
    });

    it('should fetch work by ID', async () => {
      const mockData = {
        success: true,
        data: { id: 'work1', title: 'Test Work', authorId: 'author1' }
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const result = await contentServices.works.getWorkById('work1');

      expect(mockClient.get).toHaveBeenCalledWith('/works/work1');
      expect(result).toEqual(mockData);
    });

    it('should search works', async () => {
      const mockData = {
        success: true,
        data: [],
        pagination: { page: 1, limit: 20, total: 0, hasMore: false },
        facets: { categories: [], countries: [], tags: [] }
      };

      mockClient.get.mockResolvedValueOnce({ data: mockData });

      const result = await contentServices.works.searchWorks('apartment', {
        categories: ['real-estate'],
        countries: ['US']
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        '/search?q=apartment&page=1&limit=20&categories=real-estate&countries=US'
      );
      expect(result).toEqual(mockData);
    });
  });

  describe('analyticsService', () => {
    it('should track work view without throwing on error', async () => {
      mockClient.post.mockRejectedValueOnce(new Error('Network error'));

      // Should not throw
      await expect(
        contentServices.analytics.trackWorkView('work1')
      ).resolves.toBeUndefined();

      expect(mockClient.post).toHaveBeenCalledWith('/analytics/track', {
        event: 'work_view',
        workId: 'work1',
        timestamp: expect.any(String),
      });
    });

    it('should track work interaction', async () => {
      mockClient.post.mockResolvedValueOnce({ data: { success: true } });

      await contentServices.analytics.trackWorkInteraction('work1', 'like');

      expect(mockClient.post).toHaveBeenCalledWith('/analytics/track', {
        event: 'work_interaction',
        workId: 'work1',
        action: 'like',
        timestamp: expect.any(String),
      });
    });
  });
});

describe('Hybrid Data Service', () => {
  const mockContentServices = contentServices as jest.Mocked<typeof contentServices>;
  const mockSupabaseServices = supabaseServices as jest.Mocked<typeof supabaseServices>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getEnhancedWorkDetail', () => {
    it('should merge work data with author information', async () => {
      const mockWork = {
        success: true,
        data: {
          id: 'work1',
          title: 'Test Work',
          authorId: 'author1',
          summary: 'Test summary',
          categories: ['real-estate'],
          tags: ['modern'],
          location: { country: 'US', state: 'CA' },
          metrics: { views: 100, likes: 10, favorites: 5, hotScore: 85 },
          area: { value: 1000, unit: 'm2' as const },
          floors: 2,
          shootAt: '2024-01-01',
          uploadedAt: '2024-01-02',
          media: {
            cover: 'cover.jpg',
            tour3D: 'tour.html',
            images: [],
            videos: [],
            floorplan: [],
            pointCloudPreview: []
          },
          structured: {
            hasFloorplan: true,
            hasVideo: false,
            hasPointCloud: false,
            deviceModel: 'Camera X'
          },
          seo: { slug: 'test-work', languages: ['en'] },
          status: 'published' as const,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-02'
        }
      };

      const mockAuthor = {
        success: true,
        data: {
          id: 'author1',
          name: 'Test Author',
          avatar: 'avatar.jpg',
          bio: 'Test bio',
          location: { country: 'US', state: 'CA' },
          social: { x: '@test' },
          badges: ['verified'],
          services: ['photography'],
          collections: [],
          contactEnabled: true,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-02'
        }
      };

      // Mock the service calls
      jest.spyOn(contentServices.works, 'getWorkById').mockResolvedValueOnce(mockWork);
      jest.spyOn(supabaseServices.authors, 'getAuthorById').mockResolvedValueOnce(mockAuthor);
      jest.spyOn(contentServices.analytics, 'trackWorkView').mockResolvedValueOnce();

      const result = await hybridDataService.getEnhancedWorkDetail('work1');

      expect(result).toEqual({
        ...mockWork.data,
        author: mockAuthor.data,
        authorCollections: mockAuthor.data.collections,
      });

      expect(contentServices.works.getWorkById).toHaveBeenCalledWith('work1');
      expect(supabaseServices.authors.getAuthorById).toHaveBeenCalledWith('author1');
      expect(contentServices.analytics.trackWorkView).toHaveBeenCalledWith('work1');
    });

    it('should handle missing author data gracefully', async () => {
      const mockWork = {
        success: true,
        data: {
          id: 'work1',
          title: 'Test Work',
          authorId: 'author1',
          summary: 'Test summary',
          categories: ['real-estate'],
          tags: ['modern'],
          location: { country: 'US', state: 'CA' },
          metrics: { views: 100, likes: 10, favorites: 5, hotScore: 85 },
          area: { value: 1000, unit: 'm2' as const },
          floors: 2,
          shootAt: '2024-01-01',
          uploadedAt: '2024-01-02',
          media: {
            cover: 'cover.jpg',
            tour3D: 'tour.html',
            images: [],
            videos: [],
            floorplan: [],
            pointCloudPreview: []
          },
          structured: {
            hasFloorplan: true,
            hasVideo: false,
            hasPointCloud: false,
            deviceModel: 'Camera X'
          },
          seo: { slug: 'test-work', languages: ['en'] },
          status: 'published' as const,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-02'
        }
      };

      jest.spyOn(contentServices.works, 'getWorkById').mockResolvedValueOnce(mockWork);
      jest.spyOn(supabaseServices.authors, 'getAuthorById').mockRejectedValueOnce(new Error('Author not found'));
      jest.spyOn(contentServices.analytics, 'trackWorkView').mockResolvedValueOnce();

      const result = await hybridDataService.getEnhancedWorkDetail('work1');

      expect(result).toEqual(mockWork.data);
      expect(result.author).toBeUndefined();
    });
  });
});