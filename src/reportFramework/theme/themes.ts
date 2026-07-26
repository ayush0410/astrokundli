import { ReportTheme } from '../types/report';

export const THEME_ROYAL_GOLD: ReportTheme = {
  id: 'royal_gold',
  name: 'Royal Gold & Amber',
  colors: {
    primary: '#92400E',       // Amber 800
    secondary: '#451A03',     // Amber 950
    accent: '#D97706',        // Amber 600
    background: '#FFFFFF',
    cardBackground: '#FFFDF5',
    textPrimary: '#1E293B',    // Slate 800
    textSecondary: '#64748B',  // Slate 500
    border: '#FDE68A',        // Amber 200
    highlight: '#FEF3C7',     // Amber 100
  },
  fontFamilyHeader: "'Cinzel', 'Playfair Display', 'Noto Sans Devanagari', Georgia, serif",
  fontFamilyBody: "'Plus Jakarta Sans', 'Noto Sans Devanagari', -apple-system, sans-serif",
  watermarkText: 'AstroKundli AI • Certified Vedic Analysis',
  borderPattern: 'celestial',
};

export const THEME_CELESTIAL_INDIGO: ReportTheme = {
  id: 'celestial_indigo',
  name: 'Celestial Deep Indigo',
  colors: {
    primary: '#3730A3',       // Indigo 800
    secondary: '#1E1B4B',     // Indigo 950
    accent: '#6366F1',        // Indigo 500
    background: '#FFFFFF',
    cardBackground: '#F8FAFC',
    textPrimary: '#0F172A',    // Slate 900
    textSecondary: '#475569',  // Slate 600
    border: '#C7D2FE',        // Indigo 200
    highlight: '#EEF2FF',     // Indigo 50
  },
  fontFamilyHeader: "'Cinzel', 'Playfair Display', 'Noto Sans Devanagari', Georgia, serif",
  fontFamilyBody: "'Plus Jakarta Sans', 'Noto Sans Devanagari', -apple-system, sans-serif",
  watermarkText: 'AstroKundli AI • Certified Vedic Analysis',
  borderPattern: 'royal',
};

export const THEME_VEDIC_SAFFRON: ReportTheme = {
  id: 'vedic_saffron',
  name: 'Vedic Saffron & Gold',
  colors: {
    primary: '#C2410C',       // Orange 700
    secondary: '#7C2D12',     // Orange 900
    accent: '#EA580C',        // Orange 600
    background: '#FFFFFF',
    cardBackground: '#FFF7ED',
    textPrimary: '#1C1917',    // Stone 900
    textSecondary: '#57534E',  // Stone 600
    border: '#FED7AA',        // Orange 200
    highlight: '#FFEDD5',     // Orange 100
  },
  fontFamilyHeader: "'Cinzel', 'Playfair Display', 'Noto Sans Devanagari', Georgia, serif",
  fontFamilyBody: "'Plus Jakarta Sans', 'Noto Sans Devanagari', -apple-system, sans-serif",
  watermarkText: 'AstroKundli AI • Sacred Vedic Chart',
  borderPattern: 'celestial',
};

export const AVAILABLE_THEMES: Record<string, ReportTheme> = {
  royal_gold: THEME_ROYAL_GOLD,
  celestial_indigo: THEME_CELESTIAL_INDIGO,
  vedic_saffron: THEME_VEDIC_SAFFRON,
};

export function getThemeById(themeId?: string): ReportTheme {
  if (themeId && AVAILABLE_THEMES[themeId]) {
    return AVAILABLE_THEMES[themeId];
  }
  return THEME_ROYAL_GOLD;
}
