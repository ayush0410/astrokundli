/**
 * AstroKundli AI — Rebuilt Deterministic Basic Kundli / General Life Report Generator
 * Foundational, chart-connected, print-safe self-discovery report.
 * 
 * Strict Astrological Integrity Principles:
 * 1. All astrological facts come exclusively from the verified AstrologyFactSheet.
 * 2. Dasha timing comes directly from the deterministic engine.
 * 3. Clear separation between Calculated Facts, Astrological Interpretation, and Practical Guidance.
 * 4. Simple, everyday language with no unnecessary Sanskrit jargon.
 * 5. No fatalistic, fear-based or guaranteed predictions.
 * 6. No arbitrary scores, percentages or fabricated precision.
 * 7. Full English and Hindi bilingual parity.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderCallout,
  renderPageHeader,
  renderPageFooter,
  renderCoverPageContainer,
  escapeHtml
} from '../designSystem/components';
import {
  renderNorthIndianKundliSVG
} from '../visualizationSystem';
import type {
  BasicReportInputData
} from './basicProfile';
import {
  deriveBasicProfile,
  cleanMarkdownText,
  SIGNS_EN,
  SIGNS_HI,
  PLANET_RULERS,
  PLANET_RULERS_HI
} from './basicProfile';

export type { BasicReportInputData };
export { deriveBasicProfile };

function extractParagraphs(text: string, maxParagraphs: number = 6): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 30 && !p.startsWith('#') && !p.startsWith('```'))
    .slice(0, maxParagraphs);
}

export function generateCompleteBasicReportHTML(data: BasicReportInputData): string {
  const seekerName = data.seekerName || data.name || 'Valued Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || '08:00 AM';
  const pob = data.pob || data.birthPlace || 'Not Provided';
  const orderId = data.orderId || "AK-FREE-1008";
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const reportText = data.reportText || "";
  
  const profile = deriveBasicProfile(data);
  const reportTitle = data.reportTitle || (isHindi ? 'स्वयं को खोजें — बेसिक वैदिक कुंडली' : 'Discover Yourself — Basic Kundli Report');

  const css = generateDesignSystemCss();
  const paragraphs = extractParagraphs(reportText, 5);
  const defaultIntro = isHindi
    ? 'वैदिक ज्योतिष आपके जन्म के समय आकाश में विद्यमान ग्रहों और राशियों की सटीक खगोलीय स्थिति का एक गणितीय मानचित्र है। यह रिपोर्ट आपके जन्म विवरणों के आधार पर आपके मूल स्वभाव, आंतरिक क्षमताओं, जीवन क्षेत्रों और वर्तमान समय चक्र का एक स्पष्ट, व्यावहारिक और संतुलित दृष्टिकोण प्रस्तुत करती है।'
    : 'Vedic astrology provides a precise mathematical map of celestial positions at the exact moment of your birth. This foundational report offers a clear, practical, and constructive perspective on your natural tendencies, inner strengths, key life sectors, and active life timing.';

  const isMetadataOrHeader = (text: string): boolean => {
    if (!text) return true;
    const l = text.toLowerCase();
    return (
      l.includes('astrokundli ai') ||
      l.includes('prepared for') ||
      l.includes('birth details') ||
      l.includes('analytical framework') ||
      l.includes('vedic nirayana system') ||
      l.includes('customer details') ||
      l.includes('seeker details') ||
      l.includes('personal details') ||
      l.includes('full name') ||
      l.includes('date of birth') ||
      l.includes('time of birth') ||
      l.includes('place of birth') ||
      l.includes('report id') ||
      l.includes('order id') ||
      l.includes('date of analysis') ||
      l.includes('system of analysis') ||
      l.includes('जन्म विवरण') ||
      l.includes('व्यक्तिगत विवरण') ||
      l.includes('विश्लेषण तिथि') ||
      l.includes('जन्म स्थान')
    );
  };

  const validIntroPara = paragraphs.find(p => !isMetadataOrHeader(p)) || '';
  const introParagraph = cleanMarkdownText(validIntroPara || defaultIntro);

  const TOTAL_PAGES = 6;

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const customerDetailsHtml = `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; width: 100%; box-sizing: border-box;">
      <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px; text-transform: uppercase;">
        ${isHindi ? 'जन्म एवं विश्लेषण विवरण' : 'Birth & Chart Details'}
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; color: #1E293B; text-align: left; line-height: 1.4;">
        <div><strong>${isHindi ? 'पूरा नाम' : 'Full Name'}:</strong> ${escapeHtml(seekerName)}</div>
        <div><strong>${isHindi ? 'जन्म तिथि' : 'Date of Birth'}:</strong> ${escapeHtml(dob)}</div>
        <div><strong>${isHindi ? 'जन्म समय' : 'Time of Birth'}:</strong> ${escapeHtml(tob)}</div>
        <div><strong>${isHindi ? 'जन्म स्थान' : 'Place of Birth'}:</strong> ${escapeHtml(pob)}</div>
        <div><strong>${isHindi ? 'रिपोर्ट आईडी' : 'Report ID'}:</strong> ${escapeHtml(orderId)}</div>
        <div><strong>${isHindi ? 'प्रणाली' : 'System'}:</strong> Vedic Nirayana (Lahiri Ayanamsha)</div>
      </div>
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    reportTitle,
    isHindi ? 'व्यक्तिगत स्वयं-खोज, ग्रह स्थिति एवं जीवन क्षेत्र विश्लेषण' : 'Personalized Self-Discovery & Foundation Astrological Blueprint',
    customerDetailsHtml,
    isHindi ? 'बेसिक वैदिक कुंडली' : 'PERSONALIZED BASIC KUNDLI',
    isHindi ? 'व्यक्तिगत स्वयं-खोज एवं वैदिक कुंडली विश्लेषण' : 'Personalized Self-Discovery & Kundli Analysis'
  );

  // ---------------------------------------------------------
  // Page 2: Executive Summary & Chart Overview
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? '1. कुंडली सारांश एवं मुख्य बिंदु' : '1. Kundli Overview & Core Coordinates', orderId);
  const page2Footer = renderPageFooter(reportTitle, 2, TOTAL_PAGES);

  const atAGlanceGrid = `
    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px;" class="avoid-break">
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #92400E; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">
          ${getReportSvgIcon('chart', 14, '#92400E')} ${isHindi ? 'लग्न राशि (Lagna)' : 'Ascendant (Lagna)'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 3px;">${profile.lagnaSignName}</div>
        <div style="font-size: 10.5px; color: #64748B; margin-top: 2px;">${profile.ascDegree.toFixed(2)}° (${profile.ascNakshatra} Pada ${profile.ascPada})</div>
        <div style="font-size: 10px; color: #B45309; font-weight: 600; margin-top: 2px;">${isHindi ? 'लग्नेश' : 'Lord'}: ${profile.ascLordDisplay}</div>
      </div>
      
      <div style="background: #F0F9FF; border: 1px solid #BAE6FD; border-radius: 8px; padding: 10px 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #0369A1; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">
          ${getReportSvgIcon('moon', 14, '#0284C7')} ${isHindi ? 'चंद्र राशि (Rashi)' : 'Moon Sign (Rashi)'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #0C4A6E; margin-top: 3px;">${profile.moonSignName}</div>
        <div style="font-size: 10.5px; color: #64748B; margin-top: 2px;">${profile.moonDegree.toFixed(2)}° (${profile.nakshatraName} Pada ${profile.pada})</div>
        <div style="font-size: 10px; color: #0284C7; font-weight: 600; margin-top: 2px;">${isHindi ? 'राशि स्वामी' : 'Lord'}: ${profile.moonLordDisplay}</div>
      </div>

      <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #B45309; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">
          ${getReportSvgIcon('sun', 14, '#B45309')} ${isHindi ? 'सूर्य राशि (Sun Sign)' : 'Sun Sign (Surya)'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 3px;">${profile.sunSignName}</div>
        <div style="font-size: 10.5px; color: #64748B; margin-top: 2px;">${profile.sunDegree.toFixed(2)}°</div>
        <div style="font-size: 10px; color: #B45309; font-weight: 600; margin-top: 2px;">${isHindi ? 'आत्म कारक' : 'Core Vitality'}</div>
      </div>
    </div>
  `;

  const northIndianKundliHtml = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const page2Content = `
    <div style="line-height: 1.45; color: #1E293B; margin-bottom: 10px; font-size: 12.5px;">
      ${introParagraph}
    </div>
    
    ${atAGlanceGrid}

    <div style="background: #FEF3C7; border: 1px solid #FDE68A; border-radius: 8px; padding: 8px 12px; margin-bottom: 10px; font-size: 12px; color: #78350F; line-height: 1.4; display: flex; align-items: center; gap: 8px;">
      ${getReportSvgIcon('compass', 18, '#B45309')}
      <div><strong>${isHindi ? 'मूल जीवन दिशा एवं स्वभाव विषय:' : 'Core Life Theme & Orientation:'}</strong> ${profile.lagnaProfile.coreTheme}</div>
    </div>

    ${northIndianKundliHtml}

    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px; font-size: 11.5px; color: #475569; line-height: 1.45; display: flex; align-items: flex-start; gap: 8px; margin-top: 10px;">
      ${getReportSvgIcon('lightbulb', 16, '#D97706')}
      <div>
        <strong>${isHindi ? 'इस संयोजन का व्यावहारिक महत्व:' : 'Practical Astrological Meaning:'}</strong> ${isHindi
          ? `आपके ${profile.lagnaSignName} लग्न और ${profile.moonSignName} चंद्र राशि का संयोजन आपको उच्च आदर्शों, व्यावहारिक धैर्य और बौद्धिक स्पष्टता का एक संतुलित आधार प्रदान करता है।`
          : `Your ${profile.lagnaSignName} Ascendant paired with a ${profile.moonSignName} Moon creates a dynamic balance of principled vision, steady emotional composure, and pragmatic focus.`}
      </div>
    </div>
  `;

  const executiveCard = renderCard({
    title: isHindi ? 'आपकी जन्म कुंडली एक नज़र में' : 'Your Birth Chart at a Glance',
    subtitle: isHindi ? 'वैदिक निरयण प्रणाली द्वारा सत्यापित खगोलीय स्थिति' : 'Verified Astronomical Positions & Birth Chart Visualization',
    content: page2Content
  });

  // ---------------------------------------------------------
  // Page 3: Core Personality, Planetary Influences & Growth Focus
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? '2. व्यक्तित्व, ग्रह प्रभाव एवं विकास क्षेत्र' : '2. Personality, Planetary Influences & Growth Areas', orderId);
  const page3Footer = renderPageFooter(reportTitle, 3, TOTAL_PAGES);

  const planetCardsHtml = profile.planetsDisplayData.map(p => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px; display: flex; align-items: center; justify-content: space-between; gap: 8px;" class="avoid-break">
      <div style="flex: 1;">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F;">${p.name}</span>
          <span style="font-size: 11px; font-weight: 600; color: #0369A1;">• ${p.degreeFormatted}</span>
          <span style="font-size: 10.5px; font-weight: 600; color: #64748B;">(${isHindi ? 'भाव' : 'House'} ${p.house}${p.isRetro ? (isHindi ? ', वक्री' : ', Retrograde') : ''})</span>
        </div>
        <div style="font-size: 11px; color: #334155; margin-top: 2px; line-height: 1.3;">
          ${p.roleDescription}
        </div>
      </div>
      <div style="text-align: right; min-width: 90px;">
        <div style="font-size: 10px; font-weight: 700; color: #059669; background: #ECFDF5; border: 1px solid #A7F3D0; padding: 2px 6px; border-radius: 4px; display: inline-block;">
          ${p.nakshatra} P${p.pada}
        </div>
      </div>
    </div>
  `).join('');

  const lagnaStrengthsHtml = profile.lagnaProfile.strengths.map((s, idx) => `
    <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px;" class="avoid-break">
      <div style="font-size: 11.5px; color: #065F46; line-height: 1.35; display: flex; align-items: flex-start; gap: 6px;">
        <span style="font-weight: 700;">✓</span>
        <span>${s}</span>
      </div>
    </div>
  `).join('');

  const lagnaGrowthHtml = profile.lagnaProfile.growthAreas.map((g, idx) => `
    <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px;" class="avoid-break">
      <div style="font-size: 11.5px; color: #92400E; line-height: 1.35; display: flex; align-items: flex-start; gap: 6px;">
        <span style="font-weight: 700;">→</span>
        <span>${g}</span>
      </div>
    </div>
  `).join('');

  const page3Content = `
    <!-- Personality & Temperament Summary -->
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('star', 16, '#92400E')} ${isHindi ? 'व्यक्तित्व एवं स्वाभाविक कार्यशैली' : 'Core Temperament & Behavioral Style'}
      </div>
      <div style="font-size: 12px; color: #1E293B; line-height: 1.45;">
        ${profile.lagnaProfile.personality} ${profile.lagnaProfile.temperament}
      </div>
    </div>

    <!-- 9 Planets Real-Life Roles -->
    <div style="margin-bottom: 10px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('jupiter', 16, '#78350F')} ${isHindi ? 'नवग्रह स्थिति एवं जीवन भूमिका' : 'Planetary Placements & Astrological Roles'}
      </div>
      ${planetCardsHtml}
    </div>

    <!-- Strengths vs Growth Areas Grid -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px;">
      <div>
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #065F46; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('star', 16, '#065F46')} ${isHindi ? 'स्वाभाविक क्षमताएं एवं शक्तियां' : 'Natural Strengths & Advantages'}
        </div>
        ${lagnaStrengthsHtml}
      </div>
      <div>
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('target', 16, '#92400E')} ${isHindi ? 'सकारात्मक विकास क्षेत्र' : 'Constructive Growth Areas'}
        </div>
        ${lagnaGrowthHtml}
      </div>
    </div>
  `;

  const page3Card = renderCard({
    title: isHindi ? 'ग्रह स्थिति, मूल स्वभाव एवं विकास के अवसर' : 'Planetary Influences, Personality & Growth Focus',
    subtitle: isHindi ? '9 ग्रहों की गणना, स्वाभाविक शक्तियां एवं सजगता बिंदु' : 'Mathematical Placements, Natural Talents & Mindful Self-Awareness',
    content: page3Content
  });

  // ---------------------------------------------------------
  // Page 4: 12 Houses Overview & Essential Life Pillars
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? '3. द्वादश भाव एवं जीवन के मुख्य स्तंभ' : '3. Twelve Houses & Essential Life Pillars', orderId);
  const page4Footer = renderPageFooter(reportTitle, 4, TOTAL_PAGES);

  const houseGridHtml = profile.housesOverview.map(h => `
    <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 6px 9px; margin-bottom: 4px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #78350F; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('chart', 13, '#B45309')} ${h.title}
        </div>
        <span style="font-size: 9.5px; font-weight: 700; background: #FEF3C7; color: #B45309; padding: 1px 6px; border-radius: 9999px;">
          ${h.signName} (${h.lordName})
        </span>
      </div>
      <div style="font-size: 10.5px; color: #334155; line-height: 1.3;">
        <strong>${h.focus}:</strong> ${h.description}
      </div>
      <div style="font-size: 9.5px; color: #64748B; margin-top: 1px; font-style: italic;">
        ${h.occupants}
      </div>
    </div>
  `).join('');

  const lifePillarsData = [
    {
      icon: 'career',
      title: isHindi ? 'कार्य एवं व्यावसायिक रुझान (Career & Work)' : 'Career & Vocational Orientation',
      summary: profile.lagnaProfile.workOrientation
    },
    {
      icon: 'chart',
      title: isHindi ? 'वित्तीय संसाधन एवं समृद्धि दृष्टिकोण (Wealth & Resources)' : 'Financial Foundation & Resource Approach',
      summary: profile.lagnaProfile.moneyApproach
    },
    {
      icon: 'relationship',
      title: isHindi ? 'संबंध एवं सामाजिक संवाद शैली (Relationships & Social Style)' : 'Interpersonal Harmony & Relationship Style',
      summary: profile.lagnaProfile.relationshipStyle
    },
    {
      icon: 'health',
      title: isHindi ? 'मानसिक संतुलन एवं भावनात्मक ऊर्जा (Emotional Balance)' : 'Emotional Balance & Inner Drive',
      summary: `${profile.moonProfile.nature} ${profile.moonProfile.processingStyle}`
    }
  ];

  const lifePillarsHtml = lifePillarsData.map(lp => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 8px 10px; margin-bottom: 6px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 3px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon(lp.icon as any, 14, '#B45309')} ${lp.title}
      </div>
      <div style="font-size: 11px; color: #1E293B; line-height: 1.4;">
        ${lp.summary}
      </div>
    </div>
  `).join('');

  const page4Content = `
    <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
      ${getReportSvgIcon('chart', 16, '#78350F')} ${isHindi ? 'द्वादश भाव सारांश (12 Houses Snapshot)' : '12 Houses Summary Snapshot'}
    </div>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 10px;">
      ${houseGridHtml}
    </div>

    <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
      ${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'चार प्रमुख जीवन स्तंभ (Four Core Life Pillars)' : 'Four Core Life Pillars Synthesis'}
    </div>
    
    ${lifePillarsHtml}
  `;

  const page4Card = renderCard({
    title: isHindi ? 'जीवन के 12 भाव एवं प्रमुख जीवन क्षेत्र' : 'The 12 Houses of Life & Core Life Dimensions',
    subtitle: isHindi ? 'प्रत्येक भाव का कार्यक्षेत्र, राशि आधिपत्य एवं मुख्य जीवन स्तंभ' : 'House Domains, Sign Lordships & Practical Life Pillars',
    content: page4Content
  });

  // ---------------------------------------------------------
  // Page 5: Current Life Phase (Dasha Timing) & Practical Guidance
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? '4. वर्तमान समय चक्र एवं दैनिक जीवनशैली' : '4. Current Life Phase & Balanced Living Guidance', orderId);
  const page5Footer = renderPageFooter(reportTitle, 5, TOTAL_PAGES);

  const activeDashaCardHtml = `
    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #78350F; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('calendar', 16, '#B45309')} ${isHindi ? 'सक्रिय दशा कालखंड:' : 'Active Planetary Period:'} ${profile.currentDasha.activeMahadasha}–${profile.currentDasha.activeAntardasha}
        </div>
        <span style="font-size: 10.5px; font-weight: 700; background: #FEF3C7; color: #92400E; padding: 2px 8px; border-radius: 9999px; border: 1px solid #FCD34D;">
          ${profile.currentDasha.antardashaStartDate} → ${profile.currentDasha.antardashaEndDate}
        </span>
      </div>
      
      <div style="font-size: 12px; color: #92400E; font-weight: 600; margin-bottom: 4px;">
        ${profile.dashaTheme.title}
      </div>
      
      <div style="font-size: 11.5px; color: #451A03; line-height: 1.45; margin-bottom: 6px;">
        ${profile.dashaTheme.theme}
      </div>

      <div style="background: #FFFFFF; border: 1px solid #FDE68A; border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #78350F; line-height: 1.4;">
        <strong>${isHindi ? 'वर्तमान प्राथमिकता:' : 'Key Focus:'}</strong> ${profile.dashaTheme.focus}
      </div>
    </div>
  `;

  const upcomingDashasHtml = profile.upcomingAntardashas.map(u => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 6px; padding: 6px 10px; margin-bottom: 5px;" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
        <span style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #78350F;">${u.periodName}</span>
        <span style="font-size: 10px; font-weight: 600; color: #64748B;">${u.startDate} → ${u.endDate}</span>
      </div>
      <div style="font-size: 11px; color: #334155; line-height: 1.35;">
        ${u.theme}
      </div>
    </div>
  `).join('');

  const remediesBlockHtml = `
    <div style="background: #FFFFFF; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px 14px;">
      <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #78350F; margin-bottom: 8px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #FEF3C7; padding-bottom: 6px;">
        ${getReportSvgIcon('remedy', 18, '#78350F')} ${isHindi ? 'दैनिक जीवनशैली एवं सकारात्मक आदतें' : 'Constructive Daily Habits & Lifestyle Alignment'}
      </div>

      <!-- Mindset -->
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 10px; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #92400E; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('health', 14, '#92400E')} ${isHindi ? 'मानसिक एकाग्रता एवं ध्यान' : 'Mindset & Mental Clarity'}
        </div>
        <div style="font-size: 11px; color: #1E293B; line-height: 1.4;">
          ${profile.remedies.mindset}
        </div>
      </div>

      <!-- Routine -->
      <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 6px; padding: 8px 10px; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #1E40AF; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('compass', 14, '#1E40AF')} ${isHindi ? 'दैनिक दिनचर्या एवं कार्य कुशलता' : 'Daily Rhythm & Productivity'}
        </div>
        <div style="font-size: 11px; color: #1E3A8A; line-height: 1.4;">
          ${profile.remedies.routine}
        </div>
      </div>

      <!-- Communication -->
      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #166534; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('chat', 14, '#166534')} ${isHindi ? 'संवाद एवं संबंध सामंजस्य' : 'Mindful Communication & Relationships'}
        </div>
        <div style="font-size: 11px; color: #14532D; line-height: 1.4;">
          ${profile.remedies.communication}
        </div>
      </div>

      <!-- Affirmation & Lucky Elements -->
      <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 8px;">
        <div style="background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 6px; padding: 8px 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #6B21A8; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('mantra', 14, '#6B21A8')} ${isHindi ? 'सकारात्मक संकल्प (Affirmation)' : 'Personal Affirmation'}
          </div>
          <div style="font-size: 11px; color: #581C87; line-height: 1.35; font-style: italic;">
            ${profile.remedies.affirmation}
          </div>
        </div>

        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #92400E; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('direction', 14, '#92400E')} ${isHindi ? 'शुभ अनुकूल तत्व' : 'Harmonious Factors'}
          </div>
          <div style="font-size: 10.5px; color: #78350F; line-height: 1.35;">
            <strong>${isHindi ? 'रंग:' : 'Color:'}</strong> ${profile.remedies.beneficialColor}<br/>
            <strong>${isHindi ? 'दिन:' : 'Day:'}</strong> ${profile.remedies.beneficialDay}<br/>
            <strong>${isHindi ? 'दिशा:' : 'Direction:'}</strong> ${profile.remedies.focalDirection}
          </div>
        </div>
      </div>
    </div>
  `;

  const page5Content = `
    <!-- Active Dasha Period -->
    ${activeDashaCardHtml}

    <!-- Upcoming Windows -->
    <div style="margin-bottom: 10px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 5px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'आगामी समयावधि एवं विकास के चरण' : 'Upcoming Timeline Windows'}
      </div>
      ${upcomingDashasHtml}
    </div>

    <!-- Daily Guidance -->
    ${remediesBlockHtml}
  `;

  const page5Card = renderCard({
    title: isHindi ? 'समय चक्र (दशा) एवं सकारात्मक जीवनशैली' : 'Planetary Timing (Dasha) & Balanced Living',
    subtitle: isHindi ? 'वर्तमान सक्रिय ग्रह दशा, आगामी समयरेखा एवं व्यावहारिक आदतें' : 'Active Dasha Phase, Upcoming Timeline & Constructive Daily Practices',
    content: page5Content
  });

  // ---------------------------------------------------------
  // Page 6: Summary, Personal Agency & Continuing Your Journey
  // ---------------------------------------------------------
  const page6Header = renderPageHeader(isHindi ? '5. परामर्श सारांश एवं अगली यात्रा' : '5. Consultation Summary & Next Steps', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, TOTAL_PAGES);

  const upgradeHtml = `
    <div style="display: flex; flex-direction: column; justify-content: space-between; height: 235mm; box-sizing: border-box; padding: 10px 4px;" class="avoid-break">
      <div>
        <div style="text-align: center; margin-bottom: 14px;">
          <div style="font-family: 'Cinzel', serif; font-size: 19px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; justify-content: center; gap: 8px;">
            ${getReportSvgIcon('star', 20, '#B45309')} ${isHindi ? 'अपनी ज्योतिषीय यात्रा को आगे बढ़ाएं' : 'Continue Your Personalized Astrological Journey'}
          </div>
          <p style="font-size: 12px; color: #475569; max-width: 520px; margin: 0 auto; line-height: 1.45;">
            ${isHindi
              ? 'यह बेसिक कुंडली रिपोर्ट आपके मूल स्वरूप और जीवन क्षेत्रों का एक ठोस प्रारंभिक मानचित्र है। विशिष्ट जीवन क्षेत्रों में गहन मार्गदर्शन के लिए हमारी समर्पित रिपोर्ट देखें:'
              : 'This foundational Kundli report provides an authoritative starting map of your chart. For deep, specialized guidance in specific life domains, explore our dedicated reports:'}
          </p>
        </div>

        <!-- Catalogue Grid with Exact Product Links -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;">
          <!-- 1. 2026 Life Forecast -->
          <a href="https://astrokundliai.com/?plan=yearly#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px 14px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('calendar', 16, '#92400E')} 2026 Life Forecast
                </span>
                <span style="font-size: 10px; font-weight: 800; background: #FEF3C7; color: #92400E; padding: 2px 7px; border-radius: 9999px; border: 1px solid #FCD34D;">${isHindi ? 'देखें →' : 'Explore →'}</span>
              </div>
              <p style="font-size: 11px; color: #451A03; line-height: 1.4; margin: 0;">
                ${isHindi
                  ? 'माह-दर-माह 12 महीने का विस्तृत रोडमैप, प्रमुख अवसर खिड़कियां और वर्ष 2026 के महत्वपूर्ण गोचर प्रभाव।'
                  : 'Complete 12-month month-by-month roadmap, key opportunity periods, and major planetary transit forecasts.'}
              </p>
            </div>
          </a>

          <!-- 2. Career & Wealth Blueprint -->
          <a href="https://astrokundliai.com/?plan=career#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #ECFDF5; border: 1.5px solid #A7F3D0; border-radius: 10px; padding: 12px 14px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #065F46; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('career', 16, '#065F46')} Career & Wealth Blueprint
                </span>
                <span style="font-size: 10px; font-weight: 800; background: #D1FAE5; color: #065F46; padding: 2px 7px; border-radius: 9999px; border: 1px solid #6EE7B7;">${isHindi ? 'देखें →' : 'Explore →'}</span>
              </div>
              <p style="font-size: 11px; color: #047857; line-height: 1.4; margin: 0;">
                ${isHindi
                  ? 'वित्तीय विकास खिड़कियां, नेतृत्व क्षमता, उपयुक्त व्यावसायिक क्षेत्र और दीर्घकालिक समृद्धि रणनीति।'
                  : 'In-depth analysis of financial growth windows, leadership style, ideal vocational sectors, and wealth preservation.'}
              </p>
            </div>
          </a>

          <!-- 3. Relationship Blueprint -->
          <a href="https://astrokundliai.com/?plan=marriage#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #EFF6FF; border: 1.5px solid #BFDBFE; border-radius: 10px; padding: 12px 14px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E40AF; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('relationship', 16, '#1E40AF')} Relationship Blueprint
                </span>
                <span style="font-size: 10px; font-weight: 800; background: #DBEAFE; color: #1E40AF; padding: 2px 7px; border-radius: 9999px; border: 1px solid #93C5FD;">${isHindi ? 'देखें →' : 'Explore →'}</span>
              </div>
              <p style="font-size: 11px; color: #1E3A8A; line-height: 1.4; margin: 0;">
                ${isHindi
                  ? 'संबंध समयरेखा, अनुकूल जीवनसाथी गुण, साझेदारी सामंजस्य और गहरे भावनात्मक संतुलन के व्यावहारिक उपाय।'
                  : 'Partnership dynamics, relationship timing windows, emotional compatibility patterns, and mindful harmony guidance.'}
              </p>
            </div>
          </a>

          <!-- 4. Compatibility Analysis -->
          <a href="https://astrokundliai.com/?plan=match#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #FFF0F6; border: 1.5px solid #FCC2D7; border-radius: 10px; padding: 12px 14px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #9C36B5; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('twohearts', 16, '#9C36B5')} Compatibility Analysis
                </span>
                <span style="font-size: 10px; font-weight: 800; background: #FCE7F3; color: #9C36B5; padding: 2px 7px; border-radius: 9999px; border: 1px solid #F472B6;">${isHindi ? 'देखें →' : 'Explore →'}</span>
              </div>
              <p style="font-size: 11px; color: #701A75; line-height: 1.4; margin: 0;">
                ${isHindi
                  ? '36-गुण मिलान, अष्टकूट गुण तालिका, मांगलिक विचार और दो व्यक्तियों के बीच भावनात्मक व स्वभाविक अनुकूलता।'
                  : 'Authoritative 36-Guna Ashtakoot analysis, emotional resonance, long-term stability, and constructive mutual understanding.'}
              </p>
            </div>
          </a>
        </div>
      </div>

      <!-- Professional Sign-off & Philosophy -->
      <div style="text-align: center; border-top: 1px solid #E2E8F0; padding-top: 14px;">
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; color: #78350F; margin-bottom: 2px;">
          ${isHindi ? 'शांति एवं प्रसन्नता,' : 'Peace & Happiness,'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 700; color: #92400E; margin-bottom: 6px;">
          AstroKundli AI
        </div>
        <p style="font-size: 11.5px; color: #64748B; font-style: italic; max-width: 480px; margin: 0 auto 10px auto; line-height: 1.4;">
          ${isHindi
            ? '‘आपकी जन्म कुंडली आपकी अंतर्निहित क्षमताओं और ब्रह्मांडीय समय का मानचित्र है। आपके सजग निर्णय और कर्म आपके भविष्य का निर्माण करते हैं।’'
            : '"Your birth chart reveals innate potential and celestial timing. Your conscious choices and purposeful actions shape your path."'}
        </p>
        <div style="font-size: 11px; color: #94A3B8;">
          <a href="https://astrokundliai.com" target="_blank" style="color: #B45309; text-decoration: none; font-weight: 700;">https://astrokundliai.com</a>
        </div>
      </div>
    </div>
  `;

  return `
    <!DOCTYPE html>
    <html lang="${isHindi ? 'hi' : 'en'}">
    <head>
      <meta charset="UTF-8"/>
      <title>${escapeHtml(seekerName)} — ${escapeHtml(reportTitle)}</title>
      <style>
        ${css}
      </style>
    </head>
    <body class="report-body">
      <!-- Page 1: Cover -->
      ${coverHtml}

      <!-- Page 2: Kundli Overview & Core Coordinates -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${executiveCard}
        ${page2Footer}
      </div>

      <!-- Page 3: Personality, Planetary Influences & Growth Areas -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Card}
        ${page3Footer}
      </div>

      <!-- Page 4: Twelve Houses & Core Life Dimensions -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Card}
        ${page4Footer}
      </div>

      <!-- Page 5: Planetary Timing (Dasha) & Balanced Living -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Card}
        ${page5Footer}
      </div>

      <!-- Page 6: Summary & Continuing Your Journey -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${upgradeHtml}
        ${page6Footer}
      </div>
    </body>
    </html>
  `;
}
