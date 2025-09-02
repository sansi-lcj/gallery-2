/**
 * Tests for interactions service
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 */

import { workInteractionService, commentsService, recommendationsService } from '../interactions';

// Mock Supabase
jest.mock('@/lib/supabase/database', () => ({
  createServerSupabaseClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => ({ data: null, error: null })),
          })),
          single: jest.fn(() => ({ data: { likes: 5, favorites: 3, views: 100 }, error: null })),
        })),
        single: jest.fn(() => ({ data: { likes: 5, favorites: 3, views: 100 }, error: null })),
      })),
      upsert: jest.fn(() => ({ error: null })),
      delete: jest.fn(() => ({ error: null })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => ({
            data: {
              id: '1',
              work_id: 'test-work-id',
              content: 'Test comment',
              created_at: '2023-01-01T00:00:00Z',
            },
            error: null,
          })),
        })),
      })),
    })),
    rpc: jest.fn(() => ({ error: null })),
  })),
}));

// Mock hybrid data service
jest.mock('../hybrid', () => ({
  hybridDataService: {
    getWorkById: jest.fn(() => Promise.resolve({
      id: 'test-work-id',
      categories: ['architecture'],
      location: { country: 'US', state: 'CA' },
      authorId: 'test-author-id',
    })),
    getWorksWithAuthors: jest.fn(() => Promise.resolve({
      works: [
        {
          id: 'rec-1',
          title: 'Recommended Work',
          categories: ['architecture'],
          location: { country: 'US', state: 'CA' },
        },
      ],
    })),
  },
}));

describe('workInteractionService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getInteractionState', () => {
    it('should return interaction state for a work', async () => {
      const result = await workInteractionService.getInteractionState('test-work-id', 'test-user-id');

      expect(result).toEqual({
        isLiked: false,
        isFavorited: false,
        likeCount: 5,
        favoriteCount: 3,
        viewCount: 100,
      });
    });
  });

  describe('toggleLike', () => {
    it('should toggle like status', async () => {
      const result = await workInteractionService.toggleLike('test-work-id', 'test-user-id');

      expect(result).toEqual({
        isLiked: false,
        isFavorited: false,
        likeCount: 5,
        favoriteCount: 3,
        viewCount: 100,
      });
    });
  });

  describe('toggleFavorite', () => {
    it('should toggle favorite status', async () => {
      const result = await workInteractionService.toggleFavorite('test-work-id', 'test-user-id');

      expect(result).toEqual({
        isLiked: false,
        isFavorited: false,
        likeCount: 5,
        favoriteCount: 3,
        viewCount: 100,
      });
    });
  });

  describe('incrementViews', () => {
    it('should increment view count', async () => {
      await expect(workInteractionService.incrementViews('test-work-id')).resolves.toBeUndefined();
    });
  });
});

describe('commentsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createComment', () => {
    it('should create a new comment', async () => {
      const result = await commentsService.createComment(
        'test-work-id',
        'test-user-id',
        'Test User',
        'This is a test comment'
      );

      expect(result).toEqual({
        id: '1',
        work_id: 'test-work-id',
        content: 'Test comment',
        created_at: '2023-01-01T00:00:00Z',
      });
    });
  });
});

describe('recommendationsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getRecommendations', () => {
    it('should get category recommendations', async () => {
      const result = await recommendationsService.getRecommendations({
        workId: 'test-work-id',
        type: 'category',
        limit: 8,
      });

      expect(result).toEqual([
        {
          id: 'rec-1',
          title: 'Recommended Work',
          categories: ['architecture'],
          location: { country: 'US', state: 'CA' },
        },
      ]);
    });

    it('should get mixed recommendations by default', async () => {
      const result = await recommendationsService.getRecommendations({
        workId: 'test-work-id',
        limit: 8,
      });

      expect(result).toEqual([
        {
          id: 'rec-1',
          title: 'Recommended Work',
          categories: ['architecture'],
          location: { country: 'US', state: 'CA' },
        },
      ]);
    });

    it('should return empty array if work not found', async () => {
      const { hybridDataService } = require('../hybrid');
      hybridDataService.getWorkById.mockResolvedValueOnce(null);

      const result = await recommendationsService.getRecommendations({
        workId: 'non-existent-work-id',
        limit: 8,
      });

      expect(result).toEqual([]);
    });
  });

  describe('shuffleArray', () => {
    it('should shuffle array elements', () => {
      const originalArray = [1, 2, 3, 4, 5];
      const shuffledArray = recommendationsService.shuffleArray(originalArray);

      expect(shuffledArray).toHaveLength(originalArray.length);
      expect(shuffledArray).toEqual(expect.arrayContaining(originalArray));
      // Note: We can't test randomness reliably, but we can test that all elements are preserved
    });

    it('should not modify original array', () => {
      const originalArray = [1, 2, 3, 4, 5];
      const originalCopy = [...originalArray];
      
      recommendationsService.shuffleArray(originalArray);

      expect(originalArray).toEqual(originalCopy);
    });
  });
});