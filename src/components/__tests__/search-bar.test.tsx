/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from '../search/search-bar';

// Mock next-intl
jest.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Search: () => <div data-testid="search-icon" />,
  X: () => <div data-testid="x-icon" />,
  Clock: () => <div data-testid="clock-icon" />,
}));

// Mock Algolia search
jest.mock('@/lib/search/algolia', () => ({
  searchClient: {
    search: jest.fn().mockResolvedValue({
      results: [{
        hits: [
          { objectID: '1', title: 'Modern Apartment', type: 'work' },
          { objectID: '2', title: 'Real Estate', type: 'category' }
        ]
      }]
    })
  }
}), { virtual: true });

describe('SearchBar', () => {
  const mockOnSearch = jest.fn();
  const mockOnSuggestionSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(() => JSON.stringify(['previous search'])),
        setItem: jest.fn(),
        removeItem: jest.fn(),
      },
      writable: true,
    });
  });

  it('renders with default placeholder', () => {
    render(<SearchBar onSearch={mockOnSearch} />);

    expect(screen.getByPlaceholderText('Search works, categories, locations...')).toBeInTheDocument();
  });

  it('renders with custom placeholder', () => {
    render(<SearchBar onSearch={mockOnSearch} placeholder="Custom placeholder" />);

    expect(screen.getByPlaceholderText('Custom placeholder')).toBeInTheDocument();
  });

  it('calls onSearch when form is submitted', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox');
    const form = screen.getByRole('search');

    await user.type(input, 'apartment');
    fireEvent.submit(form);

    expect(mockOnSearch).toHaveBeenCalledWith('apartment');
  });

  it('calls onSearch when search button is clicked', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox');
    const searchButton = screen.getByRole('button', { name: /search/i });

    await user.type(input, 'modern');
    await user.click(searchButton);

    expect(mockOnSearch).toHaveBeenCalledWith('modern');
  });

  it('shows suggestions when typing', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} onSuggestionSelect={mockOnSuggestionSelect} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'mod');

    await waitFor(() => {
      expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
      expect(screen.getByText('Real Estate')).toBeInTheDocument();
    });
  });

  it('handles suggestion selection', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} onSuggestionSelect={mockOnSuggestionSelect} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'mod');

    await waitFor(() => {
      expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Modern Apartment'));

    expect(mockOnSuggestionSelect).toHaveBeenCalledWith({
      objectID: '1',
      title: 'Modern Apartment',
      type: 'work'
    });
  });

  it('shows search history when input is focused and empty', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox');
    await user.click(input);

    await waitFor(() => {
      expect(screen.getByText('previous search')).toBeInTheDocument();
    });
  });

  it('clears input when clear button is clicked', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;
    await user.type(input, 'test query');

    expect(input.value).toBe('test query');

    const clearButton = screen.getByTestId('x-icon').closest('button');
    if (clearButton) {
      await user.click(clearButton);
    }

    expect(input.value).toBe('');
  });

  it('handles keyboard navigation in suggestions', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} onSuggestionSelect={mockOnSuggestionSelect} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'mod');

    await waitFor(() => {
      expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
    });

    // Navigate down with arrow key
    fireEvent.keyDown(input, { key: 'ArrowDown' });

    // Press Enter to select
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mockOnSuggestionSelect).toHaveBeenCalled();
  });

  it('closes suggestions when Escape is pressed', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'mod');

    await waitFor(() => {
      expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
    });

    fireEvent.keyDown(input, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByText('Modern Apartment')).not.toBeInTheDocument();
    });
  });

  it('debounces search requests', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox');
    
    // Type quickly
    await user.type(input, 'a');
    await user.type(input, 'p');
    await user.type(input, 't');

    // Should only make one search request after debounce
    await waitFor(() => {
      expect(require('@/lib/search/algolia').searchClient.search).toHaveBeenCalledTimes(1);
    });
  });

  it('handles search errors gracefully', async () => {
    const user = userEvent.setup();
    
    // Mock search to throw error
    require('@/lib/search/algolia').searchClient.search.mockRejectedValueOnce(new Error('Search failed'));

    render(<SearchBar onSearch={mockOnSearch} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'error');

    // Should not crash and should not show suggestions
    await waitFor(() => {
      expect(screen.queryByText('Modern Apartment')).not.toBeInTheDocument();
    });
  });

  it('applies custom className', () => {
    render(<SearchBar onSearch={mockOnSearch} className="custom-search" />);

    const searchContainer = screen.getByRole('search').parentElement;
    expect(searchContainer).toHaveClass('custom-search');
  });

  it('supports controlled value', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SearchBar onSearch={mockOnSearch} value="initial" />);

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('initial');

    rerender(<SearchBar onSearch={mockOnSearch} value="updated" />);
    expect(input.value).toBe('updated');
  });
});