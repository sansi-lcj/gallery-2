/**
 * API endpoints for recommendation engine
 * Requirements: 6.5, 6.6
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/database';
import { hybridDataService } from '@/lib/api/services/hybrid';
import { z } from 'zod';

const RecommendationSchema = z.object({
  workId: z.string().uuid(),
  type: z.enum(['category', 'location', 'author', 'editorial', 'trending']).optional(),
  limit: z.number().min(1).max(20).default(8),
});

// GET /api/recommendations?workId=xxx&type=category&limit=8
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workId = searchParams.get('workId');
    const type = searchParams.get('type') as 'category' | 'location' | 'author' | 'editorial' | 'trending' | null;
    const limit = parseInt(searchParams.get('limit') || '8');
    
    if (!workId) {
      return NextResponse.json(
        { success: false, error: 'workId is required' },
        { status: 400 }
      );
    }
    
    const { workId: validatedWorkId, type: validatedType, limit: validatedLimit } = 
      RecommendationSchema.parse({ workId, type, limit });
    
    // Get the current work details from API
    const currentWork = await hybridDataService.getWorkById(validatedWorkId);
    if (!currentWork) {
      return NextResponse.json(
        { success: false, error: 'Work not found' },
        { status: 404 }
      );
    }
    
    const supabase = createServerSupabaseClient();
    let recommendations: any[] = [];
    
    switch (validatedType) {
      case 'category':
        // Get works from the same category
        recommendations = await getCategoryRecommendations(currentWork, validatedLimit);
        break;
        
      case 'location':
        // Get works from the same location
        recommendations = await getLocationRecommendations(currentWork, validatedLimit);
        break;
        
      case 'author':
        // Get other works by the same author
        recommendations = await getAuthorRecommendations(currentWork, validatedLimit);
        break;
        
      case 'editorial':
        // Get editorial picks
        recommendations = await getEditorialRecommendations(validatedLimit);
        break;
        
      case 'trending':
        // Get trending works
        recommendations = await getTrendingRecommendations(validatedLimit);
        break;
        
      default:
        // Get mixed recommendations
        recommendations = await getMixedRecommendations(currentWork, validatedLimit);
        break;
    }
    
    // Filter out the current work
    recommendations = recommendations.filter(work => work.id !== validatedWorkId);
    
    // Track recommendation view
    await trackRecommendationView(validatedWorkId, validatedType || 'mixed');
    
    return NextResponse.json({
      success: true,
      data: recommendations.slice(0, validatedLimit),
      type: validatedType || 'mixed',
    });
    
  } catch (error) {
    console.error('Recommendations API error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}

// Helper functions for different recommendation types
async function getCategoryRecommendations(currentWork: any, limit: number) {
  const category = currentWork.categories?.[0];
  if (!category) return [];
  
  const result = await hybridDataService.getWorksWithAuthors({
    category,
    limit: limit * 2, // Get more to filter out current work
    sortBy: 'popular',
  });
  
  return result.works || [];
}

async function getLocationRecommendations(currentWork: any, limit: number) {
  const country = currentWork.location?.country;
  if (!country) return [];
  
  const result = await hybridDataService.getWorksWithAuthors({
    country,
    limit: limit * 2,
    sortBy: 'newest',
  });
  
  return result.works || [];
}

async function getAuthorRecommendations(currentWork: any, limit: number) {
  const authorId = currentWork.authorId;
  if (!authorId) return [];
  
  const result = await hybridDataService.getWorksWithAuthors({
    limit: limit * 2,
    sortBy: 'newest',
  });
  
  // Filter to only include works by this author
  return (result.works || []).filter((work: any) => work.authorId === authorId);
}

async function getEditorialRecommendations(limit: number) {
  const result = await hybridDataService.getWorksWithAuthors({
    limit,
    sortBy: 'editors_pick',
  });
  
  return result.works || [];
}

async function getTrendingRecommendations(limit: number) {
  const result = await hybridDataService.getWorksWithAuthors({
    limit,
    sortBy: 'popular',
  });
  
  return result.works || [];
}

async function getMixedRecommendations(currentWork: any, limit: number) {
  // Get a mix of different recommendation types
  const recommendations: any[] = [];
  const perType = Math.ceil(limit / 4);
  
  // Get some from each category
  const [category, location, editorial, trending] = await Promise.all([
    getCategoryRecommendations(currentWork, perType),
    getLocationRecommendations(currentWork, perType),
    getEditorialRecommendations(perType),
    getTrendingRecommendations(perType),
  ]);
  
  // Combine and shuffle
  recommendations.push(
    ...category.slice(0, perType),
    ...location.slice(0, perType),
    ...editorial.slice(0, perType),
    ...trending.slice(0, perType)
  );
  
  // Remove duplicates and shuffle
  const uniqueRecommendations = recommendations.filter(
    (work, index, self) => self.findIndex(w => w.id === work.id) === index
  );
  
  return shuffleArray(uniqueRecommendations);
}

async function trackRecommendationView(workId: string, type: string) {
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
}

// Utility function to shuffle array
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}