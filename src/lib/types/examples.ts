/**
 * Example usage of Gallery 2.0 types and utilities
 * This file demonstrates how to use the implemented data models and utilities
 */

import {
  VRWork,
  Author,
  Lead,
  validateLeadForm,
  convertArea,
  formatArea,
  generateSlug,
  transformLeadFormData,
  getLeadStatusDisplay,
} from './index';

// Example VRWork data
export const exampleVRWork: VRWork = {
  id: 'work-123',
  title: 'Modern Downtown Apartment',
  summary: 'A stunning 2-bedroom apartment in the heart of downtown with panoramic city views.',
  categories: ['real-estate', 'residential'],
  tags: ['apartment', 'downtown', 'modern', 'city-view'],
  structured: {
    hasFloorplan: true,
    hasVideo: true,
    hasPointCloud: false,
    deviceModel: 'Matterport Pro2',
  },
  location: {
    country: 'United States',
    state: 'California',
  },
  metrics: {
    views: 1250,
    likes: 89,
    favorites: 23,
    hotScore: 85,
  },
  area: {
    value: 120,
    unit: 'm2',
  },
  floors: 1,
  shootAt: '2024-01-15T10:00:00Z',
  uploadedAt: '2024-01-16T14:30:00Z',
  authorId: 'author-456',
  media: {
    cover: 'https://example.com/cover.jpg',
    tour3D: 'https://example.com/tour',
    images: ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
    videos: ['https://example.com/video1.mp4'],
    floorplan: ['https://example.com/floorplan.pdf'],
    pointCloudPreview: [],
  },
  seo: {
    slug: 'modern-downtown-apartment',
    languages: ['en', 'es'],
  },
  status: 'published',
  createdAt: '2024-01-16T14:30:00Z',
  updatedAt: '2024-01-16T14:30:00Z',
};

// Example Author data
export const exampleAuthor: Author = {
  id: 'author-456',
  avatar: 'https://example.com/avatar.jpg',
  name: 'John Smith',
  bio: 'Professional real estate photographer specializing in VR tours and immersive experiences.',
  location: {
    country: 'United States',
    state: 'California',
  },
  site: 'https://johnsmith.photography',
  social: {
    instagram: 'https://instagram.com/johnsmith_photo',
    linkedin: 'https://linkedin.com/in/johnsmith',
  },
  badges: ['verified', 'pro'],
  services: ['VR Tours', '3D Photography', 'Floor Plans'],
  collections: [],
  contactEnabled: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-16T14:30:00Z',
};

// Example usage of validation
export function exampleFormValidation() {
  const formData = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    company: 'Real Estate Corp',
    country: 'United States',
    state: 'New York',
    category: 'real-estate',
    budgetRange: '25k-50k',
    message: 'I am interested in VR tours for our luxury property listings.',
  };

  const validationResult = validateLeadForm(formData);
  
  if (validationResult.success) {
    console.log('Form is valid:', validationResult.data);
    
    // Transform to Lead model
    const leadData = transformLeadFormData(
      validationResult.data,
      'directed',
      'work',
      'work-123',
      'author-456'
    );
    
    console.log('Lead data:', leadData);
  } else {
    console.log('Validation errors:', validationResult.errors.issues);
  }
}

// Example usage of utility functions
export function exampleUtilityUsage() {
  // Area conversion
  const originalArea = { value: 100, unit: 'm2' as const };
  const convertedArea = convertArea(originalArea, 'ft2');
  console.log('Original:', formatArea(originalArea));
  console.log('Converted:', formatArea(convertedArea));

  // Slug generation
  const title = 'Beautiful Apartment in New York City!';
  const slug = generateSlug(title);
  console.log('Generated slug:', slug);

  // Lead status display
  const statusDisplay = getLeadStatusDisplay('submitted');
  console.log('Status display:', statusDisplay);
}

// Example API response handling
export function exampleAPIResponseHandling() {
  // This would typically come from an API call
  const mockAPIResponse = {
    success: true,
    data: exampleVRWork,
  };

  if (mockAPIResponse.success) {
    const work = mockAPIResponse.data;
    console.log('Work title:', work.title);
    console.log('Work area:', formatArea(work.area));
    console.log('Work location:', `${work.location.state}, ${work.location.country}`);
  }
}