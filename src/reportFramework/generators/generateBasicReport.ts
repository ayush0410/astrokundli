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
  escapeHtml
} from '../designSystem/components';
import {
  renderSummaryFirstPage,
  buildBirthLine,
  formatReadableDate,
  extractSummaryHints,
  stripSummaryHints
} from '../designSystem/summaryPage';
import {
  renderNorthIndianKundliSVG
} from '../visualizationSystem';
import type {
  BasicReportInputData,
  BasicLifePillar
} from './basicProfile';
import {
  deriveBasicProfile,
  deriveFourCoreLifePillars,
  cleanMarkdownText,
  SIGNS_EN,
  SIGNS_HI,
  PLANET_RULERS,
  PLANET_RULERS_HI
} from './basicProfile';
import { getForecastYear } from '../../lib/forecastYear';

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
  const rawReportText = data.reportText || "";
  const summaryHints = extractSummaryHints(rawReportText);
  const reportText = stripSummaryHints(rawReportText);
  
  const profile = deriveBasicProfile(data);
  const reportTitle = data.reportTitle || (isHindi ? 'स्वयं को खोजें — बेसिक कुंडली' : 'Discover Yourself — Free Kundli');

  const css = generateDesignSystemCss();
  const paragraphs = extractParagraphs(reportText, 5);
  const defaultIntro = isHindi
    ? 'वैदिक ज्योतिष आपके जन्म के समय आकाश में विद्यमान ग्रहों और राशियों की सटीक खगोलीय स्थिति का एक गणितीय मानचित्र है। यह रिपोर्ट आपके जन्म विवरणों के आधार पर आपके मूल स्वभाव, आंतरिक क्षमताओं, जीवन क्षेत्रों और वर्तमान समय चक्र का एक स्पष्ट, व्यावहारिक और संतुलित दृष्टिकोण प्रस्तुत करती है।'
    : 'Your Kundli is a map of where the planets were at the moment you were born. This page shows the three placements that matter most for everyday life: your Ascendant (how you come across), your Moon sign (how you feel) and your Sun sign (what drives you).';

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
  const firstName = (seekerName || '').trim().split(/\s+/)[0] || seekerName;
  const nextChapter = profile.upcomingAntardashas.find(u => String(u.startDate) > String(profile.currentDasha.antardashaStartDate));
  const coverHtml = renderSummaryFirstPage({
    isHindi,
    reportTitle,
    seekerName,
    birthLine: buildBirthLine(dob, tob, pob, isHindi),
    orderId,
    headline: summaryHints.oneLine || (isHindi
      ? `${firstName}, ${profile.lagnaProfile.personality}`
      : `${profile.lagnaProfile.personality}`),
    keyFacts: [
      {
        label: isHindi ? 'लग्न · लोग आपको कैसे देखते हैं' : 'Ascendant · how you come across',
        value: profile.lagnaSignName,
        note: profile.lagnaProfile.coreTheme
      },
      {
        label: isHindi ? 'चंद्र राशि · आप कैसा महसूस करते हैं' : 'Moon sign · how you feel',
        value: profile.moonSignName,
        note: profile.moonProfile.title
      },
      {
        label: isHindi ? 'नक्षत्र' : 'Birth star (Nakshatra)',
        value: profile.nakshatraName,
        note: isHindi ? `चंद्रमा का नक्षत्र, चरण ${profile.pada}` : `The star your Moon was in, part ${profile.pada} of 4`
      }
    ],
    aboutYou: [
      ...summaryHints.traits,
      profile.lagnaProfile.strengths[0],
      profile.moonProfile.nature,
      profile.lagnaProfile.growthAreas[0]
    ].filter(Boolean).slice(0, 3),
    bestPeriod: {
      label: isHindi ? 'अभी आपका जीवन अध्याय' : 'Your current life chapter',
      when: `${formatReadableDate(profile.currentDasha.antardashaStartDate, isHindi)} – ${formatReadableDate(profile.currentDasha.antardashaEndDate, isHindi)}`,
      why: `${profile.dashaTheme.title}. ${profile.dashaTheme.focus}`
    },
    carefulPeriod: nextChapter ? {
      label: isHindi ? 'अगला अध्याय शुरू होगा' : 'Next chapter begins',
      when: formatReadableDate(nextChapter.startDate, isHindi),
      why: nextChapter.theme
    } : undefined,
    doThis: [
      profile.dashaTheme.focus,
      profile.moonProfile.groundingAdvice,
      profile.remedies.routine
    ],
    contents: [
      { title: isHindi ? 'आपका व्यक्तित्व और ग्रह' : 'Your personality and planets', page: 2 },
      { title: isHindi ? 'करियर, स्वास्थ्य, धन और रिश्ते' : 'Career, health, money and relationships', page: 3 },
      { title: isHindi ? 'आपका समय चक्र और आदतें' : 'Your timing and daily habits', page: 4 },
      { title: isHindi ? 'आपकी जन्म कुंडली (संदर्भ)' : 'Your birth chart (reference)', page: 5 },
      { title: isHindi ? 'आगे क्या पढ़ें' : 'What to read next', page: 6 }
    ]
  });

  // ---------------------------------------------------------
  // Page 2: Executive Summary & Chart Overview
  // ---------------------------------------------------------
  const page2Header = renderPageHeader(isHindi ? 'आपकी जन्म कुंडली' : 'Your birth chart', orderId);
  const page2Footer = renderPageFooter(reportTitle, 5, TOTAL_PAGES);

  const atAGlanceGrid = `
    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px;" class="avoid-break">
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #92400E; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">
          ${getReportSvgIcon('chart', 14, '#92400E')} ${isHindi ? 'लग्न राशि (Lagna)' : 'Ascendant (Lagna)'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 3px;">${profile.lagnaSignName}</div>
        <div style="font-size: 10px; color: #64748B; margin-top: 2px;">${profile.ascDegree.toFixed(2)}° (${profile.ascNakshatra} P${profile.ascPada})</div>
        <div style="font-size: 9.5px; color: #92400E; font-weight: 600; margin-top: 2px;">${isHindi ? 'व्यक्तित्व एवं दृष्टिकोण' : 'Personality & Outlook'}</div>
      </div>
      
      <div style="background: #F0F9FF; border: 1px solid #BAE6FD; border-radius: 8px; padding: 10px 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #0369A1; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">
          ${getReportSvgIcon('moon', 14, '#0284C7')} ${isHindi ? 'चंद्र राशि (Rashi)' : 'Moon Sign (Rashi)'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #0C4A6E; margin-top: 3px;">${profile.moonSignName}</div>
        <div style="font-size: 10px; color: #64748B; margin-top: 2px;">${profile.moonDegree.toFixed(2)}° (${profile.nakshatraName} P${profile.pada})</div>
        <div style="font-size: 9.5px; color: #0284C7; font-weight: 600; margin-top: 2px;">${isHindi ? 'मन एवं भावनाएं' : 'Mind & Emotions'}</div>
      </div>

      <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 8px; text-align: center;">
        <div style="font-size: 10px; font-weight: 700; color: #B45309; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 4px;">
          ${getReportSvgIcon('sun', 14, '#B45309')} ${isHindi ? 'सूर्य राशि (Sun Sign)' : 'Sun Sign (Surya)'}
        </div>
        <div style="font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #78350F; margin-top: 3px;">${profile.sunSignName}</div>
        <div style="font-size: 10px; color: #64748B; margin-top: 2px;">${profile.sunDegree.toFixed(2)}°</div>
        <div style="font-size: 9.5px; color: #B45309; font-weight: 600; margin-top: 2px;">${isHindi ? 'आत्मविश्वास एवं प्रेरणा' : 'Drive & Confidence'}</div>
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
      <div><strong>${isHindi ? 'व्यक्तित्व का सार:' : 'Your Personality at a Glance:'}</strong> ${profile.lagnaProfile.coreTheme}</div>
    </div>

    ${northIndianKundliHtml}

    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px; font-size: 11.5px; color: #475569; line-height: 1.45; display: flex; align-items: flex-start; gap: 8px; margin-top: 10px;">
      ${getReportSvgIcon('lightbulb', 16, '#D97706')}
      <div>
        <strong>${isHindi ? 'इस संयोजन का व्यावहारिक अर्थ:' : 'What This Means for You:'}</strong> ${isHindi
          ? `${profile.lagnaSignName} लग्न बताता है कि लोग आपको कैसे देखते हैं: ${profile.lagnaProfile.coreTheme}। ${profile.moonSignName} चंद्र बताता है कि आप भीतर से कैसा महसूस करते हैं: ${profile.moonProfile.nature}`
          : `Your ${profile.lagnaSignName} Ascendant is how people experience you: ${profile.lagnaProfile.coreTheme.toLowerCase()}. Your ${profile.moonSignName} Moon is how you feel inside: ${profile.moonProfile.nature.charAt(0).toLowerCase() + profile.moonProfile.nature.slice(1)}`}
      </div>
    </div>
  `;

  const executiveCard = renderCard({
    title: isHindi ? 'आपकी जन्म कुंडली' : 'Your birth chart',
    subtitle: isHindi ? 'आपके जन्म के समय ग्रहों की स्थिति (लाहिड़ी अयनांश)' : 'Where the planets were when you were born (Lahiri Ayanamsa)',
    content: page2Content
  });

  // ---------------------------------------------------------
  // Page 3: Core Personality, Planetary Influences & Growth Focus
  // ---------------------------------------------------------
  const page3Header = renderPageHeader(isHindi ? 'आपका व्यक्तित्व' : 'Your personality', orderId);
  const page3Footer = renderPageFooter(reportTitle, 2, TOTAL_PAGES);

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
        ${getReportSvgIcon('star', 16, '#92400E')} ${isHindi ? 'आपका व्यक्तित्व' : 'Your Personality'}
      </div>
      <div style="font-size: 12px; color: #1E293B; line-height: 1.45;">
        ${profile.lagnaProfile.personality} ${profile.lagnaProfile.temperament}
      </div>
    </div>

    <!-- 9 Planets Real-Life Roles -->
    <div style="margin-bottom: 10px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('jupiter', 16, '#78350F')} ${isHindi ? 'नवग्रह स्थिति एवं दैनिक जीवन में प्रभाव' : 'Planetary Placements & What They Mean for You'}
      </div>
      ${planetCardsHtml}
    </div>

    <!-- Strengths vs Growth Areas Grid -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px;">
      <div>
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #065F46; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('star', 16, '#065F46')} ${isHindi ? 'आपकी स्वाभाविक ताकत' : 'Your Natural Strengths'}
        </div>
        ${lagnaStrengthsHtml}
      </div>
      <div>
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('target', 16, '#92400E')} ${isHindi ? 'सुधार के अवसर' : 'Areas You Can Improve'}
        </div>
        ${lagnaGrowthHtml}
      </div>
    </div>
  `;

  const page3Card = renderCard({
    title: isHindi ? 'ग्रह प्रभाव, व्यक्तित्व एवं सुधार के अवसर' : 'Planetary Influences, Personality & Areas to Improve',
    subtitle: isHindi ? '9 ग्रहों की स्थिति, स्वाभाविक शक्तियां एवं व्यावहारिक सजगता' : 'Planetary Positions, Natural Talents & Practical Self-Awareness',
    content: page3Content
  });

  // ---------------------------------------------------------
  // Page 4: Four Core Life Pillars Synthesis
  // ---------------------------------------------------------
  const page4Header = renderPageHeader(isHindi ? 'जीवन के चार क्षेत्र' : 'Four areas of your life', orderId);
  const page4Footer = renderPageFooter(reportTitle, 3, TOTAL_PAGES);

  const pillars: BasicLifePillar[] = (profile as any).fourLifePillars || deriveFourCoreLifePillars(
    profile.lagnaSignIdx,
    profile.moonSignIdx,
    isHindi,
    profile.housesOverview,
    {
      lagnaSignIdx: profile.lagnaSignIdx,
      moonSignIdx: profile.moonSignIdx,
      sunSignIdx: profile.sunSignIdx,
      housePlanets: profile.housePlanets,
      planetsArray: (profile as any).planetsDisplayData,
      activeMahadasha: profile.currentDasha?.activeMahadasha,
      activeAntardasha: profile.currentDasha?.activeAntardasha,
      housesOverview: profile.housesOverview,
      reportText: data.reportText
    }
  );

  const lifePillarsHtml = pillars.map(lp => `
    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; margin-bottom: 11px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);" class="avoid-break">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon(lp.icon as any, 16, '#B45309')} ${lp.title}
        </div>
        <span style="font-size: 10px; font-weight: 600; color: #92400E; background: #FEF3C7; border: 1px solid #FDE68A; padding: 2px 8px; border-radius: 4px;">
          ${lp.badge}
        </span>
      </div>
      <div style="font-size: 11px; color: #1E293B; line-height: 1.48;">
        <div style="margin-bottom: 5px;">
          <strong style="color: #475569;">${isHindi ? 'कुंडली संकेत एवं प्रभाव:' : 'Chart Indication & Daily Life:'}</strong> ${lp.chartSuggestion} ${lp.dailyImpact}
        </div>
        <div>
          <strong style="color: #065F46;">${isHindi ? 'ताकत एवं व्यावहारिक कदम:' : 'Strengths & Practical Guidance:'}</strong> ${lp.strengthsAndChallenges} ${lp.practicalGuidance}
        </div>
      </div>
    </div>
  `).join('');

  const page4Content = `
    <div style="margin-top: 2px;">
      ${lifePillarsHtml}
    </div>
  `;

  const page4Card = renderCard({
    title: isHindi ? 'चार प्रमुख जीवन स्तंभ' : 'Four Core Life Pillars Synthesis',
    subtitle: isHindi
      ? 'करियर, स्वास्थ्य, धन एवं संबंधों का जन्म कुंडली आधारित व्यावहारिक विश्लेषण'
      : 'Chart-Grounded Synthesis Across Career, Health, Wealth & Relationships',
    content: page4Content
  });

  // ---------------------------------------------------------
  // Page 5: Current Life Phase (Dasha Timing) & Practical Guidance
  // ---------------------------------------------------------
  const page5Header = renderPageHeader(isHindi ? 'आपका समय चक्र' : 'Your timing', orderId);
  const page5Footer = renderPageFooter(reportTitle, 4, TOTAL_PAGES);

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
        ${getReportSvgIcon('remedy', 18, '#78350F')} ${isHindi ? 'दैनिक जीवनशैली एवं उपयोगी आदतें' : 'Daily Habits & Balanced Living'}
      </div>

      <!-- Mindset -->
      <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 10px; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #92400E; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('health', 14, '#92400E')} ${isHindi ? 'मानसिक शांति एवं स्पष्टता' : 'Mindset & Clarity'}
        </div>
        <div style="font-size: 11px; color: #1E293B; line-height: 1.4;">
          ${profile.remedies.mindset}
        </div>
      </div>

      <!-- Routine -->
      <div style="background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 6px; padding: 8px 10px; margin-bottom: 6px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #1E40AF; margin-bottom: 2px; display: center; gap: 4px; display: flex; align-items: center;">
          ${getReportSvgIcon('compass', 14, '#1E40AF')} ${isHindi ? 'दैनिक दिनचर्या एवं कार्यशैली' : 'Daily Routine & Focus'}
        </div>
        <div style="font-size: 11px; color: #1E3A8A; line-height: 1.4;">
          ${profile.remedies.routine}
        </div>
      </div>

      <!-- Communication -->
      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px;">
        <div style="font-family: 'Cinzel', serif; font-size: 11.5px; font-weight: 700; color: #166534; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('chat', 14, '#166534')} ${isHindi ? 'संवाद एवं संबंध' : 'Communication & Relationships'}
        </div>
        <div style="font-size: 11px; color: #14532D; line-height: 1.4;">
          ${profile.remedies.communication}
        </div>
      </div>

      <!-- Affirmation & Lucky Elements -->
      <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 8px;">
        <div style="background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 6px; padding: 8px 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #6B21A8; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('mantra', 14, '#6B21A8')} ${isHindi ? 'सकारात्मक संकल्प' : 'Daily Affirmation'}
          </div>
          <div style="font-size: 11px; color: #581C87; line-height: 1.35; font-style: italic;">
            ${profile.remedies.affirmation}
          </div>
        </div>

        <div style="background: #FFFDF5; border: 1px solid #FDE68A; border-radius: 6px; padding: 8px 10px;">
          <div style="font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #92400E; margin-bottom: 2px; display: flex; align-items: center; gap: 4px;">
            ${getReportSvgIcon('direction', 14, '#92400E')} ${isHindi ? 'अनुकूल तत्व' : 'Beneficial Elements'}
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
        ${getReportSvgIcon('compass', 16, '#78350F')} ${isHindi ? 'आगामी समयावधि एवं चरण' : 'Upcoming Timeline Windows'}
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
  const page6Header = renderPageHeader(isHindi ? 'आगे क्या पढ़ें' : 'What to read next', orderId);
  const page6Footer = renderPageFooter(reportTitle, 6, TOTAL_PAGES);

  const upgradeHtml = `
    <div style="display: flex; flex-direction: column; justify-content: space-between; height: 235mm; box-sizing: border-box; padding: 10px 4px;" class="avoid-break">
      <div>
        <div style="text-align: center; margin-bottom: 14px;">
          <div style="font-family: 'Cinzel', serif; font-size: 19px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; justify-content: center; gap: 8px;">
            ${getReportSvgIcon('star', 20, '#B45309')} ${isHindi ? 'आगे क्या है' : 'What comes next for you'}
          </div>
          <p style="font-size: 12px; color: #475569; max-width: 520px; margin: 0 auto; line-height: 1.45;">
            ${isHindi
              ? `${nextChapter ? `आपका अगला जीवन अध्याय (${nextChapter.periodName}) ${formatReadableDate(nextChapter.startDate, true)} से शुरू होता है। ` : ''}यह मुफ़्त रिपोर्ट आपकी कुंडली का सार है। किसी एक क्षेत्र को महीने और तारीख़ के स्तर पर समझना हो, तो ये रिपोर्ट देखें:`
              : `${nextChapter ? `Your next life chapter (${nextChapter.periodName}) begins on ${formatReadableDate(nextChapter.startDate, false)}. ` : ''}This free report gives you the overview. To see what changes month by month, or to go deep on one area of life, these reports pick up from here:`}
          </p>
        </div>

        <!-- Catalogue Grid with Exact Product Links -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;">
          <!-- 1. Life Forecast -->
          <a href="https://astrokundliai.com/?plan=yearly#order" target="_blank" style="text-decoration: none; color: inherit; display: block;">
            <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 12px 14px; cursor: pointer;">
              <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #92400E; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
                <span style="display: flex; align-items: center; gap: 6px;">
                  ${getReportSvgIcon('calendar', 16, '#92400E')} ${getForecastYear()} Life Forecast
                </span>
                <span style="font-size: 10px; font-weight: 800; background: #FEF3C7; color: #92400E; padding: 2px 7px; border-radius: 9999px; border: 1px solid #FCD34D;">${isHindi ? 'देखें →' : 'Explore →'}</span>
              </div>
              <p style="font-size: 11px; color: #451A03; line-height: 1.4; margin: 0;">
                ${isHindi
                  ? 'आने वाले वर्ष का माह-दर-माह मार्गदर्शन, जिसमें प्रमुख अवसरों के समय और महत्वपूर्ण ग्रह गोचर का सरल विश्लेषण शामिल है।'
                  : 'A month-by-month guide for the year ahead, highlighting key opportunity periods and important planetary movements.'}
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
                  ? 'करियर में तरक्की के अवसर, उपयुक्त कार्यक्षेत्र, आमदनी की संभावनाएं और धन प्रबंधन के व्यावहारिक सुझाव।'
                  : 'Practical insights on career growth, suitable work paths, income potential, and sensible money management.'}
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
                  ? 'संबंधों की समझ, अनुकूल समय, भावनात्मक जरूरतें और आपसी सामंजस्य बनाए रखने के सरल व व्यावहारिक सुझाव।'
                  : 'Understanding partnership tendencies, relationship timing windows, emotional needs, and practical advice for lasting harmony.'}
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
                  ? '36-गुण मिलान, अष्टकूट तालिका, मांगलिक विचार और दो व्यक्तियों के बीच भावनात्मक व स्वाभाविक तालमेल।'
                  : 'Detailed 36-Guna Ashtakoot analysis, emotional compatibility, Manglik assessment, and practical relationship guidance.'}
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
          AstroKundli
        </div>
        <p style="font-size: 11.5px; color: #64748B; font-style: italic; max-width: 480px; margin: 0 auto 10px auto; line-height: 1.4;">
          ${isHindi
            ? '‘आपकी जन्म कुंडली आपकी अंतर्निहित क्षमताओं और ब्रह्मांडीय समय का मानचित्र है। आपके सजग निर्णय और कर्म आपके भविष्य का निर्माण करते हैं।’'
            : '"Your birth chart reveals innate potential and celestial timing. Your conscious choices and purposeful actions shape your path."'}
        </p>
        <div style="font-size: 11px; color: #94A3B8;">
          <a href="https://astrokundliai.com" target="_blank" style="color: #B45309; text-decoration: none; font-weight: 700;">astrokundliai.com</a>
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
      <!-- Page 1: 60-second summary -->
      ${coverHtml}

      <!-- Page 2: Personality -->
      <div class="report-paper avoid-break">
        ${page3Header}
        ${page3Card}
        ${page3Footer}
      </div>

      <!-- Page 3: Four life areas -->
      <div class="report-paper avoid-break">
        ${page4Header}
        ${page4Card}
        ${page4Footer}
      </div>

      <!-- Page 4: Timing (Dasha) & habits -->
      <div class="report-paper avoid-break">
        ${page5Header}
        ${page5Card}
        ${page5Footer}
      </div>

      <!-- Page 5: Birth chart (reference) -->
      <div class="report-paper avoid-break">
        ${page2Header}
        ${executiveCard}
        ${page2Footer}
      </div>

      <!-- Page 6: What to read next -->
      <div class="report-paper avoid-break">
        ${page6Header}
        ${upgradeHtml}
        ${page6Footer}
      </div>
    </body>
    </html>
  `;
}
