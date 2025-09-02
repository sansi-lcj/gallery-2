/**
 * Tests for validation schemas
 */

import { validateLeadForm, validateContactForm, validateWorkFilters } from '../validation';

describe('Validation Tests', () => {
  describe('validateLeadForm', () => {
    it('should validate correct lead form data', () => {
      const validData = {
        name: 'John Doe',
        email: 'john@example.com',
        company: 'Example Corp',
        country: 'United States',
        state: 'California',
        category: 'real-estate',
        budgetRange: '25k-50k',
        message: 'I am interested in your VR services for our real estate project.',
      };

      const result = validateLeadForm(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('John Doe');
        expect(result.data.email).toBe('john@example.com');
      }
    });

    it('should reject invalid email', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'invalid-email',
        company: 'Example Corp',
        country: 'United States',
        state: 'California',
        category: 'real-estate',
        budgetRange: '25k-50k',
        message: 'I am interested in your VR services.',
      };

      const result = validateLeadForm(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject short message', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        company: 'Example Corp',
        country: 'United States',
        state: 'California',
        category: 'real-estate',
        budgetRange: '25k-50k',
        message: 'Short',
      };

      const result = validateLeadForm(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('validateContactForm', () => {
    it('should validate correct contact form data', () => {
      const validData = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        subject: 'General Inquiry',
        message: 'I would like to know more about your services.',
      };

      const result = validateContactForm(validData);
      expect(result.success).toBe(true);
    });
  });

  describe('validateWorkFilters', () => {
    it('should validate work filters', () => {
      const validFilters = {
        categories: ['real-estate', 'architecture'],
        countries: ['United States', 'Canada'],
        areaRange: {
          min: 100,
          max: 1000,
          unit: 'm2' as const,
        },
      };

      const result = validateWorkFilters(validFilters);
      expect(result.success).toBe(true);
    });
  });
});