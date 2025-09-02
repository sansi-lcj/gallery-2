import React from 'react';
import { render, screen } from '@testing-library/react';
import { MediaViewer, ActionButtons, Recommendations, Comments } from '../index';
import type { VRWork, Author, Media } from '@/lib/types/models';

// Mock external dependencies
jest.mock('@/lib/api/services/hybrid', () => ({
  hybridDataService: {
    getWorksWithAuthors: jest.fn().mockResolvedValue({
      works: [],
      pagination: { page: 1, limit: 8, total: 0, hasMore: false },
    }),
  },
}));

jest.mock('@/components/forms/contact-form', () => ({
  ContactForm: ({ onSuccess }: { onSuccess: () => void }) => (
    <div data-testid="contact-form">
      <button onClick={onSuccess}>Submit</button>
    </div>
  ),
}));

jest.mock('@/components/cards/work-card', () => ({
  WorkCard: ({ work }: { work: VRWork }) => (
    <div data-testid="work-card">{work.title}</div>
  ),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Play: () => <div data-testid="play-icon" />,
  Image: () => <div data-testid="image-icon" />,
  Map: () => <div data-testid="map-icon" />,
  Layers3: () => <div data-testid="layers3-icon" />,
  AlertCircle: () => <div data-testid="alert-circle-icon" />,
  Heart: () => <div data-testid="heart-icon" />,
  Bookmark: () => <div data-testid="bookmark-icon" />,
  Share2: () => <div data-testid="share2-icon" />,
  MessageCircle: () => <div data-testid="message-circle-icon" />,
  Mail: () => <div data-testid="mail-icon" />,
  Copy: () => <div data-testid="copy-icon" />,
  Check: () => <div data-testid="check-icon" />,
  Sparkles: () => <div data-testid="sparkles-icon" />,
  MapPin: () => <div data-testid="map-pin-icon" />,
  Tag: () => <div data-testid="tag-icon" />,
  User: () => <div data-testid="user-icon" />,
  TrendingUp: () => <div data-testid="trending-up-icon" />,
  ChevronLeft: () => <div data-testid="chevron-left-icon" />,
  ChevronRight: () => <div data-testid="chevron-right-icon" />,
  Send: () => <div data-testid="send-icon" />,
  Flag: () => <div data-testid="flag-icon" />,
  ThumbsUp: () => <div data-testid="thumbs-up-icon" />,
  ThumbsDown: () => <div data-testid="thumbs-down-icon" />,
  MoreVertical: () => <div data-testid="more-vertical-icon" />,
  AlertTriangle: () => <div data-testid="alert-triangle-icon" />,
}));

const mockWork: VRWork = {
  id: 'work-1',
  title: 'Test VR Work',
  summary: 'A test VR work for integration testing',
  categories: ['Architecture'],
  tags: ['modern', 'residential'],
  structured: {
    hasFloorplan: true,
    hasVideo: true,
    hasPointCloud: true,
    deviceModel: 'Matterport Pro2',
  },
  location: {
    country: 'United States',
    state: 'California',
  },
  metrics: {
    views: 1000,
    likes: 50,
    favorites: 25,
    hotScore: 85,
  },
  area: {
    value: 2500,
    unit: 'ft2',
  },
  floors: 2,
  shootAt: '2024-01-15T10:00:00Z',
  uploadedAt: '2024-01-16T10:00:00Z',
  authorId: 'author-1',
  media: {
    cover: 'https://example.com/cover.jpg',
    tour3D: 'https://example.com/tour3d',
    images: ['https://example.com/image1.jpg'],
    videos: ['https://example.com/video1.mp4'],
    floorplan: ['https://example.com/floorplan1.jpg'],
    pointCloudPreview: ['https://example.com/pointcloud1.jpg'],
  },
  seo: {
    slug: 'test-vr-work',
    languages: ['en'],
  },
  status: 'published',
  createdAt: '2024-01-16T10:00:00Z',
  updatedAt: '2024-01-16T10:00:00Z',
};

const mockAuthor: Author = {
  id: 'author-1',
  avatar: 'https://example.com/avatar.jpg',
  name: 'John Doe',
  bio: 'Professional VR photographer',
  location: {
    country: 'United States',
    state: 'California',
  },
  site: 'https://johndoe.com',
  social: {
    x: '@johndoe',
    instagram: '@johndoe',
    linkedin: 'johndoe',
  },
  badges: ['Verified', 'Pro'],
  services: ['VR Photography', '3D Scanning'],
  collections: [],
  contactEnabled: true,
  createdAt: '2024-01-01T10:00:00Z',
  updatedAt: '2024-01-01T10:00:00Z',
};

describe('Work Detail Components Integration', () => {
  it('renders MediaViewer component', () => {
    render(<MediaViewer media={mockWork.media} workTitle={mockWork.title} />);
    
    expect(screen.getByText('3D Tour')).toBeInTheDocument();
    expect(screen.getByText('Images')).toBeInTheDocument();
  });

  it('renders ActionButtons component', () => {
    render(<ActionButtons work={mockWork} author={mockAuthor} />);
    
    expect(screen.getByText('50')).toBeInTheDocument(); // Like count
    expect(screen.getByText('25')).toBeInTheDocument(); // Favorite count
    expect(screen.getByText('Share')).toBeInTheDocument();
    expect(screen.getByText('Contact Creator')).toBeInTheDocument();
  });

  it('renders Recommendations component', () => {
    render(<Recommendations currentWork={mockWork} author={mockAuthor} />);
    
    expect(screen.getByText('Recommended for You')).toBeInTheDocument();
  });

  it('renders Comments component', () => {
    render(<Comments workId={mockWork.id} />);
    
    expect(screen.getByText(/Comments/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Share your thoughts about this work...')).toBeInTheDocument();
  });

  it('all components work together without conflicts', () => {
    const { container } = render(
      <div>
        <MediaViewer media={mockWork.media} workTitle={mockWork.title} />
        <ActionButtons work={mockWork} author={mockAuthor} />
        <Recommendations currentWork={mockWork} author={mockAuthor} />
        <Comments workId={mockWork.id} />
      </div>
    );
    
    // Verify all components are rendered
    expect(screen.getByText('3D Tour')).toBeInTheDocument();
    expect(screen.getByText('Share')).toBeInTheDocument();
    expect(screen.getByText('Recommended for You')).toBeInTheDocument();
    expect(screen.getByText(/Comments/)).toBeInTheDocument();
    
    // Verify no duplicate IDs or conflicts
    expect(container.querySelectorAll('[id]')).toHaveLength(2); // comments-section and recommendations container
  });
});