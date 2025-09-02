/**
 * API endpoints for user interactions (likes, favorites, comments)
 * Requirements: 6.1, 6.2, 6.3, 6.4
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/database';
import { z } from 'zod';

// Validation schemas
const InteractionSchema = z.object({
  workId: z.string().uuid(),
  action: z.enum(['like', 'unlike', 'favorite', 'unfavorite']),
});

const CommentSchema = z.object({
  workId: z.string().uuid(),
  content: z.string().min(1).max(1000),
  parentId: z.string().uuid().optional(),
});

const CommentInteractionSchema = z.object({
  commentId: z.string().uuid(),
  action: z.enum(['like', 'dislike', 'report']),
  reason: z.string().optional(),
});

// POST /api/interactions - Handle work interactions (like, favorite)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workId, action } = InteractionSchema.parse(body);
    
    const supabase = createServerSupabaseClient();
    
    // Get user from session (in a real app, this would come from auth)
    // For now, we'll use a mock user ID
    const userId = 'mock-user-id';
    
    if (action === 'like' || action === 'unlike') {
      if (action === 'like') {
        // Add like
        const { error } = await supabase
          .from('work_likes')
          .upsert({ 
            work_id: workId, 
            user_id: userId,
            created_at: new Date().toISOString()
          });
        
        if (error) throw error;
        
        // Update work metrics
        await supabase.rpc('increment_work_likes', { work_uuid: workId });
      } else {
        // Remove like
        const { error } = await supabase
          .from('work_likes')
          .delete()
          .eq('work_id', workId)
          .eq('user_id', userId);
        
        if (error) throw error;
        
        // Update work metrics
        await supabase.rpc('decrement_work_likes', { work_uuid: workId });
      }
    } else if (action === 'favorite' || action === 'unfavorite') {
      if (action === 'favorite') {
        // Add favorite
        const { error } = await supabase
          .from('work_favorites')
          .upsert({ 
            work_id: workId, 
            user_id: userId,
            created_at: new Date().toISOString()
          });
        
        if (error) throw error;
        
        // Update work metrics
        await supabase.rpc('increment_work_favorites', { work_uuid: workId });
      } else {
        // Remove favorite
        const { error } = await supabase
          .from('work_favorites')
          .delete()
          .eq('work_id', workId)
          .eq('user_id', userId);
        
        if (error) throw error;
        
        // Update work metrics
        await supabase.rpc('decrement_work_favorites', { work_uuid: workId });
      }
    }
    
    // Get updated metrics
    const { data: metrics } = await supabase
      .from('work_metrics')
      .select('likes, favorites')
      .eq('work_id', workId)
      .single();
    
    return NextResponse.json({
      success: true,
      metrics: metrics || { likes: 0, favorites: 0 },
    });
    
  } catch (error) {
    console.error('Interaction API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/interactions?workId=xxx&userId=xxx - Get user's interaction status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workId = searchParams.get('workId');
    const userId = searchParams.get('userId') || 'mock-user-id';
    
    if (!workId) {
      return NextResponse.json(
        { success: false, error: 'workId is required' },
        { status: 400 }
      );
    }
    
    const supabase = createServerSupabaseClient();
    
    // Check if user has liked the work
    const { data: likeData } = await supabase
      .from('work_likes')
      .select('id')
      .eq('work_id', workId)
      .eq('user_id', userId)
      .single();
    
    // Check if user has favorited the work
    const { data: favoriteData } = await supabase
      .from('work_favorites')
      .select('id')
      .eq('work_id', workId)
      .eq('user_id', userId)
      .single();
    
    // Get work metrics
    const { data: metrics } = await supabase
      .from('work_metrics')
      .select('likes, favorites, views')
      .eq('work_id', workId)
      .single();
    
    return NextResponse.json({
      success: true,
      data: {
        isLiked: !!likeData,
        isFavorited: !!favoriteData,
        metrics: metrics || { likes: 0, favorites: 0, views: 0 },
      },
    });
    
  } catch (error) {
    console.error('Get interactions API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}