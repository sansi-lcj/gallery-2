/**
 * Unit Tests for Accessibility Utilities
 * Tests for keyboard navigation and screen reader support
 * Requirements: 8.3 - Accessibility features
 */

import { 
  announceToScreenReader,
  generateAccessibleId,
  prefersReducedMotion,
  getAriaLabel,
  KeyboardNavigation
} from '../accessibility';

// Mock DOM methods
Object.defineProperty(document, 'body', {
  value: {
    appendChild: jest.fn(),
    removeChild: jest.fn()
  },
  writable: true
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

describe('Accessibility Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('announceToScreenReader', () => {
    it('should create and append announcement element', () => {
      const message = 'Test announcement';
      announceToScreenReader(message);

      expect(document.body.appendChild).toHaveBeenCalled();
    });

    it('should set correct aria attributes', () => {
      const message = 'Test announcement';
      const priority = 'assertive';
      
      announceToScreenReader(message, priority);

      const mockCall = (document.body.appendChild as jest.Mock).mock.calls[0][0];
      expect(mockCall.getAttribute('aria-live')).toBe(priority);
      expect(mockCall.getAttribute('aria-atomic')).toBe('true');
      expect(mockCall.textContent).toBe(message);
    });
  });

  describe('generateAccessibleId', () => {
    it('should generate unique IDs with prefix', () => {
      const id1 = generateAccessibleId('test');
      const id2 = generateAccessibleId('test');

      expect(id1).toMatch(/^test-/);
      expect(id2).toMatch(/^test-/);
      expect(id1).not.toBe(id2);
    });
  });

  describe('prefersReducedMotion', () => {
    it('should return false when matchMedia is not supported', () => {
      // Test in environment without matchMedia
      const originalMatchMedia = window.matchMedia;
      delete (window as any).matchMedia;

      expect(prefersReducedMotion()).toBe(false);

      window.matchMedia = originalMatchMedia;
    });

    it('should return matchMedia result', () => {
      (window.matchMedia as jest.Mock).mockReturnValue({ matches: true });

      expect(prefersReducedMotion()).toBe(true);
    });
  });

  describe('getAriaLabel', () => {
    it('should create basic aria label', () => {
      const result = getAriaLabel('Click');
      expect(result).toBe('Click');
    });

    it('should include context in aria label', () => {
      const result = getAriaLabel('Click', 'button');
      expect(result).toBe('Click button');
    });

    it('should include state in aria label', () => {
      const result = getAriaLabel('Toggle', 'menu', 'active');
      expect(result).toBe('Toggle menu (active)');
    });
  });

  describe('KeyboardNavigation', () => {
    describe('handleGridNavigation', () => {
      const mockNavigate = jest.fn();

      beforeEach(() => {
        mockNavigate.mockClear();
      });

      it('should handle right arrow navigation', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
        
        KeyboardNavigation.handleGridNavigation(
          event, 
          0, // current index
          10, // total items
          3, // items per row
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(1);
      });

      it('should handle down arrow navigation', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
        
        KeyboardNavigation.handleGridNavigation(
          event, 
          0, // current index
          10, // total items
          3, // items per row
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(3);
      });

      it('should handle home key navigation', () => {
        const event = new KeyboardEvent('keydown', { key: 'Home' });
        
        KeyboardNavigation.handleGridNavigation(
          event, 
          5, // current index
          10, // total items
          3, // items per row
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(0);
      });

      it('should handle end key navigation', () => {
        const event = new KeyboardEvent('keydown', { key: 'End' });
        
        KeyboardNavigation.handleGridNavigation(
          event, 
          5, // current index
          10, // total items
          3, // items per row
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(9);
      });

      it('should not navigate beyond boundaries', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
        
        KeyboardNavigation.handleGridNavigation(
          event, 
          9, // current index (last item)
          10, // total items
          3, // items per row
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(9); // Should stay at last item
      });
    });

    describe('handleListNavigation', () => {
      const mockNavigate = jest.fn();

      beforeEach(() => {
        mockNavigate.mockClear();
      });

      it('should handle down arrow navigation', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
        
        KeyboardNavigation.handleListNavigation(
          event, 
          0, // current index
          5, // total items
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(1);
      });

      it('should handle up arrow navigation', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
        
        KeyboardNavigation.handleListNavigation(
          event, 
          2, // current index
          5, // total items
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(1);
      });

      it('should not navigate beyond boundaries', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
        
        KeyboardNavigation.handleListNavigation(
          event, 
          0, // current index (first item)
          5, // total items
          mockNavigate
        );

        expect(mockNavigate).toHaveBeenCalledWith(0); // Should stay at first item
      });
    });
  });
});