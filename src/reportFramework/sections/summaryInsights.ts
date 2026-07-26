import { KeyInsightBullet, ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderSummaryInsightsSection(
  title: string,
  bullets: KeyInsightBullet[],
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const borderColor = theme?.colors?.border || '#FDE68A';

  const htmlBullets = bullets.map(b => {
    const borderAccent = b.impactLevel === 'caution' ? '#EF4444' : b.impactLevel === 'positive' ? '#10B981' : primaryColor;
    const cat = b.category || 'direction';
    const svgIcon = getReportSvgIcon(cat, 18, borderAccent);

    return `
      <div style="display: flex; align-items: flex-start; gap: 12px; background: #FFFFFF; border: 1px solid ${borderColor}; border-left: 4px solid ${borderAccent}; border-radius: 8px; padding: 12px 16px; margin-bottom: 10px;">
        <div style="margin-top: 2px;">${svgIcon}</div>
        <div style="flex: 1;">
          <div style="font-weight: 700; color: #1E293B; font-size: 10pt; margin-bottom: 2px;">
            ${b.title}
          </div>
          <div style="color: #475569; font-size: 9pt; line-height: 1.5;">
            ${b.description}
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="section-card avoid-break">
      <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
        ${getReportSvgIcon('direction', 20, primaryColor)}
        <span>${title || (isHindi ? 'मुख्य सार एवं महत्वपूर्ण बिंदु' : 'Executive Cosmic Summary')}</span>
      </div>
      <div style="margin-top: 12px;">
        ${htmlBullets}
      </div>
    </div>
  `;
}

