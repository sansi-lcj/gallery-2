/**
 * Unit Conversion Utilities
 * Metric/Imperial unit conversion for area measurements
 * Requirements: 8.2 - Metric/imperial unit conversion
 */

import { type Locale, getRegionConfig } from '@/lib/i18n/config';

export type AreaUnit = 'm2' | 'ft2';

export interface AreaMeasurement {
  value: number;
  unit: AreaUnit;
}

// Conversion constants
const M2_TO_FT2 = 10.7639;
const FT2_TO_M2 = 1 / M2_TO_FT2;

/**
 * Convert area between metric and imperial units
 */
export function convertArea(area: AreaMeasurement, targetUnit: AreaUnit): AreaMeasurement {
  if (area.unit === targetUnit) {
    return area;
  }

  let convertedValue: number;
  
  if (area.unit === 'm2' && targetUnit === 'ft2') {
    convertedValue = area.value * M2_TO_FT2;
  } else if (area.unit === 'ft2' && targetUnit === 'm2') {
    convertedValue = area.value * FT2_TO_M2;
  } else {
    // Fallback - return original if conversion not supported
    return area;
  }

  return {
    value: Math.round(convertedValue),
    unit: targetUnit
  };
}

/**
 * Get preferred area unit for a locale
 */
export function getPreferredAreaUnit(locale: Locale): AreaUnit {
  const config = getRegionConfig(locale);
  return config.areaUnit;
}

/**
 * Format area measurement with proper units and locale formatting
 */
export function formatArea(
  area: AreaMeasurement, 
  locale: Locale,
  options?: {
    preferredUnit?: AreaUnit;
    showUnit?: boolean;
  }
): string {
  const { preferredUnit, showUnit = true } = options || {};
  const config = getRegionConfig(locale);
  
  // Convert to preferred unit if specified, otherwise use locale default
  const targetUnit = preferredUnit || config.areaUnit;
  const convertedArea = convertArea(area, targetUnit);
  
  // Format number according to locale
  const formattedValue = new Intl.NumberFormat(config.numberFormat, {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(convertedArea.value);
  
  if (!showUnit) {
    return formattedValue;
  }
  
  // Get unit symbol
  const unitSymbol = convertedArea.unit === 'm2' ? 'm²' : 'ft²';
  
  return `${formattedValue} ${unitSymbol}`;
}

/**
 * Format date according to locale preferences
 */
export function formatDate(date: string | Date, locale: Locale): string {
  const config = getRegionConfig(locale);
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  return new Intl.DateTimeFormat(config.numberFormat, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(dateObj);
}

/**
 * Format numbers according to locale
 */
export function formatNumber(value: number, locale: Locale): string {
  const config = getRegionConfig(locale);
  
  return new Intl.NumberFormat(config.numberFormat, {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(value);
}

/**
 * Get area range options for a locale
 */
export function getAreaRangeOptions(locale: Locale) {
  const unit = getPreferredAreaUnit(locale);
  
  if (unit === 'ft2') {
    return [
      { label: 'Any Size', min: 0, max: Infinity },
      { label: 'Small (< 1,000 ft²)', min: 0, max: 1000 },
      { label: 'Medium (1,000-5,000 ft²)', min: 1000, max: 5000 },
      { label: 'Large (5,000-10,000 ft²)', min: 5000, max: 10000 },
      { label: 'Extra Large (> 10,000 ft²)', min: 10000, max: Infinity },
    ];
  }
  
  // Default to metric
  return [
    { label: 'Any Size', min: 0, max: Infinity },
    { label: 'Small (< 100 m²)', min: 0, max: 100 },
    { label: 'Medium (100-500 m²)', min: 100, max: 500 },
    { label: 'Large (500-1000 m²)', min: 500, max: 1000 },
    { label: 'Extra Large (> 1000 m²)', min: 1000, max: Infinity },
  ];
}