/**
 * AstroKundli AI — Reusable Visualization System
 * Pure HTML, CSS & SVG Generators for Puppeteer PDF & Web Rendering
 * Covers all 16 Core Astrological & Analytical Visualization Modules
 */

import { DESIGN_TOKENS } from './designSystem/tokens';
import { getReportSvgIcon } from './designSystem/svgComponents';

export interface VizBaseOptions {
  width?: number;
  height?: number;
  primaryColor?: string;
  accentColor?: string;
  isHindi?: boolean;
}

// 1. Career: Executive Career Trajectory Gauge
export interface CareerVizOptions extends VizBaseOptions {
  currentStage?: string;
  growthPotential: number; // 0 - 100
  leadershipScore: number; // 0 - 100
}

export function renderCareerTrajectorySVG({
  width = 340,
  height = 150,
  growthPotential = 88,
  leadershipScore = 84,
  primaryColor = DESIGN_TOKENS.colors.amber[800],
  isHindi = false
}: CareerVizOptions): string {
  const angle = (growthPotential / 100) * 180;
  const rad = (angle - 180) * (Math.PI / 180);
  const pointerX = 170 + 85 * Math.cos(rad);
  const pointerY = 125 + 85 * Math.sin(rad);

  return `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 14px; background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 12px; margin: 12px 0;" class="avoid-break">
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 340 150" style="display: block; overflow: visible;">
        <!-- Arc Background -->
        <path d="M 35 125 A 135 135 0 0 1 305 125" fill="none" stroke="${DESIGN_TOKENS.colors.slate[200]}" stroke-width="16" stroke-linecap="round"/>
        <!-- Active Progress Arc -->
        <path d="M 35 125 A 135 135 0 0 1 305 125" fill="none" stroke="${primaryColor}" stroke-width="16" stroke-dasharray="424" stroke-dashoffset="${424 - (growthPotential / 100) * 424}" stroke-linecap="round"/>
        <!-- Needle Pointer -->
        <line x1="170" y1="125" x2="${pointerX}" y2="${pointerY}" stroke="${DESIGN_TOKENS.colors.slate[800]}" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="170" cy="125" r="7" fill="${primaryColor}"/>
        <!-- Center Text -->
        <text x="170" y="92" text-anchor="middle" font-family="'Cinzel', serif" font-size="20pt" font-weight="900" fill="${DESIGN_TOKENS.colors.amber[950]}">${growthPotential}%</text>
        <text x="170" y="112" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="8pt" font-weight="700" fill="${DESIGN_TOKENS.colors.slate[600]}">${isHindi ? 'करियर वृद्धि क्षमता' : 'CAREER ACCELERATION SCORE'}</text>
      </svg>
      <div style="display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap; justify-content: center;">
        <span style="font-size: 8.5pt; font-weight: 700; color: #065F46; background-color: #ECFDF5; border: 1px solid #A7F3D0; padding: 4px 12px; border-radius: 9999px;">
          Growth Potential: ${growthPotential}%
        </span>
        <span style="font-size: 8.5pt; font-weight: 700; color: #92400E; background-color: #FEF3C7; border: 1px solid #FDE68A; padding: 4px 12px; border-radius: 9999px;">
          Leadership Index: ${leadershipScore}/100
        </span>
      </div>
    </div>
  `;
}

// 2. Marriage: Marital Stability & Harmony Ring
export interface MarriageVizOptions extends VizBaseOptions {
  harmonyScore: number; // 0 - 100
  stabilityIndex: string; // e.g. "High Stability"
}

export function renderMarriageHarmonySVG({
  width = 150,
  height = 150,
  harmonyScore = 88,
  stabilityIndex = 'High Stability',
  primaryColor = DESIGN_TOKENS.colors.rose[700],
  isHindi = false
}: MarriageVizOptions): string {
  const radius = 55;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (harmonyScore / 100) * circ;

  return `
    <div style="display: flex; flex-direction: column; align-items: center; margin: 10px 0;" class="avoid-break">
      <svg width="${width}" height="${height}" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="${radius}" fill="none" stroke="${DESIGN_TOKENS.colors.rose[100]}" stroke-width="12"/>
        <circle cx="75" cy="75" r="${radius}" fill="none" stroke="${primaryColor}" stroke-width="12" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" stroke-linecap="round" transform="rotate(-90 75 75)"/>
        <text x="75" y="70" text-anchor="middle" font-family="'Cinzel', serif" font-size="16pt" font-weight="800" fill="${primaryColor}">${harmonyScore}%</text>
        <text x="75" y="88" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="7pt" font-weight="700" fill="${DESIGN_TOKENS.colors.slate[500]}">${isHindi ? 'वैवाहिक सामंजस्य' : 'HARMONY'}</text>
      </svg>
      <div style="font-size: 8pt; font-weight: 700; color: ${DESIGN_TOKENS.colors.rose[900]}; text-transform: uppercase;">
        ${stabilityIndex}
      </div>
    </div>
  `;
}

// 3. Compatibility: Ashtakoot 8-Pillar Radar Chart
export interface RadarPillar {
  label: string;
  score: number; // 0 - 100
}

export function renderCompatibilityRadarSVG(
  pillars: RadarPillar[],
  size = 240,
  primaryColor = DESIGN_TOKENS.colors.amber[800]
): string {
  const total = pillars.length;
  if (total < 3) return '';
  const center = size / 2;
  const radius = size * 0.36;
  const step = (Math.PI * 2) / total;

  const points = pillars.map((p, i) => {
    const angle = i * step - Math.PI / 2;
    const r = radius * (p.score / 100);
    return `${(center + r * Math.cos(angle)).toFixed(1)},${(center + r * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');

  const axes = pillars.map((p, i) => {
    const angle = i * step - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    const lx = center + (radius + 16) * Math.cos(angle);
    const ly = center + (radius + 12) * Math.sin(angle);
    return `
      <line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="${DESIGN_TOKENS.colors.amber[200]}" stroke-width="1"/>
      <text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="7pt" font-weight="700" fill="${DESIGN_TOKENS.colors.slate[700]}">${p.label}</text>
    `;
  }).join('');

  return `
    <div style="display: flex; justify-content: center; margin: 10px 0;" class="avoid-break">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="${DESIGN_TOKENS.colors.amber[200]}" stroke-dasharray="3 3"/>
        <circle cx="${center}" cy="${center}" r="${radius * 0.5}" fill="none" stroke="${DESIGN_TOKENS.colors.amber[200]}" stroke-dasharray="2 2"/>
        ${axes}
        <polygon points="${points}" fill="${primaryColor}" fill-opacity="0.25" stroke="${primaryColor}" stroke-width="2"/>
      </svg>
    </div>
  `;
}

// 4. Yearly Forecast: 12-Month Career Opportunity Calendar
export interface MonthHeatmapItem {
  month: string;
  score: number; // 1 to 5
  rawScore?: number; // 0 to 100
  stars?: string;
  focus: string; // Customer-friendly action theme
  label?: string;
  isBest?: boolean;
  isCaution?: boolean;
  bestReason?: string;
  cautionReason?: string;
}

export function renderYearlyForecastHeatmap(items: MonthHeatmapItem[], isHindi = false, customTitle?: string): string {
  const getStyle = (s: number, raw?: number) => {
    const val = raw ?? (s >= 5 ? 90 : s === 4 ? 80 : s === 3 ? 70 : s === 2 ? 60 : 50);
    if (val >= 90) return { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0', badgeBg: '#D1FAE5' };
    if (val >= 80) return { bg: '#FFFDF5', text: '#92400E', border: '#FDE68A', badgeBg: '#FEF3C7' };
    if (val >= 70) return { bg: '#EFF6FF', text: '#1E40AF', border: '#BFDBFE', badgeBg: '#DBEAFE' };
    if (val >= 60) return { bg: '#F8FAFC', text: '#334155', border: '#CBD5E1', badgeBg: '#E2E8F0' };
    return { bg: '#FFF1F2', text: '#9F1239', border: '#FECDD3', badgeBg: '#FFE4E6' };
  };

  const cells = items.map(m => {
    const st = getStyle(m.score, m.rawScore);
    const starStr = m.stars || (m.score >= 5 ? '★★★★★' : m.score === 4 ? '★★★★☆' : m.score === 3 ? '★★★☆☆' : m.score === 2 ? '★★☆☆☆' : '★☆☆☆☆');
    return `
      <div style="background:${st.bg}; border: 1px solid ${st.border}; border-radius: 6px; padding: 5px 4px; text-align: center; position: relative;">
        <div style="font-size: 11px; font-weight: 700; color: ${DESIGN_TOKENS.colors.slate[700]}; text-transform: uppercase;">${m.month}</div>
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 800; color: ${st.text}; margin: 1px 0;">${starStr}</div>
        <div style="font-size: 10px; font-weight: 700; color: ${st.text};">${m.rawScore ? m.rawScore + '/100' : m.score + '★'}</div>
        <div style="font-size: 9.5px; font-weight: 700; color: ${st.text}; text-transform: uppercase; background: ${st.badgeBg}; border-radius: 3px; padding: 1px 3px; margin-top: 2px; letter-spacing: 0.2px;">${m.focus}</div>
      </div>
    `;
  }).join('');

  // Extract Top Best Months & Caution Months from items if available
  const topBest = items.filter(i => i.isBest || (i.rawScore && i.rawScore >= 85)).slice(0, 3);
  const lowestCaution = items.filter(i => i.isCaution || (i.rawScore && i.rawScore < 68)).slice(-2);

  const bestHtml = topBest.map(m => `
    <div style="font-size: 11px; margin-bottom: 3px; color: #065F46; line-height: 1.3;">
      <strong style="color: #047857;">${m.month} (${m.rawScore || m.score + '★'} • ${m.focus}):</strong> ${m.bestReason || (isHindi ? 'पदोन्नति, व्यावसायिक विस्तार और रणनीतिक निर्णयों हेतु उत्कृष्ट समय।' : 'Optimal phase for promotion, expansion and high-stakes deal sign-offs.')}
    </div>
  `).join('');

  const cautionHtml = lowestCaution.map(m => `
    <div style="font-size: 11px; margin-bottom: 3px; color: #92400E; line-height: 1.3;">
      <strong style="color: #B45309;">${m.month} (${m.rawScore || m.score + '★'} • ${m.focus}):</strong> ${m.cautionReason || (isHindi ? 'आंतरिक लेखापरीक्षा, रणनीतिक योजना और कौशल संवर्धन पर ध्यान दें।' : 'Focus on internal auditing, strategic planning & Skill Development.')}
    </div>
  `).join('');

  const displayTitle = customTitle !== undefined ? customTitle : (isHindi ? '12-मासिक अवसर कैलेंडर' : '12-Month Opportunity Calendar');

  return `
    <div style="margin: 8px 0;" class="avoid-break">
      <!-- Title & Scale Legend -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
        ${displayTitle ? `<div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[900]};">
          ${displayTitle}
        </div>` : '<div></div>'}
        <div style="font-size: 10.5px; font-weight: 700; color: #047857;">
          ${isHindi 
            ? '5★ सर्वोच्च (90-100) • 4★ वृद्धि (80-89) • 3★ प्रगति (70-79) • 2★ समीक्षा • 1★ सावधानी' 
            : '5★ Peak (90-100) • 4★ Growth (80-89) • 3★ Progress (70-79) • 2★ Review • 1★ Caution'}
        </div>
      </div>

      <!-- Instruction banner -->
      <div style="font-size: 11.5px; color: #1E293B; margin-bottom: 6px; line-height: 1.3; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 4px 8px;">
        ${isHindi 
          ? 'यह 12-मासिक कैलेंडर आपके जन्म विवरण, सामंजस्य संकेतकों और जीवन चरण चक्रों के विश्लेषण पर आधारित है।'
          : '12-month calendar computed mathematically from your birth profile, relational harmony indicators, and life stage timing cycles.'}
      </div>

      <!-- 12-Month Grid -->
      <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; margin-bottom: 6px;">
        ${cells}
      </div>

      <!-- Best & Caution Highlights -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        <!-- Top 3 Best Months -->
        <div style="background: #F0FDF4; border: 1px solid #A7F3D0; border-left: 3.5px solid #059669; border-radius: 6px; padding: 6px 8px;">
          <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #065F46; margin-bottom: 3px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('sparkle', 14, '#059669')}
            <span>${isHindi ? 'सर्वश्रेष्ठ अवसर वाले महीने' : 'Best Months'}</span>
          </div>
          ${bestHtml || `<div style="font-size: 11px; color: #065F46;">${isHindi ? 'उच्चतम स्कोर वाले महीनों में प्रमुख करियर कदम उठाएं।' : 'Focus key career initiatives during peak scoring months.'}</div>`}
        </div>

        <!-- Caution Months -->
        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-left: 3.5px solid #D97706; border-radius: 6px; padding: 6px 8px;">
          <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #92400E; margin-bottom: 3px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('warning', 14, '#D97706')}
            <span>${isHindi ? 'अतिरिक्त योजना की आवश्यकता वाले महीने' : 'Months Requiring Extra Planning'}</span>
          </div>
          ${cautionHtml || `<div style="font-size: 11px; color: #92400E;">${isHindi ? 'इन महीनों में जोखिम कम करें और समीक्षा पर जोर दें।' : 'Emphasize planning, learning & risk mitigation.'}</div>`}
        </div>
      </div>
    </div>
  `;
}

// 5. Finance: Wealth Potential & Liquid Assets Bar
export function renderFinancePotentialSVG(incomeScore = 85, savingsScore = 68, riskScore = 40, isHindi = false): string {
  return `
    <div style="background: #FFFFFF; border: 1px solid ${DESIGN_TOKENS.colors.amber[200]}; border-radius: 10px; padding: 12px 16px; margin: 10px 0;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 9.5pt; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[900]}; margin-bottom: 10px;">
        ${isHindi ? 'धन एवं संपदा सूचकांक' : 'Financial Wealth & Liquid Assets Index'}
      </div>
      
      <div style="margin-bottom: 8px;">
        <div style="display:flex; justify-content:space-between; font-size:8pt; font-weight:700; margin-bottom:3px; color:${DESIGN_TOKENS.colors.slate[700]};">
          <span>${isHindi ? 'आय एवं लाभ क्षमता' : 'Inflow & Earning Capacity'}</span>
          <span>${incomeScore}/100</span>
        </div>
        <div style="height:6px; background:${DESIGN_TOKENS.colors.slate[100]}; border-radius:4px; overflow:hidden;">
          <div style="width:${incomeScore}%; height:100%; background:${DESIGN_TOKENS.colors.emerald[500]};"></div>
        </div>
      </div>

      <div style="margin-bottom: 8px;">
        <div style="display:flex; justify-content:space-between; font-size:8pt; font-weight:700; margin-bottom:3px; color:${DESIGN_TOKENS.colors.slate[700]};">
          <span>${isHindi ? 'संचलित बचत क्षमता' : 'Asset Retention & Savings'}</span>
          <span>${savingsScore}/100</span>
        </div>
        <div style="height:6px; background:${DESIGN_TOKENS.colors.slate[100]}; border-radius:4px; overflow:hidden;">
          <div style="width:${savingsScore}%; height:100%; background:${DESIGN_TOKENS.colors.amber[500]};"></div>
        </div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; font-size:8pt; font-weight:700; margin-bottom:3px; color:${DESIGN_TOKENS.colors.slate[700]};">
          <span>${isHindi ? 'निवेश जोखिम स्तर' : 'Speculative Volatility Risk'}</span>
          <span>${riskScore}/100</span>
        </div>
        <div style="height:6px; background:${DESIGN_TOKENS.colors.slate[100]}; border-radius:4px; overflow:hidden;">
          <div style="width:${riskScore}%; height:100%; background:${DESIGN_TOKENS.colors.saffron[500]};"></div>
        </div>
      </div>
    </div>
  `;
}

// 6. Health: Vitality & Dosha Balance Triangle
export function renderHealthDoshaTriangleSVG(vata = 35, pitta = 45, kapha = 20, isHindi = false): string {
  return `
    <div style="display: flex; flex-direction: column; align-items: center; margin: 10px 0;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 9pt; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[900]}; margin-bottom: 6px;">
        ${isHindi ? 'त्रिदोष शारीरिक संतुलन' : 'Ayurvedic Tridosha Constitutional Balance'}
      </div>
      <div style="display: flex; gap: 12px; font-size: 8pt; font-weight: 700;">
        <span style="background: #E0E7FF; color: #3730A3; padding: 4px 10px; border-radius: 6px;">Vata (Air): ${vata}%</span>
        <span style="background: #FFEDD5; color: #C2410C; padding: 4px 10px; border-radius: 6px;">Pitta (Fire): ${pitta}%</span>
        <span style="background: #D1FAE5; color: #065F46; padding: 4px 10px; border-radius: 6px;">Kapha (Earth): ${kapha}%</span>
      </div>
    </div>
  `;
}

// 7. Planetary Strength: Shadbala Planetary Power Spectrum
export interface PlanetShadbala {
  planet: string;
  rupas: number; // e.g. 7.2 Rupas
  reqRupas: number; // e.g. 6.0 Rupas
}

export function renderPlanetaryStrengthSpectrum(planets: PlanetShadbala[], isHindi = false): string {
  const bars = planets.map(p => {
    const pct = Math.min(100, (p.rupas / 8.5) * 100);
    const isStrong = p.rupas >= p.reqRupas;
    const color = isStrong ? DESIGN_TOKENS.colors.emerald[500] : DESIGN_TOKENS.colors.saffron[500];

    return `
      <div style="margin-bottom: 6px;">
        <div style="display:flex; justify-content:space-between; font-size:7.5pt; font-weight:700; color:${DESIGN_TOKENS.colors.slate[700]}; margin-bottom:2px;">
          <span>${p.planet}</span>
          <span>${p.rupas} Rupas <small style="color:#94A3B8;">(Req ${p.reqRupas})</small></span>
        </div>
        <div style="height:5px; background:${DESIGN_TOKENS.colors.slate[100]}; border-radius:3px; overflow:hidden;">
          <div style="width:${pct}%; height:100%; background:${color};"></div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div style="background:#FFFFFF; border:1px solid ${DESIGN_TOKENS.colors.amber[200]}; border-radius:10px; padding:12px; margin:10px 0;" class="avoid-break">
      <div style="font-family:'Cinzel', serif; font-size:9pt; font-weight:700; color:${DESIGN_TOKENS.colors.amber[900]}; margin-bottom:8px;">
        ${isHindi ? 'षड्बल ग्रह बल तालिका' : 'Shadbala Planetary Strength Spectrum'}
      </div>
      ${bars}
    </div>
  `;
}

// 8. Dosha: Severity Gauge
export function renderDoshaSeverityMeter(doshaName: string, severity: 'none' | 'mild' | 'moderate' | 'high', description: string, isHindi = false): string {
  const configs = {
    none: { bg: '#ECFDF5', text: '#065F46', label: isHindi ? 'निर्दोष (कोई दोष नहीं)' : 'No Defect Present', color: '#10B981' },
    mild: { bg: '#FEF3C7', text: '#92400E', label: isHindi ? 'अल्प प्रभाव' : 'Mild Presence', color: '#F59E0B' },
    moderate: { bg: '#FFEDD5', text: '#C2410C', label: isHindi ? 'मध्यम प्रभाव' : 'Moderate Impact', color: '#F97316' },
    high: { bg: '#FEE2E2', text: '#991B1B', label: isHindi ? 'तीव्र (उपाय आवश्यक)' : 'Significant Impact', color: '#EF4444' }
  };
  const cfg = configs[severity];

  return `
    <div style="background:${cfg.bg}; border:1px solid ${cfg.color}; border-radius:8px; padding:12px 14px; margin:10px 0;" class="avoid-break">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
        <span style="font-family:'Cinzel', serif; font-size:10pt; font-weight:800; color:${cfg.text};">${doshaName}</span>
        <span style="font-size:7.5pt; font-weight:800; background:${cfg.color}; color:#FFFFFF; padding:2px 8px; border-radius:9999px; text-transform:uppercase;">${cfg.label}</span>
      </div>
      <div style="font-size:8.5pt; color:${cfg.text}; line-height:1.4;">${description}</div>
    </div>
  `;
}

// 9. Dasha: Vimshottari Timeline Spectrum
export interface DashaBarItem {
  planet: string;
  startYear: number;
  endYear: number;
  isActive?: boolean;
  description?: string;
}

export function renderDashaTimelineSpectrum(dashas: DashaBarItem[], isHindi = false): string {
  const phaseDescriptions: Record<string, { en: string; hi: string }> = {
    'Foundation': {
      en: 'Build skills, credibility and visibility.',
      hi: 'कौशल, विश्वसनीयता और दृश्यता का निर्माण करें।'
    },
    'Acceleration': {
      en: 'Expand responsibilities and career momentum.',
      hi: 'जिम्मेदारियों का विस्तार करें और करियर को गति दें।'
    },
    'Elevation': {
      en: 'Lead larger initiatives and influence decisions.',
      hi: 'बड़ी पहलों का नेतृत्व करें और निर्णयों को प्रभावित करें।'
    },
    'Consolidation': {
      en: 'Strengthen long-term stability and wealth.',
      hi: 'दीर्घकालिक स्थिरता और धन संचय को मजबूत करें।'
    }
  };

  const cards = dashas.map(d => {
    const matchedKey = Object.keys(phaseDescriptions).find(k => d.planet.toLowerCase().includes(k.toLowerCase())) || 'Foundation';
    const fallbackDesc = isHindi ? phaseDescriptions[matchedKey]?.hi : phaseDescriptions[matchedKey]?.en;
    const desc = d.description || fallbackDesc || 'Strategic career advancement phase.';

    return `
      <div style="background:${d.isActive ? '#FFFDF5' : '#FFFFFF'}; border: 1.5px solid ${d.isActive ? '#B45309' : '#CBD5E1'}; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-family: 'Cinzel', serif; font-size: 8.5pt; font-weight: 800; color: ${d.isActive ? '#78350F' : '#1E293B'};">${d.planet}</span>
            <span style="font-size: 7pt; font-weight: 800; background: ${d.isActive ? '#B45309' : '#F1F5F9'}; color: ${d.isActive ? '#FFFFFF' : '#475569'}; padding: 1px 6px; border-radius: 9999px;">${d.startYear} - ${d.endYear}</span>
          </div>
          <div style="font-size: 7.5pt; color: #475569; line-height: 1.35; margin-top: 2px;">
            ${desc}
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div style="margin: 12px 0;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 9.5pt; font-weight: 800; color: #78350F; margin-bottom: 6px; text-transform: uppercase;">
        ${isHindi ? 'रणनीतिक विकास काल-क्रम' : 'STRATEGIC GROWTH TIMELINE'}
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
        ${cards}
      </div>
    </div>
  `;
}

// 10. Monthly Timeline: 30-Day Waveform
export function renderMonthlyTransitWaveformSVG(isHindi = false): string {
  return `
    <div style="background:#FFFFFF; border:1px solid ${DESIGN_TOKENS.colors.amber[200]}; border-radius:8px; padding:10px 14px; margin:10px 0;" class="avoid-break">
      <div style="font-family:'Cinzel', serif; font-size:8.5pt; font-weight:700; color:${DESIGN_TOKENS.colors.amber[900]}; margin-bottom:6px;">
        ${isHindi ? '30-दिवसीय दैनिक ऊर्जा तरंग' : '30-Day Daily Cosmic Waveform'}
      </div>
      <svg width="100%" height="40" viewBox="0 0 300 40" preserveAspectRatio="none">
        <path d="M 0 25 Q 30 5, 60 20 T 120 30 T 180 10 T 240 25 T 300 15" fill="none" stroke="${DESIGN_TOKENS.colors.amber[600]}" stroke-width="2"/>
        <line x1="0" y1="20" x2="300" y2="20" stroke="${DESIGN_TOKENS.colors.slate[200]}" stroke-dasharray="2 2"/>
      </svg>
    </div>
  `;
}

// 11. Planet Influence: Energy Donut Chart
export function renderPlanetaryInfluenceDonutSVG(sunPct = 25, moonPct = 20, marsPct = 15, jupPct = 25, satPct = 15): string {
  return `
    <div style="display:flex; align-items:center; justify-content:center; gap:16px; margin:10px 0;" class="avoid-break">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="38" fill="none" stroke="${DESIGN_TOKENS.colors.amber[500]}" stroke-width="16" stroke-dasharray="238" stroke-dashoffset="0"/>
        <circle cx="50" cy="50" r="38" fill="none" stroke="${DESIGN_TOKENS.colors.indigo[500]}" stroke-width="16" stroke-dasharray="238" stroke-dashoffset="60"/>
        <circle cx="50" cy="50" r="38" fill="none" stroke="${DESIGN_TOKENS.colors.emerald[500]}" stroke-width="16" stroke-dasharray="238" stroke-dashoffset="120"/>
      </svg>
      <div style="font-size:7.5pt; font-weight:700; color:${DESIGN_TOKENS.colors.slate[700]};">
        <div><span style="color:${DESIGN_TOKENS.colors.amber[600]};">■</span> Sun/Jupiter: ${sunPct + jupPct}%</div>
        <div><span style="color:${DESIGN_TOKENS.colors.indigo[600]};">■</span> Moon/Mercury: ${moonPct}%</div>
        <div><span style="color:${DESIGN_TOKENS.colors.emerald[600]};">■</span> Mars/Saturn: ${marsPct + satPct}%</div>
      </div>
    </div>
  `;
}

// 12. Luck: Bhagya Multi-Pillar Gauge
export function renderLuckBhagyaGauge(score = 88, isHindi = false): string {
  return `
    <div style="background:#FFFDF5; border:1.5px solid ${DESIGN_TOKENS.colors.amber[300]}; border-radius:10px; padding:12px; text-align:center; margin:10px 0;" class="avoid-break">
      <div style="font-family:'Cinzel', serif; font-size:8.5pt; font-weight:700; color:${DESIGN_TOKENS.colors.amber[800]}; uppercase;">
        ${isHindi ? 'भाग्य एवं पूर्वपुण्य सूचकांक' : 'Bhagya & Divine Fortune Index'}
      </div>
      <div style="font-family:'Cinzel', serif; font-size:22pt; font-weight:900; color:${DESIGN_TOKENS.colors.amber[950]}; margin:2px 0;">
        ${score}/100
      </div>
      <div style="font-size:7.5pt; font-weight:700; color:${DESIGN_TOKENS.colors.emerald[700]}; background:${DESIGN_TOKENS.colors.emerald[50]}; display:inline-block; padding:2px 8px; border-radius:9999px;">
        ${isHindi ? 'उच्च भाग्य योग' : 'Strong Auspicious Flow'}
      </div>
    </div>
  `;
}

// 13. Stress: Cosmic Stress & Pressure Dial
export function renderStressPressureDial(stressPct = 32, isHindi = false): string {
  const isHigh = stressPct > 65;
  const color = isHigh ? DESIGN_TOKENS.colors.rose[600] : DESIGN_TOKENS.colors.emerald[600];

  return `
    <div style="background:#FFFFFF; border:1px solid ${DESIGN_TOKENS.colors.slate[200]}; border-radius:8px; padding:10px 14px; margin:10px 0;" class="avoid-break">
      <div style="display:flex; justify-content:space-between; font-size:8pt; font-weight:700; color:${DESIGN_TOKENS.colors.slate[700]};">
        <span>${isHindi ? 'मानसिक तनाव एवं दबाव' : 'Cosmic Anxiety & Mental Pressure'}</span>
        <span style="color:${color}; font-weight:800;">${stressPct}% (${isHigh ? 'High' : 'Optimal'})</span>
      </div>
      <div style="height:6px; background:${DESIGN_TOKENS.colors.slate[100]}; border-radius:3px; margin-top:4px; overflow:hidden;">
        <div style="width:${stressPct}%; height:100%; background:${color};"></div>
      </div>
    </div>
  `;
}

// 14. Relationship: Bond Synergy Circles
export function renderRelationshipSynergySVG(synergyScore = 84, isHindi = false): string {
  return `
    <div style="display:flex; justify-content:center; align-items:center; gap:12px; margin:10px 0;" class="avoid-break">
      <svg width="140" height="70" viewBox="0 0 140 70">
        <circle cx="45" cy="35" r="30" fill="${DESIGN_TOKENS.colors.amber[500]}" fill-opacity="0.3" stroke="${DESIGN_TOKENS.colors.amber[700]}" stroke-width="2"/>
        <circle cx="95" cy="35" r="30" fill="${DESIGN_TOKENS.colors.rose[500]}" fill-opacity="0.3" stroke="${DESIGN_TOKENS.colors.rose[700]}" stroke-width="2"/>
        <text x="70" y="39" text-anchor="middle" font-family="'Cinzel', serif" font-size="10pt" font-weight="800" fill="${DESIGN_TOKENS.colors.slate[900]}">${synergyScore}%</text>
      </svg>
      <div style="font-size:8pt; font-weight:700; color:${DESIGN_TOKENS.colors.amber[900]};">
        ${isHindi ? 'आत्मिक एवं वैचारिक मिलान' : 'Soul & Psychological Synergy'}
      </div>
    </div>
  `;
}

// 15. Communication: Mercury Expressiveness Bar
export function renderCommunicationExpressivenessBar(score = 80, isHindi = false): string {
  return `
    <div style="background:#EEF2FF; border:1px solid #C7D2FE; border-radius:8px; padding:8px 12px; margin:10px 0;" class="avoid-break">
      <div style="display:flex; justify-content:space-between; font-size:8pt; font-weight:700; color:#312E81;">
        <span>${isHindi ? 'बुध वाणी एवं अभिव्यक्ति' : 'Mercury Expressiveness & Speech Clarity'}</span>
        <span>${score}/100</span>
      </div>
      <div style="height:5px; background:#E0E7FF; border-radius:3px; margin-top:4px; overflow:hidden;">
        <div style="width:${score}%; height:100%; background:#6366F1;"></div>
      </div>
    </div>
  `;
}

// 16. Decision Confidence: Strategic Timing Matrix
export function renderDecisionConfidenceMatrix(score = 90, isHindi = false): string {
  return `
    <div style="background:#ECFDF5; border:1px solid #A7F3D0; border-radius:8px; padding:10px 14px; margin:10px 0;" class="avoid-break">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-family:'Cinzel', serif; font-size:9.5pt; font-weight:800; color:#064E3B;">${isHindi ? 'निर्णय लेबिलिटी एवं शुभ समय' : 'Decision Confidence Index'}</div>
          <div style="font-size:7.5pt; color:#047857;">${isHindi ? 'महत्वपूर्ण व्यावसायिक एवं व्यक्तिगत निर्णयों के लिए उत्तम समय' : 'Optimal window for signing contracts & critical steps'}</div>
        </div>
        <div style="font-family:'Cinzel', serif; font-size:16pt; font-weight:900; color:#065F46;">
          ${score}%
        </div>
      </div>
    </div>
  `;
}

// 17. North Indian Diamond Kundli Chart SVG
export function renderNorthIndianKundliSVG(
  lagnaSignIdx = 0,
  housePlanets: Record<number, string[]> = {
    1: ['Lg', 'Ju'],
    2: ['Ma'],
    5: ['Ke'],
    6: ['Sa'],
    9: ['Ve'],
    10: ['Su', 'Me'],
    11: ['Ra']
  },
  isHindi = false
): string {
  const SIGNS_SHORT_EN = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'];
  const SIGNS_SHORT_HI = ['मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const signs = isHindi ? SIGNS_SHORT_HI : SIGNS_SHORT_EN;

  const getSignNum = (h: number) => ((lagnaSignIdx + h - 1) % 12) + 1;
  const getSignName = (h: number) => signs[(lagnaSignIdx + h - 1) % 12];

  // Exact geometric centers for houses in 280x280 viewBox
  const houseCoords: Record<number, { x: number; y: number }> = {
    1: { x: 140, y: 75 },
    2: { x: 75, y: 32 },
    3: { x: 32, y: 75 },
    4: { x: 75, y: 140 },
    5: { x: 32, y: 205 },
    6: { x: 75, y: 248 },
    7: { x: 140, y: 205 },
    8: { x: 205, y: 248 },
    9: { x: 248, y: 205 },
    10: { x: 205, y: 140 },
    11: { x: 248, y: 75 },
    12: { x: 205, y: 32 }
  };

  let houseTexts = '';
  for (let h = 1; h <= 12; h++) {
    const { x, y } = houseCoords[h];
    const signNum = getSignNum(h);
    const planetsList = housePlanets[h] || [];
    const planets = planetsList.join(' ');

    const signY = planets ? y - 7 : y + 4;
    const planetsY = y + 9;
    const planetFontSize = planetsList.length > 2 ? '9.5' : '11';

    houseTexts += `
      <g>
        <!-- House ${h} Zodiac Sign Number -->
        <text x="${x}" y="${signY}" text-anchor="middle" dominant-baseline="central" font-family="Cinzel, Georgia, serif" font-size="12" font-weight="700" fill="#B45309">${signNum}</text>
        ${planets ? `<text x="${x}" y="${planetsY}" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans, sans-serif" font-size="${planetFontSize}" font-weight="800" fill="#1E293B">${planets}</text>` : ''}
      </g>
    `;
  }

  return `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 8px 0;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #78350F; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.08em; text-align: center;">
        ${isHindi ? 'जन्म कुण्डली (लग्न चक्र)' : 'Birth Chart (Lagna Kundli)'}
      </div>
      <div style="width: 240px; max-width: 100%; background: #FFFDF5; border: 2px solid #B45309; border-radius: 8px; box-shadow: 0 4px 12px rgba(180, 83, 9, 0.08); padding: 4px; box-sizing: border-box;">
        <svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280" style="display: block; width: 100%; height: auto; max-width: 100%;">
          <!-- Outer Boundary -->
          <rect x="10" y="10" width="260" height="260" fill="none" stroke="#B45309" stroke-width="2.5"/>
          <!-- Diagonal Inner Crosses -->
          <line x1="10" y1="10" x2="270" y2="270" stroke="#FDE68A" stroke-width="1.8"/>
          <line x1="270" y1="10" x2="10" y2="270" stroke="#FDE68A" stroke-width="1.8"/>
          <!-- Kendra Diamond (Houses 1, 4, 7, 10) -->
          <polygon points="140,10 270,140 140,270 10,140" fill="#FEF3C7" fill-opacity="0.25" stroke="#B45309" stroke-width="2"/>
          <!-- House 1 (Lagna) Highlight -->
          <polygon points="140,10 205,75 140,140 75,75" fill="#FDE68A" fill-opacity="0.45" stroke="#D97706" stroke-width="1.2"/>
          ${houseTexts}
        </svg>
      </div>
      <div style="font-size: 10px; font-weight: 600; color: #64748B; margin-top: 5px; text-align: center;">
        ${isHindi ? 'संख्याएँ राशियों को दर्शाती हैं • भाव 1 (लग्न)' : 'Numbers represent Zodiac Signs • House 1 is Lagna (Ascendant)'}
      </div>
    </div>
  `;
}

// 18. Standardized Three-Part Score Card (Why, What This Means, Next Step)
export function renderThreePartScoreCard({
  title,
  score,
  maxScore = 100,
  badgeText,
  whyThisScore,
  whatThisMeans,
  nextBestStep,
  isHindi = false,
  variant = 'amber',
  iconName
}: {
  title: string;
  score: number;
  maxScore?: number;
  badgeText?: string;
  whyThisScore: string;
  whatThisMeans: string;
  nextBestStep: string;
  isHindi?: boolean;
  variant?: 'amber' | 'emerald' | 'indigo' | 'saffron';
  iconName?: string;
}): string {
  const bgStyles = {
    amber: 'background: #FFFDF5; border: 1.5px solid #FDE68A;',
    emerald: 'background: #F0FDF4; border: 1.5px solid #BBF7D0;',
    indigo: 'background: #EEF2FF; border: 1.5px solid #C7D2FE;',
    saffron: 'background: #FFF7ED; border: 1.5px solid #FFEDD5;'
  };

  const titleColors = {
    amber: '#78350F',
    emerald: '#166534',
    indigo: '#3730A3',
    saffron: '#C2410C'
  };

  const defaultIcons = {
    amber: 'rocket',
    emerald: 'crown',
    indigo: 'compass',
    saffron: 'diamond'
  };

  const color = titleColors[variant];
  const activeIcon = iconName || defaultIcons[variant];
  const iconSvg = getReportSvgIcon(activeIcon, 17, color);

  return `
    <div style="${bgStyles[variant]} border-radius: 10px; padding: 10px 12px; margin-bottom: 8px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
        <span style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: ${color}; display: flex; align-items: center; gap: 6px;">
          ${iconSvg} ${title}
        </span>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 700; color: ${color};">
            ${score}/${maxScore}
          </span>
          ${badgeText ? `<span style="font-size: 11px; font-weight: 700; background: ${color}; color: #FFFFFF; padding: 2px 7px; border-radius: 9999px;">${badgeText}</span>` : ''}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr; gap: 5px; font-size: 12.5px; line-height: 1.35;">
        <div style="background: rgba(255,255,255,0.92); border-radius: 5px; padding: 5px 8px; border-left: 3px solid ${color};">
          <strong style="color: ${color}; font-size: 11.5px; font-weight: 700; display: inline-block; margin-right: 4px;">${isHindi ? 'यह स्कोर क्यों:' : 'Why this score:'}</strong><span style="color: #1E293B;">${whyThisScore}</span>
        </div>
        <div style="background: rgba(255,255,255,0.92); border-radius: 5px; padding: 5px 8px; border-left: 3px solid ${color};">
          <strong style="color: ${color}; font-size: 11.5px; font-weight: 700; display: inline-block; margin-right: 4px;">${isHindi ? 'इसका क्या मतलब है:' : 'What this means:'}</strong><span style="color: #1E293B;">${whatThisMeans}</span>
        </div>
        <div style="background: rgba(255,255,255,0.92); border-radius: 5px; padding: 5px 8px; border-left: 3px solid ${color};">
          <strong style="color: ${color}; font-size: 11.5px; font-weight: 700; display: inline-block; margin-right: 4px;">${isHindi ? 'आपका अगला कदम:' : 'Your next best step:'}</strong><span style="color: #1E293B;">${nextBestStep}</span>
        </div>
      </div>
    </div>
  `;
}

// 19. Planetary Card Renderer (Sun, Mercury, Mars, Jupiter)
export function renderPlanetaryCard({
  planetIcon,
  planetName,
  influence,
  strengthPct,
  whyItMatters,
  careerImpact,
  recommendation,
  isHindi = false
}: {
  planetIcon?: string;
  planetName: string;
  influence: string;
  strengthPct: number;
  whyItMatters: string;
  careerImpact: string;
  recommendation: string;
  isHindi?: boolean;
}): string {
  const cleanName = planetName.split(' ')[0];
  const iconSvg = planetIcon || getReportSvgIcon(cleanName, 18, '#78350F');

  return `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 4px; margin-bottom: 6px;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="display: inline-flex; align-items: center;">${iconSvg}</span>
          <span style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: #78350F;">${planetName}</span>
          <span style="font-size: 11.5px; color: #475569; font-weight: 500;">• ${influence}</span>
        </div>
        <span style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #047857; background: #ECFDF5; border: 1px solid #A7F3D0; padding: 2px 7px; border-radius: 9999px;">
          ${strengthPct}% ${isHindi ? 'बल' : 'Strength'}
        </span>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12.5px; line-height: 1.35;">
        <div>
          <strong style="color: #0F172A; display: block; margin-bottom: 1px; font-size: 11.5px; font-weight: 700;">${isHindi ? 'यह क्यों महत्वपूर्ण है:' : 'Why It Matters:'}</strong>
          <span style="color: #1E293B;">${whyItMatters}</span>
        </div>
        <div>
          <strong style="color: #0F172A; display: block; margin-bottom: 1px; font-size: 11.5px; font-weight: 700;">${isHindi ? 'करियर प्रभाव:' : 'Career Impact:'}</strong>
          <span style="color: #1E293B;">${careerImpact}</span>
        </div>
      </div>

      <div style="margin-top: 6px; background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 5px; padding: 5px 8px; font-size: 12.5px; color: #78350F; line-height: 1.35;">
        <strong style="font-size: 11.5px; font-weight: 700;">${isHindi ? 'सिफारिश:' : 'Recommendation:'}</strong> ${recommendation}
      </div>
    </div>
  `;
}

// 20. Global Mobility Visual Presentation
export function renderGlobalMobilityCard({
  score,
  explanation,
  bestRegions,
  suitablePeriod,
  recommendedAction,
  isHindi = false
}: {
  score: number;
  explanation: string;
  bestRegions: string[];
  suitablePeriod: string;
  recommendedAction: string;
  isHindi?: boolean;
}): string {
  return `
    <div style="background: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: #166534;">
            ${isHindi ? 'वैश्विक गतिशीलता और अंतर्राष्ट्रीय अवसर' : 'Global Mobility & Overseas Opportunity'}
          </span>
        </div>
        <span style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #15803D; background: #FFFFFF; border: 1px solid #86EFAC; padding: 2px 7px; border-radius: 9999px;">
          ${score}% ${isHindi ? 'वैश्विक अनुकूलता' : 'Global Mobility Score'}
        </span>
      </div>

      <p style="font-size: 12.5px; color: #14532D; line-height: 1.35; margin-bottom: 6px;">
        ${explanation}
      </p>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px; font-size: 12.5px;">
        <div style="background: #FFFFFF; border: 1px solid #BBF7D0; border-radius: 5px; padding: 5px 8px;">
          <strong style="color: #166534; display: block; margin-bottom: 1px; font-size: 11.5px; font-weight: 700;">${isHindi ? 'सर्वश्रेष्ठ क्षेत्र:' : 'Best Countries / Regions:'}</strong>
          <span style="color: #1E293B;">${bestRegions.join(', ')}</span>
        </div>
        <div style="background: #FFFFFF; border: 1px solid #BBF7D0; border-radius: 5px; padding: 5px 8px;">
          <strong style="color: #166534; display: block; margin-bottom: 1px; font-size: 11.5px; font-weight: 700;">${isHindi ? 'उपयुक्त अवधि:' : 'Suitable Period:'}</strong>
          <span style="color: #1E293B;">${suitablePeriod}</span>
        </div>
      </div>

      <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 5px; padding: 5px 8px; font-size: 12.5px; color: #065F46; line-height: 1.35;">
        <strong style="font-size: 11.5px; font-weight: 700;">${isHindi ? 'अनुशंसित कार्रवाई:' : 'Recommended Action:'}</strong> ${recommendedAction}
      </div>
    </div>
  `;
}

export interface RiskItem {
  title: string;
  level: string;
  levelBg: string;
  levelColor: string;
  why: string;
  howToReduce: string;
}

// 21. Compact Career Risk Analysis Grid
export function renderRiskCardGrid(risksInput?: RiskItem[], isHindi = false): string {
  const defaultRisks: RiskItem[] = [
    {
      title: isHindi ? 'करियर विकास व प्रगति में देरी का जोखिम' : 'Advancement & Growth Delay Risk',
      level: isHindi ? 'मध्यम' : 'Moderate',
      levelBg: '#FEF3C7',
      levelColor: '#92400E',
      why: isHindi ? '10वें भाव पर शनि की स्थिति मूल्यांकन और पदोन्नति में समय लेती है।' : 'Your birth chart indicates Saturn aspects your career house, requiring rigorous verification prior to major career elevation or rank progression.',
      howToReduce: isHindi ? 'उपलब्धियों का स्पष्ट रिकॉर्ड रखें और नियमित समीक्षा का अनुरोध करें।' : 'Maintain documented quarterly accomplishment metrics and request structured performance reviews.'
    },
    {
      title: isHindi ? 'गलत दिशात्मक कदम का जोखिम' : 'Wrong Strategic Move Risk',
      level: isHindi ? 'कम' : 'Low',
      levelBg: '#ECFDF5',
      levelColor: '#065F46',
      why: isHindi ? 'गुरु का सकारात्मक प्रभाव आपके दीर्घकालिक निर्णयों की रक्षा करता है।' : 'According to your chart, strong Jupiter placement protects your long-term decision discernment.',
      howToReduce: isHindi ? 'वक्र ग्रहों के समय में जल्दबाजी में निर्णय न लें।' : 'Avoid impulsive role or strategy transitions during retrograde timing windows.'
    },
    {
      title: isHindi ? 'आय में उतार-चढ़ाव जोखिम' : 'Income & Revenue Volatility Risk',
      level: isHindi ? 'कम-मध्यम' : 'Low-Moderate',
      levelBg: '#EFF6FF',
      levelColor: '#1E40AF',
      why: isHindi ? '11वें भाव के परिवर्तन से प्रोत्साहन आय या राजस्व में बदलाव होता है।' : 'Your birth chart reveals incentive payouts or variable revenues are tied to specific dasha timing cycles.',
      howToReduce: isHindi ? '6 महीने का वित्तीय आरक्षित कोष बनाएं।' : 'Maintain a 6-month capital buffer and diversify professional or business revenue streams.'
    },
    {
      title: isHindi ? 'निर्णय अनिर्णय जोखिम' : 'Decision Confidence Risk',
      level: isHindi ? 'कम' : 'Low',
      levelBg: '#ECFDF5',
      levelColor: '#065F46',
      why: isHindi ? 'सूर्य-बुध की युति बुद्धिमत्ता प्रदान करती है।' : 'This planetary combination grants strong decision clarity and strategic foresight.',
      howToReduce: isHindi ? 'महत्वपूर्ण अनुबंधों या सौदों से पहले चेकलिस्ट का उपयोग करें।' : 'Use a structured decision matrix before finalizing high-value contracts or commitments.'
    }
  ];

  const risks = risksInput && risksInput.length > 0 ? risksInput : defaultRisks;

  const cardsHtml = risks.map(r => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px; font-size: 8.5pt;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
        <strong style="color: #0F172A; font-size: 8.5pt;">${r.title}</strong>
        <span style="font-size: 7.5pt; font-weight: 800; background: ${r.levelBg}; color: ${r.levelColor}; padding: 2px 6px; border-radius: 9999px;">
          ${r.level}
        </span>
      </div>
      <div style="color: #475569; margin-bottom: 4px; line-height: 1.4;">
        <strong style="font-size: 8pt;">${isHindi ? 'कारण:' : 'Why:'}</strong> ${r.why}
      </div>
      <div style="color: #065F46; background: #F0FDF4; border-radius: 4px; padding: 4px 6px; line-height: 1.4;">
        <strong style="font-size: 8pt;">${isHindi ? 'जोखिम कैसे घटाएं:' : 'How to Reduce:'}</strong> ${r.howToReduce}
      </div>
    </div>
  `).join('');

  return `
    <div style="margin-bottom: 8px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 9pt; font-weight: 800; color: #78350F; margin-bottom: 6px; text-transform: uppercase;">
        ${isHindi ? 'करियर जोखिम विश्लेषण एवं बचाव' : 'CAREER RISK ANALYSIS & MITIGATION'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
        ${cardsHtml}
      </div>
    </div>
  `;
}

// 22. Ideal Career Path Visualization Card
import { IdealCareerPathResult } from './engine/idealCareerPathEngine';

export function renderIdealCareerPathCard(
  data: IdealCareerPathResult,
  isHindi: boolean = false
): string {
  const getItemIcon = (id: string) => {
    switch (id) {
      case 'corporate': return getReportSvgIcon('work', 13, '#0284C7');
      case 'business': return getReportSvgIcon('rocket', 13, '#D97706');
      case 'consulting': return getReportSvgIcon('lightbulb', 13, '#059669');
      case 'government': return getReportSvgIcon('shield', 13, '#1E40AF');
      case 'familyBusiness': return getReportSvgIcon('diamond', 13, '#0D9488');
      case 'international': return getReportSvgIcon('globe', 13, '#2563EB');
      case 'creativeMedia': return getReportSvgIcon('sparkle', 13, '#D946EF');
      case 'researchAcademia': return getReportSvgIcon('star', 13, '#6366F1');
      default: return getReportSvgIcon('briefcase', 13, '#B45309');
    }
  };

  return `
    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;" class="avoid-break">
      <!-- Section Title -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1.5px solid #FEF3C7; padding-bottom: 8px;">
        <div>
          <h3 style="font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; color: #78350F; margin: 0; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('direction', 18, '#78350F')} ${isHindi ? 'आपकी आदर्श करियर दिशा' : 'Your Ideal Career Path'}
          </h3>
          <p style="font-size: 11.5px; color: #92400E; margin: 2px 0 0 0; font-weight: 400;">
            ${isHindi ? 'आपकी जन्म कुंडली के अनुसार करियर मार्गों की अनुकूलता दर' : 'Astrology-driven career path suitability & long-term orientation'}
          </p>
        </div>
        <span style="font-size: 10.5px; font-weight: 600; background: #FEF3C7; color: #92400E; padding: 3px 10px; border-radius: 9999px; border: 1px solid #FDE68A; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('verified', 12, '#92400E')} ${isHindi ? '100% ज्योतिष-संचालित' : 'Deterministic Astro Score'}
        </span>
      </div>

      <!-- Progress Bars Grid (6 items) -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; margin-bottom: 14px;">
        ${data.scores.map(item => `
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; font-size: 12px;">
              <span style="font-weight: 500; color: #1E293B; display: flex; align-items: center; gap: 4px;">${getItemIcon(item.id)} ${item.title}</span>
              <span style="font-weight: 700; color: ${item.color}; font-family: 'Cinzel', serif;">${item.score}%</span>
            </div>
            <div style="width: 100%; height: 8px; background: #E2E8F0; border-radius: 9999px; overflow: hidden;">
              <div style="width: ${item.score}%; height: 100%; background: ${item.color}; border-radius: 9999px;"></div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Primary Recommendation Box -->
      <div style="background: #ECFDF5; border: 1.5px solid #A7F3D0; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <div>
            <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #047857; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px;">
              ${getReportSvgIcon('sparkle', 12, '#047857')} ${isHindi ? 'प्राथमिक करियर सिफारिश' : 'Primary Career Recommendation'}
            </span>
            <h4 style="font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; color: #065F46; margin: 2px 0 0 0; display: flex; align-items: center; gap: 6px;">
              ${getReportSvgIcon('briefcase', 18, '#065F46')} ${data.primary.title}
            </h4>
          </div>
          <div style="text-align: right; background: #FFFFFF; border: 1px solid #A7F3D0; border-radius: 8px; padding: 4px 10px;">
            <span style="font-size: 9.5px; font-weight: 600; color: #047857; display: block;">${isHindi ? 'आत्मविश्वास' : 'Confidence'}</span>
            <span style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #065F46;">${data.primary.score}%</span>
          </div>
        </div>
        <p style="font-size: 12px; color: #064E3B; margin: 0; line-height: 1.45; font-weight: 400;">
          ${data.primary.explanation}
        </p>
      </div>

      <!-- Secondary Recommendation Box -->
      <div style="background: #FEF3C7; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 10px 14px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #B45309; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('lightning', 12, '#B45309')} ${isHindi ? 'द्वितीयक अनुकूल मार्ग' : 'Also Well Suited For'}
          </span>
          <span style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E;">
            ${data.secondary.title} (${data.secondary.score}%)
          </span>
        </div>
        <p style="font-size: 11.5px; color: #78350F; margin: 0; line-height: 1.4; font-weight: 400;">
          ${data.secondary.explanation}
        </p>
      </div>

      <!-- Less Suitable Paths (if any) -->
      ${data.lessSuitable ? `
        <div style="background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 8px; padding: 8px 12px; margin-bottom: 10px;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748B; margin-bottom: 3px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('target', 12, '#64748B')} ${data.lessSuitable.title}
          </div>
          <div style="font-size: 11px; color: #334155; line-height: 1.4; font-weight: 400;">
            ${data.lessSuitable.items.map(i => `<strong style="font-weight: 600;">${i.title} (${i.score}%)</strong>`).join(', ')} — ${data.lessSuitable.note}
          </div>
        </div>
      ` : ''}

      <!-- Transition Guidance (if present) -->
      ${data.transitionGuidance && data.transitionGuidance.show ? `
        <div style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 10px; padding: 10px 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #1D4ED8; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px;">
              ${getReportSvgIcon('calendar', 13, '#1D4ED8')} ${isHindi ? 'अनुशंसित परिवर्तन समय' : 'Recommended Transition Window'}
            </span>
            <span style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E40AF; background: #FFFFFF; padding: 2px 8px; border-radius: 9999px; border: 1px solid #BFDBFE;">
              ${data.transitionGuidance.windowLabel}
            </span>
          </div>
          <p style="font-size: 11.5px; color: #1E3A8A; margin: 0; line-height: 1.4; font-weight: 400;">
            ${data.transitionGuidance.guidanceText}
          </p>
        </div>
      ` : ''}
    </div>
  `;
}


