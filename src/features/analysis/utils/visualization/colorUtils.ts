import { interpolateRgb } from 'd3-interpolate';
import { ScaleLinear, scaleLinear } from 'd3-scale';

export interface ColorRange {
  min: string;
  max: string;
}

export const defaultColorRange: ColorRange = {
  min: '#e8f5e9',
  max: '#2e7d32',
};

export const createColorScale = (
  domain: [number, number],
  range: ColorRange = defaultColorRange
): ScaleLinear<string, string> => {
  return scaleLinear<string>()
    .domain(domain)
    .range([range.min, range.max])
    .interpolate(interpolateRgb.gamma(2.2));
};

export const getContrastColor = (backgroundColor: string): string => {
  // Convert hex to RGB
  const hex = backgroundColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.5 ? '#000000' : '#ffffff';
};

export const getAccessibleColor = (
  value: number,
  domain: [number, number],
  range: ColorRange = defaultColorRange
): { backgroundColor: string; textColor: string } => {
  const colorScale = createColorScale(domain, range);
  const backgroundColor = colorScale(value);
  const textColor = getContrastColor(backgroundColor);

  return { backgroundColor, textColor };
};
