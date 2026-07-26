import { DashaPeriod, ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderDashaTimelineSection(
  title: string,
  dashas: DashaPeriod[],
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const borderColor = theme?.colors?.border || '#FDE68A';

  const dashaCards = dashas.map(d => {
    const planetName = isHindi && d.planetHi ? d.planetHi : d.planet;
    const isCurrent = d.isCurrent;
    const planetIcon = getReportSvgIcon(d.planet, 16, primaryColor);

    return `
      <div style="background: ${isCurrent ? '#FEF3C7' : '#FFFFFF'}; border: 1px solid ${isCurrent ? primaryColor : borderColor}; border-radius: 8px; padding: 10px 14px; margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="font-weight: 700; color: ${primaryColor}; font-size: 10pt; display: flex; align-items: center; gap: 6px;">
            ${planetIcon}
            <span>${planetName} ${isHindi ? 'महादशा' : 'Mahadasha'}</span>
            ${isCurrent ? `<span class="badge badge-accent" style="margin-left: 8px;">${isHindi ? 'वर्तमान' : 'ACTIVE NOW'}</span>` : ''}
          </div>
          <div style="font-size: 8.5pt; font-weight: 600; color: #475569; display: flex; align-items: center; gap: 4px;">
            <span>${d.startDate}</span>
            <span>&rarr;</span>
            <span>${d.endDate}</span>
          </div>
        </div>

        ${d.subPeriods && d.subPeriods.length > 0 ? `
          <div style="margin-top: 8px; pt-2; border-top: 1px dashed ${borderColor}; display: flex; flex-wrap: wrap; gap: 6px;">
            ${d.subPeriods.map(sub => `
              <span style="font-size: 8pt; background: #FFFFFF; border: 1px solid ${borderColor}; padding: 2px 6px; border-radius: 4px; color: #334155;">
                <strong>${sub.planet}</strong>: ${sub.startDate} - ${sub.endDate}
              </span>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="section-card avoid-break">
      <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
        ${getReportSvgIcon('clock', 20, primaryColor)}
        <span>${title || (isHindi ? 'विंशोत्तरी महादशा समय-रेखा' : 'Vimshottari Dasha Timeline')}</span>
      </div>
      <div style="margin-top: 12px;">
        ${dashaCards}
      </div>
    </div>
  `;
}

