/**
 * API endpoints for comments system
 * Requirements: 6.3, 6.4
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/database';
import { z } from 'zod';

// Validation schemas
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

// POST /api/comments - Create a new comment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workId, content, parentId } = CommentSchema.parse(body);
    
    const supabase = createServerSupabaseClient();
    
    // Get user from session (mock for now)
    const userId = 'mock-user-id';
    const userName = 'Anonymous User';
    
    // Create comment
    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        work_id: workId,
        user_id: userId,
        author_name: userName,
        content,
        parent_id: parentId,
        created_at: new Date().toISOString(),
      })
      .select(`
        *,
        replies:comments!parent_id(*)
      `)
      .single();
    
    if (error) throw error;
    
    // Track analytics
    if (typeof globalThis !== 'undefined' && globalThis.gtag) {
      globalThis.gtag('event', 'comment_submit', {
        event_category: 'engagement',
        work_id: workId,
        is_reply: !!parentId,
      });
    }
    
    return NextResponse.json({
      success: true,
      data: comment,
    });
    
  } catch (error) {
    console.error('Comment creation API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

// GET /api/comments?workId=xxx&page=1&limit=10 - Get comments for a work
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workId = searchParams.get('workId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    if (!workId) {
      return NextResponse.json(
        { success: false, error: 'workId is required' },
        { status: 400 }
      );
    }
    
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
    
    return NextResponse.json({
      success: true,
      data: comments || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        hasMore: (count || 0) > to + 1,
      },
    });
    
  } catch (error) {
    console.error('Get comments API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}