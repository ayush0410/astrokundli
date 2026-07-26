/**
 * Master CSS Generator for Astrology Report Design System
 * Formatted specifically for Puppeteer A4 PDF Export & Web Canvas
 */

import { DESIGN_TOKENS } from './tokens';

export function generateDesignSystemCss(): string {
  const { colors, typography, spacing, pageDimensions } = DESIGN_TOKENS;

  return `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');

    /* CSS Reset for PDF Generation */
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    @page {
      size: ${pageDimensions.paperSize} portrait;
      margin: 0;
    }

    body {
      background-color: ${colors.amber[50]};
      color: ${colors.slate[800]};
      font-family: ${typography.fontFamilies.body};
      font-size: ${typography.fontSize.base};
      font-weight: 400;
      line-height: ${typography.lineHeight.normal};
      -webkit-font-smoothing: antialiased;
    }

    /* Page Canvas Structure */
    .report-paper {
      width: ${pageDimensions.width};
      height: ${pageDimensions.height};
      max-height: ${pageDimensions.height};
      margin: 0 auto;
      background: #FFFFFF;
      position: relative;
      padding: 10mm 12mm 16mm 12mm;
      box-sizing: border-box;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
      page-break-after: always;
      break-after: page;
      overflow: hidden;
    }

    .report-paper:last-child {
      page-break-after: avoid;
      break-after: avoid;
    }

    /* Page Breaks & Margins */
    .page-break-before {
      page-break-before: always !important;
      break-before: page !important;
    }

    .page-break-after {
      page-break-after: always !important;
      break-after: page !important;
    }

    .avoid-break,
    .astrology-card,
    .astrology-card-white,
    .section-card,
    .callout-box,
    .warning-box,
    .success-box,
    .bullet-card,
    .report-table,
    table,
    tr,
    svg,
    .chart-container {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }

    h1, h2, h3, h4, h5, h6, .heading-1, .heading-2, .heading-3, .section-title {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    /* Typography Hierarchy */
    h1, .heading-1 {
      font-family: ${typography.fontFamilies.heading};
      font-size: ${typography.fontSize.coverTitle};
      font-weight: ${typography.fontWeight.semibold};
      color: ${colors.amber[950]};
      line-height: 1.2;
      letter-spacing: -0.01em;
    }

    h2, .heading-2, .page-title {
      font-family: ${typography.fontFamilies.heading};
      font-size: ${typography.fontSize.pageTitle};
      font-weight: ${typography.fontWeight.semibold};
      color: ${colors.amber[900]};
      line-height: 1.25;
      margin-bottom: ${spacing.xs};
    }

    h3, .heading-3, .section-title {
      font-family: ${typography.fontFamilies.heading};
      font-size: ${typography.fontSize.sectionTitle};
      font-weight: ${typography.fontWeight.semibold};
      color: ${colors.amber[900]};
      line-height: 1.25;
      margin-bottom: ${spacing.xs};
    }

    h4, .card-title {
      font-family: ${typography.fontFamilies.heading};
      font-size: ${typography.fontSize.cardTitle};
      font-weight: ${typography.fontWeight.semibold};
      color: ${colors.amber[900]};
      line-height: 1.25;
      margin-bottom: ${spacing.xs};
    }

    p, .body-text {
      font-size: ${typography.fontSize.body};
      font-weight: 400;
      color: ${colors.slate[800]};
      line-height: 1.35;
      margin-bottom: ${spacing.xs};
    }

    ul, ol {
      font-size: ${typography.fontSize.list};
      font-weight: 400;
      line-height: 1.35;
      color: ${colors.slate[800]};
    }

    li {
      margin-bottom: 2px;
      font-weight: 400;
    }

    .caption-text, .badge-text {
      font-size: ${typography.fontSize.caption};
      color: ${colors.slate[600]};
      line-height: 1.3;
    }

    .large-score {
      font-family: ${typography.fontFamilies.heading};
      font-size: ${typography.fontSize.score};
      font-weight: ${typography.fontWeight.bold};
      line-height: 1.1;
    }

    /* Table Styling */
    table, .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: ${typography.fontSize.table};
      margin-bottom: ${spacing.xs};
    }

    th {
      font-family: ${typography.fontFamilies.heading};
      font-size: ${typography.fontSize.table};
      font-weight: ${typography.fontWeight.bold};
      color: ${colors.amber[900]};
      background-color: #FFFDF5;
      padding: 5px 8px;
      border: 1px solid ${colors.slate[300]};
      text-align: left;
    }

    td {
      font-size: ${typography.fontSize.table};
      font-weight: 400;
      color: ${colors.slate[800]};
      padding: 5px 8px;
      border: 1px solid ${colors.slate[300]};
      line-height: 1.3;
    }

    .text-mono {
      font-family: ${typography.fontFamilies.mono};
    }

    /* Running Page Header & Footer */
    .page-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 4px;
      border-bottom: 1.5px solid ${colors.amber[200]};
      margin-bottom: 8px;
      font-size: ${typography.fontSize.footer};
      color: ${colors.slate[600]};
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
    }

    .page-header-bar .brand-name {
      font-family: ${typography.fontFamilies.heading};
      font-weight: ${typography.fontWeight.bold};
      color: ${colors.amber[800]};
      font-size: ${typography.fontSize.caption};
    }

    .page-footer-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 14mm;
      padding: 2mm 12mm 4mm 12mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px dashed ${colors.amber[300]};
      font-size: ${typography.fontSize.footer};
      color: ${colors.slate[600]};
      background-color: #FFFFFF;
      z-index: 500;
      box-sizing: border-box;
      font-weight: 600;
    }

    .page-footer-bar::before {
      content: '';
      position: absolute;
      top: -8px;
      left: 0;
      right: 0;
      height: 8px;
      background: linear-gradient(to bottom, rgba(255, 255, 255, 0), rgba(255, 255, 255, 1));
      pointer-events: none;
    }

    /* Section Separator Divider */
    .section-separator {
      display: flex;
      align-items: center;
      gap: ${spacing.sm};
      margin: ${spacing.md} 0 ${spacing.sm} 0;
    }

    .section-separator::before,
    .section-separator::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, ${colors.amber[300]}, transparent);
    }

    .section-separator-icon {
      font-size: ${typography.fontSize.lg};
      color: ${colors.amber[600]};
    }

    /* Card Components */
    .astrology-card {
      background-color: ${colors.amber[50]};
      border: 1px solid ${colors.amber[200]};
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 8px;
      position: relative;
    }

    .astrology-card-white {
      background-color: #FFFFFF;
      border: 1px solid ${colors.slate[200]};
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
    }

    /* Callout Boxes */
    .callout-box {
      background-color: ${colors.indigo[50]};
      border-left: 4px solid ${colors.indigo[500]};
      border-radius: 0 8px 8px 0;
      padding: 8px 12px;
      margin-bottom: 8px;
      font-size: ${typography.fontSize.base};
      color: ${colors.indigo[950]};
    }

    /* Warning Box */
    .warning-box {
      background-color: ${colors.saffron[50]};
      border: 1px solid ${colors.saffron[100]};
      border-left: 4px solid ${colors.saffron[500]};
      border-radius: 0 8px 8px 0;
      padding: 8px 12px;
      margin-bottom: 8px;
      color: ${colors.saffron[900]};
      font-size: ${typography.fontSize.base};
    }

    /* Success Box */
    .success-box {
      background-color: ${colors.emerald[50]};
      border: 1px solid ${colors.emerald[100]};
      border-left: 4px solid ${colors.emerald[500]};
      border-radius: 0 8px 8px 0;
      padding: 8px 12px;
      margin-bottom: 8px;
      color: ${colors.emerald[900]};
      font-size: ${typography.fontSize.base};
    }

    /* Progress Bar */
    .progress-bar-container {
      width: 100%;
      background-color: ${colors.slate[100]};
      border-radius: 9999px;
      height: 6px;
      overflow: hidden;
      margin: ${spacing.xs} 0;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, ${colors.amber[500]}, ${colors.amber[700]});
      border-radius: 9999px;
    }

    /* Print & Responsive Rules */
    @media print {
      @page {
        size: ${pageDimensions.paperSize} portrait;
        margin: 0;
      }
      body {
        background: #FFFFFF !important;
        margin: 0 !important;
        padding: 0 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .report-paper {
        box-shadow: none !important;
        width: 210mm !important;
        height: 297mm !important;
        max-height: 297mm !important;
        padding: 10mm 12mm 16mm 12mm !important;
        margin: 0 auto !important;
        position: relative !important;
        box-sizing: border-box !important;
        page-break-after: always !important;
        break-after: page !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        overflow: hidden !important;
      }
      .report-paper:last-child {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
      .page-footer-bar {
        position: absolute !important;
        bottom: 4mm !important;
        left: 12mm !important;
        right: 12mm !important;
        height: 10mm !important;
        display: flex !important;
        justify-content: space-between !important;
        align-items: center !important;
        border-top: 1px dashed ${colors.amber[300]} !important;
        font-size: ${typography.fontSize.xs} !important;
        color: ${colors.slate[500]} !important;
        background-color: #FFFFFF !important;
        z-index: 999 !important;
        font-weight: 500 !important;
      }
    }
  `;
}
