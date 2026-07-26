/**
 * SVG Visual Components for Premium Astrology Reports
 * Renders pure, scalable vector graphics optimized for Puppeteer PDF rendering
 */

export interface CircularGaugeOptions {
  score: number;             // 0 - 100
  maxScore?: number;         // default 100
  label: string;
  sublabel?: string;
  size?: number;             // px (default 120)
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
}

export function renderCircularGaugeSVG({
  score,
  maxScore = 100,
  label,
  sublabel,
  size = 120,
  primaryColor = '#B45309',
  backgroundColor = '#FDE68A',
  textColor = '#451A03'
}: CircularGaugeOptions): string {
  const percentage = Math.min(100, Math.max(0, (score / maxScore) * 100));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle
          cx="${size / 2}"
          cy="${size / 2}"
          r="${radius}"
          stroke="${backgroundColor}"
          stroke-width="${strokeWidth}"
          fill="transparent"
        />
        <circle
          cx="${size / 2}"
          cy="${size / 2}"
          r="${radius}"
          stroke="${primaryColor}"
          stroke-width="${strokeWidth}"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${strokeDashoffset}"
          stroke-linecap="round"
          fill="transparent"
          transform="rotate(-90 ${size / 2} ${size / 2})"
        />
        <text
          x="50%"
          y="46%"
          text-anchor="middle"
          dominant-baseline="middle"
          font-family="'Cinzel', serif"
          font-size="${size * 0.22}px"
          font-weight="800"
          fill="${textColor}"
        >${score}${maxScore === 100 ? '%' : ''}</text>
        ${sublabel ? `
          <text
            x="50%"
            y="66%"
            text-anchor="middle"
            dominant-baseline="middle"
            font-family="'Plus Jakarta Sans', sans-serif"
            font-size="${size * 0.09}px"
            font-weight="600"
            fill="#64748B"
          >${sublabel}</text>
        ` : ''}
      </svg>
      <div style="font-family: 'Cinzel', serif; font-size: 8.5pt; font-weight: 700; color: ${textColor}; margin-top: 6px; text-transform: uppercase; letter-spacing: 0.05em; text-align: center;">
        ${label}
      </div>
    </div>
  `;
}

export interface RadarPoint {
  axis: string;
  value: number; // 0 - 100
}

export interface RadarChartOptions {
  data: RadarPoint[];
  size?: number; // px, default 220
  primaryColor?: string;
  fillOpacity?: number;
  axisColor?: string;
}

export function renderRadarChartSVG({
  data,
  size = 220,
  primaryColor = '#B45309',
  fillOpacity = 0.25,
  axisColor = '#CBD5E1'
}: RadarChartOptions): string {
  const totalAxes = data.length;
  if (totalAxes < 3) return '';

  const center = size / 2;
  const radius = size * 0.38;
  const angleStep = (Math.PI * 2) / totalAxes;

  // Concentric polygon grids (20%, 40%, 60%, 80%, 100%)
  const gridRings = [0.2, 0.4, 0.6, 0.8, 1.0].map(level => {
    const points = data.map((_, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const x = center + radius * level * Math.cos(angle);
      const y = center + radius * level * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${points}" fill="none" stroke="${axisColor}" stroke-width="1" stroke-dasharray="${level === 1 ? 'none' : '2 2'}"/>`;
  }).join('');

  // Axis spokes & labels
  const spokesAndLabels = data.map((point, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    
    // Label position slightly outside
    const labelX = center + (radius + 18) * Math.cos(angle);
    const labelY = center + (radius + 14) * Math.sin(angle);

    return `
      <line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="${axisColor}" stroke-width="1" />
      <text
        x="${labelX}"
        y="${labelY}"
        text-anchor="middle"
        dominant-baseline="middle"
        font-family="'Plus Jakarta Sans', sans-serif"
        font-size="7.5pt"
        font-weight="700"
        fill="#334155"
      >${point.axis}</text>
    `;
  }).join('');

  // Data polygon
  const dataPoints = data.map((point, i) => {
    const normVal = Math.min(100, Math.max(0, point.value)) / 100;
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * normVal * Math.cos(angle);
    const y = center + radius * normVal * Math.sin(angle);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const dataCircles = data.map((point, i) => {
    const normVal = Math.min(100, Math.max(0, point.value)) / 100;
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * normVal * Math.cos(angle);
    const y = center + radius * normVal * Math.sin(angle);
    return `<circle cx="${x}" cy="${y}" r="3" fill="${primaryColor}" />`;
  }).join('');

  return `
    <div style="display: flex; justify-content: center; align-items: center; padding: 8px;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        ${gridRings}
        ${spokesAndLabels}
        <polygon points="${dataPoints}" fill="${primaryColor}" fill-opacity="${fillOpacity}" stroke="${primaryColor}" stroke-width="2" />
        ${dataCircles}
      </svg>
    </div>
  `;
}

export interface HeatmapItem {
  label: string;      // e.g. "Jan", "Feb", "Mar" or "Career", "Finance"
  score: number;     // 1 to 5 or 0 to 100
  statusText?: string;
}

export interface HeatmapOptions {
  title?: string;
  items: HeatmapItem[];
  columns?: number; // default 6 or 12
}

export function renderHeatmapGrid({ title, items, columns = 6 }: HeatmapOptions): string {
  const getHeatmapColor = (score: number) => {
    if (score >= 80 || score === 5) return { bg: '#D1FAE5', text: '#065F46', border: '#A7F3D0' }; // Excellent
    if (score >= 60 || score === 4) return { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' }; // Good
    if (score >= 40 || score === 3) return { bg: '#FFEDD5', text: '#C2410C', border: '#FED7AA' }; // Neutral
    return { bg: '#FEE2E2', text: '#991B1B', border: '#FCA5A5' }; // Caution
  };

  const cellsHtml = items.map(item => {
    const style = getHeatmapColor(item.score);
    return `
      <div style="background-color: ${style.bg}; border: 1px solid ${style.border}; border-radius: 6px; padding: 8px 6px; text-align: center;">
        <div style="font-size: 7.5pt; font-weight: 700; color: #475569; text-transform: uppercase;">${item.label}</div>
        <div style="font-size: 11pt; font-weight: 800; color: ${style.text}; font-family: 'Cinzel', serif; margin: 2px 0;">${item.score}${item.score <= 5 ? '★' : '%'}</div>
        ${item.statusText ? `<div style="font-size: 7pt; font-weight: 600; color: ${style.text};">${item.statusText}</div>` : ''}
      </div>
    `;
  }).join('');

  return `
    <div style="margin: 12px 0;">
      ${title ? `<div style="font-family: 'Cinzel', serif; font-size: 9.5pt; font-weight: 700; color: #78350F; margin-bottom: 8px; text-transform: uppercase;">${title}</div>` : ''}
      <div style="display: grid; grid-template-columns: repeat(${columns}, 1fr); gap: 6px;">
        ${cellsHtml}
      </div>
    </div>
  `;
}

export function renderNorthIndianDiamondKundliSVG(
  houses: Record<number, string[]>, 
  size = 260,
  accentColor = '#B45309'
): string {
  return `
    <div style="display: flex; justify-content: center; align-items: center; margin: 12px 0;">
      <div style="width: ${size}px; height: ${size}px; position: relative; border: 2px solid ${accentColor}; background: #FFFDF5; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
        <svg viewBox="0 0 200 200" style="width: 100%; height: 100%; position: absolute; top:0; left:0;">
          <!-- Diagonals -->
          <line x1="0" y1="0" x2="200" y2="200" stroke="#FDE68A" stroke-width="1.5"/>
          <line x1="200" y1="0" x2="0" y2="200" stroke="#FDE68A" stroke-width="1.5"/>
          <!-- Inner Diamond -->
          <polygon points="100,0 200,100 100,200 0,100" fill="none" stroke="${accentColor}" stroke-width="1.5"/>
        </svg>

        <!-- House 1 (Lagna - Top Center) -->
        <div style="position: absolute; top: 12px; left: 50%; transform: translateX(-50%); font-size: 8pt; font-weight: 800; color: ${accentColor}; text-align: center;">
          <span style="font-size: 6.5pt; color: #94A3B8;">H1</span> ${(houses[1] || ['Lg']).join(', ')}
        </div>
        <!-- House 2 -->
        <div style="position: absolute; top: 12px; left: 16px; font-size: 7.5pt; font-weight: 700; color: #334155;">
          ${(houses[2] || []).join(', ')}
        </div>
        <!-- House 3 -->
        <div style="position: absolute; top: 50%; left: 12px; transform: translateY(-50%); font-size: 7.5pt; font-weight: 700; color: #334155;">
          ${(houses[3] || []).join(', ')}
        </div>
        <!-- House 4 -->
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; font-size: 8pt; font-weight: 800; color: #78350F;">
          ${(houses[4] || []).join(', ')}
        </div>
        <!-- House 5 -->
        <div style="position: absolute; bottom: 12px; left: 16px; font-size: 7.5pt; font-weight: 700; color: #334155;">
          ${(houses[5] || []).join(', ')}
        </div>
        <!-- House 7 -->
        <div style="position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); font-size: 8pt; font-weight: 800; color: ${accentColor}; text-align: center;">
          ${(houses[7] || []).join(', ')}
        </div>
        <!-- House 10 -->
        <div style="position: absolute; top: 50%; right: 12px; transform: translateY(-50%); font-size: 7.5pt; font-weight: 700; color: #334155;">
          ${(houses[10] || []).join(', ')}
        </div>
      </div>
    </div>
  `;
}

export const CELESTIAL_ICONS = {
  sun: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
  moon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  star: `<svg width="18" height="18" viewBox="0 0 24 24" fill="#F59E0B" stroke="#D97706" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  warning: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
};
