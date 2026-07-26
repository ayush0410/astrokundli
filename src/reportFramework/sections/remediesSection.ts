import { RemedyItem, ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderRemediesSection(
  title: string,
  remedies: RemedyItem[],
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const borderColor = theme?.colors?.border || '#FDE68A';

  const cardsHtml = remedies.map(r => {
    const instructionsList = r.instructions.map(inst => `
      <li style="margin-bottom: 4px; color: #334155;">${inst}</li>
    `).join('');

    const remedyIcon = getReportSvgIcon(r.type || 'remedy', 18, primaryColor);

    return `
      <div style="background: #FFFFFF; border: 1.5px solid ${borderColor}; border-radius: 10px; padding: 14px; margin-bottom: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.02);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <div>${remedyIcon}</div>
          <div>
            <div style="font-weight: 700; color: ${primaryColor}; font-size: 10.5pt;">${r.title}</div>
            ${r.subtitle ? `<div style="font-size: 8.5pt; color: #64748B;">${r.subtitle}</div>` : ''}
          </div>
        </div>

        ${r.instructions.length > 0 ? `
          <ul style="margin: 0; padding-left: 18px; font-size: 9pt; line-height: 1.6;">
            ${instructionsList}
          </ul>
        ` : ''}

        ${r.bestTime ? `
          <div style="margin-top: 8px; font-size: 8.5pt; font-weight: 600; color: #D97706; background: #FEF3C7; padding: 4px 8px; border-radius: 4px; display: inline-flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('clock', 13, '#D97706')}
            <span>${isHindi ? 'शुभ मुहूर्त/समय' : 'Auspicious Time'}: ${r.bestTime}</span>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="section-card avoid-break">
      <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
        ${getReportSvgIcon('remedy', 20, primaryColor)}
        <span>${title || (isHindi ? 'वैदिक उपाय एवं मार्गदर्शन' : 'Vedic Remedies & Divine Guidance')}</span>
      </div>
      <div style="margin-top: 12px;">
        ${cardsHtml}
      </div>
    </div>
  `;
}

