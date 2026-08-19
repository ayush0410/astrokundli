import { BirthDetails, ReportTheme } from '../types/report';
import { getReportSvgIcon } from '../designSystem/svgComponents';

export function renderCoverPageSection(
  reportTitle: string,
  planName: string,
  customer: BirthDetails,
  partner?: BirthDetails,
  isHindi: boolean = false,
  theme?: ReportTheme
): string {
  const primaryColor = theme?.colors?.primary || '#92400E';
  const secondaryColor = theme?.colors?.secondary || '#451A03';
  const borderColor = theme?.colors?.border || '#FDE68A';
  const cardBg = theme?.colors?.cardBackground || '#FFFDF5';

  const greeting = isHindi ? 'प्रणाम' : 'Pranaam';
  const subtitle = isHindi
    ? 'सत्यापित वैदिक ज्योतिषीय गणना एवं अंतर्दृष्टि'
    : 'Verified Vedic Astronomical Calculations & Divine Insights';

  const labelName = isHindi ? 'नाम' : 'Full Name';
  const labelDob = isHindi ? 'जन्म तिथि' : 'Date of Birth';
  const labelTob = isHindi ? 'जन्म समय' : 'Time of Birth';
  const labelPob = isHindi ? 'जन्म स्थान' : 'Place of Birth';

  return `
    <div class="report-page avoid-break" style="display: flex; flex-direction: column; justify-content: space-between; min-height: 265mm;">
      
      <!-- Top Branding Bar -->
      <div style="text-align: center; border-bottom: 2px solid ${borderColor}; padding-bottom: 16px;">
        <div style="font-family: ${theme?.fontFamilyHeader || 'serif'}; font-size: 22pt; font-weight: 800; color: ${primaryColor}; letter-spacing: 0.1em; text-transform: uppercase; display: flex; align-items: center; justify-content: center; gap: 8px;">
          ${getReportSvgIcon('sparkle', 22, primaryColor)}
          <span>ASTROKUNDLI AI</span>
          ${getReportSvgIcon('sparkle', 22, primaryColor)}
        </div>
        <div style="font-size: 9pt; color: #64748B; letter-spacing: 0.15em; text-transform: uppercase; margin-top: 4px;">
          ${subtitle}
        </div>
      </div>

      <!-- Center Title & Graphic Frame -->
      <div style="text-align: center; margin: 24px 0;">
        <div class="celestial-border-box" style="max-width: 90%; margin: 0 auto;">
          <div class="celestial-border-inner" style="background-color: ${cardBg};">
            <div style="font-size: 10pt; font-weight: 700; color: ${primaryColor}; text-transform: uppercase; letter-spacing: 0.2em; margin-bottom: 8px;">
              ${planName || 'VEDIC BLUEPRINT'}
            </div>
            <h1 style="font-size: 22pt; font-weight: 800; color: ${secondaryColor}; margin: 0; line-height: 1.2;">
              ${reportTitle}
            </h1>
            <div style="width: 60px; height: 3px; background-color: ${primaryColor}; margin: 16px auto; border-radius: 2px;"></div>
            <div style="font-size: 11pt; color: #475569; font-style: italic;">
              ${greeting} ${customer.name || 'Seeker'}
            </div>
          </div>
        </div>
      </div>

      <!-- Customer / Partner Birth Credentials Box -->
      <div style="margin: 0 auto; width: 100%; max-width: 92%;">
        <div style="background-color: #FFFFFF; border: 1.5px solid ${borderColor}; border-radius: 12px; padding: 18px 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
          <div style="font-size: 9pt; font-weight: 800; color: ${primaryColor}; text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 12px; border-bottom: 1px solid ${borderColor}; padding-bottom: 6px; display: flex; align-items: center; gap: 6px;">
            ${getReportSvgIcon('user', 16, primaryColor)}
            <span>${partner ? (isHindi ? 'जातकों के जन्म विवरण' : 'Seekers Birth Credentials') : (isHindi ? 'जातक का जन्म विवरण' : 'Seeker Birth Credentials')}</span>
          </div>

          <div style="display: grid; grid-template-columns: ${partner ? '1fr 1fr' : '1fr'}; gap: 16px;">
            
            <!-- Customer Details -->
            <div>
              ${partner ? `<div style="font-weight:700; color:${secondaryColor}; font-size:10pt; margin-bottom:6px; display: flex; align-items: center; gap: 4px;">${getReportSvgIcon('user', 14, secondaryColor)} ${customer.name}</div>` : ''}
              <table style="width: 100%; font-size: 9pt; line-height: 1.8;">
                <tr>
                  <td style="color: #64748B; width: 40%; font-weight: 500;">${labelName}:</td>
                  <td style="font-weight: 700; color: #1E293B;">${customer.name || 'Seeker'}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 500;">${labelDob}:</td>
                  <td style="font-weight: 600; color: #1E293B;">${customer.dob || 'N/A'}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 500;">${labelTob}:</td>
                  <td style="font-weight: 600; color: #1E293B;">${customer.tob || 'N/A'}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; font-weight: 500;">${labelPob}:</td>
                  <td style="font-weight: 600; color: #1E293B;">${customer.pob || 'N/A'}</td>
                </tr>
              </table>
            </div>

            <!-- Partner Details if present -->
            ${partner ? `
              <div style="border-left: 1px dashed ${borderColor}; padding-left: 16px;">
                <div style="font-weight:700; color:${secondaryColor}; font-size:10pt; margin-bottom:6px; display: flex; align-items: center; gap: 4px;">${getReportSvgIcon('user', 14, secondaryColor)} ${partner.name}</div>
                <table style="width: 100%; font-size: 9pt; line-height: 1.8;">
                  <tr>
                    <td style="color: #64748B; width: 40%; font-weight: 500;">${labelName}:</td>
                    <td style="font-weight: 700; color: #1E293B;">${partner.name || 'Partner'}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748B; font-weight: 500;">${labelDob}:</td>
                    <td style="font-weight: 600; color: #1E293B;">${partner.dob || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748B; font-weight: 500;">${labelTob}:</td>
                    <td style="font-weight: 600; color: #1E293B;">${partner.tob || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748B; font-weight: 500;">${labelPob}:</td>
                    <td style="font-weight: 600; color: #1E293B;">${partner.pob || 'N/A'}</td>
                  </tr>
                </table>
              </div>
            ` : ''}

          </div>
        </div>
      </div>

      <!-- Bottom Disclaimer / Guarantee Badge -->
      <div style="text-align: center; font-size: 8pt; color: #94A3B8; margin-top: 20px; display: flex; flex-direction: column; align-items: center; gap: 4px;">
        <div style="display: flex; align-items: center; gap: 4px;">
          ${getReportSvgIcon('authenticated', 14, '#059669')}
          <span>Confirmed & Authenticated by AstroKundli AI Computational Engine</span>
        </div>
        <div><a href="https://astrokundliai.com" target="_blank" style="color: inherit; text-decoration: none;">astrokundliai.com</a></div>
      </div>

    </div>
  `;
}

