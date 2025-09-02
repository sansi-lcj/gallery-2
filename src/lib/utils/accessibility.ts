/**
 * Accessibility Utilities
 * Helper functions for keyboard navigation and screen reader support
 * Requirements: 8.3 - Accessibility features
 */

import { useEffect, useRef } from 'react';

/**
 * Trap focus within a container element
 */
export function useFocusTrap(isActive: boolean) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement?.focus();
          e.preventDefault();
        }
      }
    };

    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Let parent component handle escape
        container.dispatchEvent(new CustomEvent('escape-key'));
      }
    };

    container.addEventListener('keydown', handleTabKey);
    container.addEventListener('keydown', handleEscapeKey);
    
    // Focus first element when trap becomes active
    firstElement?.focus();

    return () => {
      container.removeEventListener('keydown', handleTabKey);
      container.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isActive]);

  return containerRef;
}

/**
 * Announce content changes to screen readers
 */
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.setAttribute('class', 'sr-only');
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Generate accessible IDs for form elements
 */
export function generateAccessibleId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if user prefers reduced motion
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Get appropriate ARIA label for interactive elements
 */
export function getAriaLabel(
  action: string, 
  context?: string, 
  state?: 'active' | 'inactive'
): string {
  let label = action;
  
  if (context) {
    label += ` ${context}`;
  }
  
  if (state) {
    label += state === 'active' ? ' (active)' : ' (inactive)';
  }
  
  return label;
}

/**
 * Keyboard navigation helpers
 */
export const KeyboardNavigation = {
  /**
   * Handle arrow key navigation in a grid
   */
  handleGridNavigation: (
    e: KeyboardEvent, 
    currentIndex: number, 
    totalItems: number, 
    itemsPerRow: number,
    onNavigate: (newIndex: number) => void
  ) => {
    let newIndex = currentIndex;
    
    switch (e.key) {
      case 'ArrowRight':
        newIndex = Math.min(currentIndex + 1, totalItems - 1);
        break;
      case 'ArrowLeft':
        newIndex = Math.max(currentIndex - 1, 0);
        break;
      case 'ArrowDown':
        newIndex = Math.min(currentIndex + itemsPerRow, totalItems - 1);
        break;
      case 'ArrowUp':
        newIndex = Math.max(currentIndex - itemsPerRow, 0);
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = totalItems - 1;
        break;
      default:
        return;
    }
    
    // Always call onNavigate, even if index doesn't change (for consistency)
    e.preventDefault();
    onNavigate(newIndex);
  },

  /**
   * Handle list navigation with arrow keys
   */
  handleListNavigation: (
    e: KeyboardEvent,
    currentIndex: number,
    totalItems: number,
    onNavigate: (newIndex: number) => void
  ) => {
    let newIndex = currentIndex;
    
    switch (e.key) {
      case 'ArrowDown':
        newIndex = Math.min(currentIndex + 1, totalItems - 1);
        break;
      case 'ArrowUp':
        newIndex = Math.max(currentIndex - 1, 0);
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = totalItems - 1;
        break;
      default:
        return;
    }
    
    // Always call onNavigate, even if index doesn't change (for consistency)
    e.preventDefault();
    onNavigate(newIndex);
  }
};

/**
 * Screen reader only text component props
 */
export interface ScreenReaderOnlyProps {
  children: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
}

/**
 * Visually hidden text for screen readers
 * Note: This should be used as a React component, not in utility functions
 */
export function createScreenReaderOnlyElement(text: string, tag: string = 'span'): HTMLElement {
  const element = document.createElement(tag);
  element.className = 'sr-only';
  element.textContent = text;
  return element;
}