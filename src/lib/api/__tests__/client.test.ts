/**
 * Tests for HTTP client with error handling and retry logic
 */

import { HTTPClient, APIError, NetworkError } from '../client';

// Mock fetch globally
global.fetch = jest.fn();

describe('HTTPClient', () => {
  let client: HTTPClient;
  const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

  beforeEach(() => {
    client = new HTTPClient('https://api.example.com');
    mockFetch.mockClear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('successful requests', () => {
    it('should make successful GET request', async () => {
      const mockData = { success: true, data: { id: 1, name: 'Test' } };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockData,
        text: async () => JSON.stringify(mockData),
        blob: async () => new Blob(),
      } as Response);

      const response = await client.get('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
      expect(response.data).toEqual(mockData);
      expect(response.status).toBe(200);
    });

    it('should make successful POST request with body', async () => {
      const requestBody = { name: 'Test Item' };
      const mockData = { success: true, data: { id: 1, ...requestBody } };
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockData,
        text: async () => JSON.stringify(mockData),
        blob: async () => new Blob(),
      } as Response);

      const response = await client.post('/test', requestBody);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(requestBody),
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
      expect(response.data).toEqual(mockData);
    });
  });

  describe('error handling', () => {
    it('should throw APIError for HTTP 400 errors', async () => {
      const errorData = { message: 'Bad Request', code: 'INVALID_INPUT' };
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => errorData,
        text: async () => 'Bad Request',
        blob: async () => new Blob(),
      } as Response);

      await expect(client.get('/test')).rejects.toThrow(APIError);
    });

    it('should throw APIError for HTTP 500 errors', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ message: 'Server Error' }),
        text: async () => 'Server Error',
        blob: async () => new Blob(),
      } as Response;

      // Mock all retry attempts to return the same error
      mockFetch.mockResolvedValue(mockResponse);

      await expect(client.get('/test')).rejects.toThrow(APIError);
    });

    it('should throw NetworkError for network failures', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(client.get('/test')).rejects.toThrow(NetworkError);
    });
  });

  describe('retry logic', () => {
    it('should retry on server errors', async () => {
      // First two calls fail with 500, third succeeds
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers({ 'content-type': 'application/json' }),
          json: async () => ({ success: true, data: 'success' }),
          text: async () => 'success',
          blob: async () => new Blob(),
        } as Response);

      const response = await client.get('/test');

      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(response.data).toEqual({ success: true, data: 'success' });
    });

    it('should not retry on client errors (4xx)', async () => {
      const mockResponse = {
        ok: false,
        status: 404,
        statusText: 'Not Found',
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ message: 'Not Found' }),
        text: async () => 'Not Found',
        blob: async () => new Blob(),
      } as Response;

      mockFetch.mockResolvedValueOnce(mockResponse);

      await expect(client.get('/test')).rejects.toThrow(APIError);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should respect custom retry settings', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(
        client.get('/test', { retries: 1 })
      ).rejects.toThrow(NetworkError);

      expect(mockFetch).toHaveBeenCalledTimes(2); // 1 initial + 1 retry
    });
  });

  describe('timeout handling', () => {
    it('should handle timeout errors', async () => {
      // Mock AbortSignal.timeout to throw
      const originalTimeout = AbortSignal.timeout;
      AbortSignal.timeout = jest.fn().mockImplementation(() => {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), 1);
        return controller.signal;
      });

      mockFetch.mockImplementation(() => 
        new Promise((resolve) => setTimeout(resolve, 100))
      );

      await expect(
        client.get('/test', { timeout: 1 })
      ).rejects.toThrow();

      // Restore original
      AbortSignal.timeout = originalTimeout;
    });
  });

  describe('request configuration', () => {
    it('should handle custom headers', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({}),
        text: async () => '{}',
        blob: async () => new Blob(),
      } as Response);

      await client.get('/test', {
        headers: { 'Authorization': 'Bearer token' }
      });

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer token',
            'Content-Type': 'application/json',
          }),
        })
      );
    });

    it('should handle different content types', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: async () => 'plain text response',
        json: async () => ({}),
        blob: async () => new Blob(),
      } as Response);

      const response = await client.get('/test');
      expect(response.data).toBe('plain text response');
    });
  });
});