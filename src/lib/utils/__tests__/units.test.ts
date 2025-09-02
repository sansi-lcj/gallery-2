/**
 * Unit Tests for Unit Conversion Utilities
 * Tests for metric/imperial conversion and internationalization
 * Requirements: 8.2 - Metric/imperial unit conversion
 */

import { 
  convertArea, 
  formatArea, 
  formatDate, 
  formatNumber,
  getPreferredAreaUnit,
  getAreaRangeOptions
} from '../units';
import { type Locale } from '@/lib/i18n/config';

describe('Unit Conversion Utilities', () => {
  describe('convertArea', () => {
    it('should convert square meters to square feet', () => {
      const area = { value: 100, unit: 'm2' as const };
      const result = convertArea(area, 'ft2');
      
      expect(result.unit).toBe('ft2');
      expect(result.value).toBeCloseTo(1076, 0); // 100 m² ≈ 1076 ft²
    });

    it('should convert square feet to square meters', () => {
      const area = { value: 1000, unit: 'ft2' as const };
      const result = convertArea(area, 'm2');
      
      expect(result.unit).toBe('m2');
      expect(result.value).toBeCloseTo(93, 0); // 1000 ft² ≈ 93 m²
    });

    it('should return same area if units match', () => {
      const area = { value: 100, unit: 'm2' as const };
      const result = convertArea(area, 'm2');
      
      expect(result).toEqual(area);
    });
  });

  describe('getPreferredAreaUnit', () => {
    it('should return ft2 for US locale', () => {
      expect(getPreferredAreaUnit('en')).toBe('ft2');
    });

    it('should return m2 for metric locales', () => {
      expect(getPreferredAreaUnit('zh')).toBe('m2');
      expect(getPreferredAreaUnit('de')).toBe('m2');
      expect(getPreferredAreaUnit('fr')).toBe('m2');
    });
  });

  describe('formatArea', () => {
    it('should format area with proper locale formatting', () => {
      const area = { value: 1234, unit: 'm2' as const };
      
      const enFormat = formatArea(area, 'en');
      expect(enFormat).toMatch(/ft²/); // Should convert to ft² for English
      
      const zhFormat = formatArea(area, 'zh');
      expect(zhFormat).toMatch(/m²/); // Should stay m² for Chinese
    });

    it('should respect preferred unit option', () => {
      const area = { value: 100, unit: 'm2' as const };
      
      const result = formatArea(area, 'en', { preferredUnit: 'm2' });
      expect(result).toMatch(/m²/);
    });

    it('should format without unit when showUnit is false', () => {
      const area = { value: 100, unit: 'm2' as const };
      
      const result = formatArea(area, 'en', { showUnit: false });
      expect(result).not.toMatch(/m²|ft²/);
    });
  });

  describe('formatDate', () => {
    it('should format dates according to locale', () => {
      const date = '2024-03-15';
      
      const enFormat = formatDate(date, 'en');
      const zhFormat = formatDate(date, 'zh');
      
      expect(enFormat).toBeTruthy();
      expect(zhFormat).toBeTruthy();
      expect(enFormat).not.toBe(zhFormat);
    });
  });

  describe('formatNumber', () => {
    it('should format numbers according to locale', () => {
      const number = 12345;
      
      const enFormat = formatNumber(number, 'en');
      const deFormat = formatNumber(number, 'de');
      
      expect(enFormat).toBe('12,345');
      expect(deFormat).toBe('12.345');
    });
  });

  describe('getAreaRangeOptions', () => {
    it('should return imperial ranges for US locale', () => {
      const ranges = getAreaRangeOptions('en');
      
      expect(ranges[1].label).toMatch(/ft²/);
      expect(ranges[1].max).toBe(1000); // 1,000 ft²
    });

    it('should return metric ranges for other locales', () => {
      const ranges = getAreaRangeOptions('zh');
      
      expect(ranges[1].label).toMatch(/m²/);
      expect(ranges[1].max).toBe(100); // 100 m²
    });
  });
});