/**
 * Tests for interaction hooks
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 */

import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useWorkInteractions, useComments, useCreateComment, useRecommendations } from '../interactions';
import { ReactNode, createElement } from 'react';

// Mock fetch
global.fetch = jest.fn();

// Create wrapper for React Query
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

  return ({ children }: { children: ReactNode }) => 
    createElement(QueryClientProvider, { client: queryClient }, children);
};

describe('useWorkInteractions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch interaction state', async () => {
    const mockResponse = {
      success: true,
      data: {
        isLiked: false,
        isFavorited: false,
        likeCount: 5,
        favoriteCount: 3,
        viewCount: 100,
      },
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(
      () => useWorkInteractions('test-work-id'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.interactionState).toEqual(mockResponse.data);
    expect(fetch).toHaveBeenCalledWith('/api/interactions?workId=test-work-id&userId=mock-user-id');
  });

  it('should handle like toggle', async () => {
    const mockInteractionState = {
      isLiked: false,
      isFavorited: false,
      likeCount: 5,
      favoriteCount: 3,
      viewCount: 100,
    };

    const mockLikeResponse = {
      success: true,
      metrics: {
        ...mockInteractionState,
        isLiked: true,
        likeCount: 6,
      },
    };

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockInteractionState }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockLikeResponse,
      });

    const { result } = renderHook(
      () => useWorkInteractions('test-work-id'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Toggle like
    result.current.toggleLike();

    await waitFor(() => {
      expect(result.current.isLiking).toBe(false);
    });

    expect(fetch).toHaveBeenCalledWith('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workId: 'test-work-id', action: 'like' }),
    });
  });

  it('should handle favorite toggle', async () => {
    const mockInteractionState = {
      isLiked: false,
      isFavorited: false,
      likeCount: 5,
      favoriteCount: 3,
      viewCount: 100,
    };

    const mockFavoriteResponse = {
      success: true,
      metrics: {
        ...mockInteractionState,
        isFavorited: true,
        favoriteCount: 4,
      },
    };

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockInteractionState }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockFavoriteResponse,
      });

    const { result } = renderHook(
      () => useWorkInteractions('test-work-id'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Toggle favorite
    result.current.toggleFavorite();

    await waitFor(() => {
      expect(result.current.isFavoriting).toBe(false);
    });

    expect(fetch).toHaveBeenCalledWith('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workId: 'test-work-id', action: 'favorite' }),
    });
  });
});

describe('useComments', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch comments', async () => {
    const mockResponse = {
      success: true,
      data: [
        {
          id: '1',
          workId: 'test-work-id',
          authorName: 'Test User',
          content: 'Great work!',
          likes: 5,
          dislikes: 0,
          createdAt: '2023-01-01T00:00:00Z',
        },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        hasMore: false,
      },
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(
      () => useComments('test-work-id'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockResponse);
    expect(fetch).toHaveBeenCalledWith('/api/comments?workId=test-work-id&page=1&limit=10');
  });
});

describe('useCreateComment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a comment', async () => {
    const mockResponse = {
      success: true,
      data: {
        id: '1',
        workId: 'test-work-id',
        authorName: 'Test User',
        content: 'Great work!',
        likes: 0,
        dislikes: 0,
        createdAt: '2023-01-01T00:00:00Z',
      },
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(
      () => useCreateComment('test-work-id'),
      { wrapper: createWrapper() }
    );

    await result.current.mutateAsync({ content: 'Great work!' });

    expect(fetch).toHaveBeenCalledWith('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workId: 'test-work-id',
        content: 'Great work!',
      }),
    });
  });
});

describe('useRecommendations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch recommendations', async () => {
    const mockResponse = {
      success: true,
      data: [
        {
          id: 'rec-1',
          title: 'Recommended Work',
          categories: ['architecture'],
          location: { country: 'US', state: 'CA' },
        },
      ],
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(
      () => useRecommendations('test-work-id', 'category', 8),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockResponse.data);
    expect(fetch).toHaveBeenCalledWith('/api/recommendations?workId=test-work-id&limit=8&type=category');
  });

  it('should not fetch when workId is empty', () => {
    const { result } = renderHook(
      () => useRecommendations('', 'category', 8),
      { wrapper: createWrapper() }
    );

    expect(result.current.isLoading).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });
});