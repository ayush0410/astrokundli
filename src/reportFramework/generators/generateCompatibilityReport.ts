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
  renderCoverPageContainer,
  renderReportClosingPage,
  escapeHtml
} from '../designSystem/components';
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
      ${renderPageFooter('Confidential Relationship & Compatibility Consultation', pageNum, 12)}
    </div>
  `;
}

export function generateCompleteCompatibilityReportHTML(data: CompatibilityReportInputData): string {
  const isHindi = Boolean(data.isHindi || data.lang === 'hi' || (data.lang && data.lang.toLowerCase().includes('hi')));
  const profile = deriveCompatibilityProfile(data, data.asOfDate);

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
  const customerDetailsHtml = `
    <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 12px; padding: 14px 18px; width: 100%; box-sizing: border-box;">
      <div style="font-family: 'Cinzel', serif; font-size: 14.5px; font-weight: 700; color: #78350F; margin-bottom: 8px; border-bottom: 1px solid #F1F5F9; padding-bottom: 6px; text-transform: uppercase; display: flex; align-items: center; justify-content: space-between;">
        <span style="display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('user', 16, '#78350F')} ${isHindi ? 'जातकों के जन्म विवरण' : 'Seekers Birth Details'}
        </span>
        <span style="font-size: 11px; font-weight: 700; color: #64748B;">${escapeHtml(orderId)}</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 12px; color: #1E293B; text-align: left; line-height: 1.4;">
        <!-- Partner A -->
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px;">
          <div style="font-weight: 700; color: #78350F; font-size: 12.5px; margin-bottom: 3px;">
            ${isHindi ? 'प्रथम पक्ष (Seeker 1)' : 'Partner 1'}: ${escapeHtml(partnerA.name)}
          </div>
          <div><strong>${isHindi ? 'जन्म तिथि' : 'DOB'}:</strong> ${escapeHtml(partnerA.dob)}</div>
          <div><strong>${isHindi ? 'जन्म समय' : 'TOB'}:</strong> ${escapeHtml(partnerA.tob)}</div>
          <div><strong>${isHindi ? 'जन्म स्थान' : 'POB'}:</strong> ${escapeHtml(partnerA.pob)}</div>
        </div>
        <!-- Partner B -->
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 10px;">
          <div style="font-weight: 700; color: #78350F; font-size: 12.5px; margin-bottom: 3px;">
            ${isHindi ? 'द्वितीय पक्ष (Seeker 2)' : 'Partner 2'}: ${escapeHtml(partnerB.name)}
          </div>
          <div><strong>${isHindi ? 'जन्म तिथि' : 'DOB'}:</strong> ${escapeHtml(partnerB.dob)}</div>
          <div><strong>${isHindi ? 'जन्म समय' : 'TOB'}:</strong> ${escapeHtml(partnerB.tob)}</div>
          <div><strong>${isHindi ? 'जन्म स्थान' : 'POB'}:</strong> ${escapeHtml(partnerB.pob)}</div>
        </div>
      </div>
    </div>
  `;

  const coverHtml = renderCoverPageContainer(
    isHindi ? 'कुंडली मिलान एवं युगल अनुकूलता' : 'Partner Compatibility & Matchmaking',
    isHindi
      ? 'वैदिक ज्योतिष आधारित प्रामाणिक अष्टकूट मिलान एवं व्यापक संबंध परामर्श'
      : 'A Comprehensive Vedic Astrological Analysis of Relational Dynamics, Ashtakoota & Mutual Growth',
    customerDetailsHtml,
    isHindi ? 'वैदिक अनुकूलता एवं संबंध परामर्श' : 'VEDIC COMPATIBILITY & RELATIONSHIP BLUEPRINT',
    isHindi ? 'प्रामाणिक युगल मिलान एवं ज्योतिषीय विश्लेषण' : 'Personalized Vedic Matching & Relationship Analysis'
  );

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
        : 'The dual birth charts illustrate the foundational energetic architecture of both individuals, serving as the basis for analyzing psychological resonance, emotional pacing, and long-term relational synergy.'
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
    signoffTeam: 'Team AstroKundli AI',
    thankYouMessage: isHindi
      ? `प्रिय ${escapeHtml(partnerA.name)} एवं ${escapeHtml(partnerB.name)}, AstroKundli AI पर विश्वास करने के लिए आपका हृदय से धन्यवाद।`
      : `Dear ${escapeHtml(partnerA.name)} & ${escapeHtml(partnerB.name)}, thank you for trusting AstroKundli AI for your relationship compatibility analysis.`,
    valueMessage: isHindi
      ? 'हम आशा करते हैं कि यह युगल मिलान एवं ज्योतिषीय विश्लेषण आपके संबंध में आपसी समझ, सम्मान और भावनात्मक सामंजस्य को निरंतर समृद्ध करेगा।'
      : 'We trust that this verified compatibility analysis provides deep clarity to appreciate each other\'s unique nature, navigate life together with empathy, and nurture enduring companionship.',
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
        ? 'यह परामर्श रिपोर्ट खगोलीय सिद्धांतों पर आधारित प्रवृत्तियों का निष्पक्ष विश्लेषण है। यह किसी भविष्य की अनिवार्य घटना का दावा नहीं करती। विवाह और संबंध मानवीय स्वतंत्रता, प्रेम, आदर और दैनिक समर्पण से निर्मित होते हैं।'
        : 'This consultation is an objective astrological analysis intended for personal self-discovery and relational understanding. Vedic astrology reveals energetic tendencies and complementary traits, but never negates personal agency, commitment, mutual respect, and free will.'}
    </div>
  `;

  // =========================================================================
  // ASSEMBLE COMPLETE 12-PAGE HTML
  // =========================================================================
  const allPagesHtml = `
    <!-- Page 1: Cover -->
    ${coverHtml}

    <!-- Page 2: Couple Profile & Natal Birth Charts -->
    ${renderPageWrapper(2, isHindi ? '1. युगल विवरण एवं जन्म कुंडली' : '1. Couple Profile & Natal Birth Charts', page2Html, orderId)}

    <!-- Page 3: Comparative Planetary Positions Table -->
    ${renderPageWrapper(3, isHindi ? '2. खगोलीय निर्देशांक एवं ग्रह स्थिति सारणी' : '2. Verified Astronomical Coordinates & Planetary Matrix', page3Html, orderId)}

    <!-- Page 4: Vedic Ashtakoot Milan & Manglik Dynamics -->
    ${renderPageWrapper(4, isHindi ? '3. वैदिक अष्टकूट मिलान एवं मांगलिक संतुलन' : '3. Vedic Ashtakoota Milan & Manglik Dynamics', page4Html, orderId)}

    <!-- Page 5: Emotional Harmony & Lunar Dynamics -->
    ${renderPageWrapper(5, isHindi ? '4. भावनात्मक सामंजस्य एवं चंद्र प्रभाव' : '4. Emotional Harmony & Lunar Dynamics', page5Html, orderId)}

    <!-- Page 6: Communication & Cognitive Synergy -->
    ${renderPageWrapper(6, isHindi ? '5. संवाद एवं बौद्धिक तालमेल' : '5. Communication & Intellectual Alignment', page6Html, orderId)}

    <!-- Page 7: Affection, Romance & Value Alignment -->
    ${renderPageWrapper(7, isHindi ? '6. स्नेह, आत्मीयता एवं प्रेम भाषा' : '6. Affection, Romance & Value Alignment', page7Html, orderId)}

    <!-- Page 8: Energy Dynamics & Conflict Resolution -->
    ${renderPageWrapper(8, isHindi ? '7. ऊर्जा संतुलन एवं मतभेद निवारण' : '7. Energy Dynamics & Constructive Conflict Resolution', page8Html, orderId)}

    <!-- Page 9: Family Integration & Financial Teamwork -->
    ${renderPageWrapper(9, isHindi ? '8. पारिवारिक सुख एवं आर्थिक तालमेल' : '8. Family Harmony & Financial Teamwork', page9Html, orderId)}

    <!-- Page 10: Long-Term Partnership & Shared Evolution -->
    ${renderPageWrapper(10, isHindi ? '9. दीर्घकालिक साझेदारी एवं साझा विकास' : '9. Long-Term Partnership & Shared Evolution', page10Html, orderId)}

    <!-- Page 11: Dual Dasha Timelines & Action Plan -->
    ${renderPageWrapper(11, isHindi ? '10. दशा काल एवं व्यावहारिक संबंध कार्य योजना' : '10. Dual Dasha Timelines & Action Plan', page11Html, orderId)}

    <!-- Page 12: Holistic Summary & Closing Guidance -->
    ${renderPageWrapper(12, isHindi ? '11. समग्र अनुकूलता सारांश एवं समापन संदेश' : '11. Balanced Compatibility Summary & Closing Wisdom', page12Html, orderId)}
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
