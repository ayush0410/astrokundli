export interface EmailTemplateOptions {
  customerName: string;
  orderId: string;
  reportName: string;
  voucherCode?: string;
  customMessage?: string;
  isHindi?: boolean;
}

export function getReportTitleName(plan?: string, isHindi?: boolean): string {
  const planLower = (plan || "").toLowerCase();
  if (planLower.includes("marriage") || planLower.includes("relationship")) {
    return isHindi ? "संबंध एवं विवाह ब्लूप्रिंट" : "Relationship & Marriage Blueprint";
  }
  if (planLower.includes("career") || planLower.includes("wealth") || planLower.includes("zenith")) {
    return isHindi ? "करियर एवं वेल्थ ब्लूप्रिंट" : "Career & Wealth Blueprint";
  }
  if (planLower.includes("match") || planLower.includes("compatibility")) {
    return isHindi ? "कुंडली मिलान ब्लूप्रिंट" : "Match Making Blueprint";
  }
  if (planLower.includes("yearly") || planLower.includes("forecast") || planLower.includes("2026")) {
    return isHindi ? "2026 कॉस्मिक फोरकास्ट" : "2026 Cosmic Forecast";
  }
  return isHindi ? "व्यक्तिगत कुंडली रिपोर्ट" : "Personalized Kundli Report";
}

export function getTransactionalEmailSubject(plan?: string, customerName?: string, isHindi?: boolean): string {
  const reportName = getReportTitleName(plan, isHindi);
  const nameStr = customerName ? ` - ${customerName}` : '';
  if (isHindi) {
    return `आपकी ${reportName}${nameStr}`;
  }
  return `Your ${reportName}${nameStr}`;
}

export function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function buildTransactionalReportEmailHtml(options: EmailTemplateOptions): string {
  const { customerName, orderId, reportName, voucherCode, customMessage, isHindi = false } = options;

  const safeCustomerName = escapeHtml(customerName);
  const safeOrderId = escapeHtml(orderId);
  const safeReportName = escapeHtml(reportName);
  const safeCustomMessage = customMessage ? escapeHtml(customMessage) : '';
  const safeVoucherCode = voucherCode ? escapeHtml(voucherCode) : '';

  const reviewUrl = `https://astrokundliai.com/?review=true&orderId=${encodeURIComponent(orderId || '')}&name=${encodeURIComponent(customerName || '')}`;

  return `<!DOCTYPE html>
<html lang="${isHindi ? 'hi' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${isHindi ? `आपकी ${safeReportName} तैयार है` : `Your ${safeReportName} is Ready`}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #0f172a;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f8fafc; padding: 40px 16px;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table role="presentation" style="width: 100%; max-width: 560px; border-collapse: collapse; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; text-align: left; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.04);">
          <tr>
            <td style="padding: 36px 32px;">
              
              <!-- Header -->
              <div style="margin-bottom: 28px;">
                <span style="font-size: 15px; font-weight: 700; color: #0f172a; letter-spacing: -0.3px;">
                  <span style="color: #d97706;">AstroKundli</span> AI
                </span>
              </div>

              <!-- Hero Section -->
              <h1 style="font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0; line-height: 1.3; letter-spacing: -0.4px;">
                ${isHindi ? `आपकी ${safeReportName} तैयार है` : `Your ${safeReportName} is Ready`}
              </h1>

              <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0; line-height: 1.5;">
                ${isHindi ? `प्रणाम ${safeCustomerName},` : `Hi ${safeCustomerName},`}
              </p>

              <p style="font-size: 14.5px; color: #475569; margin: 0 0 20px 0; line-height: 1.6;">
                ${isHindi 
                  ? 'आपकी खरीदारी के लिए धन्यवाद। आपकी व्यक्तिगत रिपोर्ट सफलतापूर्वक तैयार कर ली गई है और इस ईमेल में पीडीएफ (PDF) के रूप में संलग्न है।' 
                  : 'Thank you for your purchase. Your personalized report has been successfully generated and is attached to this email as a PDF.'}
              </p>

              ${safeCustomMessage ? `
              <div style="margin: 0 0 20px 0; padding: 14px 16px; background-color: #f8fafc; border-left: 3px solid #0f172a; border-radius: 0 8px 8px 0; font-size: 13.5px; color: #334155; line-height: 1.5; font-style: italic;">
                "${safeCustomMessage}"
              </div>
              ` : ''}

              <!-- Success Indicators -->
              <table role="presentation" style="width: 100%; border-collapse: collapse; margin: 0 0 28px 0; background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 10px;">
                <tr>
                  <td style="padding: 10px 14px 4px 14px; font-size: 13.5px; color: #334155; font-weight: 500; line-height: 1.4;">
                    <span style="color: #10b981; font-weight: 700; margin-right: 8px;">✓</span> ${isHindi ? 'आपकी जन्म विवरण का उपयोग करके व्यक्तिगत रूप से तैयार' : 'Personalized using your birth details'}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 4px 14px; font-size: 13.5px; color: #334155; font-weight: 500; line-height: 1.4;">
                    <span style="color: #10b981; font-weight: 700; margin-right: 8px;">✓</span> ${isHindi ? 'सुरक्षित रूप से जेनरेट की गई' : 'Securely generated'}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 4px 14px 10px 14px; font-size: 13.5px; color: #334155; font-weight: 500; line-height: 1.4;">
                    <span style="color: #10b981; font-weight: 700; margin-right: 8px;">✓</span> ${isHindi ? 'पीडीएफ (PDF) इस ईमेल में संलग्न है' : 'PDF attached to this email'}
                  </td>
                </tr>
              </table>

              <!-- Review Section (Secondary) -->
              <div style="margin-bottom: 28px; padding: 20px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; text-align: left;">
                <div style="font-size: 14px; font-weight: 600; color: #0f172a; margin-bottom: 4px;">
                  ${isHindi ? 'हमारे सुधार में मदद करें' : 'Help Us Improve'}
                </div>
                <div style="font-size: 13px; color: #64748b; margin-bottom: 12px; line-height: 1.4;">
                  ${isHindi 
                    ? 'यदि आपको अपनी रिपोर्ट उपयोगी लगी, तो हम आपकी ईमानदार समीक्षा की वास्तव में सराहना करेंगे।' 
                    : "If you found your report helpful, we'd truly appreciate your honest review."}
                </div>
                <div style="margin-bottom: 14px;">
                  <span style="color: #f59e0b; font-size: 15px; letter-spacing: 2px;">★★★★★</span>
                </div>
                <a href="${reviewUrl}" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 9px 18px; font-weight: 600; font-size: 13px; border-radius: 8px;">
                  ${isHindi ? 'समीक्षा लिखें' : 'Leave a Review'}
                </a>
              </div>

              <!-- Footer Section -->
              <div style="font-size: 13.5px; color: #475569; line-height: 1.5; margin-bottom: 24px;">
                Warm regards,<br>
                <strong style="color: #0f172a;">AstroKundli AI</strong>
              </div>

              ${safeVoucherCode ? `
              <!-- Discount Coupon Section (Tertiary, Very Bottom) -->
              <div style="padding-top: 20px; border-top: 1px solid #f1f5f9;">
                <div style="font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 2px;">
                  ${isHindi ? 'आपकी अगली रिपोर्ट के लिए उपहार' : 'Gift for Your Next Report'}
                </div>
                <div style="font-size: 12.5px; color: #64748b; margin-bottom: 10px; line-height: 1.4;">
                  ${isHindi 
                    ? 'धन्यवाद के रूप में, आपकी अगली खरीदारी के लिए ₹100 का डिस्काउंट कूपन:' 
                    : "As a thank-you, here's a ₹100 discount coupon for your next purchase."}
                </div>
                <div style="display: inline-block; border: 1px dashed #cbd5e1; background-color: #f8fafc; border-radius: 6px; padding: 6px 14px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13.5px; font-weight: 700; color: #0f172a; letter-spacing: 1px;">
                  ${safeVoucherCode}
                </div>
              </div>
              ` : ''}

            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
