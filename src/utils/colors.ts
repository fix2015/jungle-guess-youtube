// Brand colors
export const JUNGLE_GREEN = 0x2E7D32;
export const JUNGLE_DARK = 0x1B5E20;
export const JUNGLE_LIGHT = 0x4CAF50;
export const GOLDEN = 0xF9A825;
export const GOLDEN_DARK = 0xF57F17;
export const EARTH_BROWN = 0x5D4037;
export const TROPICAL_ORANGE = 0xFF6F00;
export const SKY_BLUE = 0x29B6F6;
export const SUCCESS_GREEN = 0x66BB6A;
export const ERROR_RED = 0xEF5350;
export const CREAM = 0xFFF8E1;
export const WHITE = 0xFFFFFF;
export const BLACK = 0x000000;

export function hexStr(color: number): string {
  return '#' + color.toString(16).padStart(6, '0');
}
