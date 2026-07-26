import { CompiledReportData, BirthDetails, ReportSection, KeyInsightBullet } from '../types/report';
import { getThemeById } from '../theme/themes';

/**
 * Legacy Adapter
 * Converts existing legacy raw report parameters (data, reportText, isHindi)
 * into structured CompiledReportData for the new Report Framework.
 */
export function convertLegacyReportToFrameworkData(
  data: any,
  reportText: string,
  isHindi: boolean = false
): CompiledReportData {
  const cleanTitle = (reportText.split('\n')[0] || "YOUR VEDIC BLUEPRINT")
    .replace(/[#*]/g, '')
    .replace(/^astrokundli\s*ai\s*:\s*/i, "")
    .replace(/^astrokundli\s*ai\s*-\s*/i, "")
    .replace(/^astrokundli\s*ai\s*/i, "")
    .trim()
    .toUpperCase();

  const customer: BirthDetails = {
    name: data.name || (isHindi ? "जातक" : "Seeker"),
    dob: data.dob || data.dateOfBirth || "N/A",
    tob: data.tob || data.timeOfBirth || "N/A",
    pob: data.pob || data.placeOfBirth || "N/A",
    gender: data.gender,
    sunSign: data.sunSign,
    moonSign: data.moonSign,
    ascendantSign: data.ascendantSign,
  };

  const partner: BirthDetails | undefined = data.partnerName ? {
    name: data.partnerName,
    dob: data.partnerDob,
    tob: data.partnerTob,
    pob: data.partnerPob
  } : undefined;

  // Extract sections from Markdown text
  const rawSections = reportText.split(/###|##/).filter((s, i) => i > 0 || (s.trim().length > 0 && !s.includes("BLUEPRINT")));

  const reportSections: ReportSection[] = [
    {
      id: 'sec_cover',
      type: 'cover_page',
      title: cleanTitle || (isHindi ? 'वैदिक कुंडली रिपोर्ट' : 'Vedic Kundli Report'),
      order: 1,
      enabled: true,
      data: {}
    }
  ];

  // Map legacy markdown sections into custom_markdown sections
  rawSections.forEach((secText, idx) => {
    const lines = secText.trim().split('\n');
    const secTitle = lines[0]?.replace(/[#*]/g, '').trim() || `Section ${idx + 1}`;
    const secBody = lines.slice(1).join('\n').trim();

    if (secBody) {
      reportSections.push({
        id: `sec_md_${idx + 1}`,
        type: 'custom_markdown',
        title: secTitle,
        order: idx + 2,
        enabled: true,
        data: {
          markdownText: secBody
        }
      });
    }
  });

  return {
    metadata: {
      orderId: data.orderId,
      reportTitle: cleanTitle || (isHindi ? 'वैदिक कुंडली रिपोर्ट' : 'Vedic Blueprint Report'),
      generatedAt: new Date().toLocaleDateString(),
      planType: (data.plan || 'vedic_blueprint') as any,
      language: isHindi ? 'hi' : 'en'
    },
    customer,
    partner,
    sections: reportSections,
    theme: getThemeById('royal_gold')
  };
}
