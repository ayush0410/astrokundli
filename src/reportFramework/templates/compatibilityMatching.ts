import { ReportLayoutConfig } from '../types/report';

export const COMPATIBILITY_MATCHING_TEMPLATE: Partial<ReportLayoutConfig> = {
  layoutId: 'compatibility_matching',
  title: 'Ashtakoot Gun Milan & Kundli Matching',
  headerFooter: {
    showHeader: true,
    showFooter: true,
    headerText: 'AstroKundli AI • Relationship Compatibility',
    footerLeftText: 'Sacred Ashtakoot & Manglik Analysis',
    showPageNumbers: true
  },
  sections: [
    {
      id: 'sec_cover',
      type: 'cover_page',
      title: 'Kundli Matching Report',
      order: 1,
      enabled: true,
      pageBreakAfter: true,
      data: {}
    },
    {
      id: 'sec_scores',
      type: 'compatibility_scores',
      title: 'Ashtakoot 36-Gun Score Breakdown',
      order: 2,
      enabled: true,
      data: {}
    },
    {
      id: 'sec_summary',
      type: 'executive_summary',
      title: 'Bond Pillars & Dynamic Strengths',
      order: 3,
      enabled: true,
      data: {}
    },
    {
      id: 'sec_remedies',
      type: 'remedies_and_solutions',
      title: 'Harmony Remedies & Auspicious Rituals',
      order: 4,
      enabled: true,
      data: {}
    }
  ]
};
