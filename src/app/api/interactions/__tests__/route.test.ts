/**
 * Tests for interactions API endpoints
 * Requirements: 6.1, 6.2
 */

import { POST, GET } from '../route';
import { NextRequest } from 'next/server';

// Mock Supabase
jest.mock('../../../../lib/supabase/database', () => ({
  createServerSupabaseClient: jest.fn(() => ({
    from: jest.fn(() => ({
      upsert: jest.fn(() => ({ error: null })),
      delete: jest.fn(() => ({ error: null })),
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => ({ data: null, error: null })),
          })),
          single: jest.fn(() => ({ data: { likes: 5, favorites: 3 }, error: null })),
        })),
        single: jest.fn(() => ({ data: { likes: 5, favorites: 3 }, error: null })),
      })),
    })),
    rpc: jest.fn(() => ({ error: null })),
  })),
}));

describe('/api/interactions', () => {
  describe('POST', () => {
    it('should handle like action', async () => {
      const request = new NextRequest('http://localhost:3000/api/interactions', {
        method: 'POST',
        body: JSON.stringify({
          workId: '123e4567-e89b-12d3-a456-426614174000',
          action: 'like',
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.metrics).toBeDefined();
    });

    it('should handle favorite action', async () => {
      const request = new NextRequest('http://localhost:3000/api/interactions', {
        method: 'POST',
        body: JSON.stringify({
          workId: '123e4567-e89b-12d3-a456-426614174000',
          action: 'favorite',
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.metrics).toBeDefined();
    });

    it('should validate request data', async () => {
      const request = new NextRequest('http://localhost:3000/api/interactions', {
        method: 'POST',
        body: JSON.stringify({
          workId: 'invalid-uuid',
          action: 'invalid-action',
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

    it('should handle missing workId', async () => {
      const request = new NextRequest('http://localhost:3000/api/interactions', {
        method: 'POST',
        body: JSON.stringify({
          action: 'like',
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
    it('should get interaction state', async () => {
      const request = new NextRequest(
        'http://localhost:3000/api/interactions?workId=123e4567-e89b-12d3-a456-426614174000&userId=test-user'
      );

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(data.data.isLiked).toBeDefined();
      expect(data.data.isFavorited).toBeDefined();
      expect(data.data.metrics).toBeDefined();
    });

    it('should handle missing workId', async () => {
      const request = new NextRequest('http://localhost:3000/api/interactions');

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('workId is required');
    });

    it('should use default userId when not provided', async () => {
      const request = new NextRequest(
        'http://localhost:3000/api/interactions?workId=123e4567-e89b-12d3-a456-426614174000'
      );

      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });
});