/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from '../forms/contact-form';

// Mock next-intl
jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

// Mock Supabase
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: jest.fn().mockResolvedValue({ data: { id: 'lead-1' }, error: null }),
    })),
  },
}), { virtual: true });

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  X: () => <div data-testid="x-icon" />,
  Send: () => <div data-testid="send-icon" />,
  Loader2: () => <div data-testid="loader-icon" />,
}));

describe('ContactForm', () => {
  const mockOnClose = jest.fn();
  const mockOnSuccess = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders form fields correctly', () => {
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/company/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/country/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/message/i)).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/message is required/i)).toBeInTheDocument();
    });
  });

  it('validates email format', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    const emailInput = screen.getByLabelText(/email/i);
    await user.type(emailInput, 'invalid-email');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/invalid email format/i)).toBeInTheDocument();
    });
  });

  it('validates message length', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    const messageInput = screen.getByLabelText(/message/i);
    await user.type(messageInput, 'Short');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/message must be at least/i)).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} onSuccess={mockOnSuccess} />);

    // Fill out form
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/company/i), 'Example Corp');
    await user.selectOptions(screen.getByLabelText(/country/i), 'United States');
    await user.type(screen.getByLabelText(/message/i), 'I am interested in your VR services for our real estate project.');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });

  it('shows loading state during submission', async () => {
    const user = userEvent.setup();
    
    // Mock slow submission
    const mockInsert = jest.fn(() => 
      new Promise(resolve => setTimeout(() => resolve({ data: { id: 'lead-1' }, error: null }), 100))
    );
    require('@/lib/supabase/client').supabase.from.mockReturnValue({ insert: mockInsert });

    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    // Fill out form
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'I am interested in your VR services.');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    // Should show loading state
    expect(screen.getByTestId('loader-icon')).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
  });

  it('handles submission errors', async () => {
    const user = userEvent.setup();
    
    // Mock submission error
    const mockInsert = jest.fn().mockResolvedValue({ 
      data: null, 
      error: { message: 'Database error' } 
    });
    require('@/lib/supabase/client').supabase.from.mockReturnValue({ insert: mockInsert });

    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    // Fill out form
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'I am interested in your VR services.');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/failed to submit/i)).toBeInTheDocument();
    });
  });

  it('closes form when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    const closeButton = screen.getByTestId('x-icon').closest('button');
    if (closeButton) {
      await user.click(closeButton);
    }

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('pre-fills form for directed contact', () => {
    const workData = {
      id: 'work-1',
      title: 'Modern Apartment',
      authorId: 'author-1'
    };

    render(
      <ContactForm 
        isOpen={true} 
        onClose={mockOnClose} 
        type="directed"
        workId={workData.id}
        authorId={workData.authorId}
      />
    );

    // Should have hidden fields for work and author
    expect(screen.getByDisplayValue(workData.id)).toBeInTheDocument();
    expect(screen.getByDisplayValue(workData.authorId)).toBeInTheDocument();
  });

  it('shows privacy policy checkbox', () => {
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    expect(screen.getByLabelText(/privacy policy/i)).toBeInTheDocument();
  });

  it('requires privacy policy acceptance', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    // Fill out form but don't check privacy policy
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'I am interested in your VR services.');

    const submitButton = screen.getByRole('button', { name: /submit/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/privacy policy/i)).toBeInTheDocument();
    });
  });

  it('handles budget range selection', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    const budgetSelect = screen.getByLabelText(/budget/i);
    await user.selectOptions(budgetSelect, '25k-50k');

    expect(screen.getByDisplayValue('25k-50k')).toBeInTheDocument();
  });

  it('handles category selection', async () => {
    const user = userEvent.setup();
    render(<ContactForm isOpen={true} onClose={mockOnClose} />);

    const categorySelect = screen.getByLabelText(/category/i);
    await user.selectOptions(categorySelect, 'real-estate');

    expect(screen.getByDisplayValue('real-estate')).toBeInTheDocument();
  });

  it('does not render when isOpen is false', () => {
    render(<ContactForm isOpen={false} onClose={mockOnClose} />);

    expect(screen.queryByLabelText(/name/i)).not.toBeInTheDocument();
  });
});