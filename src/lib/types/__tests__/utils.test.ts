/**
 * Tests for utility functions
 */

import { 
  convertArea, 
  formatArea, 
  formatLocation, 
  generateSlug,
  getLeadStatusDisplay,
  formatMetrics 
} from '../utils';
import { Area, Location, Metrics } from '../models';

describe('Utility Functions Tests', () => {
  describe('convertArea', () => {
    it('should convert m2 to ft2', () => {
      const area: Area = { value: 100, unit: 'm2' };
      const converted = convertArea(area, 'ft2');
      expect(converted.unit).toBe('ft2');
      expect(converted.value).toBeCloseTo(1076.4, 1);
    });

    it('should convert ft2 to m2', () => {
      const area: Area = { value: 1000, unit: 'ft2' };
      const converted = convertArea(area, 'm2');
      expect(converted.unit).toBe('m2');
      expect(converted.value).toBeCloseTo(92.9, 1);
    });

    it('should return same area if units match', () => {
      const area: Area = { value: 100, unit: 'm2' };
      const converted = convertArea(area, 'm2');
      expect(converted).toEqual(area);
    });
  });

  describe('formatArea', () => {
    it('should format area with correct unit', () => {
      const area: Area = { value: 1234.56, unit: 'm2' };
      const formatted = formatArea(area);
      expect(formatted).toContain('1,234.56');
      expect(formatted).toContain('m²');
    });
  });

  describe('formatLocation', () => {
    it('should format location correctly', () => {
      const location: Location = { country: 'United States', state: 'California' };
      const formatted = formatLocation(location);
      expect(formatted).toBe('California, United States');
    });
  });

  describe('generateSlug', () => {
    it('should generate valid slug', () => {
      const title = 'Modern Apartment in New York City!';
      const slug = generateSlug(title);
      expect(slug).toBe('modern-apartment-in-new-york-city');
    });

    it('should handle special characters', () => {
      const title = 'Café & Restaurant @ Downtown';
      const slug = generateSlug(title);
      expect(slug).toBe('caf-restaurant-downtown');
    });
  });

  describe('getLeadStatusDisplay', () => {
    it('should return correct display for submitted status', () => {
      const display = getLeadStatusDisplay('submitted');
      expect(display.label).toBe('New');
      expect(display.color).toBe('blue');
    });

    it('should return correct display for closed status', () => {
      const display = getLeadStatusDisplay('closed');
      expect(display.label).toBe('Closed');
      expect(display.color).toBe('green');
    });
  });

  describe('formatMetrics', () => {
    it('should format large numbers with K suffix', () => {
      const metrics: Metrics = {
        views: 1500,
        likes: 2300,
        favorites: 450,
        hotScore: 85,
      };
      const formatted = formatMetrics(metrics);
      expect(formatted.views).toBe('1.5K');
      expect(formatted.likes).toBe('2.3K');
      expect(formatted.favorites).toBe('450');
    });

    it('should format very large numbers with M suffix', () => {
      const metrics: Metrics = {
        views: 1500000,
        likes: 2300000,
        favorites: 450000,
        hotScore: 95,
      };
      const formatted = formatMetrics(metrics);
      expect(formatted.views).toBe('1.5M');
      expect(formatted.likes).toBe('2.3M');
      expect(formatted.favorites).toBe('450.0K');
    });
  });
});