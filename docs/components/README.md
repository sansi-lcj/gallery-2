# Component Documentation

This directory contains documentation for all Gallery 2.0 components, organized by category.

## Component Categories

### Cards
- [WorkCard](./cards/work-card.md) - Display VR work information with interactions
- [AuthorCard](./cards/author-card.md) - Display author profile information

### Forms
- [ContactForm](./forms/contact-form.md) - Contact form for lead generation
- [SearchBar](./forms/search-bar.md) - Search input with autocomplete

### Layout
- [Homepage](./layout/homepage.md) - Main homepage layout component
- [HeroBanner](./layout/hero-banner.md) - Hero banner carousel
- [CategorySection](./layout/category-section.md) - Category content sections
- [StickyFilterBar](./layout/sticky-filter-bar.md) - Floating filter interface

### Navigation
- [Breadcrumb](./navigation/breadcrumb.md) - Breadcrumb navigation component

### Pages
- [CategoryPage](./pages/category-page.md) - Category listing page
- [WorkDiscovery](./pages/work-discovery.md) - Work discovery interface

### Providers
- [ErrorProvider](./providers/error-provider.md) - Error handling context
- [QueryProvider](./providers/query-provider.md) - React Query provider

### UI Components
- [Button](./ui/button.md) - Reusable button component
- [Dialog](./ui/dialog.md) - Modal dialog component
- [Select](./ui/select.md) - Select dropdown component
- [LanguageSwitcher](./ui/language-switcher.md) - Language selection component

## Usage Guidelines

### Component Structure
All components follow a consistent structure:
- TypeScript interfaces for props
- Default props where applicable
- Proper accessibility attributes
- Responsive design considerations
- Error boundary integration

### Styling
- Uses Tailwind CSS for styling
- Follows design system tokens
- Supports dark mode (where applicable)
- Mobile-first responsive design

### Testing
- Unit tests for component logic
- Integration tests for user interactions
- Accessibility testing with jest-axe
- Visual regression testing with Chromatic

### Performance
- Lazy loading for heavy components
- Memoization for expensive calculations
- Optimized re-renders with React.memo
- Image optimization with Next.js Image

## Development Guidelines

### Creating New Components

1. **File Structure**
   ```
   src/components/category/component-name.tsx
   src/components/category/__tests__/component-name.test.tsx
   docs/components/category/component-name.md
   ```

2. **Component Template**
   ```tsx
   import React from 'react';
   import { cn } from '@/lib/utils';

   interface ComponentNameProps {
     className?: string;
     children?: React.ReactNode;
   }

   export function ComponentName({ 
     className,
     children,
     ...props 
   }: ComponentNameProps) {
     return (
       <div className={cn('base-styles', className)} {...props}>
         {children}
       </div>
     );
   }
   ```

3. **Documentation Template**
   - Component purpose and use cases
   - Props interface documentation
   - Usage examples
   - Accessibility considerations
   - Performance notes

### Best Practices

1. **Accessibility**
   - Use semantic HTML elements
   - Include ARIA attributes where needed
   - Support keyboard navigation
   - Provide screen reader text

2. **Performance**
   - Use React.memo for pure components
   - Implement proper key props for lists
   - Avoid inline object/function creation
   - Use useCallback/useMemo appropriately

3. **Error Handling**
   - Wrap components in error boundaries
   - Provide fallback UI for errors
   - Handle loading and empty states
   - Validate props with TypeScript

4. **Testing**
   - Test component rendering
   - Test user interactions
   - Test accessibility features
   - Test error scenarios

## Component Dependencies

### External Dependencies
- `@radix-ui/react-*` - Accessible UI primitives
- `lucide-react` - Icon library
- `next-intl` - Internationalization
- `@tanstack/react-query` - Data fetching

### Internal Dependencies
- `@/lib/utils` - Utility functions
- `@/lib/types` - Type definitions
- `@/lib/hooks` - Custom hooks
- `@/components/ui` - Base UI components

## Migration Guide

When updating components:

1. **Breaking Changes**
   - Update component interface
   - Update all usage locations
   - Update tests and documentation
   - Add migration notes

2. **Non-Breaking Changes**
   - Add new optional props
   - Maintain backward compatibility
   - Update documentation
   - Add feature tests

3. **Deprecation Process**
   - Mark old props as deprecated
   - Add console warnings in development
   - Provide migration path
   - Remove after grace period