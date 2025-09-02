/**
 * User interactions service for likes, favorites, comments, and recommendations
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6
 */

import { createServerSupabaseClient } from '@/lib/supabase/database';
import { hybridDataService } from './hybrid';

export interface InteractionState {
  isLiked: boolean;
  isFavorited: boolean;
  likeCount: number;
  favoriteCount: number;
  viewCount: number;
}

export interface Comment {
  id: string;
  workId: string;
  userId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  parentId?: string;
  likes: number;
  dislikes: number;
  isReported: boolean;
  createdAt: string;
  updatedAt: string;
  replies?: Comment[];
  isLiked?: boolean;
  isDisliked?: boolean;
}

export interface RecommendationOptions {
  workId: string;
  type?: 'category' | 'location' | 'author' | 'editorial' | 'trending' | 'mixed';
  limit?: number;
}

// Work interactions service
export const workInteractionService = {
  /**
   * Get user's interaction state for a work
   */
  async getInteractionState(workId: string, userId: string): Promise<InteractionState> {
    const supabase = createServerSupabaseClient();
    
    // Check user's interactions
    const [likeResult, favoriteResult, metricsResult] = await Promise.all([
      supabase
        .from('work_likes')
        .select('id')
        .eq('work_id', workId)
        .eq('user_id', userId)
        .single(),
      
      supabase
        .from('work_favorites')
        .select('id')
        .eq('work_id', workId)
        .eq('user_id', userId)
        .single(),
      
      supabase
        .from('work_metrics')
        .select('likes, favorites, views')
        .eq('work_id', workId)
        .single()
    ]);
    
    return {
      isLiked: !!likeResult.data,
      isFavorited: !!favoriteResult.data,
      likeCount: metricsResult.data?.likes || 0,
      favoriteCount: metricsResult.data?.favorites || 0,
      viewCount: metricsResult.data?.views || 0,
    };
  },

  /**
   * Toggle like status for a work
   */
  async toggleLike(workId: string, userId: string): Promise<InteractionState> {
    const supabase = createServerSupabaseClient();
    
    // Check current like status
    const { data: existingLike } = await supabase
      .from('work_likes')
      .select('id')
      .eq('work_id', workId)
      .eq('user_id', userId)
      .single();
    
    if (existingLike) {
      // Remove like
      await supabase
        .from('work_likes')
        .delete()
        .eq('work_id', workId)
        .eq('user_id', userId);
      
      await supabase.rpc('decrement_work_likes', { work_uuid: workId });
    } else {
      // Add like
      await supabase
        .from('work_likes')
        .insert({
          work_id: workId,
          user_id: userId,
          created_at: new Date().toISOString(),
        });
      
      await supabase.rpc('increment_work_likes', { work_uuid: workId });
    }
    
    // Return updated state
    return this.getInteractionState(workId, userId);
  },

  /**
   * Toggle favorite status for a work
   */
  async toggleFavorite(workId: string, userId: string): Promise<InteractionState> {
    const supabase = createServerSupabaseClient();
    
    // Check current favorite status
    const { data: existingFavorite } = await supabase
      .from('work_favorites')
      .select('id')
      .eq('work_id', workId)
      .eq('user_id', userId)
      .single();
    
    if (existingFavorite) {
      // Remove favorite
      await supabase
        .from('work_favorites')
        .delete()
        .eq('work_id', workId)
        .eq('user_id', userId);
      
      await supabase.rpc('decrement_work_favorites', { work_uuid: workId });
    } else {
      // Add favorite
      await supabase
        .from('work_favorites')
        .insert({
          work_id: workId,
          user_id: userId,
          created_at: new Date().toISOString(),
        });
      
      await supabase.rpc('increment_work_favorites', { work_uuid: workId });
    }
    
    // Return updated state
    return this.getInteractionState(workId, userId);
  },

  /**
   * Increment view count for a work
   */
  async incrementViews(workId: string): Promise<void> {
    const supabase = createServerSupabaseClient();
    await supabase.rpc('increment_work_views', { work_uuid: workId });
  },
};

// Comments service
export const commentsService = {
  /**
   * Get comments for a work with pagination
   */
  async getComments(
    workId: string, 
    page = 1, 
    limit = 10,
    userId?: string
  ): Promise<{
    comments: Comment[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      hasMore: boolean;
    };
  }> {
    const supabase = createServerSupabaseClient();
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    
    // Get top-level comments with replies
    const { data: comments, error, count } = await supabase
      .from('comments')
      .select(`
        *,
        replies:comments!parent_id(*)
      `, { count: 'exact' })
      .eq('work_id', workId)
      .is('parent_id', null)
      .range(from, to)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    // If userId provided, check user's interactions with comments
    let processedComments = comments || [];
    if (userId) {
      processedComments = await this.addUserInteractions(processedComments, userId);
    }
    
    return {
      comments: processedComments,
      pagination: {
        page,
        limit,
        total: count || 0,
        hasMore: (count || 0) > to + 1,
      },
    };
  },

  /**
   * Create a new comment
   */
  async createComment(
    workId: string,
    userId: string,
    authorName: string,
    content: string,
    parentId?: string,
    authorAvatar?: string
  ): Promise<Comment> {
    const supabase = createServerSupabaseClient();
    
    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        work_id: workId,
        user_id: userId,
        author_name: authorName,
        author_avatar: authorAvatar,
        content,
        parent_id: parentId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return comment;
  },

  /**
   * Interact with a comment (like, dislike)
   */
  async interactWithComment(
    commentId: string,
    userId: string,
    action: 'like' | 'dislike'
  ): Promise<Comment> {
    const supabase = createServerSupabaseClient();
    
    // Check existing interaction
    const { data: existingInteraction } = await supabase
      .from('comment_interactions')
      .select('*')
      .eq('comment_id', commentId)
      .eq('user_id', userId)
      .single();
    
    if (existingInteraction) {
      if (existingInteraction.type === action) {
        // Remove interaction (toggle off)
        await supabase
          .from('comment_interactions')
          .delete()
          .eq('comment_id', commentId)
          .eq('user_id', userId);
      } else {
        // Update interaction type
        await supabase
          .from('comment_interactions')
          .update({ type: action })
          .eq('comment_id', commentId)
          .eq('user_id', userId);
      }
    } else {
      // Create new interaction
      await supabase
        .from('comment_interactions')
        .insert({
          comment_id: commentId,
          user_id: userId,
          type: action,
          created_at: new Date().toISOString(),
        });
    }
    
    // Update comment metrics
    await supabase.rpc('update_comment_metrics', { comment_uuid: commentId });
    
    // Return updated comment
    const { data: updatedComment } = await supabase
      .from('comments')
      .select('*')
      .eq('id', commentId)
      .single();
    
    return updatedComment;
  },

  /**
   * Report a comment
   */
  async reportComment(commentId: string, userId: string, reason: string): Promise<void> {
    const supabase = createServerSupabaseClient();
    
    // Create report
    await supabase
      .from('comment_reports')
      .insert({
        comment_id: commentId,
        user_id: userId,
        reason,
        created_at: new Date().toISOString(),
      });
    
    // Mark comment as reported
    await supabase
      .from('comments')
      .update({ is_reported: true })
      .eq('id', commentId);
  },

  /**
   * Add user interaction data to comments
   */
  async addUserInteractions(comments: Comment[], userId: string): Promise<Comment[]> {
    const supabase = createServerSupabaseClient();
    const commentIds = comments.flatMap(c => [c.id, ...(c.replies?.map(r => r.id) || [])]);
    
    if (commentIds.length === 0) return comments;
    
    const { data: interactions } = await supabase
      .from('comment_interactions')
      .select('comment_id, type')
      .in('comment_id', commentIds)
      .eq('user_id', userId);
    
    const interactionMap = new Map(
      interactions?.map(i => [i.comment_id, i.type]) || []
    );
    
    return comments.map(comment => ({
      ...comment,
      isLiked: interactionMap.get(comment.id) === 'like',
      isDisliked: interactionMap.get(comment.id) === 'dislike',
      replies: comment.replies?.map(reply => ({
        ...reply,
        isLiked: interactionMap.get(reply.id) === 'like',
        isDisliked: interactionMap.get(reply.id) === 'dislike',
      })),
    }));
  },
};

// Recommendations service
export const recommendationsService = {
  /**
   * Get recommendations for a work
   */
  async getRecommendations(options: RecommendationOptions): Promise<any[]> {
    const { workId, type = 'mixed', limit = 8 } = options;
    
    // Get current work details
    const currentWork = await hybridDataService.getWorkById(workId);
    if (!currentWork) return [];
    
    let recommendations: any[] = [];
    
    switch (type) {
      case 'category':
        recommendations = await this.getCategoryRecommendations(currentWork, limit);
        break;
      case 'location':
        recommendations = await this.getLocationRecommendations(currentWork, limit);
        break;
      case 'author':
        recommendations = await this.getAuthorRecommendations(currentWork, limit);
        break;
      case 'editorial':
        recommendations = await this.getEditorialRecommendations(limit);
        break;
      case 'trending':
        recommendations = await this.getTrendingRecommendations(limit);
        break;
      default:
        recommendations = await this.getMixedRecommendations(currentWork, limit);
        break;
    }
    
    // Filter out current work and track view
    recommendations = recommendations.filter(work => work.id !== workId);
    await this.trackRecommendationView(workId, type);
    
    return recommendations.slice(0, limit);
  },

  /**
   * Get category-based recommendations
   */
  async getCategoryRecommendations(currentWork: any, limit: number): Promise<any[]> {
    const category = currentWork.categories?.[0];
    if (!category) return [];
    
    const result = await hybridDataService.getWorksWithAuthors({
      category,
      limit: limit * 2,
      sortBy: 'popular',
    });
    
    return result.works || [];
  },

  /**
   * Get location-based recommendations
   */
  async getLocationRecommendations(currentWork: any, limit: number): Promise<any[]> {
    const country = currentWork.location?.country;
    if (!country) return [];
    
    const result = await hybridDataService.getWorksWithAuthors({
      country,
      limit: limit * 2,
      sortBy: 'newest',
    });
    
    return result.works || [];
  },

  /**
   * Get author-based recommendations
   */
  async getAuthorRecommendations(currentWork: any, limit: number): Promise<any[]> {
    const authorId = currentWork.authorId;
    if (!authorId) return [];
    
    const result = await hybridDataService.getWorksWithAuthors({
      limit: limit * 2,
      sortBy: 'newest',
    });
    
    return (result.works || []).filter((work: any) => work.authorId === authorId);
  },

  /**
   * Get editorial recommendations
   */
  async getEditorialRecommendations(limit: number): Promise<any[]> {
    const result = await hybridDataService.getWorksWithAuthors({
      limit,
      sortBy: 'editors_pick',
    });
    
    return result.works || [];
  },

  /**
   * Get trending recommendations
   */
  async getTrendingRecommendations(limit: number): Promise<any[]> {
    const result = await hybridDataService.getWorksWithAuthors({
      limit,
      sortBy: 'popular',
    });
    
    return result.works || [];
  },

  /**
   * Get mixed recommendations
   */
  async getMixedRecommendations(currentWork: any, limit: number): Promise<any[]> {
    const perType = Math.ceil(limit / 4);
    
    const [category, location, editorial, trending] = await Promise.all([
      this.getCategoryRecommendations(currentWork, perType),
      this.getLocationRecommendations(currentWork, perType),
      this.getEditorialRecommendations(perType),
      this.getTrendingRecommendations(perType),
    ]);
    
    const recommendations = [
      ...category.slice(0, perType),
      ...location.slice(0, perType),
      ...editorial.slice(0, perType),
      ...trending.slice(0, perType),
    ];
    
    // Remove duplicates and shuffle
    const uniqueRecommendations = recommendations.filter(
      (work, index, self) => self.findIndex(w => w.id === work.id) === index
    );
    
    return this.shuffleArray(uniqueRecommendations);
  },

  /**
   * Track recommendation view
   */
  async trackRecommendationView(workId: string, type: string): Promise<void> {
    try {
      const supabase = createServerSupabaseClient();
      
      await supabase
        .from('recommendation_views')
        .insert({
          work_id: workId,
          recommendation_type: type,
          viewed_at: new Date().toISOString(),
        });
    } catch (error) {
      console.error('Failed to track recommendation view:', error);
    }
  },

  /**
   * Shuffle array utility
   */
  shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },
};

// Export all services
export const interactionServices = {
  work: workInteractionService,
  comments: commentsService,
  recommendations: recommendationsService,
};