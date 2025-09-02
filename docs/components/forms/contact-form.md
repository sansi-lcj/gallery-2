# ContactForm Component

The `ContactForm` component provides a comprehensive contact form for lead generation, supporting both global and directed contact scenarios.

## Usage

```tsx
import { ContactForm } from '@/components/forms/contact-form';

function ContactModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <ContactForm
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      onSuccess={(leadId) => {
        console.log('Lead submitted:', leadId);
        setIsOpen(false);
      }}
    />
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isOpen` | `boolean` | - | **Required.** Whether the form modal is open |
| `onClose` | `() => void` | - | **Required.** Callback when form is closed |
| `onSuccess` | `(leadId: string) => void` | - | Callback when form is successfully submitted |
| `type` | `'global' \| 'directed'` | `'global'` | Type of contact form |
| `workId` | `string` | - | Work ID for directed contact (required if type is 'directed') |
| `authorId` | `string` | - | Author ID for directed contact (required if type is 'directed') |
| `className` | `string` | `''` | Additional CSS classes for the modal |

## Form Fields

### Required Fields
- **Name**: User's full name
- **Email**: Valid email address
- **Message**: Detailed message (minimum 20 characters)
- **Privacy Policy**: Acceptance checkbox

### Optional Fields
- **Company**: Company or organization name
- **Country**: Country selection from predefined list
- **State/Province**: State or province (shown based on country)
- **Category**: Project category (real-estate, architecture, retail, etc.)
- **Budget Range**: Expected budget range for the project

## Features

### Form Types

#### Global Contact Form
- General inquiries and questions
- No pre-filled work or author information
- Broader category and budget options

#### Directed Contact Form
- Specific to a work or author
- Pre-fills work and author IDs as hidden fields
- Context-aware messaging and categories

### Validation
- **Real-time Validation**: Field validation on blur and change
- **Form-level Validation**: Complete form validation on submit
- **Custom Error Messages**: Localized error messages
- **Required Field Indicators**: Visual indicators for required fields

### Submission Handling
- **Loading States**: Shows spinner during submission
- **Success Feedback**: Success message and callback
- **Error Handling**: Displays submission errors with retry option
- **Optimistic Updates**: Immediate UI feedback

## Accessibility

- **Form Labels**: Proper labels for all form fields
- **Error Announcements**: Screen reader announcements for errors
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus handling in modal
- **ARIA Attributes**: Appropriate ARIA labels and descriptions

## Validation Rules

### Name
- Required field
- Minimum 2 characters
- Maximum 100 characters

### Email
- Required field
- Valid email format
- Maximum 255 characters

### Message
- Required field
- Minimum 20 characters
- Maximum 2000 characters

### Privacy Policy
- Required acceptance
- Must be checked to submit

## Examples

### Global Contact Form
```tsx
<ContactForm
  isOpen={showGlobalForm}
  onClose={() => setShowGlobalForm(false)}
  onSuccess={(leadId) => {
    toast.success('Thank you for your inquiry!');
    setShowGlobalForm(false);
  }}
/>
```

### Directed Contact Form
```tsx
<ContactForm
  isOpen={showDirectedForm}
  onClose={() => setShowDirectedForm(false)}
  type="directed"
  workId="work-123"
  authorId="author-456"
  onSuccess={(leadId) => {
    toast.success('Your message has been sent to the author!');
    setShowDirectedForm(false);
  }}
/>
```

### With Custom Styling
```tsx
<ContactForm
  isOpen={isOpen}
  onClose={onClose}
  className="max-w-2xl"
  onSuccess={handleSuccess}
/>
```

## Styling

### Modal Styling
- Responsive modal with backdrop
- Smooth open/close animations
- Mobile-friendly design
- Proper z-index layering

### Form Styling
- Clean, modern form design
- Consistent field spacing
- Error state styling
- Loading state indicators

### Customization
```tsx
// Custom modal size
<ContactForm className="max-w-4xl" />

// Custom form styling
<ContactForm className="bg-gray-50 border-2 border-primary" />
```

## Error Handling

### Validation Errors
- Field-level error messages
- Form-level error summary
- Real-time validation feedback
- Accessible error announcements

### Submission Errors
- Network error handling
- Server error display
- Retry functionality
- Graceful degradation

## Testing

### Unit Tests
```tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from './contact-form';

test('validates required fields', async () => {
  const user = userEvent.setup();
  render(<ContactForm isOpen={true} onClose={jest.fn()} />);

  const submitButton = screen.getByRole('button', { name: /submit/i });
  await user.click(submitButton);

  expect(screen.getByText(/name is required/i)).toBeInTheDocument();
  expect(screen.getByText(/email is required/i)).toBeInTheDocument();
});

test('submits form with valid data', async () => {
  const user = userEvent.setup();
  const onSuccess = jest.fn();
  
  render(<ContactForm isOpen={true} onClose={jest.fn()} onSuccess={onSuccess} />);

  await user.type(screen.getByLabelText(/name/i), 'John Doe');
  await user.type(screen.getByLabelText(/email/i), 'john@example.com');
  await user.type(screen.getByLabelText(/message/i), 'I am interested in your services.');
  await user.click(screen.getByLabelText(/privacy policy/i));

  await user.click(screen.getByRole('button', { name: /submit/i }));

  await waitFor(() => {
    expect(onSuccess).toHaveBeenCalled();
  });
});
```

### Integration Tests
- Test with real API endpoints
- Test form submission flow
- Test error scenarios
- Test accessibility features

## Performance

- **Form Optimization**: Debounced validation
- **Bundle Size**: Lazy-loaded modal component
- **Memory Management**: Proper cleanup on unmount
- **Caching**: Form state persistence during session

## Internationalization

The component supports multiple languages through `next-intl`:

```tsx
// Form labels and messages are automatically translated
const t = useTranslations('forms.contact');

// Error messages
const tErrors = useTranslations('forms.validation');
```

## Related Components

- [SearchBar](./search-bar.md) - Search input component
- [Dialog](../ui/dialog.md) - Base modal component
- [Button](../ui/button.md) - Form buttons
- [Select](../ui/select.md) - Dropdown selections

## Migration Notes

### v1.0 to v2.0
- Added `type` prop for global vs directed forms
- Removed `initialData` prop, now uses `workId` and `authorId`
- Updated validation schema with new field requirements
- Added privacy policy acceptance requirement