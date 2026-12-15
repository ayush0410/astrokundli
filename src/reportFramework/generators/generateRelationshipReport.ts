/**
 * AstroKundli AI — Rebuilt Deterministic Marriage & Relationship Report Generator
 * Professional, chart-connected, print-safe relationship advisory report.
 * 
 * Strict Astrological Integrity Principles:
 * 1. All astrological facts come exclusively from verified AstrologyFactSheet.
 * 2. Dasha timing comes directly from the deterministic engine.
 * 3. Clear separation between Calculated Facts, Astrological Interpretation, and Practical Guidance.
 * 4. Simple, everyday language with no unnecessary Sanskrit jargon.
 * 5. No fatalistic, fear-based or guaranteed predictions (no predictions of divorce, cheating, or guaranteed marriage dates).
 * 6. No arbitrary scores, percentages or fabricated precision.
 * 7. Interprets chart factors as tendencies, emotional rhythms, and areas of focus.
 */

import { generateDesignSystemCss } from '../designSystem/styles';
import { getReportSvgIcon } from '../designSystem/svgComponents';
import {
  renderCard,
  renderCallout,
  renderPageHeader,
  renderPageFooter,
  renderReportClosingPage,
  escapeHtml
} from '../designSystem/components';
import {
  renderNorthIndianKundliSVG
} from '../visualizationSystem';
import { renderSummaryFirstPage, buildBirthLine, formatReadableDate, extractSummaryHints } from '../designSystem/summaryPage';
import { parseReportJson, aiText, aiList, overlayBilingual } from '../designSystem/aiContent';
import { calculateMonthlyTransits, focusMonths, pickBestAndCarefulMonths, explainFocusedMonth, monthLabel, type MonthlyTransit } from '../../lib/astrology/monthlyTransits';
import {
  type RelationshipReportInputData,
  deriveRelationshipProfile,
  formatRelationshipStatus,
  cleanMarkdownText
} from './relationshipProfile';

export type {
  RelationshipReportInputData
};

export {
  formatRelationshipStatus
};

export function buildRelationshipPromptInstructions(status: string = 'single', isHindi: boolean = false): string {
  const normStatus = (status || 'single').toLowerCase().trim();
  if (normStatus === 'married') {
    return `
RELATIONSHIP STATUS CONTEXT: Married Individual
- Tailor all sections for a married person. Focus on spousal dynamics, marital harmony, conflict resolution, emotional intimacy, shared domestic values, and long-term marital growth.
- DO NOT speak of searching for a new partner or upcoming marriage timing.
- Frame all insights in terms of deepening existing marital bonds and relationship renewal.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else if (normStatus === 'engaged') {
    return `
RELATIONSHIP STATUS CONTEXT: Engaged Individual
- Tailor all sections for an engaged individual preparing for marriage. Focus on pre-marital alignment, transition into married life, wedding planning harmony, household expectations, and building a foundation for life together.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else if (normStatus === 'in_relationship') {
    return `
RELATIONSHIP STATUS CONTEXT: In a Relationship
- Tailor all sections for someone currently in a relationship. Focus on relationship compatibility, mutual trust, communication balance, partnership growth, and future commitment pathways.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else if (normStatus === 'separated_divorced' || normStatus === 'separated' || normStatus === 'divorced') {
    return `
RELATIONSHIP STATUS CONTEXT: Separated / Divorced Individual
- Tailor all sections for someone in emotional recovery and self-discovery. Focus on healing, past insights, restoring confidence, boundary setting, and readiness for healthy future relationships.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  } else {
    return `
RELATIONSHIP STATUS CONTEXT: Single Individual
- Tailor all sections for a single individual looking for self-understanding, partnership alignment, and future marriage / commitment readiness.
- Focus on personal relationship style, ideal partner alignment, bonding windows, and preparing for meaningful long-term commitment.
- DO NOT mention career, promotions, workplace, job, clients, business deals, or salary.
`;
  }
}

export function generateCompleteRelationshipReportHTML(data: RelationshipReportInputData): string {
  const isHindi = data.isHindi || data.lang === 'hi' || false;
  const orderId = data.orderId || ('AK-REL-' + Math.floor(1000 + Math.random() * 9000));
  const reportTitle = isHindi ? 'वैवाहिक एवं संबंध रिपोर्ट' : 'Marriage & Relationship Blueprint';

  const profile = deriveRelationshipProfile(data);

  // Merge the AI-written, person-specific wording over the per-sign template text.
  const ai = parseReportJson(data.reportText) || {};
  const ra0: any = { ...profile.relationalArchetype };
  overlayBilingual(ra0, 'title', aiText(ai.title, 3));
  overlayBilingual(ra0, 'nature', aiText(ai.nature));
  overlayBilingual(ra0, 'emotionalStyle', aiText(ai.emotionalStyle));
  overlayBilingual(ra0, 'communicationStyle', aiText(ai.communicationStyle));
  overlayBilingual(ra0, 'partnerNeeds', aiList(ai.partnerNeeds, 2));
  overlayBilingual(ra0, 'strengths', aiList(ai.strengths, 2));
  overlayBilingual(ra0, 'challenges', aiList(ai.challenges, 2));
  overlayBilingual(ra0, 'conflictStyle', aiText(ai.conflictStyle));
  overlayBilingual(ra0, 'commitmentPhilosophy', aiText(ai.commitmentPhilosophy));
  (profile as any).relationalArchetype = ra0;
  const aiCurrentPeriod = aiText(ai.currentPeriod);
  if (aiCurrentPeriod) {
    (profile as any).currentDasha = { ...profile.currentDasha, themeEn: aiCurrentPeriod, themeHi: aiCurrentPeriod };
  }
  const css = generateDesignSystemCss();
  const totalPages = 11;

  // ---------------------------------------------------------
  // Page 1: Cover Page
  // ---------------------------------------------------------
  const LOVE_HOUSES = [7, 5, 11];
  let lovePicks: { best: MonthlyTransit[]; careful: MonthlyTransit[] } = { best: [], careful: [] };
  try {
    const now = new Date();
    lovePicks = pickBestAndCarefulMonths(focusMonths(calculateMonthlyTransits({
      moonSignIndex: profile.moonSignIdx,
      lagnaSignIndex: profile.lagnaSignIdx,
      startYear: now.getUTCFullYear(),
      startMonthIndex: now.getUTCMonth(),
      months: 12
    }), LOVE_HOUSES), 2);
  } catch (e) { /* summary still renders without month picks */ }
  const ra = profile.relationalArchetype;
  const hints = extractSummaryHints(data.reportText);
  const coverHtml = renderSummaryFirstPage({
    isHindi,
    reportTitle,
    seekerName: profile.seekerName,
    birthLine: buildBirthLine(profile.dob, profile.tob, profile.pob, isHindi),
    orderId,
    headline: hints.oneLine || (isHindi ? `${ra.titleHi}। ${ra.natureHi}` : `${ra.titleEn}. ${ra.natureEn}`),
    keyFacts: [
      { label: isHindi ? 'विवाह भाव (7वां)' : 'Marriage house (7th)', value: profile.seventhHouseSignName, note: isHindi ? `स्वामी ${profile.seventhHouseRuler}` : `Ruled by ${profile.seventhHouseRuler}` },
      { label: isHindi ? 'चंद्र राशि' : 'Moon sign', value: profile.moonSignName, note: isHindi ? 'आप भावनाएं कैसे जीते हैं' : 'How you handle feelings' },
      { label: isHindi ? 'अभी की दशा' : 'Current period', value: `${profile.currentDasha.mahadashaLord}–${profile.currentDasha.antardashaLord}`, note: isHindi ? `${formatReadableDate(profile.currentDasha.endDate, true)} तक` : `Until ${formatReadableDate(profile.currentDasha.endDate, false)}` }
    ],
    aboutYouTitle: isHindi ? 'रिश्तों में आप' : 'You in relationships',
    aboutYou: [
      ...hints.traits,
      ...(isHindi ? ra.strengthsHi : ra.strengthsEn).slice(0, 1),
      ...(isHindi ? ra.partnerNeedsHi : ra.partnerNeedsEn).slice(0, 1),
      ...(isHindi ? ra.challengesHi : ra.challengesEn).slice(0, 1)
    ].slice(0, 3),
    bestPeriod: lovePicks.best.length ? {
      label: isHindi ? 'रिश्तों के लिए अच्छे महीने' : 'Good months for love and commitment',
      when: lovePicks.best.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainFocusedMonth(lovePicks.best[0], LOVE_HOUSES, isHindi, 'best')
    } : undefined,
    carefulPeriod: lovePicks.careful.length ? {
      label: isHindi ? 'धैर्य रखें' : 'Months to go gently',
      when: lovePicks.careful.map(m => monthLabel(m, isHindi)).join(' · '),
      why: explainFocusedMonth(lovePicks.careful[0], LOVE_HOUSES, isHindi, 'careful')
    } : undefined,
    doThis: [
      isHindi ? ra.communicationStyleHi : ra.communicationStyleEn,
      isHindi ? ra.conflictStyleHi : ra.conflictStyleEn,
      isHindi ? ra.commitmentPhilosophyHi : ra.commitmentPhilosophyEn
    ],
    doThisTitle: isHindi ? 'आपके लिए काम की बातें' : 'Worth knowing about yourself',
    contents: [
      { title: isHindi ? 'आपका रिश्तों का स्वभाव' : 'Your relationship style', page: 2 },
      { title: isHindi ? 'भावनाएं और बातचीत' : 'Feelings and communication', page: 3 },
      { title: isHindi ? 'आपको कैसा साथी चाहिए' : 'What you need in a partner', page: 4 },
      { title: isHindi ? 'आपकी ताक़त' : 'Your strengths', page: 5 },
      { title: isHindi ? 'चुनौतियां' : 'Challenges', page: 6 },
      { title: isHindi ? 'मतभेद सुलझाना' : 'Handling disagreements', page: 7 },
      { title: isHindi ? 'विवाह और परिवार' : 'Marriage and family', page: 8 },
      { title: isHindi ? 'समय' : 'Timing', page: 9 },
      { title: isHindi ? 'कार्य योजना' : 'Action plan', page: 10 }
    ]
  });

  // ---------------------------------------------------------
  // Page 2: 1. Relationship Overview & Astrological Foundations
  // ---------------------------------------------------------
  const kundliSvg = renderNorthIndianKundliSVG(profile.lagnaSignIdx, profile.housePlanets, isHindi);

  const page2Content = `
    <div style="display: flex; gap: 14px; margin-bottom: 12px; align-items: flex-start;">
      <div style="flex: 0 0 210px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 6px; box-sizing: border-box;">
        ${kundliSvg}
        <div style="font-size: 9.5px; color: #64748B; text-align: center; margin-top: 4px;">
          ${isHindi ? 'जन्म कुंडली (Lagna Chart)' : 'Birth Chart (Lagna Kundli)'}
        </div>
      </div>

      <div style="flex: 1; background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 10px 14px; box-sizing: border-box;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 6px; border-bottom: 1px solid #F1F5F9; padding-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('verified', 15, '#78350F')} ${isHindi ? 'गणना किए गए ज्योतिषीय तथ्य (Calculated Astrological Facts)' : 'Calculated Astrological Facts'}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 12px; font-size: 11.5px; color: #1E293B; line-height: 1.35;">
          <div><strong>${isHindi ? 'लग्न (व्यक्तित्व आधार):' : 'Ascendant (Orientation):'}</strong> ${profile.lagnaSignName} (${profile.lagnaRuler})</div>
          <div><strong>${isHindi ? 'सप्तम भाव (साझेदारी क्षेत्र):' : '7th House (Partnership Domain):'}</strong> ${profile.seventhHouseSignName} (${profile.seventhHouseRuler})</div>
          <div><strong>${isHindi ? 'शुक्र (स्नेह एवं आकर्षण):' : 'Venus (Relational Affinity):'}</strong> ${profile.venusSignName} (${isHindi ? `भाव ${profile.venusHouse}` : `House ${profile.venusHouse}`})</div>
          <div><strong>${isHindi ? 'चन्द्र (भावनात्मक केंद्र):' : 'Moon (Emotional Core):'}</strong> ${profile.moonSignName} (${profile.moonNakshatra})</div>
          <div><strong>${isHindi ? 'द्वितीय भाव (पारिवारिक मूल्य):' : '2nd House (Family Base):'}</strong> ${profile.secondHouseSignName} (${profile.secondHouseRuler})</div>
          <div><strong>${isHindi ? 'चतुर्थ भाव (घरेलू शांति):' : '4th House (Domestic Peace):'}</strong> ${profile.fourthHouseSignName} (${profile.fourthHouseRuler})</div>
          <div><strong>${isHindi ? 'अष्टम भाव (परस्पर विश्वास):' : '8th House (Shared Intimacy):'}</strong> ${profile.eighthHouseSignName} (${profile.eighthHouseRuler})</div>
          <div><strong>${isHindi ? 'सक्रिय दशा चक्र:' : 'Active Dasha Period:'}</strong> ${profile.currentDasha.mahadashaLord}–${profile.currentDasha.antardashaLord} (${isHindi ? `${profile.currentDasha.endDate} तक` : `until ${profile.currentDasha.endDate}`})</div>
        </div>
      </div>
    </div>

    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
        ${isHindi ? 'मुख्य संबंध स्वरूप:' : 'Core Relational Archetype:'} ${isHindi ? profile.relationalArchetype.titleHi : profile.relationalArchetype.titleEn}
      </div>
      <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
        <strong>${isHindi ? 'ज्योतिषीय व्याख्या:' : 'Astrological Interpretation:'}</strong> ${isHindi ? profile.relationalArchetype.natureHi : profile.relationalArchetype.natureEn}
      </p>
      <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
        ${isHindi
          ? `आपकी कुंडली में लग्न में <strong>${profile.lagnaSignName}</strong> और सप्तम भाव में <strong>${profile.seventhHouseSignName}</strong> का संयोग यह दर्शाता है कि आप रिश्ते में केवल औपचारिक प्रतिबद्धता नहीं, बल्कि बौद्धिक आत्मीयता, खुला संवाद और एक-दूसरे के दृष्टिकोण का सम्मान चाहते हैं।`
          : `Your birth chart indicates that having <strong>${profile.lagnaSignName}</strong> on your Ascendant with <strong>${profile.seventhHouseSignName}</strong> in your 7th house creates a natural inclination toward relationships founded on vibrant intellectual connection, honest dialogue, and mutual personal freedom.`}
      </p>
    </div>

    ${renderCallout(
      isHindi ? 'जीवन में लागू करने योग्य सुझाव (Everyday Practical Advice)' : 'Everyday Practical Advice',
      isHindi
        ? 'अपने रिश्ते की नींव को नियमित बौद्धिक चर्चाओं, ईमानदार संवाद और एक-दूसरे के लक्ष्यों के समर्थन पर टिकाएं। जब आप साथी को अपने विचारों का भागीदार बनाते हैं, तो भावनात्मक निकटता स्वतः गहरी होती है।'
        : 'Anchor your relationship in open dialogue and shared life horizons. When you actively share your ideas and encourage your partner\'s personal growth, emotional intimacy deepens naturally.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 3: 2. Emotional Temperament & Communication Style
  // ---------------------------------------------------------
  const page3Content = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E3A8A; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('heart', 15, '#1E3A8A')} ${isHindi ? 'भावनात्मक स्वभाव (Emotional Core)' : 'Emotional Temperament'}
        </div>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0 0 6px 0;">
          <strong>${isHindi ? 'चन्द्र स्थिति:' : 'Moon Placement:'}</strong> ${profile.moonSignName} (${profile.moonNakshatra}) ${isHindi ? `भाव ${profile.moonHouse}` : `in House ${profile.moonHouse}`}.
        </p>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi ? profile.relationalArchetype.emotionalStyleHi : profile.relationalArchetype.emotionalStyleEn}
        </p>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          ${getReportSvgIcon('speech', 15, '#166534')} ${isHindi ? 'संवाद शैली (Communication Style)' : 'Communication Flow'}
        </div>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0 0 6px 0;">
          <strong>${isHindi ? 'बुध स्थिति:' : 'Mercury Placement:'}</strong> ${profile.mercurySignName} ${isHindi ? `भाव ${profile.mercuryHouse}` : `in House ${profile.mercuryHouse}`}.
        </p>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi ? profile.relationalArchetype.communicationStyleHi : profile.relationalArchetype.communicationStyleEn}
        </p>
      </div>
    </div>

    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;" class="avoid-break">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 6px;">
        ${isHindi ? 'भावनात्मक आवश्यकताएं एवं अभिव्यक्ति का संतुलन' : 'Balancing Emotional Needs with Expressive Clarity'}
      </div>
      <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0 0 8px 0;">
        ${isHindi
          ? `आपकी कुंडली में चन्द्रमा का प्रभाव आपको आंतरिक भावनात्मक स्थिरता और विश्वसनीय प्रेम की ओर प्रेरित करता है, जबकि लग्न का प्रभाव तार्किक और सीधा संवाद पसंद करता है। तनावपूर्ण क्षणों में यह आवश्यक है कि आप साथी की भावनाओं को केवल तार्किक दृष्टिकोण से देखने के बजाय उनके भावनात्मक अनुभव को भी मान्यता दें।`
          : `While your Moon configuration fosters a deep need for steady emotional reliability and domestic tranquility, your Ascendant and Mercury favor direct, rational problem solving. During emotional moments, recognizing your partner\'s feelings before offering immediate intellectual solutions creates deep mutual safety.`}
      </p>
    </div>

    ${renderCallout(
      isHindi ? 'ध्यान से सुनने की अच्छी आदत (Listening with Care)' : 'How to Listen with Care',
      isHindi
        ? 'जब साथी अपनी चिंता या भावनात्मक थकान साझा करे, तो पहले 2 मिनट केवल ध्यानपूर्वक सुनें और कहें: "मैं समझता/समझती हूँ कि यह स्थिति कठिन है।" सीधे समाधान देने से पहले भावनात्मक जुड़ाव स्थापित करें।'
        : 'When your partner shares a vulnerability or stress, spend the first 2 minutes purely acknowledging their feelings before offering practical advice. Validating emotions builds more trust than rapid troubleshooting.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 4: 3. What You Seek & Need in a Partner
  // ---------------------------------------------------------
  const partnerNeedsList = profile.relationalArchetype.partnerNeedsEn.map((item, idx) => `
    <li style="margin-bottom: 6px;">${isHindi ? profile.relationalArchetype.partnerNeedsHi[idx] : item}</li>
  `).join('');

  const page4Content = `
    <div style="background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 12px 16px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 6px;">
        ${isHindi ? 'सप्तम भाव एवं शुक्र द्वारा इंगित साझेदारी आवश्यकताएं' : '7th House & Venusian Partnership Orientation'}
      </div>
      <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0 0 8px 0;">
        ${isHindi
          ? `सप्तम भाव में <strong>${profile.seventhHouseSignName}</strong> और शुक्र की स्थिति <strong>${profile.venusSignName}</strong> में होने से यह स्पष्ट होता है कि आप एक ऐसे जीवनसाथी के साथ सर्वाधिक सुखी महसूस करते हैं जो मानसिक रूप से सजग हो, व्यावहारिक जिम्मेदारियों में सक्षम हो और रिश्ते में सच्चा सम्मान देता हो।`
          : `With <strong>${profile.seventhHouseSignName}</strong> in your 7th house and Venus situated in <strong>${profile.venusSignName}</strong>, your relational happiness flourishes with a partner who combines lively mental curiosity with dependable, loyal commitment and grounded daily habits.`}
      </p>
    </div>

    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 16px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 6px;">
        ${isHindi ? 'मुख्य अनुकूलता स्तंभ (Core Compatibility Pillars):' : 'Core Compatibility Pillars:'}
      </div>
      <ul style="margin: 0; padding-left: 18px; font-size: 12px; color: #334155; line-height: 1.5;">
        ${partnerNeedsList}
      </ul>
    </div>

    ${renderCallout(
      isHindi ? 'जीवनसाथी में क्या देखें (Things to Look for in a Partner)' : 'Things to Look for in a Partner',
      isHindi
        ? 'रिश्ते में दिखावटी या क्षणिक आकर्षण के बजाय यह देखें कि क्या आप दोनों मिलकर सहजता से बातचीत कर सकते हैं और क्या आपके दीर्घकालिक पारिवारिक और आर्थिक मूल्य एक-दूसरे से मेल खाते हैं।'
        : 'Prioritize easy everyday conversation, shared life values, and mutual emotional respect over surface charm. Enduring partnerships are built on friendship and reciprocal care.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 5: 4. Strengths in Long-Term Partnerships
  // ---------------------------------------------------------
  const strengthsList = profile.relationalArchetype.strengthsEn.map((item, idx) => `
    <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px;">
      <div style="font-size: 12px; font-weight: 700; color: #166534; margin-bottom: 2px;">
        ✓ ${isHindi ? profile.relationalArchetype.strengthsHi[idx] : item}
      </div>
    </div>
  `).join('');

  const page5Content = `
    <div style="margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #166534; margin-bottom: 8px;">
        ${isHindi ? 'आपकी स्वाभाविक संबंध क्षमताएं (Core Relational Assets)' : 'Your Natural Relationship Strengths'}
      </div>
      ${strengthsList}
    </div>

    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
        ${isHindi ? 'दीर्घकालिक आत्मीयता एवं वफादारी का पोषण' : 'Nurturing Long-Term Intimacy & Devotion'}
      </div>
      <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
        ${isHindi
          ? 'आपकी निष्ठा और उदारता आपके साथी को भावनात्मक सुरक्षा प्रदान करती है। जब आप अपने साथी की छोटी-छोटी सफलताओं की सराहना करते हैं और साझा लक्ष्यों की ओर मिलकर बढ़ते हैं, तो रिश्ता समय के साथ और अधिक मजबूत होता है।'
          : 'Your intrinsic generosity and loyal temperament provide deep emotional grounding for your partner. Consistently celebrating each other\'s achievements and cultivating shared creative or intellectual pursuits strengthens mutual devotion.'}
      </p>
    </div>

    ${renderCallout(
      isHindi ? 'रिश्ते को मजबूत बनाने की आदत (A Simple Habit for Closer Bonds)' : 'A Simple Habit for Closer Bonds',
      isHindi
        ? 'सप्ताह में एक बार साथी के किसी विशिष्ट सहयोग या प्रयास के लिए स्पष्ट रूप से धन्यवाद दें। आभार की यह छोटी सी आदत रिश्ते के भावनात्मक बैंक को सदैव समृद्ध रखती है।'
        : 'Express simple gratitude at least once a week for a specific way your partner supports you. Small, consistent acknowledgments build immense long-term emotional warmth.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 6: 5. Potential Relationship Challenges & Growth Areas
  // ---------------------------------------------------------
  const challengesList = profile.relationalArchetype.challengesEn.map((item, idx) => `
    <div style="background: #FFF7ED; border: 1px solid #FFEDD5; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px;">
      <div style="font-size: 12px; font-weight: 700; color: #9A3412; margin-bottom: 2px;">
        • ${isHindi ? profile.relationalArchetype.challengesHi[idx] : item}
      </div>
    </div>
  `).join('');

  const page6Content = `
    <div style="margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #9A3412; margin-bottom: 8px;">
        ${isHindi ? 'संभावित संवेदनशील बिंदु एवं सुधार के अवसर' : 'Potential Relational Friction Points & Growth Areas'}
      </div>
      ${challengesList}
    </div>

    <div style="background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 4px;">
        ${isHindi ? 'अष्टम भाव एवं भावनात्मक संवेदनशीलता का प्रबंधन' : 'Managing Vulnerability & Sensitive Triggers'}
      </div>
      <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
        ${isHindi
          ? `अष्टम भाव में <strong>${profile.eighthHouseSignName}</strong> का प्रभाव गहरी भावनात्मक आत्मीयता के साथ-साथ कभी-कभी मन में अनकही असुरक्षा भी ला सकता है। अपनी भावनाओं को दबाने या अचानक तार्किक रूप से कठोर होने के बजाय शांत मन से अपनी बात साझा करना लाभकारी होता है।`
          : `With <strong>${profile.eighthHouseSignName}</strong> governing your 8th house sector, deep emotional vulnerability is balanced with protective instincts. Sharing your unvarnished feelings early with calm clarity prevents quiet misgivings from turning into defensive reactions.`}
      </p>
    </div>

    ${renderCallout(
      isHindi ? 'तकरार को शांत करने का तरीका (Cooling Down Disagreements)' : 'Cooling Down Disagreements',
      isHindi
        ? 'जब कोई विषय तनावपूर्ण हो, तो तुरंत बहस करने के बजाय 15 मिनट का ब्रेक लें। कहें: "मैं इस पर शांत होकर बात करना चाहता/चाहती हूँ।" इससे अनावश्यक कटुता से बचाव होता है।'
        : 'If a discussion feels heated, suggest a gentle 15-minute pause to reflect. Coming back with calm composure keeps arguments from becoming hurtful and protects relationship dignity.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 7: 6. Conflict Resolution & Communication Patterns
  // ---------------------------------------------------------
  const page7Content = `
    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
        ${isHindi ? 'स्वाभाविक विवाद समाधान शैली:' : 'Natural Conflict Resolution Style:'}
      </div>
      <p style="font-size: 12px; color: #451A03; line-height: 1.45; margin: 0;">
        ${isHindi ? profile.relationalArchetype.conflictStyleHi : profile.relationalArchetype.conflictStyleEn}
      </p>
    </div>

    <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 6px;">
        ${isHindi ? 'शांतिपूर्ण संवाद के 3 मार्गदर्शक सिद्धांत:' : '3 Principles for Constructive Dialogue:'}
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px; color: #334155; line-height: 1.45;">
        <div>
          <strong>1. ${isHindi ? 'व्यक्ति पर नहीं, मुद्दे पर ध्यान दें:' : 'Focus on the Issue, Not Character:'}</strong>
          ${isHindi ? ' साथी की नीयत पर सवाल उठाने के बजाय वर्तमान समस्या के समाधान पर बात करें।' : ' Address the specific situation rather than critiquing your partner\'s intrinsic personality.'}
        </div>
        <div>
          <strong>2. ${isHindi ? 'समाधान से पहले भावना को समझें:' : 'Validate Before Problem-Solving:'}</strong>
          ${isHindi ? ' तार्किक उत्तर देने से पहले यह सुनिश्चित करें कि साथी ने अपनी बात पूरी कह ली है।' : ' Ensure your partner feels genuinely heard and understood before introducing logical remedies.'}
        </div>
        <div>
          <strong>3. ${isHindi ? 'सकारात्मक शब्दों का चयन:' : 'Clarity with Gentleness:'}</strong>
          ${isHindi ? ' कठोर शब्दों के बजाय सौम्य और स्पष्ट भाषा का प्रयोग करें।' : ' Deliver necessary boundaries with calm dignity and respectful phrasing.'}
        </div>
      </div>
    </div>

    ${renderCallout(
      isHindi ? 'गुस्से में रुकने का नियम (Taking a Pause Before Reacting)' : 'Taking a Pause Before Reacting',
      isHindi
        ? 'गुस्से या उत्तेजना में कोई बड़ा निर्णय या तीखी टिप्पणी न करें। रात को सोते समय मतभेदों को भुलाकर शांतिपूर्वक बातचीत का संकल्प लें।'
        : 'Never make permanent decisions during momentary irritation. Committing to respectful dialogue before sleeping protects peace and warmth at home.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 8: 7. Commitment, Marriage & Partnership Tendencies
  // ---------------------------------------------------------
  const page8Content = `
    <div style="background: #FFFFFF; border: 1.5px solid #CBD5E1; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px;">
        ${isHindi ? 'दीर्घकालिक प्रतिबद्धता एवं वैवाहिक दर्शन' : 'Long-Term Commitment & Marriage Philosophy'}
      </div>
      <p style="font-size: 12.5px; color: #334155; line-height: 1.45; margin: 0;">
        ${isHindi ? profile.relationalArchetype.commitmentPhilosophyHi : profile.relationalArchetype.commitmentPhilosophyEn}
      </p>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 11px 13px;">
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #1E293B; margin-bottom: 4px;">
          ${isHindi ? 'पारिवारिक एवं वित्तीय सामंजस्य' : 'Domestic & Financial Alignment'}
        </div>
        <p style="font-size: 11.5px; color: #334155; line-height: 1.4; margin: 0;">
          ${isHindi
            ? `द्वितीय भाव में <strong>${profile.secondHouseSignName}</strong> होने से आप पारिवारिक संसाधनों में अनुशासन और दीर्घकालिक सुरक्षा को प्राथमिकता देते हैं।`
            : `With <strong>${profile.secondHouseSignName}</strong> in your 2nd house, you place high value on disciplined household budgeting and stable financial stewardship.`}
        </p>
      </div>

      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 11px 13px;">
        <div style="font-family: 'Cinzel', serif; font-size: 12.5px; font-weight: 700; color: #1E293B; margin-bottom: 4px;">
          ${isHindi ? 'घरेलू शांति एवं सुखद वातावरण' : 'Domestic Peace & Emotional Haven'}
        </div>
        <p style="font-size: 11.5px; color: #334155; line-height: 1.4; margin: 0;">
          ${isHindi
            ? `चतुर्थ भाव में <strong>${profile.fourthHouseSignName}</strong> होने से घर आपके लिए मानसिक शांति और आध्यात्मिक विश्राम का स्थान है।`
            : `With <strong>${profile.fourthHouseSignName}</strong> in your 4th house, your residence functions as a peaceful sanctuary for renewal and quiet reflection.`}
        </p>
      </div>
    </div>

    ${renderCallout(
      isHindi ? 'मिलकर आगे की योजना बनाना (Planning Ahead Together)' : 'Planning Ahead Together',
      isHindi
        ? 'हर वर्ष की शुरुआत में साथी के साथ बैठकर पारिवारिक, वित्तीय और व्यक्तिगत यात्रा के 3 प्रमुख साझा लक्ष्यों की योजना बनाएं।'
        : 'Set aside time annually to agree on 2-3 shared goals covering domestic comfort, joint savings, and meaningful family experiences together.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 9: 8. Relationship Timing Themes & 9. Current & Upcoming Dasha Sequence
  // ---------------------------------------------------------
  const upcomingTableRows = profile.upcomingAntardashas.map(a => `
    <tr style="border-bottom: 1px solid #E2E8F0;">
      <td style="padding: 7px 10px; font-weight: 700; color: #78350F; font-size: 12px; font-family: monospace; white-space: nowrap;">
        ${a.mahadasha}–${a.antardasha}
      </td>
      <td style="padding: 7px 10px; font-size: 11.5px; color: #475569; font-family: monospace; white-space: nowrap;">
        ${a.startDate} → ${a.endDate}
      </td>
      <td style="padding: 7px 10px; font-size: 11.5px; color: #1E293B; line-height: 1.35;">
        ${isHindi ? a.themeHi : a.themeEn}
      </td>
    </tr>
  `).join('');

  const page9Content = `
    <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13.5px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
        ${getReportSvgIcon('compass', 16, '#78350F')}
        ${isHindi ? 'वर्तमान सक्रिय संबंध चरण:' : 'Currently Active Relationship Phase:'} ${profile.currentDasha.mahadashaLord}–${profile.currentDasha.antardashaLord}
      </div>
      <div style="font-size: 11.5px; color: #B45309; font-family: monospace; font-weight: 700; margin-bottom: 6px;">
        ${profile.currentDasha.startDate} → ${profile.currentDasha.endDate}
      </div>
      <p style="font-size: 12.5px; color: #451A03; line-height: 1.45; margin: 0 0 6px 0;">
        <strong>${isHindi ? 'सामंजस्य एवं संवाद फोकस:' : 'Relational & Communication Focus:'}</strong> ${isHindi ? profile.currentDasha.themeHi : profile.currentDasha.themeEn}
      </p>
      <p style="font-size: 12px; color: #334155; line-height: 1.4; margin: 0;">
        ${isHindi
          ? `इस वर्तमान अवधि (${profile.currentDasha.endDate} तक) का उपयोग आपसी समझ को सुदृढ़ करने, स्पष्ट संवाद स्थापित करने और भविष्य की योजनाओं में तालमेल बिठाने के लिए करें।`
          : `Utilize this active window (running until ${profile.currentDasha.endDate}) to deepen intellectual rapport, clarify mutual expectations, and align on long-term domestic plans.`}
      </p>
    </div>

    <div style="margin-bottom: 12px;">
      <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E293B; margin-bottom: 6px;">
        ${isHindi ? 'आने वाले समय चक्र:' : 'Upcoming relationship timing:'}
      </div>
      <table style="width: 100%; border-collapse: collapse; background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 8px; overflow: hidden;">
        <thead>
          <tr style="background: #F8FAFC; border-bottom: 1.5px solid #CBD5E1; text-align: left;">
            <th style="padding: 8px 10px; font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase;">${isHindi ? 'दशा चरण' : 'Cycle'}</th>
            <th style="padding: 8px 10px; font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase;">${isHindi ? 'समय सीमा' : 'Timeline'}</th>
            <th style="padding: 8px 10px; font-family: 'Cinzel', serif; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase;">${isHindi ? 'संबंध फोकस एवं यथार्थवादी विषय' : 'Relational Focus & Themes'}</th>
          </tr>
        </thead>
        <tbody>
          ${upcomingTableRows}
        </tbody>
      </table>
    </div>

    ${renderCallout(
      isHindi ? 'समय के बदलाव को समझना (Understanding Changes Over Time)' : 'Understanding Changes Over Time',
      isHindi
        ? 'दशा चक्र मानसिक तत्परता, प्राथमिकताओं और वातावरण में बदलाव का संकेत देते हैं। किसी भी समय में आपका आपसी प्यार, धैर्य और सचेत प्रयास ही रिश्ते की वास्तविक शक्ति बनते हैं।'
        : 'Timing cycles indicate shifts in priorities and emotional readiness. Conscious empathy, honest communication, and mutual commitment remain essential in every phase.'
    )}
  `;

  // ---------------------------------------------------------
  // Page 10: 10. Practical Relationship Action Plan (30 / 90 / 365 Days)
  // ---------------------------------------------------------
  const page10Content = `
    <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px;">
      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 11px 14px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #166534; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
          <span>1. ${isHindi ? 'आगामी 30 दिन: संवाद एवं जुड़ाव की नींव' : 'Next 30 Days: Immediate Connection Priorities'}</span>
          <span style="font-size: 10.5px; background: #DCFCE7; color: #166534; padding: 2px 6px; border-radius: 4px; font-weight: 700;">Foundation</span>
        </div>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'सप्ताह में एक बार बिना किसी स्क्रीन या व्यवधान के 30 मिनट शांत बातचीत का समय निकालें। एक-दूसरे की वर्तमान भावनाओं और प्राथमिकताओं को समझें।'
            : 'Establish a weekly 30-minute distraction-free conversation to check in on each other\'s feelings, recent stresses, and upcoming weekly priorities.'}
        </p>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 11px 14px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #1E40AF; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
          <span>2. ${isHindi ? 'आगामी 90 दिन: भावनात्मक स्थिरता एवं साझा रुचियां' : 'Next 90 Days: Emotional Grounding Habits'}</span>
          <span style="font-size: 10.5px; background: #DBEAFE; color: #1E40AF; padding: 2px 6px; border-radius: 4px; font-weight: 700;">Connection</span>
        </div>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'किसी नई साझा गतिविधि या यात्रा की योजना बनाएं जो दोनों को आनंद दे। मतभेदों के समय शांत रहकर समस्या-समाधान का अभ्यास करें।'
            : 'Plan a meaningful joint excursion or creative activity that revitalizes shared joy. Practice pausing during disagreements to validate emotions first.'}
        </p>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 11px 14px;">
        <div style="font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; color: #78350F; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
          <span>3. ${isHindi ? 'आगामी 1 वर्ष: दीर्घकालिक स्थायित्व एवं साझा लक्ष्य' : 'Next 12 Months: Long-Term Partnership Vision'}</span>
          <span style="font-size: 10.5px; background: #FEF3C7; color: #78350F; padding: 2px 6px; border-radius: 4px; font-weight: 700;">Consolidation</span>
        </div>
        <p style="font-size: 12px; color: #334155; line-height: 1.45; margin: 0;">
          ${isHindi
            ? 'पारिवारिक और वित्तीय प्राथमिकताओं को स्पष्ट रूप से संरेखित करें। एक-दूसरे के व्यक्तिगत विकास का समर्थन करते हुए अटूट निष्ठा का निर्माण करें।'
            : 'Align on long-term household and financial priorities, celebrate relationship milestones, and support each other\'s personal aspirations.'}
        </p>
      </div>
    </div>

    ${renderCallout(
      isHindi ? 'हफ्ते में 15 मिनट एक-दूसरे के लिए (Weekly 15-Minute Check-in)' : 'Weekly 15-Minute Check-in',
      isHindi
        ? 'प्रत्येक रविवार शाम 15 मिनट का समय निकालें और एक-दूसरे से पूछें: "इस सप्ताह मैं आपका किस प्रकार बेहतर सहयोग कर सकता/सकती हूँ?"'
        : 'Dedicate 15 minutes every Sunday evening to connect without distractions and ask: "What is one simple way I can support you this week?"'
    )}
  `;

  // ---------------------------------------------------------
  // Page 11: 11. Closing Guidance & Consultative Summary
  // ---------------------------------------------------------
  const closingHtml = renderReportClosingPage({
    seekerName: profile.seekerName,
    orderId,
    reportTitle,
    greeting: isHindi ? 'हार्दिक शुभकामनाओं सहित,' : 'With Sincere Wishes for Your Relational Fulfillment,',
    signoffTeam: 'Team AstroKundli',
    thankYouMessage: isHindi
      ? `प्रिय ${escapeHtml(profile.seekerName)}, AstroKundli पर विश्वास करने के लिए धन्यवाद।`
      : `Dear ${escapeHtml(profile.seekerName)}, thank you for choosing AstroKundli.`,
    valueMessage: isHindi
      ? 'हमें विश्वास है कि यह प्रामाणिक संबंध एवं वैवाहिक परामर्श आपको अपने स्वाभाविक स्वभाव को समझने, साथी के साथ गहरा सामंजस्य स्थापित करने और आने वाले समय चक्रों में सुखद निर्णय लेने में मार्गदर्शन प्रदान करेगा।'
      : 'We trust that this verified relationship blueprint provides you with practical clarity to nurture your emotional strengths, build deep mutual understanding, and navigate upcoming timing cycles with confidence.',
    quoteText: isHindi
      ? '"आपकी जन्म कुंडली आपके स्वाभाविक गुणों, भावनात्मक तालमेल और समय चक्रों को दर्शाती है।<br/>आपका सचेत प्रेम, सम्मान और निरंतर प्रयास ही आपके रिश्तों को सुखद और स्थायी बनाता है।"'
      : '"Your birth chart reveals natural tendencies, emotional rhythms, and timing cycles.<br/>Your conscious empathy, communication, and mutual commitment shape the true depth of your relationships."',
    wishesMessage: isHindi
      ? 'हम आपके जीवन में निरंतर प्रेम, सुख, मानसिक शांति और वैवाहिक सामंजस्य की कामना करते हैं।'
      : 'We wish you sustained love, emotional peace, and fulfilling harmony in every step of your relationship journey.',
    crossReportText: isHindi
      ? 'करियर, संबंध, कुंडली मिलान एवं वार्षिक भविष्यफल मार्गदर्शन के लिए पुनः पधारें'
      : 'Visit us again for personalized guidance on Career, Marriage, Compatibility, and Yearly Forecasts',
    websiteUrl: 'https://astrokundliai.com',
    isHindi
  });

  // ---------------------------------------------------------
  // Assemble 11 Pages cleanly
  // ---------------------------------------------------------
  const pages = [
    // Page 1: Cover Page
    coverHtml,

    // Page 2: 1. Relationship Overview & Foundations
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'आपका रिश्तों का स्वभाव' : 'Your relationship style', orderId)}
        ${renderCard({
          title: isHindi ? 'संबंध अवलोकन एवं मूल ज्योतिषीय विन्यास' : 'Relationship Foundations & Chart Configuration',
          subtitle: isHindi ? 'प्रामाणिक जन्म कुंडली, लग्न एवं सप्तम भाव का विश्लेषण' : 'Chart-Verified Partnership Archetype, Ascendant & 7th House Dynamics',
          content: page2Content
        })}
        ${renderPageFooter(reportTitle, 2, totalPages)}
      </div>
    `,

    // Page 3: 2. Emotional Temperament & Communication Style
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'भावनाएं और बातचीत' : 'Feelings and communication', orderId)}
        ${renderCard({
          title: isHindi ? 'भावनात्मक स्वभाव एवं अभिव्यक्ति का तरीका' : 'Emotional Core & Expressive Dynamics',
          subtitle: isHindi ? 'चन्द्रमा एवं बुध स्थिति द्वारा संचालित भावनात्मक एवं संवादात्मक तालमेल' : 'Moon & Mercury Orientation Shaping Inner Needs & Daily Dialogue',
          content: page3Content
        })}
        ${renderPageFooter(reportTitle, 3, totalPages)}
      </div>
    `,

    // Page 4: 3. What You Seek & Need in a Partner
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'आपको कैसा साथी चाहिए' : 'What you need in a partner', orderId)}
        ${renderCard({
          title: isHindi ? 'आदर्श जीवनसाथी प्रोफ़ाइल एवं सामंजस्य आवश्यकताएं' : 'Ideal Partner Alignment & Compatibility Pillars',
          subtitle: isHindi ? 'सप्तम भाव एवं शुक्र के आधार पर अनुकूल साथी के लक्षण' : 'Key Relational Requirements & Value Alignment Guided by 7th House & Venus',
          content: page4Content
        })}
        ${renderPageFooter(reportTitle, 4, totalPages)}
      </div>
    `,

    // Page 5: 4. Strengths in Long-Term Partnerships
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'आपकी ताक़त' : 'Your strengths', orderId)}
        ${renderCard({
          title: isHindi ? 'प्राकृतिक संबंध संपदा एवं समर्पण' : 'Core Relational Assets & Sustained Dedication',
          subtitle: isHindi ? 'रिश्ते को सुदृढ़, स्थिर और सुखद बनाए रखने वाले आपके मुख्य गुण' : 'Key Strengths Enhancing Emotional Safety, Devotion & Mutual Growth',
          content: page5Content
        })}
        ${renderPageFooter(reportTitle, 5, totalPages)}
      </div>
    `,

    // Page 6: 5. Potential Relationship Challenges & Growth Areas
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'चुनौतियां' : 'Challenges', orderId)}
        ${renderCard({
          title: isHindi ? 'संवेदनशील बिंदु, अंध बिंदु एवं संतुलन रणनीतियां' : 'Relational Blind Spots & Constructive Reframing',
          subtitle: isHindi ? 'मतभेदों से बचने और भावनात्मक परिपक्वता विकसित करने के व्यावहारिक उपाय' : 'Identifying Friction Patterns, Managing Sensitivity & Enhancing Harmony',
          content: page6Content
        })}
        ${renderPageFooter(reportTitle, 6, totalPages)}
      </div>
    `,

    // Page 7: 6. Conflict Resolution & Communication Patterns
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'मतभेद सुलझाना' : 'Handling disagreements', orderId)}
        ${renderCard({
          title: isHindi ? 'मतभेद समाधान एवं रचनात्मक बातचीत के नियम' : 'Constructive De-escalation & Peaceful Dialogue Protocols',
          subtitle: isHindi ? 'तनावपूर्ण परिस्थितियों में गरिमा और आपसी समझ बनाए रखने के सिद्धांत' : 'Navigating Differences with Empathy, Clarity & Emotional Maturity',
          content: page7Content
        })}
        ${renderPageFooter(reportTitle, 7, totalPages)}
      </div>
    `,

    // Page 8: 7. Commitment, Marriage & Partnership Tendencies
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'विवाह और परिवार' : 'Marriage and family', orderId)}
        ${renderCard({
          title: isHindi ? 'स्थायी प्रतिबद्धता, पारिवारिक मूल्य एवं घरेलू शांति' : 'Long-Term Commitment, Family Values & Domestic Haven',
          subtitle: isHindi ? 'द्वितीय एवं चतुर्थ भाव के संयोजन से घरेलू सौहार्द का निर्माण' : 'Synthesizing Domestic Stability, Shared Financial Security & Lasting Trust',
          content: page8Content
        })}
        ${renderPageFooter(reportTitle, 8, totalPages)}
      </div>
    `,

    // Page 9: 8. Relationship Timing Themes & 9. Current & Upcoming Dasha Sequence
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'समय' : 'Timing', orderId)}
        ${renderCard({
          title: isHindi ? 'सक्रिय दशा चरण एवं आगामी संबंध समय चक्र' : 'Deterministic Timing Cycles & Upcoming Phases',
          subtitle: isHindi ? 'विमशोत्तरी दशा प्रणाली आधारित प्रामाणिक समय विश्लेषण' : 'Astrologically Verified Mahadasha & Antardasha Relationship Transitions',
          content: page9Content
        })}
        ${renderPageFooter(reportTitle, 9, totalPages)}
      </div>
    `,

    // Page 10: 10. Practical Relationship Action Plan (30 / 90 / 365 Days)
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'कार्य योजना' : 'Action plan', orderId)}
        ${renderCard({
          title: isHindi ? 'चरणबद्ध संबंध कार्य योजना' : 'Structured Action Plan (30 / 90 / 365 Days)',
          subtitle: isHindi ? 'दैनिक एवं मासिक जीवन में सामंजस्य बढ़ाने के व्यावहारिक कदम' : 'High-Impact Relational Habits, Connection Rituals & Shared Milestones',
          content: page10Content
        })}
        ${renderPageFooter(reportTitle, 10, totalPages)}
      </div>
    `,

    // Page 11: 11. Closing Guidance & Consultative Summary
    `
      <div class="report-paper avoid-break">
        ${renderPageHeader(isHindi ? 'समापन' : 'Before you go', orderId)}
        ${renderCard({
          title: isHindi ? 'परामर्श सारांश एवं अंतिम मार्गदर्शन' : 'Consultative Summary & Relational Agency',
          subtitle: isHindi ? 'व्यक्तिगत जिम्मेदारी एवं प्रेमपूर्ण यात्रा की शुभकामनाएं' : 'Empowering Reflections on Love, Mutual Respect & Lifelong Harmony',
          content: closingHtml
        })}
        ${renderPageFooter(reportTitle, 11, totalPages)}
      </div>
    `
  ];

  return `
    <!DOCTYPE html>
    <html lang="${isHindi ? 'hi' : 'en'}">
    <head>
      <meta charset="UTF-8"/>
      <title>${profile.seekerName} — ${reportTitle}</title>
      <style>
        ${css}
      </style>
    </head>
    <body class="report-body">
      ${pages.join('\n')}
    </body>
    </html>
  `;
}
