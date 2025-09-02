/**
 * @jest-environment jsdom
 */

import { errorMonitoring, logError, logApiError, logMediaError } from '../monitoring';

// Mock fetch for testing
global.fetch = jest.fn();

describe('Error Monitoring', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(),
        setItem: jest.fn(),
        removeItem: jest.fn(),
      },
      writable: true,
    });
  });

  describe('logError', () => {
    it('should log error with correct format', () => {
      const logErrorSpy = jest.spyOn(errorMonitoring, 'logError');
      const error = new Error('Test error');
      const context = { component: 'TestComponent' };

      logError(error, context);

      expect(logErrorSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Test error',
          level: 'component',
          context: expect.objectContaining(context),
        })
      );

      logErrorSpy.mockRestore();
    });
  });

  describe('logApiError', () => {
    it('should log API error with endpoint and method', () => {
      const logApiErrorSpy = jest.spyOn(errorMonitoring, 'logApiError');
      const error = new Error('API error');

      logApiError(error, '/api/test', 'GET', 404, 1000);

      expect(logApiErrorSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'API error',
          level: 'api',
          endpoint: '/api/test',
          method: 'GET',
          statusCode: 404,
          responseTime: 1000,
        })
      );

      logApiErrorSpy.mockRestore();
    });
  });

  describe('logMediaError', () => {
    it('should log media error with media type and URL', () => {
      const logMediaErrorSpy = jest.spyOn(errorMonitoring, 'logMediaError');
      const error = new Error('Media error');

      logMediaError(error, 'image', 'https://example.com/image.jpg', 1024);

      expect(logMediaErrorSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Media error',
          level: 'media',
          mediaType: 'image',
          mediaUrl: 'https://example.com/image.jpg',
          fileSize: 1024,
        })
      );

      logMediaErrorSpy.mockRestore();
    });
  });

  describe('errorMonitoring', () => {
    it('should store errors locally', () => {
      const mockSetItem = jest.fn();
      const mockGetItem = jest.fn().mockReturnValue('[]');
      
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: mockGetItem,
          setItem: mockSetItem,
          removeItem: jest.fn(),
        },
        writable: true,
      });

      errorMonitoring.logError({
        message: 'Test error',
        timestamp: new Date().toISOString(),
        url: 'http://localhost',
        userAgent: 'test',
        level: 'component',
      });

      expect(mockSetItem).toHaveBeenCalledWith(
        'gallery_errors',
        expect.stringContaining('Test error')
      );
    });

    it('should clear stored errors', () => {
      const mockRemoveItem = jest.fn();
      
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: jest.fn(),
          setItem: jest.fn(),
          removeItem: mockRemoveItem,
        },
        writable: true,
      });

      errorMonitoring.clearStoredErrors();

      expect(mockRemoveItem).toHaveBeenCalledWith('gallery_errors');
    });

    it('should get stored errors', () => {
      const mockErrors = [{ message: 'Test error', level: 'component' }];
      const mockGetItem = jest.fn().mockReturnValue(JSON.stringify(mockErrors));
      
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: mockGetItem,
          setItem: jest.fn(),
          removeItem: jest.fn(),
        },
        writable: true,
      });

      const errors = errorMonitoring.getStoredErrors();

      expect(errors).toEqual(mockErrors);
      expect(mockGetItem).toHaveBeenCalledWith('gallery_errors');
    });
  });
});