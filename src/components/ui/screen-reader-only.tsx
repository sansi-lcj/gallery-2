/**
 * Screen Reader Only Component
 * Visually hidden text for screen readers
 * Requirements: 8.3 - Accessibility features (screen reader support)
 */

import React from 'react';

interface ScreenReaderOnlyProps {
  children: React.ReactNode;
  as?: keyof JSX.IntrinsicElements;
}

export function ScreenReaderOnly({ children, as: Component = 'span' }: ScreenReaderOnlyProps) {
  return (
    <Component className="sr-only">
      {children}
    </Component>
  );
}