/**
 * Integration tests for error handling API endpoints
 */

import { NextRequest } from 'next/server';
import { POST as errorsPost } from '../errors/route';
import { POST as batchErrorsPost } from '../errors/batch/route';

// Mock Supabase
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      insert: jest.fn().mockResolvedValue({ data: { id: 'error-1' }, error: null }),
    })),
  })),
}), { virtual: true });

describe('/api/errors', () => {
  describe('POST /api/errors', () => {
    it('should accept valid error data', async () => {
      const errorData = {
        message: 'Test error',
        level: 'component',
        timestamp: new Date().toISOString(),
        url: 'http://localhost:3000/test',
        userAgent: 'Mozilla/5.0 Test Browser',
        context: {
          component: 'TestComponent',
          props: { id: 'test' }
        }
      };

      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: JSON.stringify(errorData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.id).toBe('error-1');
    });

    it('should reject invalid error data', async () => {
      const invalidData = {
        message: '', // Empty message should be invalid
        level: 'invalid-level',
      };

      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: JSON.stringify(invalidData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain('validation');
    });

    it('should handle database errors', async () => {
      // Mock database error
      const mockInsert = jest.fn().mockResolvedValue({ 
        data: null, 
        error: { message: 'Database connection failed' } 
      });
      require('@/lib/supabase/server').createClient.mockReturnValue({
        from: () => ({ insert: mockInsert })
      });

      const errorData = {
        message: 'Test error',
        level: 'component',
        timestamp: new Date().toISOString(),
        url: 'http://localhost:3000/test',
        userAgent: 'Mozilla/5.0 Test Browser',
      };

      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: JSON.stringify(errorData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
      expect(data.error).toContain('Database connection failed');
    });

    it('should handle malformed JSON', async () => {
      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: 'invalid json',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain('Invalid JSON');
    });
  });

  describe('POST /api/errors/batch', () => {
    it('should accept batch error data', async () => {
      const batchData = {
        errors: [
          {
            message: 'Error 1',
            level: 'component',
            timestamp: new Date().toISOString(),
            url: 'http://localhost:3000/test1',
            userAgent: 'Mozilla/5.0 Test Browser',
          },
          {
            message: 'Error 2',
            level: 'api',
            timestamp: new Date().toISOString(),
            url: 'http://localhost:3000/test2',
            userAgent: 'Mozilla/5.0 Test Browser',
          }
        ]
      };

      const request = new NextRequest('http://localhost:3000/api/errors/batch', {
        method: 'POST',
        body: JSON.stringify(batchData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await batchErrorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.processed).toBe(2);
    });

    it('should reject empty batch', async () => {
      const batchData = { errors: [] };

      const request = new NextRequest('http://localhost:3000/api/errors/batch', {
        method: 'POST',
        body: JSON.stringify(batchData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await batchErrorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain('empty');
    });

    it('should reject batch with too many errors', async () => {
      const errors = Array.from({ length: 101 }, (_, i) => ({
        message: `Error ${i}`,
        level: 'component',
        timestamp: new Date().toISOString(),
        url: `http://localhost:3000/test${i}`,
        userAgent: 'Mozilla/5.0 Test Browser',
      }));

      const batchData = { errors };

      const request = new NextRequest('http://localhost:3000/api/errors/batch', {
        method: 'POST',
        body: JSON.stringify(batchData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await batchErrorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain('too many');
    });

    it('should handle partial batch failures', async () => {
      // Mock database to fail on second insert
      let callCount = 0;
      const mockInsert = jest.fn().mockImplementation(() => {
        callCount++;
        if (callCount === 2) {
          return Promise.resolve({ data: null, error: { message: 'Insert failed' } });
        }
        return Promise.resolve({ data: { id: `error-${callCount}` }, error: null });
      });

      require('@/lib/supabase/server').createClient.mockReturnValue({
        from: () => ({ insert: mockInsert })
      });

      const batchData = {
        errors: [
          {
            message: 'Error 1',
            level: 'component',
            timestamp: new Date().toISOString(),
            url: 'http://localhost:3000/test1',
            userAgent: 'Mozilla/5.0 Test Browser',
          },
          {
            message: 'Error 2',
            level: 'api',
            timestamp: new Date().toISOString(),
            url: 'http://localhost:3000/test2',
            userAgent: 'Mozilla/5.0 Test Browser',
          }
        ]
      };

      const request = new NextRequest('http://localhost:3000/api/errors/batch', {
        method: 'POST',
        body: JSON.stringify(batchData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await batchErrorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(207); // Partial success
      expect(data.success).toBe(false);
      expect(data.processed).toBe(1);
      expect(data.failed).toBe(1);
      expect(data.errors).toHaveLength(1);
    });
  });

  describe('Error validation', () => {
    it('should validate error levels', async () => {
      const errorData = {
        message: 'Test error',
        level: 'invalid-level', // Invalid level
        timestamp: new Date().toISOString(),
        url: 'http://localhost:3000/test',
        userAgent: 'Mozilla/5.0 Test Browser',
      };

      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: JSON.stringify(errorData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('level');
    });

    it('should validate timestamp format', async () => {
      const errorData = {
        message: 'Test error',
        level: 'component',
        timestamp: 'invalid-timestamp',
        url: 'http://localhost:3000/test',
        userAgent: 'Mozilla/5.0 Test Browser',
      };

      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: JSON.stringify(errorData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('timestamp');
    });

    it('should validate URL format', async () => {
      const errorData = {
        message: 'Test error',
        level: 'component',
        timestamp: new Date().toISOString(),
        url: 'not-a-valid-url',
        userAgent: 'Mozilla/5.0 Test Browser',
      };

      const request = new NextRequest('http://localhost:3000/api/errors', {
        method: 'POST',
        body: JSON.stringify(errorData),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await errorsPost(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('url');
    });
  });
});