import { ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderChartSection(
  title: string,
  svgChartString?: string,
  chartData?: {
    chartType?: 'lagna' | 'navamsha' | 'dashamsha';
    houses?: Record<number, string[]>; // e.g. house 1: ['Lg', 'Ju'], house 2: ['Ma']
    ascendantSign?: string;
  },
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const borderColor = theme?.colors?.border || '#FDE68A';

  let chartContent = '';

  if (svgChartString) {
    chartContent = `<div style="text-align: center; margin: 12px 0;">${svgChartString}</div>`;
  } else if (chartData && chartData.houses) {
    // Generate clean HTML Diamond Kundli chart representation
    chartContent = `
      <div style="width: 240px; height: 240px; margin: 12px auto; position: relative; border: 2px solid ${primaryColor}; background: #FFFDF5; border-radius: 4px;">
        <svg viewBox="0 0 200 200" style="width: 100%; height: 100%; position: absolute; top:0; left:0;">
          <!-- Diamond Lines -->
          <line x1="0" y1="0" x2="200" y2="200" stroke="${borderColor}" stroke-width="1.5"/>
          <line x1="200" y1="0" x2="0" y2="200" stroke="${borderColor}" stroke-width="1.5"/>
          <polygon points="100,0 200,100 100,200 0,100" fill="none" stroke="${primaryColor}" stroke-width="1.5"/>
        </svg>
        <div style="position: absolute; top: 12px; left: 50%; transform: translateX(-50%); font-size: 8pt; font-weight: 700; color: ${primaryColor};">
          H1: ${(chartData.houses[1] || []).join(', ') || '1'}
        </div>
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 9pt; font-weight: 800; color: #78350F; text-transform: uppercase;">
          ${chartData.chartType || 'LAGNA'}
        </div>
      </div>
    `;
  } else {
    chartContent = `
      <div style="text-align: center; padding: 20px; color: #64748B; font-style: italic; border: 1px dashed ${borderColor}; border-radius: 8px;">
        ${isHindi ? 'जन्म पत्रिका (कुंडली चक्र)' : 'Vedic Birth Chart Visual Representation'}
      </div>
    `;
  }

  return `
    <div class="section-card avoid-break">
      <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
        ${getReportSvgIcon('chart', 20, primaryColor)}
        <span>${title || (isHindi ? 'वैदिक लग्न चक्र' : 'Vedic Lagna & Divisional Charts')}</span>
      </div>
      <div style="margin-top: 12px;">
        ${chartContent}
      </div>
    </div>
  `;
}
