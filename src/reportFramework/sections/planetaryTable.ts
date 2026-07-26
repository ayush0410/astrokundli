import { PlanetPosition, ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderPlanetaryTableSection(
  title: string,
  planets: PlanetPosition[],
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';

  const thPlanet = isHindi ? 'ग्रह' : 'Planet';
  const thSign = isHindi ? 'राशियों' : 'Rashi (Sign)';
  const thDegree = isHindi ? 'अंश' : 'Degree';
  const thHouse = isHindi ? 'भाव' : 'House';
  const thNakshatra = isHindi ? 'नक्षत्र' : 'Nakshatra';
  const thStatus = isHindi ? 'स्थिति' : 'Status';

  const rowsHtml = planets.map(p => {
    const name = isHindi && p.nameHi ? p.nameHi : p.name;
    const sign = isHindi && p.signHi ? p.signHi : p.sign;
    const isRetro = p.isRetrograde ? `<span class="badge badge-accent">${isHindi ? 'वक्र' : 'Retrograde'}</span>` : '';
    const isComb = p.isCombust ? `<span class="badge badge-primary" style="background:#FEE2E2; color:#991B1B;">${isHindi ? 'अस्त' : 'Combust'}</span>` : '';
    const status = [isRetro, isComb].filter(Boolean).join(' ') || (isHindi ? 'सामान्य' : 'Direct');

    const planetIcon = getReportSvgIcon(p.name.split(' ')[0], 16);

    return `
      <tr>
        <td style="font-weight: 700; color: ${primaryColor}; display: flex; align-items: center; gap: 6px;">
          ${planetIcon}
          <span>${name}</span>
        </td>
        <td>${sign}</td>
        <td class="font-mono">${p.degree}</td>
        <td style="text-align: center; font-weight: 600;">${p.house}</td>
        <td>${p.nakshatra} ${p.pada ? `(P${p.pada})` : ''}</td>
        <td>${status}</td>
      </tr>
    `;
  }).join('');

  return `
    <div class="section-card avoid-break">
      <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
        ${getReportSvgIcon('chart', 20, primaryColor)}
        <span>${title || (isHindi ? 'ग्रह स्थिति एवं नक्षत्र तालिका' : 'Planetary Positions & Nakshatra Table')}</span>
      </div>
      <table class="report-table">
        <thead>
          <tr>
            <th>${thPlanet}</th>
            <th>${thSign}</th>
            <th>${thDegree}</th>
            <th>${thHouse}</th>
            <th>${thNakshatra}</th>
            <th>${thStatus}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>
  `;
}

