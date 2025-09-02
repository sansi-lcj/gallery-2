# WorkCard Component

The `WorkCard` component displays VR work information in a card format with interactive elements like like, favorite, and share buttons.

## Usage

```tsx
import { WorkCard } from '@/components/cards/work-card';

function WorkGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {works.map((work) => (
        <WorkCard 
          key={work.id} 
          work={work} 
          showAuthor={true}
          priority={false}
        />
      ))}
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `work` | `VRWork` | - | **Required.** The work data to display |
| `showAuthor` | `boolean` | `true` | Whether to show author information |
| `className` | `string` | `''` | Additional CSS classes |
| `priority` | `boolean` | `false` | Whether to prioritize image loading (for above-the-fold cards) |

## Features

### Visual Elements
- **Cover Image**: Displays work cover image with fallback handling
- **Title & Summary**: Work title and description text
- **Metadata**: Area, location, category badges
- **Author Info**: Author name and avatar (when `showAuthor` is true)

### Interactive Elements
- **Like Button**: Toggle like status with optimistic updates
- **Favorite Button**: Add/remove from favorites
- **Share Button**: Open share menu with copy link functionality
- **Hover Effects**: Scale and shadow animations on hover

### Structured Data Indicators
- **Floorplan Icon**: Shows when work has floorplan data
- **Video Icon**: Shows when work has video content
- **Point Cloud Icon**: Shows when work has point cloud data

## Accessibility

- **Semantic HTML**: Uses `<article>` element for proper document structure
- **Alt Text**: Images include descriptive alt text
- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **Screen Reader Support**: Includes appropriate ARIA labels and descriptions
- **Focus Management**: Proper focus indicators and tab order

## Performance

- **Image Optimization**: Uses Next.js Image component with lazy loading
- **Priority Loading**: Supports priority loading for above-the-fold cards
- **Memoization**: Component is memoized to prevent unnecessary re-renders
- **Optimistic Updates**: Like/favorite actions update UI immediately

## Examples

### Basic Usage
```tsx
<WorkCard work={workData} />
```

### Without Author Information
```tsx
<WorkCard work={workData} showAuthor={false} />
```

### With Priority Loading (Above the Fold)
```tsx
<WorkCard work={workData} priority={true} />
```

### With Custom Styling
```tsx
<WorkCard 
  work={workData} 
  className="shadow-lg hover:shadow-xl transition-shadow" 
/>
```

## Styling

The component uses Tailwind CSS classes and supports customization through the `className` prop.

### Default Styles
- Card container with rounded corners and shadow
- Responsive image sizing
- Hover animations and transitions
- Proper spacing and typography

### Customization
```tsx
// Custom shadow and border
<WorkCard 
  work={workData} 
  className="border-2 border-primary shadow-2xl" 
/>

// Custom hover effects
<WorkCard 
  work={workData} 
  className="hover:scale-110 transition-transform duration-300" 
/>
```

## Error Handling

- **Image Loading Errors**: Falls back to placeholder image
- **Missing Data**: Gracefully handles missing work properties
- **Network Errors**: Shows retry options for failed interactions

## Testing

### Unit Tests
```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkCard } from './work-card';

test('displays work information', () => {
  render(<WorkCard work={mockWork} />);
  
  expect(screen.getByText(mockWork.title)).toBeInTheDocument();
  expect(screen.getByText(mockWork.summary)).toBeInTheDocument();
});

test('handles like interaction', async () => {
  render(<WorkCard work={mockWork} />);
  
  const likeButton = screen.getByRole('button', { name: /like/i });
  fireEvent.click(likeButton);
  
  await waitFor(() => {
    expect(likeButton).toHaveClass('liked');
  });
});
```

### Integration Tests
- Test with real work data
- Test interaction with parent components
- Test responsive behavior

## Related Components

- [WorkGrid](../grids/work-grid.md) - Container for multiple work cards
- [AuthorCard](./author-card.md) - Standalone author information card
- [MediaViewer](../media/media-viewer.md) - Detailed media viewing component

## Migration Notes

### v1.0 to v2.0
- `author` prop removed, now uses `work.authorId` to fetch author data
- `onLike` and `onFavorite` callbacks removed, now handled internally
- Added `priority` prop for image loading optimization