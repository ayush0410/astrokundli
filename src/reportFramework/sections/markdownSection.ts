import { ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderMarkdownSection(
  title: string,
  markdownText: string,
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const secondaryColor = theme?.colors?.secondary || '#451A03';

  // Helper to convert simple markdown to html
  const formatMarkdownToHtml = (raw: string): string => {
    let text = raw || '';

    // Convert ### Headers
    text = text.replace(/###\s*(.+)/g, `<h3 style="font-size: 11pt; font-weight: 700; color: ${primaryColor}; margin-top: 14px; margin-bottom: 6px;">$1</h3>`);
    // Convert ## Headers
    text = text.replace(/##\s*(.+)/g, `<h2 style="font-size: 12pt; font-weight: 700; color: ${secondaryColor}; margin-top: 18px; margin-bottom: 8px; border-bottom: 1px solid #FDE68A; padding-bottom: 4px;">$1</h2>`);

    // Bold text **word**
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Bullet points * or -
    text = text.replace(/^\s*[\*\-]\s+(.+)/gm, '<li style="margin-bottom: 4px; color: #334155;">$1</li>');
    text = text.replace(/(<li.*<\/li>\n?)+/g, '<ul style="margin: 8px 0; padding-left: 20px;">$&</ul>');

    // Paragraph breaks
    text = text.split('\n\n').map(p => {
      if (p.startsWith('<h') || p.startsWith('<ul')) return p;
      return `<p style="margin-top: 0; margin-bottom: 8px; line-height: 1.6; color: #334155;">${p}</p>`;
    }).join('');

    return text;
  };

  return `
    <div class="section-card avoid-break">
      ${title ? `
        <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
          ${getReportSvgIcon('sparkle', 20, primaryColor)}
          <span>${title}</span>
        </div>
      ` : ''}
      <div style="font-size: 9.5pt;">
        ${formatMarkdownToHtml(markdownText)}
      </div>
    </div>
  `;
}
