import { ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderMarkdownSection(
  title: string,
  markdownText: string,
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const secondaryColor = theme?.colors?.secondary || '#451A03';

  const safeTitle = escapeHtml(title);

  // Helper to convert simple markdown to html
  const formatMarkdownToHtml = (raw: string): string => {
    let text = raw || '';

    // Convert ### Headers
    text = text.replace(/###\s*(.+)/g, (_, h) => `<h3 style="font-size: 11pt; font-weight: 700; color: ${primaryColor}; margin-top: 14px; margin-bottom: 6px;">${escapeHtml(h)}</h3>`);
    // Convert ## Headers
    text = text.replace(/##\s*(.+)/g, (_, h) => `<h2 style="font-size: 12pt; font-weight: 700; color: ${secondaryColor}; margin-top: 18px; margin-bottom: 8px; border-bottom: 1px solid #FDE68A; padding-bottom: 4px;">${escapeHtml(h)}</h2>`);

    // Bold text **word**
    text = text.replace(/\*\*(.*?)\*\*/g, (_, b) => `<strong>${escapeHtml(b)}</strong>`);
    
    // Bullet points * or -
    text = text.replace(/^\s*[\*\-]\s+(.+)/gm, (_, item) => `<li style="margin-bottom: 4px; color: #334155;">${escapeHtml(item)}</li>`);
    text = text.replace(/(<li.*<\/li>\n?)+/g, '<ul style="margin: 8px 0; padding-left: 20px;">$&</ul>');

    // Paragraph breaks
    text = text.split('\n\n').map(p => {
      if (p.startsWith('<h') || p.startsWith('<ul')) return p;
      return `<p style="margin-top: 0; margin-bottom: 8px; line-height: 1.6; color: #334155;">${escapeHtml(p)}</p>`;
    }).join('');

    return text;
  };

  return `
    <div class="section-card avoid-break">
      ${title ? `
        <div class="section-title" style="display: flex; align-items: center; gap: 8px;">
          ${getReportSvgIcon('sparkle', 20, primaryColor)}
          <span>${safeTitle}</span>
        </div>
      ` : ''}
      <div style="font-size: 9.5pt;">
        ${formatMarkdownToHtml(markdownText)}
      </div>
    </div>
  `;
}
