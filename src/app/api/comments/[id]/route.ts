/**
 * API endpoints for individual comment interactions
 * Requirements: 6.3, 6.4
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/database';
import { z } from 'zod';

const CommentInteractionSchema = z.object({
  action: z.enum(['like', 'dislike', 'report']),
  reason: z.string().optional(),
});

// POST /api/comments/[id] - Interact with a comment (like, dislike, report)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const commentId = params.id;
    const body = await request.json();
    const { action, reason } = CommentInteractionSchema.parse(body);
    
    const supabase = createServerSupabaseClient();
    const userId = 'mock-user-id'; // In real app, get from auth
    
    if (action === 'like' || action === 'dislike') {
      // Handle like/dislike
      const interactionType = action === 'like' ? 'like' : 'dislike';
      
      // Check if user already has an interaction with this comment
      const { data: existingInteraction } = await supabase
        .from('comment_interactions')
        .select('*')
        .eq('comment_id', commentId)
        .eq('user_id', userId)
        .single();
      
      if (existingInteraction) {
        if (existingInteraction.type === interactionType) {
          // Remove existing interaction (toggle off)
          await supabase
            .from('comment_interactions')
            .delete()
            .eq('comment_id', commentId)
            .eq('user_id', userId);
        } else {
          // Update existing interaction (switch from like to dislike or vice versa)
          await supabase
            .from('comment_interactions')
            .update({ type: interactionType })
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
            type: interactionType,
            created_at: new Date().toISOString(),
          });
      }
      
      // Update comment metrics
      await supabase.rpc('update_comment_metrics', { comment_uuid: commentId });
      
    } else if (action === 'report') {
      // Handle report
      if (!reason) {
        return NextResponse.json(
          { success: false, error: 'Reason is required for reporting' },
          { status: 400 }
        );
      }
      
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
    }
    
    // Get updated comment data
    const { data: comment } = await supabase
      .from('comments')
      .select('*')
      .eq('id', commentId)
      .single();
    
    return NextResponse.json({
      success: true,
      data: comment,
    });
    
  } catch (error) {
    console.error('Comment interaction API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Failed to process comment interaction' },
      { status: 500 }
    );
  }
}

// DELETE /api/comments/[id] - Delete a comment (author only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const commentId = params.id;
    const supabase = createServerSupabaseClient();
    const userId = 'mock-user-id'; // In real app, get from auth
    
    // Check if user owns the comment
    const { data: comment } = await supabase
      .from('comments')
      .select('user_id')
      .eq('id', commentId)
      .single();
    
    if (!comment || comment.user_id !== userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }
    
    // Delete comment and its replies
    await supabase
      .from('comments')
      .delete()
      .or(`id.eq.${commentId},parent_id.eq.${commentId}`);
    
    return NextResponse.json({
      success: true,
      message: 'Comment deleted successfully',
    });
    
  } catch (error) {
    console.error('Comment deletion API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete comment' },
      { status: 500 }
    );
  }
}