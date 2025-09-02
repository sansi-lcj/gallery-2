/**
 * Tests for comments API endpoints
 * Requirements: 6.3, 6.4
 */

import { POST, GET } from '../route';
import { NextRequest } from 'next/server';

// Mock Supabase
jest.mock('../../../../lib/supabase/database', () => ({
  createServerSupabaseClient: jest.fn(() => ({
    from: jest.fn(() => ({
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => ({
            data: {
              id: '1',
              work_id: 'test-work-id',
              user_id: 'mock-user-id',
              author_name: 'Anonymous User',
              content: 'Test comment',
              created_at: '2023-01-01T00:00:00Z',
            },
            error: null,
          })),
        })),
      })),
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          is: jest.fn(() => ({
            range: jest.fn(() => ({
              order: jest.fn(() => ({
                data: [
                  {
                    id: '1',
                    work_id: 'test-work-id',
                    author_name: 'Test User',
                    content: 'Test comment',
                    created_at: '2023-01-01T00:00:00Z',
                    likes: 0,
                    dislikes: 0,
                    replies: [],
                  },
                ],
                error: null,
                count: 1,
              })),
            })),
          })),
        })),
      })),
    })),
  })),
}));

describe('/api/comments', () => {
  describe('POST', () => {
    it('should create a comment', async () => {
      const request = new NextRequest('http://localhost:3000/api/comments', {
        method: 'POST',
        body: JSON.stringify({
          workId: '123e4567-e89b-12d3-a456-426614174000',
          content: 'This is a test comment',
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(data.data.content).toBe('Test comment');
    });

    it('should create a reply', async () => {
      const request = new NextRequest('http://localhost:3000/api/comments', {
        method: 'POST',
        body: JSON.stringify({
          workId: '123e4567-e89b-12d3-a456-426614174000',
          content: 'This is a reply',
          parentId: '123e4567-e89b-12d3-a456-426614174001',
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
    });

    it('should validate request data', async () => {
      const request = new NextRequest('http://localhost:3000/api/comments', {
        method: 'POST',
        body: JSON.stringify({
          workId: 'invalid-uuid',
          content: '',
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Invalid request data');
    });

    it('should handle content too long', async () => {
      const longContent = 'a'.repeat(1001);
      const request = new NextRequest('http://localhost:3000/api/comments', {
        method: 'POST',
        body: JSON.stringify({
          workId: '123e4567-e89b-12d3-a456-426614174000',
          content: longContent,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
    });
  });

  describe('GET', () => {
    it('should get comments for a work', async () => {
      const request = new NextRequest(
        'http://localhost:3000/api/comments?workId=123e4567-e89b-12d3-a456-426614174000&page=1&limit=10'
      );

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.pagination).toBeDefined();
    });

    it('should handle missing workId', async () => {
      const request = new NextRequest('http://localhost:3000/api/comments');

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('workId is required');
    });

    it('should use default pagination values', async () => {
      const request = new NextRequest(
        'http://localhost:3000/api/comments?workId=123e4567-e89b-12d3-a456-426614174000'
      );

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.pagination.page).toBe(1);
      expect(data.pagination.limit).toBe(10);
    });
  });
});