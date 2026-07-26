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

export interface SvgIconOptions {
  size?: number;
  color?: string;
  className?: string;
}

export function getReportSvgIcon(name: string, size = 18, customColor?: string): string {
  const iconKey = name.toLowerCase().trim();

  // Helper to standardise svg wrapper
  const wrap = (pathHtml: string, defaultColor = '#B45309') => {
    const c = customColor || defaultColor;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; flex-shrink:0;">${pathHtml}</svg>`;
  };

  switch (iconKey) {
    case 'globe':
    case 'international':
    case 'world':
      return wrap(`<circle cx="12" cy="12" r="10" fill="#EFF6FF" stroke="#2563EB"/><line x1="2" y1="12" x2="22" y2="12" stroke="#2563EB"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="none" stroke="#2563EB"/>`, '#2563EB');

    case 'sun':
    case 'sol':
      return wrap(`<circle cx="12" cy="12" r="4" fill="#F59E0B" stroke="#D97706"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`, '#D97706');

    case 'moon':
    case 'chandra':
      return wrap(`<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#EEF2FF" stroke="#4F46E5"/>`, '#4F46E5');

    case 'mars':
    case 'mangal':
    case 'flame':
      return wrap(`<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" fill="#FEE2E2" stroke="#DC2626"/>`, '#DC2626');

    case 'mercury':
    case 'budha':
    case 'lightning':
      return wrap(`<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#FEF3C7" stroke="#D97706"/>`, '#059669');

    case 'jupiter':
    case 'guru':
    case 'crown':
      return wrap(`<path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" fill="#FEF3C7" stroke="#B45309"/><circle cx="12" cy="19" r="2" fill="#B45309"/>`, '#B45309');

    case 'venus':
    case 'shukra':
    case 'sparkle':
    case 'star':
      return wrap(`<path d="M12 2l2.4 6.6L21 11l-5.4 4.4L17 22l-5-3.8L7 22l1.4-6.6L3 11l6.6-2.4L12 2z" fill="#FDF2F8" stroke="#D946EF"/>`, '#D946EF');

    case 'saturn':
    case 'shani':
    case 'shield':
      return wrap(`<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#F1F5F9" stroke="#4338CA"/>`, '#4338CA');

    case 'rahu':
    case 'rocket':
      return wrap(`<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.71.13-2.58-.99-3.71a2.69 2.69 0 0 0-2.01-.29z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-3.05 11a22.35 22.35 0 0 1-3.95 2z" fill="#EDE9FE" stroke="#7C3AED"/>`, '#7C3AED');

    case 'ketu':
    case 'diamond':
    case 'crystal':
      return wrap(`<path d="M6 3h12l4 6-10 12L2 9z" fill="#CCFBF1" stroke="#0D9488"/>`, '#0D9488');

    case 'direction':
    case 'compass':
      return wrap(`<circle cx="12" cy="12" r="10" fill="#FFFBEB"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="#D97706" stroke="#B45309"/>`, '#B45309');

    case 'career':
    case 'briefcase':
    case 'work':
      return wrap(`<rect x="2" y="7" width="20" height="14" rx="2" ry="2" fill="#ECFDF5" stroke="#059669"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>`, '#059669');

    case 'twohearts':
    case 'match':
    case 'doubleheart':
      return wrap(`<path d="M11.5 4.5a2.8 2.8 0 0 0-4 0L6 5.9l-1.5-1.4a2.8 2.8 0 0 0-4 4l1.5 1.4L6 13.8l3.9-3.9 1.6-1.5a2.8 2.8 0 0 0 0-3.9z" fill="#FFE4E6" stroke="#E11D48"/><path d="M22 10.5a2.8 2.8 0 0 0-4 0L16.5 11.9l-1.5-1.4a2.8 2.8 0 0 0-4 4l1.5 1.4 4 3.9 3.9-3.9 1.6-1.5a2.8 2.8 0 0 0 0-3.9z" fill="#FCE7F3" stroke="#9C36B5"/>`, '#9C36B5');

    case 'relationship':
    case 'heart':
    case 'ring':
      return wrap(`<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="#FFE4E6" stroke="#E11D48"/>`, '#E11D48');

    case 'health':
    case 'lotus':
    case 'leaf':
    case 'yoga':
      return wrap(`<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" fill="#ECFDF5" stroke="#059669"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>`, '#059669');

    case 'remedy':
    case 'puja':
    case 'mantra':
    case 'magic':
      return wrap(`<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill="#F3E8FF" stroke="#8B5CF6"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>`, '#8B5CF6');

    case 'lightbulb':
    case 'idea':
    case 'tip':
      return wrap(`<path d="M9 18h6M10 22h4M15.09 14A6 6 0 0 0 18 9 6 6 0 0 0 6 9a6 6 0 0 0 2.91 5" fill="#FEF3C7" stroke="#D97706"/>`, '#D97706');

    case 'pin':
    case 'focus':
    case 'target':
      return wrap(`<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" fill="#FEF3C7" stroke="#B45309"/><circle cx="12" cy="10" r="3" fill="#B45309"/>`, '#B45309');

    case 'clock':
    case 'time':
    case 'muhoort':
      return wrap(`<circle cx="12" cy="12" r="10" fill="#FFFDF5"/><polyline points="12 6 12 12 16 14"/>`, '#D97706');

    case 'calendar':
    case 'month':
      return wrap(`<rect x="3" y="4" width="18" height="18" rx="2" ry="2" fill="#EFF6FF" stroke="#2563EB"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>`, '#2563EB');

    case 'verified':
    case 'authenticated':
    case 'lock':
      return wrap(`<rect x="3" y="11" width="18" height="11" rx="2" ry="2" fill="#ECFDF5" stroke="#059669"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`, '#059669');

    case 'user':
    case 'profile':
      return wrap(`<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4" fill="#F1F5F9"/>`, '#64748B');

    case 'chart':
    case 'kundli':
      return wrap(`<polygon points="12 2 22 12 12 22 2 12" fill="#FEF3C7" stroke="#B45309"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>`, '#B45309');

    default:
      // Sparkle / Star accent
      return wrap(`<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z" fill="#FEF3C7" stroke="#B45309"/>`, '#B45309');
  }
}

export const CELESTIAL_ICONS = {
  sun: getReportSvgIcon('sun'),
  moon: getReportSvgIcon('moon'),
  mars: getReportSvgIcon('mars'),
  mercury: getReportSvgIcon('mercury'),
  jupiter: getReportSvgIcon('jupiter'),
  venus: getReportSvgIcon('venus'),
  saturn: getReportSvgIcon('saturn'),
  rahu: getReportSvgIcon('rahu'),
  ketu: getReportSvgIcon('ketu'),
  star: getReportSvgIcon('star'),
  shield: getReportSvgIcon('shield'),
  warning: getReportSvgIcon('warning')
};

