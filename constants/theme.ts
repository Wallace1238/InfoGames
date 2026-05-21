/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform, useColorScheme } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#120024'
,   tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// ─────────────────────────────────────────────
// GAME THEME — tokens específicos do InfoGame
// ─────────────────────────────────────────────

export const GameColors = {
  dark: {
    bg:             '#05000f',
    surface:        '#0f0020',
    surfaceAlt:     '#160030',
    border:         '#220045',
    borderActive:   '#6d28d9',
    title:          '#ede9fe',
    body:           '#c4b5fd',
    muted:          '#5b3f80',
    accent:         '#7c3aed',
    accentLight:    '#a78bfa',
    accentGlow:     'rgba(124,58,237,0.25)',
    warning:        '#f59e0b',
    gold:           '#fbbf24',
    card:           '#0d001e',
    statusBar:      'light' as const,
    giveawayBg:     '#110024',
    giveawayBorder: '#2d0060',
    free:           '#10b981',
    hype:           '#f43f5e',
    ratingHigh:     '#34d399',
    ratingMid:      '#fbbf24',
    ratingLow:      '#f87171',
    divider:        'rgba(109,40,217,0.2)',
  },
  light: {
    bg:             '#f5f0ff',
    surface:        '#ffffff',
    surfaceAlt:     '#ede9fe',
    border:         '#ddd6fe',
    borderActive:   '#7c3aed',
    title:          '#1e0045',
    body:           '#3b1f6e',
    muted:          '#8b6bb5',
    accent:         '#7c3aed',
    accentLight:    '#9d4edd',
    accentGlow:     'rgba(124,58,237,0.12)',
    warning:        '#d97706',
    gold:           '#b45309',
    card:           '#ffffff',
    statusBar:      'dark' as const,
    giveawayBg:     '#faf5ff',
    giveawayBorder: '#e9d5ff',
    free:           '#059669',
    hype:           '#e11d48',
    ratingHigh:     '#059669',
    ratingMid:      '#d97706',
    ratingLow:      '#dc2626',
    divider:        'rgba(124,58,217,0.15)',
  },
} as const;

export type GameTheme = typeof GameColors.dark | typeof GameColors.light;

/** Hook — retorna os tokens do InfoGame para o tema atual */
export function useGameTheme(): GameTheme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? GameColors.dark : GameColors.light;
}