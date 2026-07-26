import { ReportLayoutConfig } from '../types/report';

export const VEDIC_BLUEPRINT_TEMPLATE: Partial<ReportLayoutConfig> = {
  layoutId: 'vedic_blueprint',
  title: 'Vedic Blueprint & Kundli Horoscope',
  headerFooter: {
    showHeader: true,
    showFooter: true,
    headerText: 'AstroKundli AI • Vedic Blueprint',
    footerLeftText: 'Confidential Vedic Astrological Analysis',
    showPageNumbers: true
  },
  sections: [
    {
      id: 'sec_cover',
      type: 'cover_page',
      title: 'Vedic Horoscope Blueprint',
      order: 1,
      enabled: true,
      pageBreakAfter: true,
      data: {}
    },
    {
      id: 'sec_summary',
      type: 'executive_summary',
      title: 'Executive Cosmic Summary',
      order: 2,
      enabled: true,
      pageBreakBefore: false,
      data: {}
    },
    {
      id: 'sec_chart',
      type: 'birth_chart',
      title: 'Lagna & Navamsha Birth Charts',
      order: 3,
      enabled: true,
      pageBreakBefore: false,
      data: {}
    },
    {
      id: 'sec_planets',
      type: 'planetary_positions',
      title: 'Planetary Positions & Nakshatra Degrees',
      order: 4,
      enabled: true,
      data: {}
    },
    {
      id: 'sec_dasha',
      type: 'dasha_timeline',
      title: 'Vimshottari Dasha Timeline',
      order: 5,
      enabled: true,
      data: {}
    },
    {
      id: 'sec_remedies',
      type: 'remedies_and_solutions',
      title: 'Vedic Remedies & Planetary Corrections',
      order: 6,
      enabled: true,
      data: {}
    }
  ]
};
