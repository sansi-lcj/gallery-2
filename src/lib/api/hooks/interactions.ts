/**
 * React hooks for user interactions (likes, favorites, comments, recommendations)
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { InteractionState, Comment } from '../services/interactions';

// Mock user ID - in a real app, this would come from auth context
const MOCK_USER_ID = 'mock-user-id';

// API client functions
const apiClient = {
  // Work interactions
  async getInteractionState(workId: string, userId: string): Promise<InteractionState> {
    const response = await fetch(`/api/interactions?workId=${workId}&userId=${userId}`);
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result.data;
  },

  async toggleLike(workId: string): Promise<InteractionState> {
    const response = await fetch('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workId, action: 'like' }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result.metrics;
  },

  async toggleFavorite(workId: string): Promise<InteractionState> {
    const response = await fetch('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workId, action: 'favorite' }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result.metrics;
  },

  // Comments
  async getComments(workId: string, page = 1, limit = 10) {
    const response = await fetch(`/api/comments?workId=${workId}&page=${page}&limit=${limit}`);
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result;
  },

  async createComment(workId: string, content: string, parentId?: string): Promise<Comment> {
    const response = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workId, content, parentId }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result.data;
  },

  async interactWithComment(commentId: string, action: 'like' | 'dislike' | 'report', reason?: string) {
    const response = await fetch(`/api/comments/${commentId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, reason }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result.data;
  },

  // Recommendations
  async getRecommendations(workId: string, type?: string, limit = 8) {
    const params = new URLSearchParams({ workId, limit: limit.toString() });
    if (type) params.append('type', type);
    
    const response = await fetch(`/api/recommendations?${params}`);
    const result = await response.json();
    if (!result.success) throw new Error(result.error);
    return result.data;
  },
};

// Work interaction hooks
export function useWorkInteractions(workId: string) {
  const queryClient = useQueryClient();
  
  // Get interaction state
  const { data: interactionState, isLoading } = useQuery({
    queryKey: ['work-interactions', workId, MOCK_USER_ID],
    queryFn: () => apiClient.getInteractionState(workId, MOCK_USER_ID),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Toggle like mutation
  const likeMutation = useMutation({
    mutationFn: () => apiClient.toggleLike(workId),
    onMutate: async () => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['work-interactions', workId, MOCK_USER_ID] });
      
      const previousState = queryClient.getQueryData<InteractionState>(['work-interactions', workId, MOCK_USER_ID]);
      
      if (previousState) {
        const newState = {
          ...previousState,
          isLiked: !previousState.isLiked,
          likeCount: previousState.isLiked 
            ? previousState.likeCount - 1 
            : previousState.likeCount + 1,
        };
        
        queryClient.setQueryData(['work-interactions', workId, MOCK_USER_ID], newState);
      }
      
      return { previousState };
    },
    onError: (err, variables, context) => {
      // Revert optimistic update on error
      if (context?.previousState) {
        queryClient.setQueryData(['work-interactions', workId, MOCK_USER_ID], context.previousState);
      }
    },
    onSuccess: (data) => {
      // Update with server response
      queryClient.setQueryData(['work-interactions', workId, MOCK_USER_ID], (old: InteractionState | undefined) => ({
        ...old,
        ...data,
      }));
      
      // Track analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'work_like', {
          event_category: 'engagement',
          work_id: workId,
          action: data.isLiked ? 'like' : 'unlike',
        });
      }
    },
  });

  // Toggle favorite mutation
  const favoriteMutation = useMutation({
    mutationFn: () => apiClient.toggleFavorite(workId),
    onMutate: async () => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['work-interactions', workId, MOCK_USER_ID] });
      
      const previousState = queryClient.getQueryData<InteractionState>(['work-interactions', workId, MOCK_USER_ID]);
      
      if (previousState) {
        const newState = {
          ...previousState,
          isFavorited: !previousState.isFavorited,
          favoriteCount: previousState.isFavorited 
            ? previousState.favoriteCount - 1 
            : previousState.favoriteCount + 1,
        };
        
        queryClient.setQueryData(['work-interactions', workId, MOCK_USER_ID], newState);
      }
      
      return { previousState };
    },
    onError: (err, variables, context) => {
      // Revert optimistic update on error
      if (context?.previousState) {
        queryClient.setQueryData(['work-interactions', workId, MOCK_USER_ID], context.previousState);
      }
    },
    onSuccess: (data) => {
      // Update with server response
      queryClient.setQueryData(['work-interactions', workId, MOCK_USER_ID], (old: InteractionState | undefined) => ({
        ...old,
        ...data,
      }));
      
      // Track analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'work_favorite', {
          event_category: 'engagement',
          work_id: workId,
          action: data.isFavorited ? 'favorite' : 'unfavorite',
        });
      }
    },
  });

  return {
    interactionState,
    isLoading,
    toggleLike: likeMutation.mutate,
    toggleFavorite: favoriteMutation.mutate,
    isLiking: likeMutation.isPending,
    isFavoriting: favoriteMutation.isPending,
  };
}

// Comments hooks
export function useComments(workId: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['comments', workId, page, limit],
    queryFn: () => apiClient.getComments(workId, page, limit),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useCreateComment(workId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ content, parentId }: { content: string; parentId?: string }) =>
      apiClient.createComment(workId, content, parentId),
    onSuccess: () => {
      // Invalidate comments queries to refetch
      queryClient.invalidateQueries({ queryKey: ['comments', workId] });
      
      // Track analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'comment_submit', {
          event_category: 'engagement',
          work_id: workId,
        });
      }
    },
  });
}

export function useCommentInteraction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ commentId, action, reason }: { 
      commentId: string; 
      action: 'like' | 'dislike' | 'report'; 
      reason?: string;
    }) => apiClient.interactWithComment(commentId, action, reason),
    onSuccess: (data, variables) => {
      // Invalidate comments queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      
      // Track analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', `comment_${variables.action}`, {
          event_category: 'engagement',
          comment_id: variables.commentId,
        });
      }
    },
  });
}

// Recommendations hooks
export function useRecommendations(workId: string, type?: string, limit = 8) {
  return useQuery({
    queryKey: ['recommendations', workId, type, limit],
    queryFn: () => apiClient.getRecommendations(workId, type, limit),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!workId,
  });
}

// Share functionality hook
export function useShare() {
  const shareWork = useCallback((workId: string, title: string, platform: string) => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`;
        break;
      case 'copy':
        navigator.clipboard.writeText(url);
        // Track analytics
        if (typeof window !== 'undefined' && window.gtag) {
          window.gtag('event', 'work_share', {
            event_category: 'engagement',
            work_id: workId,
            platform: 'copy_link',
          });
        }
        return;
      default:
        return;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
      
      // Track analytics
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'work_share', {
          event_category: 'engagement',
          work_id: workId,
          platform: platform,
        });
      }
    }
  }, []);

  return { shareWork };
}