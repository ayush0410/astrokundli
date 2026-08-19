/**
 * Reusable Component HTML Generators for Astrology Design System
 * Pure functional HTML builders for HTML -> Puppeteer PDF Rendering
 */

import { DESIGN_TOKENS } from './tokens';
import { CELESTIAL_ICONS, getReportSvgIcon } from './svgComponents';

export function escapeHtml(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export interface CardOptions {
  title?: string;
  subtitle?: string;
  content: string;
  variant?: 'amber' | 'white' | 'indigo' | 'emerald' | 'saffron';
  badgeText?: string;
  badgeVariant?: 'primary' | 'accent' | 'success' | 'warning';
}

export function renderCard({
  title,
  subtitle,
  content,
  variant = 'amber',
  badgeText,
  badgeVariant = 'primary'
}: CardOptions): string {
  const bgClasses: Record<string, string> = {
    amber: `background-color: ${DESIGN_TOKENS.colors.amber[50]}; border: 1px solid ${DESIGN_TOKENS.colors.amber[200]};`,
    white: `background-color: #FFFFFF; border: 1px solid ${DESIGN_TOKENS.colors.slate[200]}; box-shadow: 0 1px 4px rgba(0,0,0,0.03);`,
    indigo: `background-color: ${DESIGN_TOKENS.colors.indigo[50]}; border: 1px solid ${DESIGN_TOKENS.colors.indigo[100]};`,
    emerald: `background-color: ${DESIGN_TOKENS.colors.emerald[50]}; border: 1px solid ${DESIGN_TOKENS.colors.emerald[100]};`,
    saffron: `background-color: ${DESIGN_TOKENS.colors.saffron[50]}; border: 1px solid ${DESIGN_TOKENS.colors.saffron[100]};`
  };

  const badgeBg: Record<string, string> = {
    primary: `background-color: ${DESIGN_TOKENS.colors.amber[100]}; color: ${DESIGN_TOKENS.colors.amber[900]}; border: 1px solid ${DESIGN_TOKENS.colors.amber[300]};`,
    accent: `background-color: ${DESIGN_TOKENS.colors.amber[700]}; color: #FFFFFF;`,
    success: `background-color: ${DESIGN_TOKENS.colors.emerald[100]}; color: ${DESIGN_TOKENS.colors.emerald[900]};`,
    warning: `background-color: ${DESIGN_TOKENS.colors.saffron[100]}; color: ${DESIGN_TOKENS.colors.saffron[900]};`
  };

  return `
    <div class="avoid-break" style="${bgClasses[variant]} border-radius: 10px; padding: 10px 14px; margin-bottom: 8px;">
      ${(title || badgeText) ? `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
          <div>
            ${title ? `<div style="font-family: ${DESIGN_TOKENS.typography.fontFamilies.heading}; font-size: 14px; font-weight: 600; color: ${DESIGN_TOKENS.colors.amber[900]}; line-height: 1.25;">${title}</div>` : ''}
            ${subtitle ? `<div style="font-size: 11.5px; color: ${DESIGN_TOKENS.colors.slate[600]}; font-weight: 500; margin-top: 1px;">${subtitle}</div>` : ''}
          </div>
          ${badgeText ? `<span style="font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; ${badgeBg[badgeVariant]}">${badgeText}</span>` : ''}
        </div>
      ` : ''}
      <div style="font-size: 12.5px; line-height: 1.35; color: ${DESIGN_TOKENS.colors.slate[800]};">
        ${content}
      </div>
    </div>
  `;
}

export function renderCallout(title: string, message: string): string {
  return `
    <div class="avoid-break" style="background-color: ${DESIGN_TOKENS.colors.indigo[50]}; border-left: 4px solid ${DESIGN_TOKENS.colors.indigo[500]}; border-radius: 0 8px 8px 0; padding: 10px 14px; margin-bottom: 10px;">
      <div>
        <div style="font-family: ${DESIGN_TOKENS.typography.fontFamilies.heading}; font-weight: 600; color: ${DESIGN_TOKENS.colors.indigo[950]}; font-size: 15px; margin-bottom: 4px;">${title}</div>
        <div style="color: ${DESIGN_TOKENS.colors.indigo[900]}; font-size: 13px; line-height: 1.45;">${message}</div>
      </div>
    </div>
  `;
}

export function renderWarningBox(title: string, message: string): string {
  return `
    <div class="avoid-break" style="background-color: ${DESIGN_TOKENS.colors.saffron[50]}; border: 1px solid ${DESIGN_TOKENS.colors.saffron[100]}; border-left: 4px solid ${DESIGN_TOKENS.colors.saffron[500]}; border-radius: 0 8px 8px 0; padding: 10px 14px; margin-bottom: 10px;">
      <div>
        <div style="font-family: ${DESIGN_TOKENS.typography.fontFamilies.heading}; font-weight: 600; color: ${DESIGN_TOKENS.colors.saffron[900]}; font-size: 15px; margin-bottom: 4px;">${title}</div>
        <div style="color: ${DESIGN_TOKENS.colors.saffron[900]}; font-size: 13px; line-height: 1.45;">${message}</div>
      </div>
    </div>
  `;
}

export function renderSuccessBox(title: string, message: string): string {
  return `
    <div class="avoid-break" style="background-color: ${DESIGN_TOKENS.colors.emerald[50]}; border: 1px solid ${DESIGN_TOKENS.colors.emerald[100]}; border-left: 4px solid ${DESIGN_TOKENS.colors.emerald[500]}; border-radius: 0 8px 8px 0; padding: 10px 14px; margin-bottom: 10px;">
      <div>
        <div style="font-family: ${DESIGN_TOKENS.typography.fontFamilies.heading}; font-weight: 600; color: ${DESIGN_TOKENS.colors.emerald[900]}; font-size: 15px; margin-bottom: 4px;">${title}</div>
        <div style="color: ${DESIGN_TOKENS.colors.emerald[900]}; font-size: 13px; line-height: 1.45;">${message}</div>
      </div>
    </div>
  `;
}

export function renderProgressBar(label: string, score: number, maxScore = 100): string {
  const percentage = Math.min(100, Math.max(0, (score / maxScore) * 100));
  return `
    <div style="margin-bottom: 8px;">
      <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: ${DESIGN_TOKENS.colors.slate[800]}; margin-bottom: 3px;">
        <span>${label}</span>
        <span style="font-family: ${DESIGN_TOKENS.typography.fontFamilies.mono}; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[800]};">${score}/${maxScore}</span>
      </div>
      <div style="width: 100%; background-color: ${DESIGN_TOKENS.colors.slate[100]}; border-radius: 9999px; height: 8px; overflow: hidden;">
        <div style="width: ${percentage}%; height: 100%; background: linear-gradient(90deg, ${DESIGN_TOKENS.colors.amber[500]}, ${DESIGN_TOKENS.colors.amber[700]}); border-radius: 9999px;"></div>
      </div>
    </div>
  `;
}

export function renderPageHeader(_title?: string, orderId?: string): string {
  return `
    <div class="page-header-bar avoid-break">
      <span class="brand-name" style="display: flex; align-items: center; gap: 5px;">
        ${getReportSvgIcon('kundli', 13, '#B45309')} ASTROKUNDLI AI
      </span>
      <span>${orderId ? `ORDER: ${orderId}` : ''}</span>
    </div>
  `;
}

export function renderPageFooter(leftText = 'Confidential Career Advisory', currentPage?: number, totalPages?: number): string {
  return `
    <div class="page-footer-bar avoid-break">
      <span>${leftText}</span>
      <span><a href="https://astrokundliai.com" target="_blank" style="color: inherit; text-decoration: none;">astrokundliai.com</a></span>
      ${currentPage ? `<span>Page ${currentPage} ${totalPages ? `of ${totalPages}` : ''}</span>` : ''}
    </div>
  `;
}

export function renderSectionSeparator(icon = '❖'): string {
  return `
    <div class="section-separator avoid-break">
      <span class="section-separator-icon">${icon}</span>
    </div>
  `;
}

export function renderCoverPageContainer(
  title: string,
  subtitle: string,
  customerDetailsHtml: string,
  categoryTag = 'PERSONALIZED VEDIC REPORT',
  subTag = 'Personalized Vedic Astrology & Astrological Analysis'
): string {
  return `
    <div class="report-paper avoid-break" id="page-1" style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 297mm; max-height: 297mm; box-sizing: border-box; padding: 20mm 16mm; text-align: center;">
      
      <div style="width: 100%; max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px;">
        
        <!-- Top Branding -->
        <div style="text-align: center; border-bottom: 2px solid ${DESIGN_TOKENS.colors.amber[300]}; padding-bottom: 14px; width: 100%;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 8px; font-family: ${DESIGN_TOKENS.typography.fontFamilies.heading}; font-size: 25px; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[900]}; letter-spacing: 0.12em; text-transform: uppercase;">
            ${getReportSvgIcon('kundli', 22, '#B45309')} ASTROKUNDLI AI ${getReportSvgIcon('sparkle', 20, '#D97706')}
          </div>
          <div style="font-size: 12.5px; color: ${DESIGN_TOKENS.colors.amber[800]}; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 6px; font-weight: 700;">
            ${subTag}
          </div>
        </div>

        <!-- Center Title Card -->
        <div style="width: 100%; border: 2px solid ${DESIGN_TOKENS.colors.amber[600]}; padding: 4px; border-radius: 16px; background: linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 100%); box-shadow: 0 4px 20px rgba(217, 119, 6, 0.08);">
          <div style="border: 1px dashed ${DESIGN_TOKENS.colors.amber[300]}; padding: 24px 20px; border-radius: 12px; background-color: #FFFDF5;">
            <div style="font-size: 12.5px; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[700]}; text-transform: uppercase; letter-spacing: 0.2em; margin-bottom: 8px;">
              ${categoryTag}
            </div>
            <h1 style="font-family: ${DESIGN_TOKENS.typography.fontFamilies.heading}; font-size: 35px; font-weight: 700; color: ${DESIGN_TOKENS.colors.amber[950]}; margin: 0; line-height: 1.2;">
              ${title}
            </h1>
            <div style="width: 70px; height: 3px; background-color: ${DESIGN_TOKENS.colors.amber[600]}; margin: 14px auto; border-radius: 2px;"></div>
            <div style="font-size: 13.5px; color: ${DESIGN_TOKENS.colors.slate[700]}; font-style: italic; font-weight: 500;">
              ${subtitle}
            </div>
          </div>
        </div>

        <!-- Customer Credentials Grid -->
        <div style="width: 100%;">
          ${customerDetailsHtml}
        </div>

        <!-- Footer Note -->
        <div style="text-align: center; font-size: 12.5px; color: ${DESIGN_TOKENS.colors.slate[600]}; font-weight: 500; margin-top: 4px;">
          Privately Prepared by AstroKundli AI • <a href="https://astrokundliai.com" target="_blank" style="color: inherit; text-decoration: none; font-weight: 600;">astrokundliai.com</a>
        </div>

      </div>

    </div>
  `;
}

export interface ReportClosingPageOptions {
  seekerName?: string;
  orderId?: string;
  reportTitle?: string;
  greeting?: string;
  signoffTeam?: string;
  thankYouMessage?: string;
  valueMessage?: string;
  quoteText?: string;
  wishesMessage?: string;
  crossReportText?: string;
  websiteUrl?: string;
  isHindi?: boolean;
}

export function renderReportClosingPage(options: ReportClosingPageOptions): string {
  const isHindi = options.isHindi ?? false;
  const greeting = options.greeting || (isHindi ? 'सद्भाव एवं निरंतर प्रगति के साथ,' : 'With Sincere Wishes for Your Continued Growth,');
  const signoffTeam = options.signoffTeam || 'Team AstroKundli AI';
  const thankYouMessage = options.thankYouMessage || (
    options.seekerName
      ? (isHindi
          ? `प्रिय ${escapeHtml(options.seekerName)}, AstroKundli AI पर विश्वास करने के लिए आपका हृदय से धन्यवाद।`
          : `Dear ${escapeHtml(options.seekerName)}, thank you for placing your trust in AstroKundli AI.`)
      : (isHindi ? 'AstroKundli AI पर विश्वास करने के लिए आपका हार्दिक धन्यवाद।' : 'Thank you for placing your trust in AstroKundli AI.')
  );
  const valueMessage = options.valueMessage || (
    isHindi
      ? 'हमें पूर्ण विश्वास है कि यह विश्लेषण आपको अपनी स्वाभाविक क्षमताओं को पहचानने, कार्यशैली को अनुकूलित करने और सही समय पर विवेकपूर्ण निर्णय लेने में सहायता करेगा।'
      : 'We trust that this verified blueprint provides you with practical clarity to leverage your natural strengths and navigate upcoming timing cycles with confidence.'
  );
  const quoteText = options.quoteText || (
    isHindi
      ? '"आपकी जन्म कुंडली प्रवृत्तियों और अवसरों की रूपरेखा प्रस्तुत करती है।<br/>आपके निरंतर प्रयास और विवेकपूर्ण निर्णय ही आपके भविष्य का निर्माण करते हैं।"'
      : '"Your birth chart reveals natural tendencies, strengths, and timing cycles.<br/>Your deliberate choices, discipline, and actions shape your future."'
  );
  const wishesMessage = options.wishesMessage || (
    isHindi
      ? 'हम आपके जीवन के हर कदम में निरंतर सफलता, समृद्धि और खुशियों की कामना करते हैं।'
      : 'We wish you sustained success, strategic clarity, and fulfilling achievements in every step of your journey.'
  );
  const crossReportText = options.crossReportText || (
    isHindi
      ? 'करियर, विवाह, संगतता एवं वार्षिक भविष्यफल मार्गदर्शन के लिए पुनः संपर्क करें'
      : 'Visit us again for personalized guidance on Career, Relationships, Compatibility & Yearly Forecasts'
  );
  const websiteUrl = options.websiteUrl || 'https://astrokundliai.com';

  return `
    <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 230mm; max-height: 240mm; box-sizing: border-box; padding: 16px;" class="avoid-break">
      
      <div style="margin-bottom: 12px;">
        ${getReportSvgIcon('sparkle', 32, '#B45309')}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 18px; font-weight: 600; color: #78350F; margin-bottom: 6px;">
        ${greeting}
      </div>

      <div style="font-family: 'Cinzel', serif; font-size: 24px; font-weight: 700; color: #92400E; margin-bottom: 14px;">
        ${signoffTeam}
      </div>

      <div style="width: 50px; height: 2px; background-color: #B45309; margin: 0 auto 16px; border-radius: 1px;"></div>

      <p style="font-size: 13px; color: #1E293B; max-width: 540px; line-height: 1.5; margin-bottom: 14px;">
        ${thankYouMessage}
      </p>

      <p style="font-size: 13px; color: #334155; max-width: 540px; line-height: 1.5; margin-bottom: 18px;">
        ${valueMessage}
      </p>

      <div style="background: #FFFDF5; border: 1.5px solid #FDE68A; border-radius: 10px; padding: 16px 22px; max-width: 520px; margin-bottom: 20px;">
        <p style="font-family: 'Cinzel', serif; font-size: 14px; font-weight: 600; color: #78350F; margin: 0; line-height: 1.5; font-style: italic;">
          ${quoteText}
        </p>
      </div>

      <p style="font-size: 13px; color: #1E293B; max-width: 540px; line-height: 1.5; margin-bottom: 22px;">
        ${wishesMessage}
      </p>

      <div style="border-top: 1px solid #E2E8F0; padding-top: 14px; font-size: 12px; color: #64748B; line-height: 1.4;">
        ${crossReportText}<br/>
        <a href="${websiteUrl}" target="_blank" style="color: #B45309; font-size: 12.5px; text-decoration: none; font-weight: 700;">astrokundliai.com</a>
      </div>

    </div>
  `;
}
