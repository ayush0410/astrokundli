import { ReportLayoutConfig } from '../types/report';

export const YEARLY_FORECAST_TEMPLATE: Partial<ReportLayoutConfig> = {
  layoutId: 'yearly_forecast',
  title: 'Annual Transit & Dasha Forecast',
  headerFooter: {
    showHeader: true,
    showFooter: true,
    headerText: 'AstroKundli AI • Annual Forecast',
    footerLeftText: 'Vedic Transit & Dasha Predictions',
    showPageNumbers: true
  },
  sections: [
    {
      id: 'sec_cover',
      type: 'cover_page',
      title: 'Annual Celestial Forecast',
      order: 1,
      enabled: true,
      pageBreakAfter: true,
      data: {}
    },
    {
      id: 'sec_summary',
      type: 'executive_summary',
      title: 'Year Ahead Highlights',
      order: 2,
      enabled: true,
      data: {}
    },
    {
      id: 'sec_insights',
      type: 'domain_insights',
      title: 'Quarterly & Monthly Guidance',
      order: 3,
      enabled: true,
      data: {}
    },
    {
      id: 'sec_remedies',
      type: 'remedies_and_solutions',
      title: 'Empowerment Remedies for the Year',
      order: 4,
      enabled: true,
      data: {}
    }
  ]
};
