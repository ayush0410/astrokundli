import { CompiledReportData, RenderResult } from '../types/report';
import { generateReportCss } from '../theme/styleGenerator';
import {
  renderCoverPageSection,
  renderSummaryInsightsSection,
  renderPlanetaryTableSection,
  renderDashaTimelineSection,
  renderRemediesSection,
  renderChartSection,
  renderMarkdownSection
} from '../sections';

export function renderCompiledReport(reportData: CompiledReportData): RenderResult {
  const { customer, partner, sections, theme, metadata } = reportData;
  const isHindi = metadata.language === 'hi';

  const generatedCss = generateReportCss(theme);

  const renderedSectionsHtml: string[] = [];

  for (const sec of sections) {
    if (!sec.enabled) continue;

    let sectionHtml = '';

    switch (sec.type) {
      case 'cover_page':
        sectionHtml = renderCoverPageSection(
          metadata.reportTitle,
          sec.title || metadata.planType,
          customer,
          partner,
          isHindi,
          theme
        );
        break;

      case 'executive_summary':
        sectionHtml = renderSummaryInsightsSection(
          sec.title,
          sec.data.bullets || [],
          isHindi,
          theme
        );
        break;

      case 'planetary_positions':
        sectionHtml = renderPlanetaryTableSection(
          sec.title,
          sec.data.planets || [],
          isHindi,
          theme
        );
        break;

      case 'dasha_timeline':
        sectionHtml = renderDashaTimelineSection(
          sec.title,
          sec.data.dashas || [],
          isHindi,
          theme
        );
        break;

      case 'remedies_and_solutions':
        sectionHtml = renderRemediesSection(
          sec.title,
          sec.data.remedies || [],
          isHindi,
          theme
        );
        break;

      case 'birth_chart':
        sectionHtml = renderChartSection(
          sec.title,
          sec.data.svg,
          sec.data.chartData,
          isHindi,
          theme
        );
        break;

      case 'custom_markdown':
      default:
        sectionHtml = renderMarkdownSection(
          sec.title,
          sec.data.markdownText || sec.data.text || '',
          isHindi,
          theme
        );
        break;
    }

    if (sectionHtml) {
      renderedSectionsHtml.push(sectionHtml);
    }
  }

  // Wrap into full self-contained HTML page suitable for Puppeteer or Web View
  const fullHtml = `
    <!DOCTYPE html>
    <html lang="${metadata.language || 'en'}">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${metadata.reportTitle} - ${customer.name}</title>
        <style>
          ${generatedCss}
        </style>
      </head>
      <body>
        <div class="report-wrapper">
          ${renderedSectionsHtml.join('\n')}
        </div>
      </body>
    </html>
  `;

  return {
    html: fullHtml,
    css: generatedCss,
    pageCountEstimate: renderedSectionsHtml.length,
    sectionsCount: renderedSectionsHtml.length
  };
}
