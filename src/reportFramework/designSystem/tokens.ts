/**
 * Premium Astrology Report Design System Tokens
 * Engineered specifically for HTML -> Puppeteer PDF Rendering
 */

export const DESIGN_TOKENS = {
  colors: {
    // Primary Royal Palette
    amber: {
      50: '#FFFBEB',
      100: '#FEF3C7',
      200: '#FDE68A',
      300: '#FCD34D',
      400: '#FBBF24',
      500: '#F59E0B',
      600: '#D97706',
      700: '#B45309',
      800: '#92400E',
      900: '#78350F',
      950: '#451A03',
    },
    saffron: {
      50: '#FFF7ED',
      100: '#FFEDD5',
      500: '#F97316',
      700: '#C2410C',
      900: '#7C2D12',
    },
    indigo: {
      50: '#EEF2FF',
      100: '#E0E7FF',
      500: '#6366F1',
      700: '#4338CA',
      900: '#312E81',
      950: '#1E1B4B',
    },
    emerald: {
      50: '#ECFDF5',
      100: '#D1FAE5',
      500: '#10B981',
      700: '#047857',
      900: '#064E3B',
    },
    rose: {
      50: '#FFF1F2',
      100: '#FFE4E6',
      500: '#F43F5E',
      700: '#BE123C',
      900: '#881337',
    },
    slate: {
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
      950: '#020617',
    }
  },

  typography: {
    fontFamilies: {
      heading: "'Cinzel', 'Playfair Display', 'Noto Sans Devanagari', Georgia, serif",
      body: "'Plus Jakarta Sans', 'Noto Sans Devanagari', -apple-system, sans-serif",
      mono: "'JetBrains Mono', 'Fira Code', monospace"
    },
    fontSize: {
      footer: '11px',
      caption: '12px',
      badge: '12px',
      table: '12px',
      list: '13px',
      body: '13px',
      cardTitle: '15px',
      sectionTitle: '17px',
      pageTitle: '22px',
      score: '22px',
      coverTitle: '32px',
      xs: '11px',
      sm: '12px',
      base: '13px',
      md: '14px',
      lg: '15px',
      xl: '17px',
      '2xl': '22px',
      '3xl': '32px',
      '4xl': '36px'
    },
    fontWeight: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800'
    },
    lineHeight: {
      tight: '1.2',
      normal: '1.4',
      relaxed: '1.5'
    }
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '18px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px'
  },

  pageDimensions: {
    paperSize: 'A4',
    width: '210mm',
    height: '297mm',
    marginTop: '12mm',
    marginBottom: '26mm',
    marginLeft: '14mm',
    marginRight: '14mm'
  }
};
