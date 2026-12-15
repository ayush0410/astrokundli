/**
 * AstroKundli AI — Rebuilt Deterministic Compatibility & Matchmaking Report Generator
 * Professional, chart-connected, print-safe relationship advisory report.
 * 
 * Strict Astrological Integrity Principles:
 * 1. All astrological facts come exclusively from two verified AstrologyFactSheets.
 * 2. Ashtakoota (36 Gunas) calculated deterministically via authentic Parashara rules.
 * 3. Clear separation between Calculated Facts, Astrological Interpretation, and Practical Guidance.
 * 4. Simple, everyday language with no unnecessary Sanskrit jargon.
 * 5. No fatalistic, fear-based or guaranteed predictions (no predictions of divorce, cheating, or guaranteed marriage dates).
 * 6. No arbitrary scores, percentages or fabricated precision.
 * 7. Complete English and Hindi bilingual parity across all 11 pages.
 * 8. Shared global Cover Page and Closing Page design system architecture.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import { renderNorthIndianKundliSVG } from '../visualizationSystem';
import {
  renderCard,
  renderCallout,
  renderPageHeader,
  renderPageFooter,
  renderReportClosingPage,
  escapeHtml
} from '../designSystem/components';
import { renderSummaryFirstPage, buildBirthLine, extractSummaryHints } from '../designSystem/summaryPage';
import { parseReportJson, aiText, aiList, overlayBilingual } from '../designSystem/aiContent';
import { calculateMonthlyTransits, focusMonths, pickBestAndCarefulMonths, explainFocusedMonth, monthLabel, type MonthlyTransit } from '../../lib/astrology/monthlyTransits';
import {
  type CompatibilityReportInputData,
  deriveCompatibilityProfile,
  cleanMarkdownText,
  SIGNS_EN,
  SIGNS_HI,
  PLANETS_EN,
  PLANETS_HI
} from './compatibilityProfile';

export type {
  CompatibilityReportInputData
};

function renderPageWrapper(pageNum: number, pageTitle: string, contentHtml: string, orderId: string): string {
  return `
    <div class="report-paper avoid-break" id="page-${pageNum}" style="position: relative; min-height: 297mm; box-sizing: border-box; padding: 18mm 15mm; background: #ffffff;">
      ${renderPageHeader(pageTitle, orderId)}
      <div style="min-height: 228mm; padding-top: 6px;">
        ${contentHtml}
      </div>
      ${renderPageFooter('Compatibility Analysis', pageNum, 12)}
    </div>
  `;
}

export function generateCompleteCompatibilityReportHTML(data: CompatibilityReportInputData): string {
  const isHindi = Boolean(data.isHindi || data.lang === 'hi' || (data.lang && data.lang.toLowerCase().includes('hi')));
  const profile: any = deriveCompatibilityProfile(data, data.asOfDate);

  // Merge the AI-written, couple-specific wording over the template text.
  // Calculated facts (Gun Milan, Moon signs, Manglik) always stay from the chart engine.
  const ai = parseReportJson((data as any).reportText) || {};
  const overlayFactor = (key: string, aiKey: string) => {
    const src = ai[aiKey];
    if (!src || typeof src !== 'object') return;
    const f = { ...profile[key] };
    overlayBilingual(f, 'astrologicalInterpretation', aiText(src.interpretation));
    overlayBilingual(f, 'practicalGuidance', aiList(src.guidance, 2));
    profile[key] = f;
  };
  overlayFactor('emotionalCompatibility', 'emotional');
  overlayFactor('communicationCompatibility', 'communication');
  overlayFactor('affectionRomanceCompatibility', 'affection');
  overlayFactor('conflictEnergyCompatibility', 'conflict');
  overlayFactor('familyFinanceCompatibility', 'familyMoney');
  overlayFactor('longTermPartnershipCompatibility', 'longTerm');
  overlayBilingual(profile, 'keyStrengths', aiList(ai.keyStrengths, 2));
  overlayBilingual(profile, 'growthAreas', aiList(ai.growthAreas, 2));
  overlayBilingual(profile, 'closingWisdom', aiText(ai.closingNote));
  if (aiList(ai.next30Days, 2) || aiList(ai.next90Days, 2) || aiList(ai.next12Months, 2)) {
    const ap = { ...profile.actionPlan };
    overlayBilingual(ap, 'next30Days', aiList(ai.next30Days, 2));
    overlayBilingual(ap, 'next90Days', aiList(ai.next90Days, 2));
    overlayBilingual(ap, 'next1Year', aiList(ai.next12Months, 2));
    profile.actionPlan = ap;
  }

  const partnerA = profile.partnerA;
  const partnerB = profile.partnerB;
  const ashtakoota = profile.ashtakoota;
  const manglik = profile.manglik;
  const orderId = data.orderId || ('AK-COMP-' + Math.floor(1000 + Math.random() * 9000));

  const css = generateDesignSystemCss();

  const customCss = `
    .comp-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .comp-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.5px;
      margin-top: 6px;
    }
    .comp-table th {
      background: #f8fafc;
      color: #334155;
      font-weight: 700;
      text-align: left;
      padding: 5px 8px;
      border: 1px solid #e2e8f0;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .comp-table td {
      padding: 5px 8px;
      border: 1px solid #e2e8f0;
      color: #1e293b;
      vertical-align: middle;
    }
    .comp-score-banner {
      background: linear-gradient(135deg, #fffbeb, #fef3c7);
      border: 1.5px solid #fde68a;
      border-radius: 12px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .comp-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 9999px;
      font-size: 9.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .comp-badge-success {
      background: #dcfce7;
      color: #166534;
      border: 1px solid #bbf7d0;
    }
    .comp-badge-warning {
      background: #fef9c3;
      color: #854d0e;
      border: 1px solid #fef08a;
    }
    .comp-badge-info {
      background: #e0f2fe;
      color: #075985;
      border: 1px solid #bae6fd;
    }
    .fact-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 3.5px solid #475569;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 10px;
    }
    .fact-title {
      font-size: 10px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }
    .guidance-box {
      background: #faf5ff;
      border: 1px solid #f3e8ff;
      border-left: 3.5px solid #9333ea;
      border-radius: 6px;
      padding: 8px 12px;
      margin-top: 10px;
    }
    .guidance-title {
      font-size: 10px;
      font-weight: 700;
      color: #7e22ce;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }
    .koota-row-pass {
      background: #ffffff;
    }
    .koota-row-adjust {
      background: #fffdfa;
    }
  `;

  // =========================================================================
  // PAGE 1: COVER PAGE (SHARED DESIGN SYSTEM)
  // =========================================================================
  // Shared good months for the relationship: both partners' transits, focused on the 7th, 5th and 11th houses.
  const LOVE_HOUSES = [7, 5, 11];
  let couplePicks: { best: MonthlyTransit[]; careful: MonthlyTransit[] } = { best: [], careful: [] };
  try {
    const now = new Date();
    const base = { startYear: now.getUTCFullYear(), startMonthIndex: now.getUTCMonth(), months: 12 };
    const moonIdx = (fs: any, fallback: number) => fs?.moonProfile?.signIndex ?? fs?.moon?.signIndex ?? fallback;
    const a = focusMonths(calculateMonthlyTransits({ ...base, moonSignIndex: moonIdx(partnerA.factSheet, partnerA.lagnaSignIdx), lagnaSignIndex: partnerA.lagnaSignIdx }), LOVE_HOUSES);
    const b = focusMonths(calculateMonthlyTransits({ ...base, moonSignIndex: moonIdx(partnerB.factSheet, partnerB.lagnaSignIdx), lagnaSignIndex: partnerB.lagnaSignIdx }), LOVE_HOUSES);
    const combined = a.map((m, i) => ({ ...m, score: Math.round((m.score + b[i].score) / 2) }));
    couplePicks = pickBestAndCarefulMonths(combined, 2);
  } catch (e) { /* summary still renders without month picks */ }
  const scoreNote = ashtakoota.totalPoints >= 18
    ? (isHindi ? '18 या उससे अधिक गुण पारंपरिक रूप से विवाह के लिए स्वीकार्य माने जाते हैं।' : 'Traditionally, 18 or more out of 36 is considered acceptable for marriage.')
    : (isHindi ? '18 से कम गुण पारंपरिक रूप से कमज़ोर माने जाते हैं; नीचे देखें कि किन बातों पर मेहनत करनी होगी।' : 'Below 18 is traditionally seen as weak; the pages ahead show exactly where the work lies.');
  const hints = extractSummaryHints((data as any).reportText);
  const coverHtml = renderSummaryFirstPage({
    isHindi,
    reportTitle: isHindi ? 'कुंडली मिलान' : 'Compatibility Analysis',
    seekerName: `${partnerA.name} & ${partnerB.name}`,
    birthLine: `${partnerA.name}: ${buildBirthLine(partnerA.dob, partnerA.tob, partnerA.pob, isHindi)}  |  ${partnerB.name}: ${buildBirthLine(partnerB.dob, partnerB.tob, partnerB.pob, isHindi)}`,
    orderId,
    headline: hints.oneLine || (isHindi ? ashtakoota.summaryHi : ashtakoota.summaryEn),
    score: {
      label: isHindi ? 'गुण मिलान' : 'Gun Milan',
      value: ashtakoota.totalPoints,
      max: 36,
      verdict: `${isHindi ? ashtakoota.overallCompatibilityClassHi : ashtakoota.overallCompatibilityClassEn}. ${scoreNote}`
    },
    aboutYouTitle: isHindi ? 'आप दोनों के बारे में' : 'About the two of you',
    aboutYou: [
      ...hints.traits,
      ...(isHindi ? profile.keyStrengthsHi : profile.keyStrengthsEn).slice(0, 2),
      ...(isHindi ? profile.growthAreasHi : profile.growthAreasEn).slice(0, 1),
      isHindi ? manglik.dynamicSummaryHi : manglik.dynamicSummaryEn
    ].slice(0, 3),
    bestPeriod: couplePicks.best.length ? {
      label: isHindi ? 'साथ के लिए अच्छे महीने' : 'Good months for the two of you',
      when: couplePicks.best.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainFocusedMonth(couplePicks.best[0], LOVE_HOUSES, isHindi, 'best')
    } : undefined,
    carefulPeriod: couplePicks.careful.length ? {
      label: isHindi ? 'धैर्य वाले महीने' : 'Months to be patient',
      when: couplePicks.careful.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainFocusedMonth(couplePicks.careful[0], LOVE_HOUSES, isHindi, 'careful')
    } : undefined,
    doThisTitle: isHindi ? 'इस महीने साथ में करें' : 'Try this together this month',
    doThis: (isHindi ? profile.actionPlan.next30DaysHi : profile.actionPlan.next30DaysEn).slice(0, 3),
    contents: [
      { title: isHindi ? 'गुण मिलान और मांगलिक' : 'Gun Milan and Manglik', page: 2 },
      { title: isHindi ? 'भावनाएं' : 'Emotions', page: 3 },
      { title: isHindi ? 'बातचीत' : 'Communication', page: 4 },
      { title: isHindi ? 'प्यार और स्नेह' : 'Affection and romance', page: 5 },
      { title: isHindi ? 'मतभेद' : 'Disagreements', page: 6 },
      { title: isHindi ? 'परिवार और पैसा' : 'Family and money', page: 7 },
      { title: isHindi ? 'लंबा साथ' : 'The long run', page: 8 },
      { title: isHindi ? 'समय और कार्य योजना' : 'Timing and action plan', page: 9 },
      { title: isHindi ? 'दोनों की कुंडली' : 'Both birth charts', page: 11 }
    ]
  });

  // =========================================================================
  // PAGE 2: COUPLE PROFILE & NATAL BIRTH CHARTS (LAGNA KUNDLI)
  // =========================================================================
  const page2Html = `
    <div style="text-align: center; margin-bottom: 8px;">
      <div class="comp-badge comp-badge-info" style="margin-bottom: 3px;">
        ${isHindi ? 'वैदिक संबंध परामर्श एवं अष्टकूट मिलान' : 'Vedic Compatibility & Relationship Blueprint'}
      </div>
      <h1 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 2px 0 3px 0; letter-spacing: -0.02em;">
        ${escapeHtml(partnerA.name)} &amp; ${escapeHtml(partnerB.name)}
      </h1>
      <div style="font-size: 11px; color: #64748b;">
        ${isHindi ? 'प्रमाणित जन्म कुंडली तुलना एवं शास्त्रीय अष्टकूट विश्लेषण' : 'Comparative Birth Chart Verification & Vedic Ashtakoota Analysis'}
      </div>
    </div>

    <div class="comp-grid-2" style="margin-bottom: 8px;">
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; align-items: center;">
        <div style="font-size: 11.5px; font-weight: 700; color: #1e293b; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 5px; width: 100%; text-align: left;">
          ${isHindi ? 'प्रथम पक्ष (Partner 1)' : 'Partner 1 (Partner A)'}: ${escapeHtml(partnerA.name)}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3px; font-size: 9.5px; color: #475569; width: 100%; margin-bottom: 6px;">
          <div><strong>${isHindi ? 'जन्म' : 'DOB'}:</strong> ${escapeHtml(partnerA.dob)}</div>
          <div><strong>${isHindi ? 'समय' : 'TOB'}:</strong> ${escapeHtml(partnerA.tob)}</div>
          <div style="grid-column: span 2;"><strong>${isHindi ? 'स्थान' : 'POB'}:</strong> ${escapeHtml(partnerA.pob)}</div>
          <div><strong>${isHindi ? 'लग्न' : 'Ascendant'}:</strong> ${isHindi ? partnerA.lagnaSignHi : partnerA.lagnaSign} (${partnerA.lagnaDegree.toFixed(2)}°)</div>
          <div><strong>${isHindi ? 'चंद्र' : 'Moon'}:</strong> ${isHindi ? partnerA.moonSignHi : partnerA.moonSign} (${partnerA.moonDegree.toFixed(2)}°)</div>
          <div><strong>${isHindi ? 'नक्षत्र' : 'Nakshatra'}:</strong> ${partnerA.moonNakshatra} (P${partnerA.moonPada})</div>
          <div><strong>${isHindi ? 'दशा' : 'Dasha'}:</strong> ${partnerA.factSheet.currentDasha.activeMahadasha}–${partnerA.factSheet.currentDasha.activeAntardasha}</div>
        </div>
        <div style="width: 100%; display: flex; justify-content: center;">
          ${renderNorthIndianKundliSVG(partnerA.lagnaSignIdx, partnerA.housePlanets, isHindi)}
        </div>
      </div>

      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; align-items: center;">
        <div style="font-size: 11.5px; font-weight: 700; color: #1e293b; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 5px; width: 100%; text-align: left;">
          ${isHindi ? 'द्वितीय पक्ष (Partner 2)' : 'Partner 2 (Partner B)'}: ${escapeHtml(partnerB.name)}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3px; font-size: 9.5px; color: #475569; width: 100%; margin-bottom: 6px;">
          <div><strong>${isHindi ? 'जन्म' : 'DOB'}:</strong> ${escapeHtml(partnerB.dob)}</div>
          <div><strong>${isHindi ? 'समय' : 'TOB'}:</strong> ${escapeHtml(partnerB.tob)}</div>
          <div style="grid-column: span 2;"><strong>${isHindi ? 'स्थान' : 'POB'}:</strong> ${escapeHtml(partnerB.pob)}</div>
          <div><strong>${isHindi ? 'लग्न' : 'Ascendant'}:</strong> ${isHindi ? partnerB.lagnaSignHi : partnerB.lagnaSign} (${partnerB.lagnaDegree.toFixed(2)}°)</div>
          <div><strong>${isHindi ? 'चंद्र' : 'Moon'}:</strong> ${isHindi ? partnerB.moonSignHi : partnerB.moonSign} (${partnerB.moonDegree.toFixed(2)}°)</div>
          <div><strong>${isHindi ? 'नक्षत्र' : 'Nakshatra'}:</strong> ${partnerB.moonNakshatra} (P${partnerB.moonPada})</div>
          <div><strong>${isHindi ? 'दशा' : 'Dasha'}:</strong> ${partnerB.factSheet.currentDasha.activeMahadasha}–${partnerB.factSheet.currentDasha.activeAntardasha}</div>
        </div>
        <div style="width: 100%; display: flex; justify-content: center;">
          ${renderNorthIndianKundliSVG(partnerB.lagnaSignIdx, partnerB.housePlanets, isHindi)}
        </div>
      </div>
    </div>

    ${renderCallout(
      isHindi ? 'वैदिक लग्न कुण्डली तुलना' : 'Vedic Natal Chart Architecture',
      isHindi
        ? 'दोनों कुंडलियों का तुलनात्मक अध्ययन यह समझने का आधार है कि व्यक्तित्व, चंद्र मनःस्थिति और जीवन की प्राथमिकताओं में कैसा प्राकृतिक सामंजस्य है। लग्न दृष्टिकोण को दर्शाता है, जबकि चंद्रमा भावनात्मक प्रतिक्रियाओं को संचालित करता है।'
        : 'The dual birth charts illustrate the foundational energetic design of both individuals, serving as the basis for analyzing psychological resonance, emotional pacing, and long-term relational teamwork.'
    )}
  `;

  // =========================================================================
  // PAGE 3: VERIFIED ASTRONOMICAL COORDINATES & COMPARATIVE PLANETARY TABLE
  // =========================================================================
  const planetsA = partnerA.factSheet.planets;
  const planetsB = partnerB.factSheet.planets;

  const planetRows = PLANETS_EN.map(pName => {
    const pA = (planetsA as any)[pName];
    const pB = (planetsB as any)[pName];
    const pLabel = isHindi ? (PLANETS_HI[pName] || pName) : pName;
    const signA = isHindi ? (SIGNS_HI[pA?.signIndex] || pA?.sign) : pA?.sign;
    const signB = isHindi ? (SIGNS_HI[pB?.signIndex] || pB?.sign) : pB?.sign;

    return `
      <tr>
        <td style="font-weight: 600;">${pLabel}</td>
        <td>${signA} (${pA?.degreeInSign.toFixed(2)}°) • H${pA?.house} ${pA?.isRetrograde ? '(R)' : ''}</td>
        <td>${pA?.nakshatra} (P${pA?.pada})</td>
        <td>${signB} (${pB?.degreeInSign.toFixed(2)}°) • H${pB?.house} ${pB?.isRetrograde ? '(R)' : ''}</td>
        <td>${pB?.nakshatra} (P${pB?.pada})</td>
      </tr>
    `;
  }).join('');

  const page3Html = `
    <div style="font-size: 11px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
      ${isHindi ? 'ग्रह स्थिति तुलनात्मक सारणी (Lahiri Nirayana)' : 'Comparative Planetary Positions (Lahiri Nirayana Ephemeris)'}
    </div>
    <table class="comp-table" style="margin-bottom: 14px;">
      <thead>
        <tr>
          <th>${isHindi ? 'ग्रह' : 'Planet'}</th>
          <th>${escapeHtml(partnerA.name)} (${isHindi ? 'राशि / भाव' : 'Sign / House'})</th>
          <th>${escapeHtml(partnerA.name)} (${isHindi ? 'नक्षत्र' : 'Nakshatra'})</th>
          <th>${escapeHtml(partnerB.name)} (${isHindi ? 'राशि / भाव' : 'Sign / House'})</th>
          <th>${escapeHtml(partnerB.name)} (${isHindi ? 'नक्षत्र' : 'Nakshatra'})</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="font-weight: 600;">${isHindi ? 'लग्न (Lagna)' : 'Ascendant'}</td>
          <td>${isHindi ? partnerA.lagnaSignHi : partnerA.lagnaSign} (${partnerA.lagnaDegree.toFixed(2)}°) • H1</td>
          <td>${partnerA.lagnaNakshatra}</td>
          <td>${isHindi ? partnerB.lagnaSignHi : partnerB.lagnaSign} (${partnerB.lagnaDegree.toFixed(2)}°) • H1</td>
          <td>${partnerB.lagnaNakshatra}</td>
        </tr>
        ${planetRows}
      </tbody>
    </table>

    ${renderCallout(
      isHindi ? 'प्रमाणित स्रोत एवं गोपनीयता' : 'Calculated Source-of-Truth & Confidentiality Notice',
      isHindi
        ? 'यह संबंध रिपोर्ट विशुद्ध रूप से खगोलीय गणनाओं (लाहिड़ी अयनांश एवं संपूर्ण भाव प्रणाली) पर आधारित है। ज्योतिषीय अंतर्दृष्टियां प्रवृत्तियों को दर्शाती हैं; एक सफल और सुखी संबंध आपसी समझ, सम्मान और समर्पण से बनता है।'
        : 'All astrological coordinates are mathematically derived from verified ephemeris data using Lahiri Ayanamsha and Whole-Sign houses. Interpersonal astrology outlines natural psychological tendencies and energetic resonances, providing clarity for conscious relationship building.'
    )}
  `;

  // =========================================================================
  // PAGE 4: ASHTAKOOTA (GUNA MILAN) & MANGLIK DYNAMICS
  // =========================================================================
  const kootaRows = ashtakoota.kootas.map(k => {
    const name = isHindi ? k.nameHi : k.nameEn;
    const area = isHindi ? k.areaOfLifeHi : k.areaOfLifeEn;
    const valA = isHindi ? k.partnerAValueHi : k.partnerAValueEn;
    const valB = isHindi ? k.partnerBValueHi : k.partnerBValueEn;
    const status = isHindi ? k.statusHi : k.statusEn;
    const badgeClass = k.obtainedPoints === k.maxPoints ? 'comp-badge-success' : (k.obtainedPoints > 0 ? 'comp-badge-info' : 'comp-badge-warning');

    return `
      <tr class="${k.isHarmonious ? 'koota-row-pass' : 'koota-row-adjust'}">
        <td style="font-weight: 700; color: #0f172a;">${name}</td>
        <td style="color: #475569; font-size: 10px;">${area}</td>
        <td style="font-size: 10px;">${valA}</td>
        <td style="font-size: 10px;">${valB}</td>
        <td style="font-weight: 700; text-align: center; color: #0f172a;">${k.obtainedPoints} / ${k.maxPoints}</td>
        <td style="text-align: center;"><span class="comp-badge ${badgeClass}">${status}</span></td>
      </tr>
    `;
  }).join('');

  const page4Html = `
    <div class="comp-score-banner">
      <div>
        <div style="font-size: 11px; font-weight: 700; color: #92400e; text-transform: uppercase; letter-spacing: 0.05em;">
          ${isHindi ? 'वैदिक अष्टकूट गुण मिलान' : 'Vedic Ashtakoota Gun Milan Score'}
        </div>
        <div style="font-size: 22px; font-weight: 800; color: #78350f;">
          ${ashtakoota.totalPoints} <span style="font-size: 14px; font-weight: 600; color: #b45309;">/ 36 ${isHindi ? 'गुण' : 'Gunas'}</span>
        </div>
        <div style="font-size: 11px; color: #92400e; font-weight: 600;">
          ${isHindi ? ashtakoota.overallCompatibilityClassHi : ashtakoota.overallCompatibilityClassEn}
        </div>
      </div>
      <div style="text-align: right; max-width: 320px; font-size: 10.5px; color: #78350f; line-height: 1.4;">
        ${isHindi ? ashtakoota.summaryHi : ashtakoota.summaryEn}
      </div>
    </div>

    <div style="font-size: 11px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">
      ${isHindi ? 'अष्टकूट 8 आयामों का विस्तृत विश्लेषण (36 Gunas Breakdown)' : 'Sacred Ashtakoota 8 Dimensions Breakdown'}
    </div>
    <table class="comp-table" style="margin-bottom: 12px;">
      <thead>
        <tr>
          <th>${isHindi ? 'कूट (Koota)' : 'Koota'}</th>
          <th>${isHindi ? 'जीवन आयाम' : 'Area of Life'}</th>
          <th>${partnerA.name}</th>
          <th>${partnerB.name}</th>
          <th style="text-align: center;">${isHindi ? 'अंक' : 'Points'}</th>
          <th style="text-align: center;">${isHindi ? 'स्थिति' : 'Status'}</th>
        </tr>
      </thead>
      <tbody>
        ${kootaRows}
      </tbody>
    </table>

    <div class="comp-grid-2" style="margin-bottom: 10px;">
      ${renderCard({
        title: isHindi ? 'मांगलिक (मंगल ऊर्जा) संतुलन' : 'Manglik & Mars Energy Balance',
        variant: 'white',
        content: `
          <div style="font-size: 11px; color: #334155; line-height: 1.5;">
            <div style="margin-bottom: 4px;">
              <strong>${partnerA.name}:</strong> ${isHindi ? manglik.partnerAManglik.explanationHi : manglik.partnerAManglik.explanationEn}
            </div>
            <div style="margin-bottom: 4px;">
              <strong>${partnerB.name}:</strong> ${isHindi ? manglik.partnerBManglik.explanationHi : manglik.partnerBManglik.explanationEn}
            </div>
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 6px 8px; margin-top: 6px; color: #166534; font-weight: 600;">
              ${isHindi ? manglik.dynamicSummaryHi : manglik.dynamicSummaryEn}
            </div>
          </div>
        `
      })}

      ${renderCard({
        title: isHindi ? 'शास्त्रीय सिद्धांतों का आधुनिक दृष्टिकोण' : 'Classical-to-Modern Vedic Translation',
        variant: 'white',
        content: `
          <div style="font-size: 11px; color: #334155; line-height: 1.5;">
            ${isHindi 
              ? 'अष्टकूट और मांगलिक विचार रिश्ते के जैविक, मानसिक और सामाजिक पहलुओं का नक्शा प्रदान करते हैं। यह अंक किसी रिश्ते का भाग्य तय नहीं करता, बल्कि यह बताता है कि दोनों को किन क्षेत्रों में स्वाभाविक तालमेल मिलेगा और कहां सजग धैर्य की आवश्यकता होगी।'
              : 'Ashtakoota scores map psychological, biological, and temperament resonances. High scores establish effortless common ground, while lower sub-scores highlight specific areas where mutual patience, clear communication, and conscious effort foster deep long-term growth.'}
          </div>
        `
      })}
    </div>
  `;

  // =========================================================================
  // HELPER FOR SECTION PAGES (Pages 5 to 10)
  // =========================================================================
  function renderDimensionPage(factor: any, sectionTitle: string, cardTitle: string): string {
    const facts = isHindi ? factor.calculatedFactsHi : factor.calculatedFactsEn;
    const interp = isHindi ? factor.astrologicalInterpretationHi : factor.astrologicalInterpretationEn;
    const guidance = isHindi ? factor.practicalGuidanceHi : factor.practicalGuidanceEn;
    const status = isHindi ? factor.resonanceStatusHi : factor.resonanceStatusEn;

    return `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px;">
        <h2 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0;">
          ${isHindi ? factor.dimensionHi : factor.dimensionEn}
        </h2>
        <span class="comp-badge comp-badge-info">${status}</span>
      </div>

      <div class="fact-box">
        <div class="fact-title">${isHindi ? 'प्रमाणित ज्योतिषीय तथ्य (Calculated Astrological Facts)' : 'Calculated Astrological Facts'}</div>
        <ul style="margin: 0; padding-left: 16px; font-size: 10.5px; color: #334155; line-height: 1.5;">
          ${facts.map((f: string) => `<li>${f}</li>`).join('')}
        </ul>
      </div>

      ${renderCard({
        title: isHindi ? 'ज्योतिषीय विश्लेषण एवं मनोवैज्ञानिक गतिशीलता' : 'Astrological Analysis & Interpersonal Dynamics',
        variant: 'white',
        content: `
          <div style="font-size: 11px; color: #1e293b; line-height: 1.6; text-align: justify;">
            ${interp}
          </div>
        `
      })}

      <div class="guidance-box">
        <div class="guidance-title">${isHindi ? 'व्यावहारिक दांपत्य मार्गदर्शन (Actionable Relationship Guidance)' : 'Actionable Relationship Guidance'}</div>
        <ul style="margin: 0; padding-left: 16px; font-size: 10.5px; color: #4a044e; line-height: 1.5;">
          ${guidance.map((g: string) => `<li>${g}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  // Page 5: Emotional Compatibility
  const page5Html = renderDimensionPage(
    profile.emotionalCompatibility,
    isHindi ? 'भावनात्मक सामंजस्य एवं चंद्र प्रभाव' : 'Emotional Harmony & Lunar Dynamics',
    isHindi ? 'चंद्र राशि एवं नक्षत्रों का मनोवैज्ञानिक प्रभाव' : 'Lunar Dynamics & Emotional Vulnerability'
  );

  // Page 6: Communication Compatibility
  const page6Html = renderDimensionPage(
    profile.communicationCompatibility,
    isHindi ? 'संवाद एवं बौद्धिक तालमेल' : 'Communication & Intellectual Alignment',
    isHindi ? 'बुध ग्रह एवं वैचारिक आदान-प्रदान' : 'Mercury Placements & Collaborative Decision-Making'
  );

  // Page 7: Affection & Romance Compatibility
  const page7Html = renderDimensionPage(
    profile.affectionRomanceCompatibility,
    isHindi ? 'स्नेह, आत्मीयता एवं जीवन मूल्य' : 'Affection, Romance & Value Alignment',
    isHindi ? 'शुक्र एवं सप्तम भाव का प्रभाव' : 'Venus Placements & Love Language Synthesis'
  );

  // Page 8: Conflict & Energy Compatibility
  const page8Html = renderDimensionPage(
    profile.conflictEnergyCompatibility,
    isHindi ? 'ऊर्जा संतुलन एवं मतभेद निवारण' : 'Energy Dynamics & Constructive Conflict Resolution',
    isHindi ? 'मंगल स्थिति एवं शांतिपूर्ण समाधान' : 'Mars Placements & De-escalation Protocols'
  );

  // Page 9: Family & Finance Compatibility
  const page9Html = renderDimensionPage(
    profile.familyFinanceCompatibility,
    isHindi ? 'पारिवारिक सुख एवं आर्थिक तालमेल' : 'Family Harmony & Financial Teamwork',
    isHindi ? 'द्वितीय एवं अष्टम भाव का समन्वय' : '2nd & 8th House Dynamics & Domestic Stewardship'
  );

  // Page 10: Long-Term Partnership & Shared Evolution
  const page10Html = renderDimensionPage(
    profile.longTermPartnershipCompatibility,
    isHindi ? 'दीर्घकालिक साझेदारी एवं साझा विकास' : 'Long-Term Partnership & Shared Evolution',
    isHindi ? 'सप्तमेश, गुरु एवं शनि की स्थिरता' : '7th House Lord, Jupiter & Saturn Grounding'
  );

  // =========================================================================
  // PAGE 11: DUAL DASHA TIMELINES & PRACTICAL RELATIONSHIP ACTION PLAN
  // =========================================================================
  const timingA = profile.timingA;
  const timingB = profile.timingB;
  const sharedThemes = isHindi ? profile.sharedTimingThemesHi : profile.sharedTimingThemesEn;

  const adsRowsA = timingA.upcomingAntardashas.map(ad => `
    <tr>
      <td style="font-weight: 600;">${isHindi ? (PLANETS_HI[ad.lord] || ad.lord) : ad.lord}</td>
      <td style="font-size: 10px;">${ad.startDate} → ${ad.endDate}</td>
      <td style="font-size: 10px; color: #475569;">${isHindi ? ad.themeHi : ad.themeEn}</td>
    </tr>
  `).join('');

  const adsRowsB = timingB.upcomingAntardashas.map(ad => `
    <tr>
      <td style="font-weight: 600;">${isHindi ? (PLANETS_HI[ad.lord] || ad.lord) : ad.lord}</td>
      <td style="font-size: 10px;">${ad.startDate} → ${ad.endDate}</td>
      <td style="font-size: 10px; color: #475569;">${isHindi ? ad.themeHi : ad.themeEn}</td>
    </tr>
  `).join('');

  const ap = profile.actionPlan;
  const ap30 = isHindi ? ap.next30DaysHi : ap.next30DaysEn;
  const ap90 = isHindi ? ap.next90DaysHi : ap.next90DaysEn;
  const ap1Y = isHindi ? ap.next1YearHi : ap.next1YearEn;

  const page11Html = `
    <div style="margin-bottom: 10px;">
      <h2 style="font-size: 14.5px; font-weight: 800; color: #0f172a; margin: 0 0 3px 0;">
        ${isHindi ? 'स्वतंत्र एवं संयुक्त दशा चक्र (Dual Dasha Timelines & Practical Roadmap)' : 'Dual Dasha Timelines & Practical Action Roadmap'}
      </h2>
      <div style="font-size: 10.5px; color: #64748b;">
        ${isHindi ? 'दोनों भागीदारों के सक्रिय दशा काल, संयुक्त समय चक्र एवं चरणबद्ध संबंध कार्य योजना' : 'Comparative Vimshottari Mahadasha & Antardasha Progressions with Structured Action Milestones'}
      </div>
    </div>

    <div class="comp-grid-2" style="margin-bottom: 10px;">
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px;">
        <div style="font-size: 11px; font-weight: 700; color: #1e293b; margin-bottom: 3px;">
          ${timingA.partnerName}: ${timingA.activeMahadasha}–${timingA.activeAntardasha}
        </div>
        <div style="font-size: 10px; color: #475569; margin-bottom: 4px;">
          <div><strong>${isHindi ? 'महादशा' : 'Mahadasha'}:</strong> ${timingA.mahadashaStart} → ${timingA.mahadashaEnd}</div>
          <div><strong>${isHindi ? 'अंतरदशा' : 'Antardasha'}:</strong> ${timingA.antardashaStart} → ${timingA.antardashaEnd}</div>
        </div>
        <table class="comp-table">
          <thead>
            <tr>
              <th>${isHindi ? 'अंतरदशा' : 'AD Lord'}</th>
              <th>${isHindi ? 'अवधि' : 'Timeline'}</th>
              <th>${isHindi ? 'मुख्य प्रभाव' : 'Key Theme'}</th>
            </tr>
          </thead>
          <tbody>
            ${adsRowsA}
          </tbody>
        </table>
      </div>

      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px;">
        <div style="font-size: 11px; font-weight: 700; color: #1e293b; margin-bottom: 3px;">
          ${timingB.partnerName}: ${timingB.activeMahadasha}–${timingB.activeAntardasha}
        </div>
        <div style="font-size: 10px; color: #475569; margin-bottom: 4px;">
          <div><strong>${isHindi ? 'महादशा' : 'Mahadasha'}:</strong> ${timingB.mahadashaStart} → ${timingB.mahadashaEnd}</div>
          <div><strong>${isHindi ? 'अंतरदशा' : 'Antardasha'}:</strong> ${timingB.antardashaStart} → ${timingB.antardashaEnd}</div>
        </div>
        <table class="comp-table">
          <thead>
            <tr>
              <th>${isHindi ? 'अंतरदशा' : 'AD Lord'}</th>
              <th>${isHindi ? 'अवधि' : 'Timeline'}</th>
              <th>${isHindi ? 'मुख्य प्रभाव' : 'Key Theme'}</th>
            </tr>
          </thead>
          <tbody>
            ${adsRowsB}
          </tbody>
        </table>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 8px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px;">
        <div style="font-size: 11px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? '30 दिन (दैनिक संवाद)' : '30 Days (Daily Connection)'}
        </div>
        <ul style="margin: 0; padding-left: 14px; font-size: 10px; color: #334155; line-height: 1.45;">
          ${ap30.map(i => `<li style="margin-bottom: 3px;">${i}</li>`).join('')}
        </ul>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px;">
        <div style="font-size: 11px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? '90 दिन (त्रैमासिक तालमेल)' : '90 Days (Quarterly Sync)'}
        </div>
        <ul style="margin: 0; padding-left: 14px; font-size: 10px; color: #334155; line-height: 1.45;">
          ${ap90.map(i => `<li style="margin-bottom: 3px;">${i}</li>`).join('')}
        </ul>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px;">
        <div style="font-size: 11px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
          ${isHindi ? '1 वर्ष (दीर्घकालिक लक्ष्य)' : '1 Year (Long-Term Goals)'}
        </div>
        <ul style="margin: 0; padding-left: 14px; font-size: 10px; color: #334155; line-height: 1.45;">
          ${ap1Y.map(i => `<li style="margin-bottom: 3px;">${i}</li>`).join('')}
        </ul>
      </div>
    </div>

    ${renderCallout(
      isHindi ? 'समय चक्र एवं दैनिक आदतों की शक्ति' : 'Understanding Timing & The Power of Micro-Habits',
      isHindi
        ? 'दशा काल किसी घटना की गारंटी नहीं होते, बल्कि वे मनःस्थिति और जीवन के वातावरण को प्रभावित करते हैं। महान संबंधों का निर्माण दैनिक जीवन के छोटे-छोटे प्रेमपूर्ण व्यवहारों, ध्यानपूर्वक सुनने और निरंतर आदर भाव से होता है।'
        : 'Vimshottari Dasha cycles outline shifts in psychological focus and external responsibilities. Enduring relationships are built through consistent micro-habits: active daily listening, non-defensive communication, and sincere appreciation.'
    )}
  `;

  // =========================================================================
  // PAGE 12: BALANCED COMPATIBILITY SUMMARY & CLOSING WISDOM (SHARED CLOSING)
  // =========================================================================
  const strengths = isHindi ? profile.keyStrengthsHi : profile.keyStrengthsEn;
  const growths = isHindi ? profile.growthAreasHi : profile.growthAreasEn;

  const sharedClosingHtml = renderReportClosingPage({
    seekerName: `${partnerA.name} & ${partnerB.name}`,
    orderId,
    reportTitle: isHindi ? 'कुंडली मिलान एवं युगल अनुकूलता' : 'Partner Compatibility & Matchmaking',
    greeting: isHindi ? 'सद्भाव, प्रेम एवं अटूट सामंजस्य के साथ,' : 'With Sincere Wishes for Lifelong Harmony,',
    signoffTeam: 'Team AstroKundli',
    thankYouMessage: isHindi
      ? `प्रिय ${escapeHtml(partnerA.name)} एवं ${escapeHtml(partnerB.name)}, AstroKundli पर विश्वास करने के लिए आपका हृदय से धन्यवाद।`
      : `Dear ${escapeHtml(partnerA.name)} & ${escapeHtml(partnerB.name)}, thank you for choosing AstroKundli for your relationship compatibility analysis.`,
    valueMessage: aiText(ai.closingNote) || (isHindi
      ? 'हम आशा करते हैं कि यह युगल मिलान एवं ज्योतिषीय विश्लेषण आपके संबंध में आपसी समझ, सम्मान और भावनात्मक सामंजस्य को निरंतर समृद्ध करेगा।'
      : 'We hope this report helps you understand each other a little better and enjoy the life you are building together.'),
    quoteText: isHindi
      ? '"आपकी जन्म कुंडली अवसर और प्रवृत्तियां प्रकट करती है।<br/>आपकी आपसी समझ, समर्पण और आदर ही एक सुखी संबंध का निर्माण करते हैं।"'
      : '"Your birth charts reveal natural tendencies and energetic resonances.<br/>Your mutual respect, conscious communication, and shared commitment shape your enduring union."',
    wishesMessage: isHindi
      ? 'हम आपके संयुक्त जीवन में प्रेम, समृद्धि और अटूट सामंजस्य की कामना करते हैं।'
      : 'We wish both of you enduring love, joyful companionship, and shared fulfillment on your journey together.',
    crossReportText: isHindi
      ? 'करियर, विवाह, संगतता एवं वार्षिक भविष्यफल मार्गदर्शन के लिए पुनः संपर्क करें'
      : 'Visit us again for personalized guidance on Career, Relationships, Compatibility & Yearly Forecasts',
    websiteUrl: 'https://astrokundliai.com',
    isHindi
  });

  const page12Html = `
    <div class="comp-grid-2" style="margin-bottom: 12px;">
      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 12px;">
        <div style="font-size: 12px; font-weight: 700; color: #166534; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          <span>✨</span> ${isHindi ? 'संबंध की प्रमुख शक्तियां (Core Strengths)' : 'Core Relationship Strengths'}
        </div>
        <ul style="margin: 0; padding-left: 16px; font-size: 10.5px; color: #14532d; line-height: 1.5;">
          ${strengths.map(s => `<li style="margin-bottom: 4px;">${s}</li>`).join('')}
        </ul>
      </div>

      <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 10px 12px;">
        <div style="font-size: 12px; font-weight: 700; color: #92400e; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          <span>🌱</span> ${isHindi ? 'सजग विकास के क्षेत्र (Growth Areas)' : 'Conscious Growth Areas'}
        </div>
        <ul style="margin: 0; padding-left: 16px; font-size: 10.5px; color: #78350f; line-height: 1.5;">
          ${growths.map(g => `<li style="margin-bottom: 4px;">${g}</li>`).join('')}
        </ul>
      </div>
    </div>

    ${sharedClosingHtml}

    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; margin-top: 8px; font-size: 10px; color: #64748b; line-height: 1.4;">
      <strong>${isHindi ? 'नैतिक ज्योतिषीय घोषणा एवं मर्यादा' : 'Ethical Astrological Declaration'}:</strong>
      ${isHindi
        ? 'यह रिपोर्ट खगोलीय सिद्धांतों पर आधारित प्रवृत्तियों का निष्पक्ष विश्लेषण है। यह किसी भविष्य की अनिवार्य घटना का दावा नहीं करती। विवाह और संबंध मानवीय स्वतंत्रता, प्रेम, आदर और दैनिक समर्पण से निर्मित होते हैं।'
        : 'This report is an objective astrological analysis intended for personal self-discovery and relational understanding. Vedic astrology reveals energetic tendencies and complementary traits, but never negates personal agency, commitment, mutual respect, and free will.'}
    </div>
  `;

  // =========================================================================
  // ASSEMBLE COMPLETE 12-PAGE HTML
  // =========================================================================
  const allPagesHtml = `
    <!-- Page 1: 60-second summary -->
    ${coverHtml}

    ${renderPageWrapper(2, isHindi ? 'वैदिक गुण मिलान और मांगलिक' : 'Gun Milan and Manglik', page4Html, orderId)}

    ${renderPageWrapper(3, isHindi ? 'भावनाएं' : 'Emotions', page5Html, orderId)}

    ${renderPageWrapper(4, isHindi ? 'बातचीत' : 'Communication', page6Html, orderId)}

    ${renderPageWrapper(5, isHindi ? 'प्यार और स्नेह' : 'Affection and romance', page7Html, orderId)}

    ${renderPageWrapper(6, isHindi ? 'मतभेद' : 'Disagreements', page8Html, orderId)}

    ${renderPageWrapper(7, isHindi ? 'परिवार और पैसा' : 'Family and money', page9Html, orderId)}

    ${renderPageWrapper(8, isHindi ? 'लंबा साथ' : 'The long run', page10Html, orderId)}

    ${renderPageWrapper(9, isHindi ? 'समय और कार्य योजना' : 'Timing and action plan', page11Html, orderId)}

    ${renderPageWrapper(10, isHindi ? 'सारांश' : 'Summary and closing', page12Html, orderId)}

    ${renderPageWrapper(11, isHindi ? 'दोनों की कुंडली' : 'Both birth charts', page2Html, orderId)}

    ${renderPageWrapper(12, isHindi ? 'ग्रह स्थिति सारणी' : 'Planet positions', page3Html, orderId)}

  `;


  return `
    <!DOCTYPE html>
    <html lang="${isHindi ? 'hi' : 'en'}">
      <head>
        <meta charset="utf-8">
        <title>${partnerA.name} &amp; ${partnerB.name} — ${isHindi ? 'कुंडली मिलान एवं संबंध अनुकूलता रिपोर्ट' : 'Relationship Compatibility & Kundli Matching Report'}</title>
        <style>
          ${css}
          ${customCss}
        </style>
      </head>
      <body class="report-body">
        <div class="report-container">
          ${allPagesHtml}
        </div>
      </body>
    </html>
  `;
}

export function generateHindiCompatibilityReportHTML(data: CompatibilityReportInputData): string {
  return generateCompleteCompatibilityReportHTML({
    ...data,
    isHindi: true,
    lang: 'hi'
  });
}
