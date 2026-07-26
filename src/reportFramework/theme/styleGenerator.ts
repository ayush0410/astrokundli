import { ReportTheme } from '../types/report';

export function generateReportCss(theme: ReportTheme): string {
  const { colors } = theme;

  return `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap');

    @page {
      size: A4 portrait;
      margin: 14mm 14mm 14mm 14mm;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      margin: 0;
      padding: 0;
      background-color: ${colors.background};
      color: ${colors.textPrimary};
      font-family: ${theme.fontFamilyBody};
      font-size: 10pt;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    h1, h2, h3, h4, h5, h6 {
      font-family: ${theme.fontFamilyHeader};
      color: ${colors.secondary};
      margin-top: 0;
      margin-bottom: 0.5rem;
      letter-spacing: -0.01em;
    }

    /* Page container */
    .report-page {
      position: relative;
      background: ${colors.background};
      min-height: 297mm;
      width: 210mm;
      margin: 0 auto;
      padding: 14mm 14mm 28mm 14mm;
      box-sizing: border-box;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      page-break-after: always;
      break-after: page;
    }

    .report-page:last-child {
      page-break-after: avoid;
      break-after: avoid;
    }

    /* Page break helpers */
    .page-break-before {
      page-break-before: always !important;
      break-before: page !important;
    }

    .avoid-break,
    .section-card,
    .bullet-card,
    .report-table,
    table,
    tr,
    svg {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }

    h1, h2, h3, h4, h5, h6, .section-title {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    /* Watermark background */
    .watermark-bg {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-35deg);
      font-family: ${theme.fontFamilyHeader};
      font-size: 18pt;
      font-weight: 800;
      letter-spacing: 0.15em;
      color: rgba(180, 83, 9, 0.035);
      white-space: nowrap;
      pointer-events: none;
      z-index: 0;
      text-transform: uppercase;
    }

    /* Header & Footer bar */
    .running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      border-bottom: 1.5px solid ${colors.border};
      margin-bottom: 20px;
      font-size: 8.5pt;
      color: ${colors.textSecondary};
    }

    .running-header .brand-logo {
      font-family: ${theme.fontFamilyHeader};
      font-weight: 800;
      color: ${colors.primary};
      letter-spacing: 0.05em;
    }

    .running-footer {
      position: absolute;
      bottom: 8mm;
      left: 14mm;
      right: 14mm;
      height: 12mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 8px;
      border-top: 1px dashed ${colors.border};
      font-size: 8pt;
      color: ${colors.textSecondary};
      background-color: ${colors.background};
      z-index: 100;
      box-sizing: border-box;
    }

    /* Card styling */
    .section-card {
      background-color: ${colors.cardBackground};
      border: 1px solid ${colors.border};
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 16px;
      position: relative;
    }

    .section-title {
      font-size: 14pt;
      font-weight: 700;
      color: ${colors.primary};
      border-bottom: 2px solid ${colors.border};
      padding-bottom: 6px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Table styling */
    .report-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      margin-bottom: 12px;
      font-size: 9pt;
    }

    .report-table th {
      background-color: ${colors.highlight};
      color: ${colors.secondary};
      font-weight: 700;
      text-align: left;
      padding: 8px 10px;
      border: 1px solid ${colors.border};
      text-transform: uppercase;
      letter-spacing: 0.03em;
      font-size: 8pt;
    }

    .report-table td {
      padding: 8px 10px;
      border: 1px solid ${colors.border};
      color: ${colors.textPrimary};
    }

    .report-table tr:nth-child(even) {
      background-color: rgba(255, 255, 255, 0.6);
    }

    /* Badges & Pills */
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .badge-primary {
      background-color: ${colors.highlight};
      color: ${colors.primary};
      border: 1px solid ${colors.border};
    }

    .badge-accent {
      background-color: ${colors.primary};
      color: #FFFFFF;
    }

    /* Decorative celestial borders */
    .celestial-border-box {
      border: 2px solid ${colors.primary};
      padding: 4px;
      border-radius: 16px;
      background: linear-gradient(135deg, ${colors.cardBackground} 0%, #FFFFFF 100%);
    }

    .celestial-border-inner {
      border: 1px dashed ${colors.border};
      padding: 20px;
      border-radius: 12px;
    }

    /* Key takeaways / Summary bullets */
    .bullet-card {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 12px;
      background: #FFFFFF;
      border: 1px solid ${colors.border};
      border-left: 4px solid ${colors.primary};
      border-radius: 6px;
      margin-bottom: 8px;
      font-size: 9.5pt;
    }

    .bullet-card-icon {
      color: ${colors.primary};
      font-weight: bold;
      font-size: 11pt;
      line-height: 1;
    }

    /* Print override */
    @media print {
      @page {
        size: A4 portrait;
        margin: 0;
      }
      body {
        background: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .report-page {
        box-shadow: none !important;
        width: 210mm !important;
        min-height: 297mm !important;
        height: auto !important;
        padding: 14mm 14mm 28mm 14mm !important;
        margin: 0 auto !important;
        position: relative !important;
        box-sizing: border-box !important;
        page-break-after: always !important;
        break-after: page !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        overflow: visible !important;
      }
      .report-page:last-child {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
      .running-footer {
        position: absolute !important;
        bottom: 8mm !important;
        left: 14mm !important;
        right: 14mm !important;
        height: 12mm !important;
        z-index: 999 !important;
      }
    }
  `;
}
