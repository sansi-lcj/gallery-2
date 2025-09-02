/**
 * Responsive Container Component
 * Responsive design for mobile and tablet devices
 * Requirements: 8.4 - Responsive design for mobile and tablet devices
 */

'use client';

import { cn } from '@/lib/utils';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl',
  full: 'max-w-full'
};

const paddingClasses = {
  none: '',
  sm: 'px-4 sm:px-6',
  md: 'px-4 sm:px-6 lg:px-8',
  lg: 'px-6 sm:px-8 lg:px-12'
};

export function ResponsiveContainer({ 
  children, 
  className,
  size = 'xl',
  padding = 'md'
}: ResponsiveContainerProps) {
  return (
    <div className={cn(
      'mx-auto w-full',
      sizeClasses[size],
      paddingClasses[padding],
      className
    )}>
      {children}
    </div>
  );
}

/**
 * Responsive Grid Component
 * Adaptive grid layout for different screen sizes
 */
interface ResponsiveGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
}

const gapClasses = {
  sm: 'gap-2 sm:gap-3',
  md: 'gap-4 sm:gap-6',
  lg: 'gap-6 sm:gap-8'
};

export function ResponsiveGrid({ 
  children, 
  className,
  cols = { default: 1, sm: 2, md: 3, lg: 4 },
  gap = 'md'
}: ResponsiveGridProps) {
  const gridCols = cn(
    'grid',
    cols.default && `grid-cols-${cols.default}`,
    cols.sm && `sm:grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
    gapClasses[gap]
  );

  return (
    <div className={cn(gridCols, className)}>
      {children}
    </div>
  );
}

/**
 * Mobile Navigation Component
 * Mobile-optimized navigation with hamburger menu
 */
interface MobileNavProps {
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function MobileNav({ isOpen, onToggle, children }: MobileNavProps) {
  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={onToggle}
        className="md:hidden p-2 rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
        aria-expanded={isOpen}
        aria-label="Toggle navigation menu"
      >
        <div className="w-6 h-6 flex flex-col justify-center items-center">
          <span className={cn(
            "block h-0.5 w-6 bg-current transition-all duration-300",
            isOpen ? "rotate-45 translate-y-1" : "-translate-y-1"
          )} />
          <span className={cn(
            "block h-0.5 w-6 bg-current transition-all duration-300",
            isOpen ? "opacity-0" : "opacity-100"
          )} />
          <span className={cn(
            "block h-0.5 w-6 bg-current transition-all duration-300",
            isOpen ? "-rotate-45 -translate-y-1" : "translate-y-1"
          )} />
        </div>
      </button>

      {/* Mobile menu overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 md:hidden"
          onClick={onToggle}
        >
          <div className="fixed inset-y-0 left-0 w-full max-w-sm bg-background border-r shadow-lg">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Menu</h2>
                <button
                  onClick={onToggle}
                  className="p-2 rounded-md hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring"
                  aria-label="Close navigation menu"
                >
                  ×
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-4">
                {children}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Responsive Text Component
 * Text that adapts size based on screen size
 */
interface ResponsiveTextProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  className?: string;
}

const textSizeClasses = {
  xs: 'text-xs sm:text-sm',
  sm: 'text-sm sm:text-base',
  base: 'text-base sm:text-lg',
  lg: 'text-lg sm:text-xl',
  xl: 'text-xl sm:text-2xl',
  '2xl': 'text-2xl sm:text-3xl',
  '3xl': 'text-3xl sm:text-4xl',
  '4xl': 'text-4xl sm:text-5xl'
};

export function ResponsiveText({ 
  children, 
  as: Component = 'p',
  size = 'base',
  className 
}: ResponsiveTextProps) {
  return (
    <Component className={cn(textSizeClasses[size], className)}>
      {children}
    </Component>
  );
}