import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MediaViewer } from '../media-viewer';
import type { Media } from '@/lib/types/models';

// Mock the lucide-react icons
jest.mock('lucide-react', () => ({
  Play: () => <div data-testid="play-icon" />,
  Image: () => <div data-testid="image-icon" />,
  Map: () => <div data-testid="map-icon" />,
  Layers3: () => <div data-testid="layers3-icon" />,
  AlertCircle: () => <div data-testid="alert-circle-icon" />,
}));

const mockMedia: Media = {
  cover: 'https://example.com/cover.jpg',
  tour3D: 'https://example.com/tour3d',
  images: [
    'https://example.com/image1.jpg',
    'https://example.com/image2.jpg',
  ],
  videos: [
    'https://example.com/video1.mp4',
  ],
  floorplan: [
    'https://example.com/floorplan1.jpg',
  ],
  pointCloudPreview: [
    'https://example.com/pointcloud1.jpg',
  ],
};

describe('MediaViewer', () => {
  it('renders with 3D tour as default tab', () => {
    render(<MediaViewer media={mockMedia} workTitle="Test Work" />);
    
    expect(screen.getByText('3D Tour')).toBeInTheDocument();
    expect(screen.getByTitle('3D Tour - Test Work')).toBeInTheDocument();
  });

  it('shows all available media tabs', () => {
    render(<MediaViewer media={mockMedia} workTitle="Test Work" />);
    
    expect(screen.getByText('3D Tour')).toBeInTheDocument();
    expect(screen.getByText('Images')).toBeInTheDocument();
    expect(screen.getByText('Videos')).toBeInTheDocument();
    expect(screen.getByText('Floor Plans')).toBeInTheDocument();
    expect(screen.getByText('Point Cloud')).toBeInTheDocument();
  });

  it('switches tabs when clicked', () => {
    render(<MediaViewer media={mockMedia} workTitle="Test Work" />);
    
    const imagesTab = screen.getByText('Images');
    fireEvent.click(imagesTab);
    
    expect(screen.getByAltText('Test Work - Image 1')).toBeInTheDocument();
  });

  it('shows empty state when no media is available', () => {
    const emptyMedia: Media = {
      cover: '',
      tour3D: '',
      images: [],
      videos: [],
      floorplan: [],
      pointCloudPreview: [],
    };

    render(<MediaViewer media={emptyMedia} workTitle="Test Work" />);
    
    expect(screen.getByText('No media available for this work')).toBeInTheDocument();
  });

  it('shows image thumbnails when multiple images are available', () => {
    render(<MediaViewer media={mockMedia} workTitle="Test Work" />);
    
    const imagesTab = screen.getByText('Images');
    fireEvent.click(imagesTab);
    
    expect(screen.getByAltText('Thumbnail 1')).toBeInTheDocument();
    expect(screen.getByAltText('Thumbnail 2')).toBeInTheDocument();
  });
});