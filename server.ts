import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import Razorpay from "razorpay";
import crypto from "crypto";
import cors from "cors";
import bodyParser from "body-parser";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Resend } from "resend";
import { CloudTasksClient } from "@google-cloud/tasks";

import * as Astronomy from 'astronomy-engine';

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, updateDoc, serverTimestamp, getDoc, collection, query, where, getDocs } from 'firebase/firestore/lite';
import firebaseConfig from './firebase-applet-config.json';

import nodemailer from "nodemailer";
import { generateCompleteCareerReportHTML } from "./src/reportFramework/generators/generateCareerReport";
import { generateCompleteBasicReportHTML } from "./src/reportFramework/generators/generateBasicReport";
import { generateCompleteRelationshipReportHTML, buildRelationshipPromptInstructions } from "./src/reportFramework/generators/generateRelationshipReport";
import { generateCompleteCompatibilityReportHTML } from "./src/reportFramework/generators/generateCompatibilityReport";
import { generateCompleteYearlyForecastReportHTML } from "./src/reportFramework/generators/generateYearlyForecastReport";
import { getForecastYear } from "./src/lib/forecastYear";
import { PLAN_PRICES_INR, resolvePlanId, priceAfterCoupon, type PlanId } from "./src/lib/pricing";
import { calculateMonthlyTransits, formatMonthlyTransitsForPrompt } from "./src/lib/astrology/monthlyTransits";
import { buildTransactionalReportEmailHtml, getReportTitleName, getTransactionalEmailSubject } from "./src/reportFramework/emailTemplate";
import { calculateAstrologyFactSheet, calculateAstrologyFactSheetSafe, convertFactSheetToLegacyAstroData, formatAstrologyFactSheetForPrompt } from "./src/lib/astrology";
import { validateAndSanitizeReportText } from "./src/reportFramework/engine/outputValidator";

// Initialize Firebase (using Lite SDK for server-side one-off writes to avoid idle stream errors)
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, (firebaseConfig as any).firestoreDatabaseId);

// Email Transporter Helper (for Gmail/Standard SMTP)
const getTransporter = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
};

// Validate Connection
async function testFirestoreConnection() {
  try {
    const testDoc = doc(db, 'system', 'connection_test');
    await getDoc(testDoc);
    console.log("[FIREBASE] Firestore Lite connection ready.");
  } catch (error) {
    console.error("[FIREBASE] Connection warning:", error);
  }
}
testFirestoreConnection();

// Cloud Tasks Client
const tasksClient = new CloudTasksClient();

// WhatsApp Helper
async function sendWhatsAppNotification(
  phone: string,
  countryCode: string = '+91',
  name: string,
  orderId: string,
  pdfBase64?: string
) {
  let rawPhone = (phone || '').replace(/\D/g, '');
  if (!rawPhone) return { success: false, error: 'No phone number provided' };

  let cleanCC = (countryCode || '+91').replace(/\+/g, '');
  if (!rawPhone.startsWith(cleanCC) && cleanCC === '91' && rawPhone.length === 10) {
    rawPhone = '91' + rawPhone;
  } else if (!rawPhone.startsWith(cleanCC)) {
    rawPhone = cleanCC + rawPhone;
  }

  const customerName = name || 'Seeker';
  const reviewUrl = `https://astrokundliai.com/?review=true&orderId=${orderId}`;
  const messageText = `Pranam ${customerName}! 🙏\n\nYour AstroKundli Vedic Report (Order ID: ${orderId}) is ready!\n\nView or track your report anytime: https://astrokundliai.com/?orderId=${orderId}\n\n⭐ Leave a review: ${reviewUrl}\n\nThank you for choosing AstroKundli AI! ✨`;

  const metaToken = process.env.META_WHATSAPP_TOKEN;
  const metaPhoneId = process.env.META_WHATSAPP_PHONE_NUMBER_ID;
  const templateName = process.env.META_WHATSAPP_TEMPLATE_NAME || 'astrology_report';

  if (metaToken && metaPhoneId) {
    try {
      // 1. Upload PDF media if present
      let mediaId: string | null = null;
      if (pdfBase64) {
        try {
          const pdfBuffer = Buffer.from(pdfBase64, 'base64');
          const formData = new FormData();
          const pdfBlob = new Blob([pdfBuffer], { type: 'application/pdf' });
          formData.append('messaging_product', 'whatsapp');
          formData.append('file', pdfBlob, `AstroKundli_${customerName.replace(/\s+/g, '_')}_Report.pdf`);
          formData.append('type', 'application/pdf');

          const mediaRes = await fetch(`https://graph.facebook.com/v18.0/${metaPhoneId}/media`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${metaToken}`
            },
            body: formData
          });

          const mediaData = await mediaRes.json();
          if (mediaRes.ok && mediaData.id) {
            mediaId = mediaData.id;
            console.log(`[WHATSAPP-MEDIA-UPLOAD-SUCCESS] Media ID: ${mediaId}`);
          } else {
            console.error('[WHATSAPP-MEDIA-UPLOAD-ERR]', mediaData);
          }
        } catch (mediaErr: any) {
          console.error('[WHATSAPP-MEDIA-UPLOAD-EXCEPTION]', mediaErr.message);
        }
      }

      // 2. Build template components (Header with Document if available, Body, and Dynamic Button)
      const templateComponents: any[] = [];
      
      if (mediaId) {
        templateComponents.push({
          type: 'header',
          parameters: [
            {
              type: 'document',
              document: {
                id: mediaId,
                filename: `AstroKundli_${customerName.replace(/\s+/g, '_')}_Report.pdf`
              }
            }
          ]
        });
      }

      templateComponents.push({
        type: 'body',
        parameters: [
          { type: 'text', parameter_name: 'order_id', text: orderId },
          { type: 'text', parameter_name: 'customer_name', text: customerName }
        ]
      });

      templateComponents.push({
        type: 'button',
        sub_type: 'url',
        index: '0',
        parameters: [
          { type: 'text', parameter_name: 'order_id', text: orderId }
        ]
      });

      const templatePayload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: rawPhone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: process.env.META_WHATSAPP_TEMPLATE_LANG || 'en' },
          components: templateComponents
        }
      };

      // 3. Send template message first
      let response = await fetch(`https://graph.facebook.com/v18.0/${metaPhoneId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${metaToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(templatePayload)
      });
      let resData = await response.json();

      // If template fails (e.g. template under review or component mismatch), fallback to direct document/text message
      if (!response.ok && (resData?.error?.code === 100 || resData?.error?.message?.includes('template') || resData?.error?.type === 'OAuthException')) {
        console.warn(`[WHATSAPP-TEMPLATE-FALLBACK] Template '${templateName}' failed (${resData?.error?.message}). Falling back to direct message...`);
        
        const fallbackPayload = mediaId ? {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: rawPhone,
          type: 'document',
          document: {
            id: mediaId,
            caption: messageText,
            filename: `AstroKundli_${customerName.replace(/\s+/g, '_')}_Report.pdf`
          }
        } : {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: rawPhone,
          type: 'text',
          text: { body: messageText }
        };

        response = await fetch(`https://graph.facebook.com/v18.0/${metaPhoneId}/messages`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${metaToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(fallbackPayload)
        });
        resData = await response.json();
      }

      if (!response.ok) {
        console.error(`[WHATSAPP-API-ERR] Meta Graph API returned error (${response.status}):`, JSON.stringify(resData));
        return { 
          success: false, 
          error: resData?.error?.message || 'Meta WhatsApp API call failed', 
          metaError: resData?.error || resData, 
          rawPhone, 
          messageText 
        };
      }
      console.log(`[WHATSAPP-API] Sent successfully to ${rawPhone}:`, resData);
      return { success: true, data: resData, rawPhone, messageText, sentAsDocument: !!mediaId };
    } catch (err: any) {
      console.error('[WHATSAPP-API-ERR]', err);
      return { success: false, error: err.message, rawPhone, messageText };
    }
  }

  const waLink = `https://api.whatsapp.com/send?phone=${rawPhone}&text=${encodeURIComponent(messageText)}`;
  console.log(`[WHATSAPP-LINK] Direct WhatsApp Web trigger for ${rawPhone}: ${waLink}`);
  return { success: false, unconfigured: true, waLink, rawPhone, messageText };
}

// Astro Calculation Helper for Server (Simplified)
function calculateAstroServer(dob: string, tob: string) {
  const [year, month, day] = dob.split('-').map(Number);
  let [time, ampm] = tob.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return { year, month, day, hours, minutes };
}

// PDF Generation Helper for Server (No DOM dependencies)
function drawVedicChartPDF(doc: any, x: number, y: number, size: number, astroData: any[]) {
  if (!astroData || !Array.isArray(astroData)) return;

  const houseCoordinates: { [key: number]: { x: number, y: number } } = {
    1: { x: 0.5, y: 0.4 }, 2: { x: 0.25, y: 0.2 }, 3: { x: 0.1, y: 0.35 }, 4: { x: 0.3, y: 0.5 },
    5: { x: 0.1, y: 0.65 }, 6: { x: 0.25, y: 0.8 }, 7: { x: 0.5, y: 0.7 }, 8: { x: 0.75, y: 0.8 },
    9: { x: 0.9, y: 0.65 }, 10: { x: 0.7, y: 0.5 }, 11: { x: 0.9, y: 0.35 }, 12: { x: 0.75, y: 0.2 }
  };

  const houseData: { [key: number]: any[] } = {};
  for (let i = 1; i <= 12; i++) houseData[i] = [];
  astroData.forEach(p => {
    const h = parseInt(p.House) || 1;
    if (h >= 1 && h <= 12) houseData[h].push(p);
  });

  const lagnaInfo = astroData.find(p => p.PlanetName === 'Lagna' || p.Planet === 'Lagna' || p.PlanetName === 'Ascendant');
  const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  let startSignIdx = 0;
  if (lagnaInfo) {
    const signName = lagnaInfo.SignName || lagnaInfo.Sign;
    startSignIdx = signs.findIndex(s => s.toLowerCase() === signName?.toLowerCase());
    if (startSignIdx === -1) startSignIdx = 0;
  }
  const getSignNumber = (houseNum: number) => ((startSignIdx + houseNum - 1) % 12) + 1;
  const getPlanetCode = (name: string) => {
    const codes: {[key: string]: string} = { 'Sun': 'Su', 'Moon': 'Mo', 'Mars': 'Ma', 'Mercury': 'Me', 'Jupiter': 'Ju', 'Venus': 'Ve', 'Saturn': 'Sa', 'Rahu': 'Ra', 'Ketu': 'Ke', 'Lagna': 'Asc' };
    return codes[name] || name.substring(0, 2);
  };

  doc.setDrawColor(217, 119, 6);
  doc.rect(x, y, size, size);
  doc.line(x, y, x + size, y + size);
  doc.line(x + size, y, x, y + size);
  doc.line(x + size / 2, y, x, y + size / 2);
  doc.line(x, y + size / 2, x + size / 2, y + size);
  doc.line(x + size / 2, y + size, x + size, y + size / 2);
  doc.line(x + size, y + size / 2, x + size / 2, y);

  doc.setFontSize(6);
  doc.setTextColor(217, 119, 6);
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(house => {
    const coord = houseCoordinates[house];
    const px = x + coord.x * size;
    const py = y + coord.y * size;
    doc.text(getSignNumber(house).toString(), px, py - 2, { align: 'center' });
    
    doc.setTextColor(30, 41, 59);
    const planets = houseData[house];
    planets.forEach((p, idx) => {
      const offsetX = (idx % 2 - 0.5) * 6;
      const offsetY = Math.floor(idx / 2) * 4 + 4;
      doc.text(getPlanetCode(p.PlanetName || p.Planet), px + offsetX, py + offsetY, { align: 'center' });
    });
    doc.setTextColor(217, 119, 6);
  });
}

// Environment variables are managed by the deployment platform
export async function createExpressApp() {
  const app = express();
  const apiRouter = express.Router();

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  const runtimeTaskSecret = process.env.TASK_SECRET || crypto.randomBytes(32).toString('hex');
  
  const allowedOrigins = [
    'https://astrokundliai.com',
    'https://www.astrokundliai.com',
    'https://astrokundli.ai',
    'https://www.astrokundli.ai'
  ];

  app.use(cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        process.env.NODE_ENV !== 'production' ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.run.app') ||
        origin.endsWith('.netlify.app') ||
        origin.includes('localhost') ||
        origin.includes('127.0.0.1')
      ) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true
  }));

  app.use(bodyParser.json({ limit: "5mb" }));
  app.use(bodyParser.urlencoded({ limit: "5mb", extended: true }));

  // In-memory rate limiter middleware for sensitive endpoints
  const rateLimitMap = new Map<string, { count: number, resetAt: number }>();
  const rateLimiter = (maxRequests = 30, windowMs = 60 * 1000) => {
    return (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress || '127.0.0.1';
      const now = Date.now();
      const record = rateLimitMap.get(ip) || { count: 0, resetAt: now + windowMs };
      if (now > record.resetAt) {
        record.count = 1;
        record.resetAt = now + windowMs;
      } else {
        record.count++;
      }
      rateLimitMap.set(ip, record);
      if (record.count > maxRequests) {
        return res.status(429).json({ error: "Too many requests. Please try again later." });
      }
      next();
    };
  };

  const activeAdminTokens = new Set<string>();
  const activeProcessingReports = new Set<string>();

  const requireAdminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : (req.headers["x-admin-token"] as string);
    if (!token || !activeAdminTokens.has(token)) {
      return res.status(401).json({ error: "Unauthorized. Admin authentication required." });
    }
    next();
  };

  // Initialize Services lazily
  const getResend = () => {
    const key = process.env.RESEND_API_KEY || process.env.VITE_RESEND_API_KEY;
    if (!key) return null;
    return new Resend(key);
  };

  const getGemini = () => {
    let key = process.env.GEMINI_STUDIO_KEY || process.env.CUSTOM_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!key || key === "undefined") return null;
    return new GoogleGenerativeAI(key.trim());
  };

  async function generateContentWithFallback(genAIInstance: any, preferredModel: string, prompt: string): Promise<string> {
    let targetModel = preferredModel;
    if (!targetModel || targetModel === "undefined" || targetModel.includes("3.6") || targetModel.includes("2.0") || targetModel.includes("latest")) {
      targetModel = "gemini-2.5-flash";
    }

    const modelsToTry = Array.from(new Set([
      targetModel,
      "gemini-2.5-flash",
      "gemini-2.5-pro"
    ])).filter(Boolean);

    let lastError: any = null;
    const googleGenAI = getGoogleGenAI();
    const legacyGenAI = getGemini();

    for (const m of modelsToTry) {
      try {
        console.log(`[GEMINI-GENERATE] Generation attempt with model: ${m}`);
        let text = "";
        if (googleGenAI) {
          const genPromise = googleGenAI.models.generateContent({
            model: m,
            contents: prompt
          });
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error(`Gemini generation timed out for model ${m}`)), 120000)
          );
          const result: any = await Promise.race([genPromise, timeoutPromise]);
          text = result?.text || result?.response?.text() || "";
        } else if (legacyGenAI) {
          const modelInstance = legacyGenAI.getGenerativeModel({ model: m });
          const genPromise = modelInstance.generateContent(prompt);
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error(`Gemini generation timed out for model ${m}`)), 120000)
          );
          const result: any = await Promise.race([genPromise, timeoutPromise]);
          text = result?.response?.text() || "";
        } else {
          throw new Error("No Gemini API key or client configured.");
        }

        if (text && text.trim()) {
          console.log(`[GEMINI-GENERATE-SUCCESS] Model ${m} generated content (${text.length} chars).`);
          return text;
        }
      } catch (err: any) {
        console.warn(`[GEMINI-FALLBACK-WARN] Model ${m} attempt failed: ${err.message}. Trying next available model...`);
        lastError = err;
      }
    }
    throw lastError || new Error("All Gemini model attempts failed");
  }

  const getGoogleGenAI = () => {
    let key = process.env.GEMINI_STUDIO_KEY || process.env.CUSTOM_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!key || key === "undefined") return null;
    return new GoogleGenAI({
      apiKey: key.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  const createCloudTask = async (reportId: string, payload: any) => {
    const project = process.env.GOOGLE_CLOUD_PROJECT;
    const location = process.env.CLOUD_TASKS_LOCATION || 'asia-east1';
    const queue = process.env.CLOUD_TASKS_QUEUE || 'report-queue';
    const workerUrl = process.env.WORKER_URL; // e.g. https://your-service.a.run.app/api/worker/process-report
    const secret = runtimeTaskSecret;

    if (!project || !workerUrl) {
      console.warn("[TASKS] Missing GCP project or worker URL. Skipping task creation.");
      return null;
    }

    const parent = tasksClient.queuePath(project, location, queue);
    const task: any = {
      httpRequest: {
        httpMethod: 'POST',
        url: workerUrl,
        headers: {
          'Content-Type': 'application/json',
          'X-Task-Secret': secret,
        },
        body: Buffer.from(JSON.stringify({ reportId, data: payload })).toString('base64'),
      },
    };

    console.log(`[TASKS] Enqueueing task for ${reportId} to ${workerUrl}`);
    const [response] = await tasksClient.createTask({ parent, task });
    return response.name;
  };

  let dailyRequestCount = 0;
  let lastResetDate = new Date().toDateString();

  const trackRequest = async () => {
    const today = new Date().toDateString();
    if (today !== lastResetDate) {
      dailyRequestCount = 0;
      lastResetDate = today;
    }
    dailyRequestCount++;
    if (dailyRequestCount === 1100) {
      const resend = getResend();
      if (resend) {
        await resend.emails.send({
          from: "AstroKundli Alerts <system@astrokundliai.com>",
          to: ["monikajhnjhnwl@gmail.com"],
          subject: "⚠️ Daily Limit Alert: Approaching 1200 RPD",
          html: `<p>The system has reached ${dailyRequestCount} requests today. Please upgrade to avoid service interruption.</p>`
        });
      }
    }
    return dailyRequestCount;
  };

  function maskEmail(email?: string): string {
    if (!email || !email.includes('@')) return '***@***.com';
    const [local, domain] = email.split('@');
    if (local.length <= 2) return `${local[0]}***@${domain}`;
    return `${local[0]}***${local[local.length - 1]}@${domain}`;
  }

  function maskPhone(phone?: string): string {
    if (!phone) return '******';
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 4) return '******';
    return '******' + clean.slice(-4);
  }

  apiRouter.get("/report-status/:orderId", rateLimiter(30, 60 * 1000), async (req, res) => {
    try {
      const { orderId } = req.params;
      if (!orderId) return res.status(400).json({ error: "Order ID required" });

      const reportRef = doc(db, 'reports', orderId);
      const reportSnap = await getDoc(reportRef);

      if (!reportSnap.exists()) {
        return res.status(404).json({ error: "Report not found" });
      }

      const data = reportSnap.data();

      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : (req.headers["x-admin-token"] as string);
      const isAdmin = token && activeAdminTokens.has(token);

      if (isAdmin) {
        return res.json({
          status: data.status,
          email: data.email,
          name: data.name,
          phone: data.phone,
          whatsappPhone: data.whatsappPhone || data.phone || null,
          deliveryMethod: data.deliveryMethod || 'both',
          countryCode: data.countryCode || '+91',
          orderId: data.orderId,
          plan: data.plan,
          paymentId: data.paymentId || null,
          dob: data.dob || null,
          tob: data.tob || null,
          birthPlace: data.birthPlace || null,
          lang: data.lang || 'en',
          partnerName: data.partnerName || null,
          partnerDob: data.partnerDob || null,
          partnerTob: data.partnerTob || null,
          partnerBirthPlace: data.partnerBirthPlace || null,
          reportText: data.reportText || null,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt
        });
      }

      res.json({
        status: data.status,
        orderId: data.orderId,
        plan: data.plan,
        name: data.name,
        email: maskEmail(data.email),
        phone: maskPhone(data.phone),
        deliveryMethod: data.deliveryMethod || 'both',
        lang: data.lang || 'en',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ---------------------------------------------------------------------------
  // Payment integrity helpers
  // The browser decides nothing about price: plan -> server price -> coupon.
  // ---------------------------------------------------------------------------
  const paymentTestModeAllowed = process.env.NODE_ENV !== 'production' || process.env.TEST_MODE === 'true';

  const canonicalPlanName = (planId: PlanId, forecastYear: number): string => ({
    basic: 'Discover Yourself',
    yearly: `${forecastYear} Life Forecast`,
    match: 'Compatibility Analysis',
    marriage: 'Relationship & Marriage Blueprint',
    career: 'Career & Wealth Blueprint',
  } as Record<PlanId, string>)[planId];

  /** Server-side price for a plan after an optional coupon (validated against Firestore). */
  async function computeServerPrice(planId: PlanId, couponCode?: string | null): Promise<{ amount: number; couponApplied: string | null }> {
    const base = PLAN_PRICES_INR[planId];
    if (!couponCode || base === 0) return { amount: base, couponApplied: null };
    try {
      const code = String(couponCode).toUpperCase().trim();
      const snap = await getDoc(doc(db, 'coupons', code));
      if (snap.exists() && !snap.data().used) {
        return { amount: priceAfterCoupon(base, snap.data().discount || 100), couponApplied: code };
      }
    } catch (e: any) {
      console.warn('[PRICING] Coupon lookup failed, charging full price:', e?.message);
    }
    return { amount: base, couponApplied: null };
  }

  /**
   * Confirm a paid order really was paid, for the right order and at least the right amount.
   * Accepts either the flag set by /verify-payment or a direct check with Razorpay.
   */
  async function confirmPaidOrder(orderId: string, paymentId: string | undefined, existing: any, minAmountInr: number): Promise<{ ok: boolean; reason?: string; amountInr?: number }> {
    if (existing?.paymentVerified === true) {
      return { ok: true, amountInr: Number(existing.expectedAmount ?? existing.amount) || minAmountInr };
    }
    const isTestPayment = typeof paymentId === 'string' && paymentId.startsWith('pay_test_');
    if (isTestPayment) {
      return paymentTestModeAllowed ? { ok: true, amountInr: minAmountInr } : { ok: false, reason: 'Test payments are not accepted.' };
    }
    if (!paymentId) return { ok: false, reason: 'Missing payment ID.' };
    if (!key_id || !key_secret) return { ok: false, reason: 'Payment gateway not configured.' };
    try {
      const razorpay = new Razorpay({ key_id, key_secret });
      const payment: any = await razorpay.payments.fetch(paymentId);
      if (!payment || !['captured', 'authorized'].includes(payment.status)) {
        return { ok: false, reason: `Payment status is ${payment?.status || 'unknown'}.` };
      }
      const order: any = payment.order_id ? await razorpay.orders.fetch(payment.order_id) : null;
      if (!order || (order.receipt !== orderId && order.notes?.custom_order_id !== orderId)) {
        return { ok: false, reason: 'Payment does not belong to this order.' };
      }
      if (Number(payment.amount) < Math.round(minAmountInr * 100)) {
        return { ok: false, reason: 'Amount paid is lower than the plan price.' };
      }
      return { ok: true, amountInr: Number(payment.amount) / 100 };
    } catch (e: any) {
      console.error('[PAYMENT-CHECK] Razorpay lookup failed:', e?.message);
      return { ok: false, reason: 'Could not confirm payment with Razorpay.' };
    }
  }

  // Mount API routes on the router
  apiRouter.get("/razorpay-key", (req, res) => {
    res.json({ keyId: key_id || '', isTestMode: !key_id || !key_secret || process.env.TEST_MODE === 'true' });
  });

  apiRouter.post("/create-order", async (req, res) => {
    try {
      await trackRequest();
      const { 
        amount, 
        currency = "INR",
        name,
        email,
        phone,
        whatsappPhone,
        countryCode = "+91",
        deliveryMethod = "both",
        dob,
        tob,
        birthPlace,
        lang,
        plan,
        partnerName,
        partnerDob,
        partnerTob,
        partnerBirthPlace,
        couponCode,
        isTestMode
      } = req.body;

      const orderId = "AK-" + crypto.randomBytes(4).toString("hex").toUpperCase();
      const useTestMode =
        (process.env.NODE_ENV !== 'production' && Boolean(isTestMode)) ||
        process.env.TEST_MODE === 'true' ||
        !key_id ||
        !key_secret;

      if (useTestMode && !paymentTestModeAllowed) {
        console.error('[CREATE-ORDER-ERR] Razorpay keys missing in production; refusing to create a test-mode order.');
        return res.status(503).json({ error: "Payment gateway is temporarily unavailable. Please try again." });
      }

      // Never trust the browser's amount: price comes from the plan, minus a validated coupon.
      const planId = resolvePlanId(req.body.planId, plan);
      if (!planId) {
        return res.status(400).json({ error: "Unknown report plan." });
      }
      if (PLAN_PRICES_INR[planId] === 0) {
        return res.status(400).json({ error: "This report is free and does not need a payment order." });
      }
      const priced = await computeServerPrice(planId, couponCode);
      const finalAmount = priced.amount;
      const clientAmount = typeof amount === 'number' ? amount : parseFloat(amount);
      if (Number.isFinite(clientAmount) && clientAmount !== finalAmount) {
        console.warn(`[CREATE-ORDER] Client sent amount ${clientAmount} for ${planId}; charging server price ${finalAmount}.`);
      }
      const forecastYearForOrder = Number((String(plan || '').match(/\b(20\d{2})\b/) || [])[1]) || getForecastYear();
      const planNameForOrder = resolvePlanId(null, plan) === planId && plan ? plan : canonicalPlanName(planId, forecastYearForOrder);

      let orderDataResult: any;

      if (useTestMode) {
        console.log(`[CREATE-ORDER] Test Mode active for order: ${orderId}`);
        orderDataResult = {
          id: "order_test_" + crypto.randomBytes(6).toString("hex"),
          entity: "order",
          amount: Math.round(finalAmount * 100),
          currency,
          receipt: orderId,
          status: "created",
          isTestMode: true
        };
      } else {
        try {
          const razorpay = new Razorpay({ key_id: key_id!, key_secret: key_secret! });
          const razorpayOrder = await razorpay.orders.create({ 
            amount: Math.round(finalAmount * 100), 
            currency, 
            receipt: orderId,
            notes: { custom_order_id: orderId }
          });
          orderDataResult = { ...razorpayOrder, isTestMode: false };
        } catch (rzpErr: any) {
          if (process.env.NODE_ENV === 'production' && process.env.TEST_MODE !== 'true') {
            console.error(`[CREATE-ORDER-ERR] Razorpay order creation failed:`, rzpErr.message);
            return res.status(502).json({ error: "Payment gateway is temporarily unavailable. Please try again." });
          }
          console.warn(`[CREATE-ORDER-WARN] Razorpay order creation failed in non-production, falling back to Test Mode: ${rzpErr.message}`);
          orderDataResult = {
            id: "order_test_" + crypto.randomBytes(6).toString("hex"),
            entity: "order",
            amount: Math.round(finalAmount * 100),
            currency,
            receipt: orderId,
            status: "created",
            isTestMode: true,
            warning: "Fell back to Test Mode due to Razorpay configuration"
          };
        }
      }

      // Pre-save the order with 'failed' status as draft, so checking the correct order ID won't result in 'ID not found'
      const reportRef = doc(db, 'reports', orderId);
      const parsedAmount = finalAmount;

      await setDoc(reportRef, {
        orderId,
        paymentId: null,
        amount: parsedAmount,
        name: name || 'N/A',
        email: email || 'N/A',
        phone: phone || '',
        whatsappPhone: whatsappPhone || phone || '',
        countryCode: countryCode || '+91',
        deliveryMethod: deliveryMethod || 'both',
        dob: dob || '',
        tob: tob || '',
        birthPlace: birthPlace || '',
        lang: lang || 'English',
        plan: planNameForOrder,
        planId,
        forecastYear: forecastYearForOrder,
        expectedAmount: finalAmount,
        razorpayOrderId: orderDataResult.id,
        paymentVerified: false,
        partnerName: partnerName || null,
        partnerDob: partnerDob || null,
        partnerTob: partnerTob || null,
        partnerBirthPlace: partnerBirthPlace || null,
        couponCode: priced.couponApplied,
        status: 'failed', // Default to failed until payment succeeds and overwrites it in queue-report
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      res.json({ ...orderDataResult, orderId });
    } catch (error: any) {
      console.error("[CREATE-ORDER-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/verify-payment", rateLimiter(15, 60 * 1000), async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
      
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ success: false, error: "Missing Razorpay payment verification parameters" });
      }

      // Record the verified payment on our order, so /queue-report can trust it.
      const markVerified = async () => {
        if (!orderId) return;
        const ref = doc(db, 'reports', String(orderId).toUpperCase().trim());
        const snap = await getDoc(ref);
        if (snap.exists() && snap.data().razorpayOrderId === razorpay_order_id) {
          await updateDoc(ref, { paymentVerified: true, paymentId: razorpay_payment_id, updatedAt: serverTimestamp() });
        }
      };

      if (!key_secret) {
        if (paymentTestModeAllowed && String(razorpay_order_id).startsWith('order_test_')) {
          console.warn("[VERIFY-PAYMENT] Test mode: accepting test payment without signature.");
          await markVerified();
          return res.json({ success: true, isTestMode: true });
        }
        return res.status(500).json({ success: false, error: "Razorpay secret key not configured on server" });
      }

      const hmac = crypto.createHmac("sha256", key_secret);
      hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
      const expectedSignature = hmac.digest("hex");

      if (expectedSignature === razorpay_signature) {
        await markVerified();
        res.json({ success: true, isTestMode: false });
      } else if (paymentTestModeAllowed && String(razorpay_order_id).startsWith('order_test_')) {
        await markVerified();
        res.json({ success: true, isTestMode: true });
      } else {
        res.status(400).json({ success: false, error: "Invalid payment signature mismatch" });
      }
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  apiRouter.post("/generate-report", requireAdminAuth, async (req, res) => {
    try {
      let { prompt, model = "gemini-2.5-flash" } = req.body;
      const genAI = getGemini();
      if (!genAI) throw new Error("GEMINI_API_KEY is not configured.");
      const text = await generateContentWithFallback(genAI, model, prompt);
      res.json({ text });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/zodiac/log-usage", async (req, res) => {
    try {
      const { type, userSign, partnerSign, clientLocation } = req.body;
      let location = clientLocation && clientLocation.trim() ? clientLocation.trim() : "";

      if (!location) {
        try {
          const rawIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress || '';
          const cleanIp = rawIp.replace('::ffff:', '').trim();
          if (cleanIp && cleanIp !== '127.0.0.1' && cleanIp !== '::1' && !cleanIp.startsWith('10.') && !cleanIp.startsWith('192.168.')) {
            const geoRes = await fetch(`http://ip-api.com/json/${cleanIp}`);
            if (geoRes.ok) {
              const geoData = await geoRes.json();
              if (geoData && geoData.city) {
                location = `${geoData.city}, ${geoData.country || 'India'}`;
              }
            }
          }
        } catch (e) {
          // fallback location
        }
      }

      if (!location) {
        location = "India (Auto-detected)";
      }

      const logRef = doc(collection(db, 'free_usage_logs'));
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];

      await setDoc(logRef, {
        type: type || 'zodiac_compatibility',
        userSign: userSign || 'N/A',
        partnerSign: partnerSign || null,
        location,
        date: dateStr,
        createdAt: serverTimestamp()
      });

      res.json({ success: true, location });
    } catch (error: any) {
      console.error("[LOG-USAGE-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/zodiac/compatibility-ai", async (req, res) => {
    try {
      const { sign1, sign2, prompt, location } = req.body;
      if (!sign1 || !sign2 || !prompt) {
        return res.status(400).json({ error: "Missing sign1, sign2, or prompt" });
      }

      // Log usage asynchronously
      (async () => {
        try {
          const logRef = doc(collection(db, 'free_usage_logs'));
          const now = new Date();
          await setDoc(logRef, {
            type: 'zodiac_compatibility',
            userSign: sign1,
            partnerSign: sign2,
            location: location || 'India (Auto-detected)',
            date: now.toISOString().split('T')[0],
            createdAt: serverTimestamp()
          });
        } catch (e) {
          console.warn("[ZODIAC-COMP-LOG-ERR]", e);
        }
      })();

      const ai = getGoogleGenAI();
      if (!ai) throw new Error("GEMINI_API_KEY is not configured.");
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are an expert Vedic and Western Astrologer. Generate a highly insightful, detailed compatibility explanation (300-500 words) between ${sign1} and ${sign2} based on traditional zodiac sign compatibility.
Address the following themes elegantly:
- Personality Overview
- Relationship Dynamics
- Communication & Intellect
- Romance & Chemistry
- Marriage Potential & Stability
- Friendship Compatibility
- Conflict Resolution & Practical Advice
The tone must be friendly, encouraging, warm, and deeply insightful. Never claim absolute certainty. You must conclude the explanation with: "Based on traditional zodiac sign compatibility."`
        }
      });
      
      res.json({ text: response.text });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/zodiac/match-ai", async (req, res) => {
    try {
      const { sign, location } = req.body;
      if (!sign) {
        return res.status(400).json({ error: "Missing sign parameter" });
      }

      // Log usage asynchronously
      (async () => {
        try {
          const logRef = doc(collection(db, 'free_usage_logs'));
          const now = new Date();
          await setDoc(logRef, {
            type: 'find_partner',
            userSign: sign,
            partnerSign: null,
            location: location || 'India (Auto-detected)',
            date: now.toISOString().split('T')[0],
            createdAt: serverTimestamp()
          });
        } catch (e) {
          console.warn("[ZODIAC-MATCH-LOG-ERR]", e);
        }
      })();

      const ai = getGoogleGenAI();
      if (!ai) throw new Error("GEMINI_API_KEY is not configured.");
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Provide matchmaking and partnership guidance for zodiac sign ${sign} in 300 words.`,
        config: {
          systemInstruction: `You are an expert Vedic and Western Astrologer. Generate a highly insightful partner profile and matchmaking summary (about 300 words) for ${sign}.
Ensure you cover these aspects cleanly:
- Relationship style and emotional needs
- Ideal partner qualities
- Communication preferences
- Practical dating and marriage advice
- Personal growth recommendations
Keep the tone warm, positive, respectful, and helpful.`
        }
      });
      
      res.json({ text: response.text });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/admin/login", rateLimiter(5, 60 * 1000), (req, res) => {
    const { password } = req.body;
    const adminPass = process.env.ADMIN_PASSWORD;
    if (!adminPass) {
      return res.status(503).json({ error: "Admin authentication is not configured on the server." });
    }
    const pwdBuf = Buffer.from(typeof password === 'string' ? password : '', 'utf8');
    const adminBuf = Buffer.from(adminPass, 'utf8');
    if (pwdBuf.length === adminBuf.length && crypto.timingSafeEqual(pwdBuf, adminBuf)) {
      const token = "admin_session_" + crypto.randomBytes(16).toString("hex") + "_" + Date.now();
      activeAdminTokens.add(token);
      res.json({ success: true, token });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Public endpoint to retrieve tracking configuration (GA4 and Meta Pixel IDs)
  apiRouter.get("/tracking-config", async (req, res) => {
    try {
      const trackingRef = doc(db, 'settings', 'tracking');
      const snap = await getDoc(trackingRef);
      if (snap.exists()) {
        res.json(snap.data());
      } else {
        res.json({ ga4Id: "", pixelId: "", enabled: false });
      }
    } catch (error: any) {
      console.error("[TRACKING-GET-ERR]", error);
      res.json({ ga4Id: "", pixelId: "", enabled: false }); // Graceful fallback
    }
  });

  // Admin endpoint to configure tracking IDs
  apiRouter.post("/admin/tracking-settings", requireAdminAuth, async (req, res) => {
    try {
      const { ga4Id, pixelId, enabled } = req.body;
      const trackingRef = doc(db, 'settings', 'tracking');
      await setDoc(trackingRef, {
        ga4Id: (ga4Id || "").trim(),
        pixelId: (pixelId || "").trim(),
        enabled: !!enabled,
        updatedAt: serverTimestamp()
      }, { merge: true });
      res.json({ success: true, message: "Tracking settings updated successfully." });
    } catch (error: any) {
      console.error("[TRACKING-SET-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.get("/admin/order/:orderId", requireAdminAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      if (!orderId) return res.status(400).json({ error: "Order ID required" });
      const cleanId = decodeURIComponent(orderId).trim();

      // 1. Try exact doc ID, uppercase, or lowercase
      let snap = await getDoc(doc(db, 'reports', cleanId));
      if (!snap.exists()) snap = await getDoc(doc(db, 'reports', cleanId.toUpperCase()));
      if (!snap.exists()) snap = await getDoc(doc(db, 'reports', cleanId.toLowerCase()));

      // 2. Try Firestore queries
      if (!snap.exists()) {
        const queriesToTry = [
          query(collection(db, 'reports'), where('orderId', '==', cleanId)),
          query(collection(db, 'reports'), where('orderId', '==', cleanId.toUpperCase())),
          query(collection(db, 'reports'), where('orderId', '==', cleanId.toLowerCase())),
          query(collection(db, 'reports'), where('paymentId', '==', cleanId)),
          query(collection(db, 'reports'), where('receipt', '==', cleanId))
        ];
        for (const q of queriesToTry) {
          const qSnap = await getDocs(q);
          if (!qSnap.empty) {
            snap = qSnap.docs[0];
            break;
          }
        }
      }

      // 3. In-memory fallback across all reports in Firestore
      if (!snap.exists()) {
        const allSnap = await getDocs(collection(db, 'reports'));
        const target = cleanId.toLowerCase();
        const foundDoc = allSnap.docs.find(d => {
          const data = d.data();
          return (
            d.id.toLowerCase() === target ||
            (data.orderId && String(data.orderId).toLowerCase() === target) ||
            (data.paymentId && String(data.paymentId).toLowerCase() === target) ||
            (data.receipt && String(data.receipt).toLowerCase() === target) ||
            (data.email && String(data.email).toLowerCase() === target)
          );
        });
        if (foundDoc) {
          snap = foundDoc;
        }
      }

      if (!snap || !snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      const data = snap.data();
      res.json({
        orderId: snap.id, // Use doc ID as canonical key
        name: data.name || "N/A",
        email: data.email || "N/A",
        phone: data.phone || "",
        dob: data.dob || "",
        tob: data.tob || "",
        birthPlace: data.birthPlace || "",
        lang: data.lang || "en",
        plan: data.plan || "Report",
        status: data.status || "completed",
        amount: data.amount || 0,
        reportText: data.reportText || null,
        geoData: data.geoData || null,
        paymentId: data.paymentId || null,
        failureReason: data.failureReason || data.lastError || data.error || data.errorMessage || null,
        isResolved: Boolean(data.isResolved || data.resolved),
        refundAmount: data.refundAmount !== undefined ? data.refundAmount : null,
        refundStatus: data.refundStatus || "",
        refundId: data.refundId || "",
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : (data.createdAt || data.updatedAt)
      });
    } catch (error: any) {
      console.error("[ADMIN-GET-ORDER-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/admin/update-refund", requireAdminAuth, async (req, res) => {
    try {
      const { orderId, refundAmount, refundStatus, refundId, status, isResolved } = req.body;
      if (!orderId) return res.status(400).json({ error: "Order ID is required" });

      let reportRef = doc(db, 'reports', orderId);
      let snap = await getDoc(reportRef);

      if (!snap.exists()) {
        const allSnap = await getDocs(collection(db, 'reports'));
        const target = String(orderId).toLowerCase();
        const foundDoc = allSnap.docs.find(d => 
          d.id.toLowerCase() === target || 
          (d.data().orderId && String(d.data().orderId).toLowerCase() === target)
        );
        if (foundDoc) {
          reportRef = foundDoc.ref;
          snap = foundDoc;
        }
      }

      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      const updateData: any = {
        updatedAt: serverTimestamp()
      };

      if (refundAmount !== undefined) {
        updateData.refundAmount = refundAmount === null || refundAmount === '' ? null : parseFloat(refundAmount);
      }
      if (refundStatus !== undefined) {
        updateData.refundStatus = refundStatus;
      }
      if (refundId !== undefined) {
        updateData.refundId = refundId;
      }
      if (status !== undefined) {
        updateData.status = status;
      }
      if (isResolved !== undefined) {
        updateData.isResolved = Boolean(isResolved);
        if (isResolved) updateData.resolvedAt = serverTimestamp();
      }

      await updateDoc(reportRef, updateData);
      res.json({ success: true, message: "Order details updated successfully" });
    } catch (error: any) {
      console.error("[ADMIN-UPDATE-REFUND-ERROR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/admin/resolve-issue", requireAdminAuth, async (req, res) => {
    try {
      const { orderId } = req.body;
      if (!orderId) return res.status(400).json({ error: "Order ID is required" });

      let reportRef = doc(db, 'reports', orderId);
      let snap = await getDoc(reportRef);

      if (!snap.exists()) {
        const allSnap = await getDocs(collection(db, 'reports'));
        const target = String(orderId).toLowerCase();
        const foundDoc = allSnap.docs.find(d => 
          d.id.toLowerCase() === target || 
          (d.data().orderId && String(d.data().orderId).toLowerCase() === target)
        );
        if (foundDoc) {
          reportRef = foundDoc.ref;
          snap = foundDoc;
        }
      }

      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      await updateDoc(reportRef, {
        isResolved: true,
        resolvedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      res.json({ success: true, message: `Issue for order ${orderId} marked as resolved.` });
    } catch (error: any) {
      console.error("[ADMIN-RESOLVE-ISSUE-ERROR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.get("/admin/stats", requireAdminAuth, async (req, res) => {
    try {
      const { start, end } = req.query;
      const reportsRef = collection(db, 'reports');
      
      // Fetch all reports to perform robust in-memory date-filtering and formatting.
      // This bypasses Firestore index limitations and silent failure modes on complex ranges.
      const querySnapshot = await getDocs(query(reportsRef));
      const allReports = querySnapshot.docs.map(doc => {
        const data = doc.data() as any;
        return {
          ...data,
          orderId: doc.id,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : (data.createdAt || data.updatedAt)
        };
      });

      // Calculate Net values (all-time, independent of chosen date filters)
      const isFreeReport = (r: any) => {
        const amt = typeof r.amount === 'number' ? r.amount : (parseFloat(r.amount) || 0);
        return amt === 0 || (r.paymentId && typeof r.paymentId === 'string' && r.paymentId.startsWith('free_'));
      };

      const completedAllTime = allReports.filter(r => r.status === 'completed');
      const allTimeTotalCompleted = completedAllTime.length;
      const allTimeFreeCompleted = completedAllTime.filter(r => isFreeReport(r)).length;
      const allTimePaidCompleted = completedAllTime.filter(r => !isFreeReport(r)).length;

      let reports = [...allReports];

      if (start && end) {
        const startDate = new Date(start as string);
        const endDate = new Date(end as string);
        endDate.setHours(23, 59, 59, 999);
        
        reports = reports.filter(r => {
          if (!r.createdAt) return false;
          const rDate = new Date(r.createdAt);
          return rDate >= startDate && rDate <= endDate;
        });
      }

      const totalRefundedSum = reports.reduce((acc, r) => {
        if (r.refundAmount !== undefined && r.refundAmount !== null && r.refundAmount !== "") {
          const parsedRefund = parseFloat(r.refundAmount);
          return acc + (isNaN(parsedRefund) ? 0 : parsedRefund);
        }
        const isFullyRefunded = r.status === 'refunded' || 
          (r.refundStatus && (
            r.refundStatus.toLowerCase().includes('success') || 
            r.refundStatus.toLowerCase().includes('completed') ||
            r.refundStatus.toLowerCase().includes('refund')
          ));
        if (isFullyRefunded) {
          return acc + (r.amount || 0);
        }
        return acc;
      }, 0);

      // Build lists for Free and Paid Kundli Modal Pop-up
      const freeKundlis = allReports
        .filter(r => isFreeReport(r))
        .map(r => ({
          orderId: r.orderId,
          name: r.name || 'Anonymous',
          email: r.email || 'N/A',
          createdAt: r.createdAt ? (typeof r.createdAt === 'string' ? r.createdAt : new Date(r.createdAt).toISOString()) : new Date().toISOString(),
          location: r.birthPlace || (r.geoData?.city ? `${r.geoData.city}, ${r.geoData.country}` : 'N/A'),
          plan: r.plan || 'Free Kundli',
          status: r.status || 'completed'
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const paidKundlis = allReports
        .filter(r => !isFreeReport(r))
        .map(r => ({
          orderId: r.orderId,
          name: r.name || 'Anonymous',
          email: r.email || 'N/A',
          createdAt: r.createdAt ? (typeof r.createdAt === 'string' ? r.createdAt : new Date(r.createdAt).toISOString()) : new Date().toISOString(),
          location: r.birthPlace || (r.geoData?.city ? `${r.geoData.city}, ${r.geoData.country}` : 'N/A'),
          plan: r.plan || 'Premium Report',
          amount: r.amount || 0,
          status: r.status || 'completed'
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      // Fetch free usage logs for Zodiac Compatibility & Find My Partner
      let freeUsageLogs: any[] = [];
      try {
        const logsSnap = await getDocs(query(collection(db, 'free_usage_logs')));
        freeUsageLogs = logsSnap.docs.map(doc => {
          const data = doc.data() as any;
          return {
            id: doc.id,
            type: data.type || 'zodiac_compatibility',
            userSign: data.userSign || 'N/A',
            partnerSign: data.partnerSign || null,
            location: data.location || 'Unknown Location',
            date: data.date || '',
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : (data.createdAt || new Date().toISOString())
          };
        }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } catch (logErr) {
        console.warn("[FETCH-FREE-LOGS-WARN]", logErr);
      }

      const totalZodiacComp = freeUsageLogs.filter(l => l.type === 'zodiac_compatibility').length;
      const totalFindPartner = freeUsageLogs.filter(l => l.type === 'find_partner').length;

      const stats = {
        totalOrders: reports.length,
        totalCollected: reports.reduce((acc, r) => acc + (r.amount || 0), 0), 
        totalRefunded: totalRefundedSum,
        pendingOrders: reports.filter(r => r.status === 'pending' || r.status === 'processing').length,
        failedOrders: reports.filter(r => r.status === 'failed').length,
        completedOrders: reports.filter(r => r.status === 'completed').length,
        netRevenue: 0,
        allTimeTotalCompleted,
        allTimeFreeCompleted,
        allTimePaidCompleted,
        freeKundlis,
        paidKundlis,
        freeUsageStats: {
          totalZodiacComp,
          totalFindPartner,
          totalUsage: freeUsageLogs.length,
          recentLogs: freeUsageLogs
        },
        problematicOrders: reports
          .filter(r => {
            if (r.isResolved || r.resolved) return false;
            const hasRefundStatus = r.refundStatus && r.refundStatus.trim() !== '' && !r.refundStatus.toLowerCase().includes('not attempted');
            const hasRefundAmount = r.refundAmount !== undefined && r.refundAmount !== null && parseFloat(r.refundAmount) > 0;
            return r.status === 'pending' || r.status === 'processing' || r.status === 'failed' || r.status === 'refunded' || hasRefundStatus || hasRefundAmount;
          })
          .map(r => {
            const isBeforePayment = r.status === 'failed' && (!r.paymentId || String(r.paymentId).trim() === '' || r.paymentId === null);
            const failureReason = r.failureReason || r.lastError || r.error || r.errorMessage || (
              isBeforePayment
                ? 'Order initialized before payment completed'
                : (r.status === 'failed' ? 'Report generation / processing failure' : 'N/A')
            );
            return {
              orderId: r.orderId,
              name: r.name || 'Anonymous',
              email: r.email || 'N/A',
              status: isBeforePayment ? 'payment_pending' : (r.status || 'pending'),
              rawStatus: r.status,
              paymentId: r.paymentId || null,
              failureReason: failureReason || 'N/A',
              refundStatus: r.refundStatus || "",
              refundAmount: r.refundAmount !== undefined ? r.refundAmount : null,
              createdAt: r.createdAt,
              isResolved: Boolean(r.isResolved || r.resolved)
            };
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      };
      stats.netRevenue = stats.totalCollected - stats.totalRefunded;

      res.json(stats);
    } catch (error: any) {
      console.error("[STATS-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  async function generateAIPredictedSummary(
    reportText: string,
    clientName: string,
    isHi: boolean,
    isMatch: boolean
  ): Promise<{ direction: string[], career: string[], love: string[], health: string[] } | null> {
    const genAI = getGemini();
    if (!genAI) return null;

    try {
      console.log('[PREDICTED-SUMMARY] Attempting quick AI summary generation...');
      const prompt = `
        You are an expert editor specializing in simplifying complex astrological reports for general readers who have a very low attention span.
        
        TASK: Read the detailed astrological report provided below and summarize all the details of the report condensed into highly personalized, simple, jargon-free bullet points (exactly 3 bullets per category).
        
        The categories are:
        1. "direction" (Life Direction, Personal Path, and Spiritual Journey)
        2. "career" (Career, Work, Money, and Material Growth)
        3. "love" (Relationships, Family, Marriage, and Compatibility)
        4. "health" (Health, Energy, Vitality, and Mental Peace)

        CRITICAL STRICT RULES:
        1. **NO JARGON**: You must NOT use any technical astrological jargon. This means absolutely NO mention of planet names (such as Sun, Moon, Saturn, Shani, Mars, Mangal, Rahu, Ketu, Jupiter, Venus, etc.), house names (1st house, lagna, ascendant, etc.), dashas, bhuktis, nakshatras, transits, combust, debilitated, yogas, or any other technical terms.
        2. **SIMPLE LANGUAGE**: Use simple, conversational, warm, and highly engaging language. Keep it non-technical so a child or non-enthusiast could understand immediately.
        3. **HIGHLY SPECIFIC & CONDENSED**: Condense the core essence of this person's actual report into these bullets. Do not make it generic. Highlight their specific strengths, struggles, warnings, and actual remedies mentioned in the report, but translate them into simple life advice.
        4. **LANGUAGE**: If isHi is true, write the entire summary in pure Hindi (Devanagari script). Otherwise, write in simple English.
        5. **FORMAT**: You MUST output your response strictly in valid JSON format. Do not include markdown code block characters like \`\`\`json or any conversational wrapper. Output EXACTLY a JSON object with these keys: "direction", "career", "love", "health". Each key must map to an array of exactly 3 strings (bullet points).

        REPORT TO SUMMARIZE:
        ${reportText}
      `;

      let text = await generateContentWithFallback(genAI, "gemini-2.5-flash", prompt);
      text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
      const obj = JSON.parse(text);
      if (
        Array.isArray(obj.direction) && obj.direction.length === 3 &&
        Array.isArray(obj.career) && obj.career.length === 3 &&
        Array.isArray(obj.love) && obj.love.length === 3 &&
        Array.isArray(obj.health) && obj.health.length === 3
      ) {
        console.log('[PREDICTED-SUMMARY] AI summary generated successfully');
        return obj;
      }
    } catch (e: any) {
      console.warn("[PREDICTED-SUMMARY-WARN] Error or timeout in secondary AI summary generation, falling back:", e.message || e);
    }
    return null;
  }

  // Optimized & Resilient Puppeteer Helper
  async function renderHtmlToPdfBuffer(htmlContent: string, pdfOptions: any = {}): Promise<Buffer> {
    console.log('[PUPPETEER] Starting renderHtmlToPdfBuffer...');
    if (typeof global.gc === 'function') {
      try { global.gc(); } catch (e) {}
    }

    const puppeteer = (await import('puppeteer')).default;
    console.log('[PUPPETEER] Launching Chromium instance (pipe mode, timeout 30s)...');
    const browser = await puppeteer.launch({
      headless: true,
      pipe: true,
      timeout: 30000,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-zygote',
        '--disable-extensions',
        '--disable-component-extensions-with-background-pages',
        '--disable-default-apps',
        '--mute-audio',
        '--no-default-browser-check',
        '--autoplay-policy=user-gesture-required',
        '--disable-background-networking',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-breakpad',
        '--disable-client-side-phishing-detection',
        '--disable-component-update',
        '--disable-domain-reliability',
        '--disable-hang-monitor',
        '--disable-ipc-flooding-protection',
        '--disable-notifications',
        '--disable-popup-blocking',
        '--disable-print-preview',
        '--disable-prompt-on-repost',
        '--disable-renderer-backgrounding',
        '--disable-speech-api',
        '--disable-sync',
        '--hide-scrollbars',
        '--ignore-certificate-errors'
      ]
    });

    try {
      console.log('[PUPPETEER] Creating new page...');
      const page = await browser.newPage();
      await page.setDefaultNavigationTimeout(30000);

      console.log(`[PUPPETEER] Setting HTML content (length: ${htmlContent.length})...`);
      await page.setContent(htmlContent, { waitUntil: 'domcontentloaded', timeout: 30000 });

      console.log('[PUPPETEER] Waiting for fonts/layout ready...');
      await page.evaluate(async () => {
        try {
          await Promise.race([
            document.fonts ? document.fonts.ready : Promise.resolve(),
            new Promise((resolve) => setTimeout(resolve, 2000))
          ]);
        } catch (e) {}
      });

      console.log('[PUPPETEER] Rendering page to PDF...');
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
        ...pdfOptions
      });

      console.log(`[PUPPETEER] PDF rendered successfully (${pdfBuffer.length} bytes)!`);
      return Buffer.from(pdfBuffer);
    } catch (err) {
      console.error('[PUPPETEER-ERR] Exception during PDF rendering:', err);
      throw err;
    } finally {
      console.log('[PUPPETEER] Closing browser instance...');
      await browser.close().catch(() => {});
      if (typeof global.gc === 'function') {
        try { global.gc(); } catch (e) {}
      }
    }
  }


/**
 * Shared prompt rules that make reports feel personal instead of generic.
 * The summary markers are parsed by the report generators for page 1.
 */
function buildSpecificityRules(seekerName: string): string {
  return `
    SPECIFICITY RULES (MOST IMPORTANT):
    - Every observation must be tied to a specific placement in the fact sheet (sign, house, Nakshatra, Dasha) and explained in plain words.
    - Do NOT write anything that would be true for almost anyone ("you value relationships", "you work hard", "balance is important"). If a sentence could be pasted into another person's report unchanged, rewrite it or drop it.
    - Include at least two observations that would surprise or delight ${seekerName}: a concrete habit, preference or reaction that follows from their chart.
    - Prefer concrete examples from Indian everyday life (family WhatsApp groups, office appraisals, festive spending, EMIs, in-laws, exam season) over abstract wording.
    - Use real dates and month names whenever you talk about timing. Never write "Month 1" or "Q3" without the actual months.
    - Do not praise the report itself (no "surprisingly accurate", "verified", "premium").
  `;
}

function buildSummaryMarkerRules(isJson: boolean): string {
  if (isJson) {
    return `
    PAGE-1 SUMMARY FIELDS (add these two keys to the JSON object):
    - "inOneLine": one specific sentence that sums the reader up, naming something concrete from their chart in plain words.
    - "thingsPeopleMayNotKnow": an array of exactly 3 short, specific traits, each tied to a different placement.
    `;
  }
  return `
    START YOUR RESPONSE WITH EXACTLY THESE LINES (keep the two marker labels in English even when writing in Hindi; the text after them follows the target language):
    IN ONE LINE: <one specific sentence that sums the reader up, naming something concrete from their chart in plain words>
    THINGS PEOPLE MAY NOT KNOW ABOUT YOU:
    - <specific trait tied to one placement>
    - <specific trait tied to a different placement>
    - <specific trait tied to a third placement>
    Then continue with the rest of the report.
  `;
}

function buildYearlyForecastPrompt(data: any, astroData: any, currentDateStr: string, currentYear: number): string {
  const seekerName = data.name || data.seekerName || 'Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || 'Not Provided';
  const pob = data.birthPlace || data.pob || 'Not Provided';
  const lang = data.lang || 'en';

  const factSheetPrompt = astroData?.factSheet
    ? formatAstrologyFactSheetForPrompt(astroData.factSheet)
    : (astroData ? `PLANETARY POSITIONS & CHART DATA (Vedic Nirayana):\n${JSON.stringify(astroData, null, 2)}` : '');

  // Calculate annual transits for currentYear
  const transitCalc = calculateAstrologyFactSheetSafe({
    name: 'Annual Transit',
    dob: `${currentYear}-06-15`,
    tob: '12:00 PM',
    pob: 'New Delhi, India'
  });
  const tp = transitCalc.success ? transitCalc.factSheet.planets : null;
  const natalAscSignIdx = astroData?.factSheet?.ascendant?.signIndex ?? astroData?.ascendantSignIdx ?? 0;
  const natalMoonSignIdx = astroData?.factSheet?.moonProfile?.signIndex ?? astroData?.moonSignIdx ?? 0;

  let transitBlock = '';
  if (tp) {
    const jupH_Lagna = ((tp.Jupiter.signIndex - natalAscSignIdx + 12) % 12) + 1;
    const satH_Lagna = ((tp.Saturn.signIndex - natalAscSignIdx + 12) % 12) + 1;
    const rahuH_Lagna = ((tp.Rahu.signIndex - natalAscSignIdx + 12) % 12) + 1;
    const ketuH_Lagna = ((tp.Ketu.signIndex - natalAscSignIdx + 12) % 12) + 1;

    const jupH_Moon = ((tp.Jupiter.signIndex - natalMoonSignIdx + 12) % 12) + 1;
    const satH_Moon = ((tp.Saturn.signIndex - natalMoonSignIdx + 12) % 12) + 1;

    const dashaSummary = astroData?.factSheet?.currentDasha 
      ? `${astroData.factSheet.currentDasha.activeMahadasha} Mahadasha, ${astroData.factSheet.currentDasha.activeAntardasha} Antardasha`
      : 'Active Dasha cycle';

    let monthlyTransitBlock = '';
    try {
      monthlyTransitBlock = formatMonthlyTransitsForPrompt(calculateMonthlyTransits({
        moonSignIndex: natalMoonSignIdx,
        lagnaSignIndex: natalAscSignIdx,
        startYear: currentYear,
        startMonthIndex: 0,
        months: 12
      }));
    } catch (e) { monthlyTransitBlock = ''; }

    transitBlock = `
    MONTH-BY-MONTH TRANSITS FOR ${currentYear} (REAL POSITIONS ON THE 15TH OF EACH MONTH, HOUSES COUNTED FROM THE NATAL MOON):
${monthlyTransitBlock}
    - Write each month's theme, best action, what to avoid and explanation so they match that month's supportive and challenging transits above. Higher-scoring months must read as better months; lower-scoring months must read as slower ones. Mention Mercury retrograde months for paperwork and communication.

    EXACT ANNUAL TRANSIT ACTIVATIONS FOR ${currentYear} (CALCULATED DETERMINISTICALLY):
    - Jupiter (Guru) transit: In ${tp.Jupiter.sign} (${tp.Jupiter.degreeInSign.toFixed(1)}°) -> Placed in House ${jupH_Lagna} from Ascendant, and House ${jupH_Moon} from Moon.
    - Saturn (Shani) transit: In ${tp.Saturn.sign} (${tp.Saturn.degreeInSign.toFixed(1)}°) -> Placed in House ${satH_Lagna} from Ascendant, and House ${satH_Moon} from Moon.
    - Rahu transit: In ${tp.Rahu.sign} (${tp.Rahu.degreeInSign.toFixed(1)}°) -> Placed in House ${rahuH_Lagna} from Ascendant.
    - Ketu transit: In ${tp.Ketu.sign} (${tp.Ketu.degreeInSign.toFixed(1)}°) -> Placed in House ${ketuH_Lagna} from Ascendant.
    - Active Vimshottari Period: ${dashaSummary}.

    ANNUAL SYNTHESIS INSTRUCTION:
    - Base the 5 Life Area Deep Dives (Career, Wealth, Relationships, Health, Personal Growth) and the Executive Dashboard directly on these verified transit houses and the active Dasha.
`;
  }

  return `
    ACT AS ASTROKUNDLI AI. You are a knowledgeable, warm, and trusted life advisor explaining the user's annual birth chart forecast in simple, natural, everyday language — like an experienced family mentor or trusted advisor speaking directly with them.
    CURRENT DATE: ${currentDateStr} (Yearly Life Forecast for ${currentYear})
    CLIENT NAME: ${seekerName}
    BIRTH DETAILS: Date of Birth: ${dob}, Time of Birth: ${tob}, Place of Birth: ${pob}
    REPORT TYPE: ${currentYear} Life Forecast Report
    TARGET LANGUAGE: ${lang}
    ${buildSpecificityRules(seekerName)}

    ${factSheetPrompt}

    ${transitBlock}

    CRITICAL LANGUAGE & EDITORIAL GUIDELINES (STRICT COMPLIANCE):
    1. ANALYZE THIS SPECIFIC CLIENT'S BIRTH CHART:
       - Use the authoritative AstrologyFactSheet above as the sole source of astrological facts.
       - All timing windows, life chapters, opportunities, and challenges must trace back to verified placements in the AstrologyFactSheet.
    2. USE SIMPLE, WARM, EVERYDAY LANGUAGE (NO ASTROLOGY JARGON & NO CORPORATE BUZZWORDS):
       - Speak as a knowledgeable person explaining the user's life in simple, natural language — NOT like an astrology textbook and NOT like a corporate business report.
       - AVOID heavy Sanskrit or astrology terminology in interpretation sections (do NOT write "10th lord aspecting 6th house", "Rahu Mahadasha", "Budhaditya yoga", "Manglik", or "combust planet").
       - AVOID corporate and management-consulting buzzwords. Strictly avoid phrases like:
         * "Strategic Expansion Phase" (prefer: "a good time to grow and explore new opportunities")
         * "Capital Preservation" (prefer: "be careful with your money and avoid unnecessary spending")
         * "Emotional Rhythms" (prefer: "changes in how you may feel")
         * "Nervous System Regulation" (prefer: "managing stress and getting enough rest")
         * "Institutional Patience" (prefer: "be patient with workplace rules and processes")
         * "High-leverage initiatives" (prefer: "work that can bring meaningful results")
         * "Professional trajectory" (prefer: "career path")
         * "Financial accumulation" (prefer: "building savings and wealth")
         * "Relationship dynamics" (prefer: "how you and your partner interact")
         * "Period of transformation" (prefer: "a time of important changes")
    3. THE 3-STEP PRACTICAL EXPLANATION PATTERN:
       - Whenever an astrological factor or timing window is explained, follow this 3-step sequence:
         1. What the chart suggests (state the observation simply).
         2. What it means in daily life (concrete impact on career, money, relationships, feelings, or choices).
         3. What practical steps they can consider (a realistic, actionable suggestion).
    4. NO FEAR OR FATALISTIC CLAIMS:
       - Never use alarmist or fatalistic language (e.g., "disaster", "ruin", "definitely fail", "inevitable catastrophe").
       - Frame sensitive phases as constructive growth windows: focus on patience, thorough preparation, and smart pacing.
    5. NUANCED, REALISTIC TONE (NO FALSE CERTAINTY):
       - Avoid deterministic claims like "You will definitely become CEO" or "You will 100% face a breakup".
       - Use measured, encouraging phrasing: "favorable timing for", "indicates strong support for", "highlights a good opportunity to", "advises proactive attention to".
    6. NATURAL CONVERSATIONAL HINDI (सहज बोलचाल की हिंदी):
       - If TARGET LANGUAGE is Hindi ('hi'), write in fluent, warm, everyday Hindi (सहज बोलचाल की हिंदी).
       - Do NOT use hyper-formal, archaic, or textbook Sanskrit words.
       - Freely use commonly understood everyday words in Devanagari: करियर, सेविंग्स, बजट, प्लानिंग, टीम, पार्टनर, रिश्ते, सपोर्ट, गोल, स्ट्रेस, फोकस.
    7. TECHNICAL REQUIREMENT: OUTPUT EXCLUSIVELY A VALID JSON OBJECT (wrapped in \`\`\`json ... \`\`\` or raw JSON). Do not alter or rename the required JSON keys.

    REQUIRED JSON SCHEMA:
    {
      "signName": "Sun/Ascendant Sign Name (e.g. Aries / मेष)",
      "momentum": {
        "type": "Rising",
        "titleEn": "Growing Confidence & Energy",
        "titleHi": "उभरता हुआ आत्मविश्वास और सकारात्मक ऊर्जा",
        "descEn": "2-sentence warm description of life momentum based on planetary placements for ${seekerName}.",
        "descHi": "2-sentence warm Hindi description of life momentum."
      },
      "biggestOpportunity": "1-2 sentence specific annual opportunity calculated from ${seekerName}'s chart placements explained in plain everyday words.",
      "biggestChallenge": "1-2 sentence specific key challenge and practical steps to prepare.",
      "biggestLesson": "1-2 sentence core life lesson for ${currentYear}.",
      "selectedDimensions": [
        {
          "key": "Career",
          "label": "Career & Work Life",
          "status": "Important Focus Area",
          "interpretation": "1-2 sentence plain-language interpretation explaining everyday impact on daily work and practical steps."
        },
        {
          "key": "Wealth",
          "label": "Money, Savings & Financial Flow",
          "status": "Steady Budgeting",
          "interpretation": "1-2 sentence plain-language interpretation on earnings, savings, and spending habits."
        },
        {
          "key": "Relationships",
          "label": "Relationships & Family",
          "status": "Open Communication",
          "interpretation": "1-2 sentence plain-language interpretation on emotional bonding and harmony with loved ones."
        },
        {
          "key": "Health",
          "label": "Health, Energy & Daily Wellbeing",
          "status": "Good Rest & Pacing",
          "interpretation": "1-2 sentence plain-language interpretation on daily energy, managing stress, and good sleep."
        },
        {
          "key": "PersonalGrowth",
          "label": "Learning, Skills & Personal Growth",
          "status": "Learning New Things",
          "interpretation": "1-2 sentence plain-language interpretation on personal confidence and learning new skills."
        },
        {
          "key": "PublicReputation",
          "label": "Respect & Public Standing",
          "status": "Earning Appreciation",
          "interpretation": "1-2 sentence plain-language interpretation on earning respect through dependable work."
        }
      ],
      "deepDiveAreas": [
        {
          "areaKey": "Career",
          "title": "1. Career & Work Life",
          "status": "Key Focus Area",
          "fields": [
            { "label": "Current Situation:", "value": "1-2 sentence clear description of where your work stands right now." },
            { "label": "Hidden Opportunity:", "value": "1-2 sentence practical opportunity you can explore." },
            { "label": "Promotion Strategy:", "value": "1-2 sentence practical advice on growing in your career." },
            { "label": "Leadership Advice:", "value": "1-2 sentence practical advice on working well with your team." }
          ]
        },
        {
          "areaKey": "Wealth",
          "title": "2. Money, Savings & Financial Flow",
          "status": "Smart Budgeting",
          "fields": [
            { "label": "Inflow Trajectory:", "value": "1-2 sentence clear outlook on income and earnings." },
            { "label": "Liquidity Risk:", "value": "1-2 sentence practical caution on avoiding impulsive spending." },
            { "label": "Capital Allocation:", "value": "1-2 sentence practical advice on saving and building security." },
            { "label": "Financial Discipline:", "value": "1-2 sentence advice on keeping an emergency buffer fund." }
          ]
        },
        {
          "areaKey": "Relationships",
          "title": "3. Relationships & Family Life",
          "status": "Mutual Trust",
          "fields": [
            { "label": "Emotional Pattern:", "value": "1-2 sentence description of how you connect with those close to you." },
            { "label": "Trust Building:", "value": "1-2 sentence simple habit to deepen trust with your partner." },
            { "label": "Conflict Mitigation:", "value": "1-2 sentence practical way to handle disagreements peacefully." },
            { "label": "Growth Practice:", "value": "1-2 sentence meaningful activity to share together." }
          ]
        },
        {
          "areaKey": "Health",
          "title": "4. Health, Energy & Daily Wellbeing",
          "status": "Balanced Lifestyle",
          "fields": [
            { "label": "Pacing Pattern:", "value": "1-2 sentence advice on balancing work and rest during the day." },
            { "label": "Recovery Focus:", "value": "1-2 sentence simple advice on recharging your energy." },
            { "label": "Daily Routine Habits:", "value": "1-2 sentence daily habit for physical freshness (walking, water)." },
            { "label": "Sleep Rhythm:", "value": "1-2 sentence advice on relaxing before bedtime for sound sleep." }
          ]
        },
        {
          "areaKey": "PersonalGrowth",
          "title": "5. Learning, Skills & Personal Growth",
          "status": "Expanding Knowledge",
          "fields": [
            { "label": "Intellectual Edge:", "value": "1-2 sentence note on your natural mental focus and curiosity." },
            { "label": "Skill Acquisition:", "value": "Key domain skills to master this year." },
            { "label": "Mindset Shift:", "value": "Core psychological habit to evolve." },
            { "label": "Mastery Benchmark:", "value": "Clear milestone for Q4." }
          ]
        }
      ],
      "quarters": [
        {
          "quarter": "Q1 (Jan – Mar)",
          "titleEn": "Q1: Foundation & Strategic Setup",
          "primaryTheme": "Q1 strategic focus based on transits",
          "majorOpportunity": "Q1 primary opportunity",
          "potentialChallenge": "Q1 key risk area",
          "bestDecisions": "Q1 optimal decisions",
          "thingsToAvoid": "Q1 cautions"
        },
        {
          "quarter": "Q2 (Apr – Jun)",
          "titleEn": "Q2: High-Velocity Execution & Scaling",
          "primaryTheme": "Q2 strategic focus",
          "majorOpportunity": "Q2 primary opportunity",
          "potentialChallenge": "Q2 key risk area",
          "bestDecisions": "Q2 optimal decisions",
          "thingsToAvoid": "Q2 cautions"
        },
        {
          "quarter": "Q3 (Jul – Sep)",
          "titleEn": "Q3: Mid-Year Audit & Course Correction",
          "primaryTheme": "Q3 strategic focus",
          "majorOpportunity": "Q3 primary opportunity",
          "potentialChallenge": "Q3 key risk area",
          "bestDecisions": "Q3 optimal decisions",
          "thingsToAvoid": "Q3 cautions"
        },
        {
          "quarter": "Q4 (Oct – Dec)",
          "titleEn": "Q4: Annual Harvest & Future Blueprint",
          "primaryTheme": "Q4 strategic focus",
          "majorOpportunity": "Q4 primary opportunity",
          "potentialChallenge": "Q4 key risk area",
          "bestDecisions": "Q4 optimal decisions",
          "thingsToAvoid": "Q4 cautions"
        }
      ],
      "monthlyCalendar": [
        {
          "monthName": "January ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#EFF6FF",
          "border": "#BFDBFE",
          "color": "#1D4ED8",
          "primaryTheme": "Theme for Month 1 based on transit",
          "bestActions": "Best action for Month 1",
          "avoid": "What to avoid in Month 1",
          "oneSmartMove": "Key smart move",
          "explanation": "Chart-derived reasoning for Month 1"
        },
        {
          "monthName": "February ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#ECFDF5",
          "border": "#A7F3D0",
          "color": "#047857",
          "primaryTheme": "Theme for Month 2",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "March ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#FEF3C7",
          "border": "#FDE68A",
          "color": "#B45309",
          "primaryTheme": "Theme for Month 3",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "April ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#FFFBEB",
          "border": "#FDE68A",
          "color": "#92400E",
          "primaryTheme": "Theme for Month 4",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "May ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#ECFDF5",
          "border": "#A7F3D0",
          "color": "#047857",
          "primaryTheme": "Theme for Month 5",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "June ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#FEF2F2",
          "border": "#FECACA",
          "color": "#B91C1C",
          "primaryTheme": "Theme for Month 6",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "July ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#F3E8FF",
          "border": "#DDD6FE",
          "color": "#6B21A8",
          "primaryTheme": "Theme for Month 7",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "August ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#ECFDF5",
          "border": "#A7F3D0",
          "color": "#047857",
          "primaryTheme": "Theme for Month 8",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "September ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#EFF6FF",
          "border": "#BFDBFE",
          "color": "#1D4ED8",
          "primaryTheme": "Theme for Month 9",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "October ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#FEF3C7",
          "border": "#FDE68A",
          "color": "#B45309",
          "primaryTheme": "Theme for Month 10",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "November ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#F8FAFC",
          "border": "#CBD5E1",
          "color": "#334155",
          "primaryTheme": "Theme for Month 11",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        },
        {
          "monthName": "December ${currentYear}",
          "badgeText": "2-3 word label for this month",
          "bg": "#FFFDF5",
          "border": "#FDE68A",
          "color": "#78350F",
          "primaryTheme": "Theme for Month 12",
          "bestActions": "Best action",
          "avoid": "Avoid",
          "oneSmartMove": "Smart move",
          "explanation": "Reasoning"
        }
      ],
      "opportunityWindows": [
        {
          "title": "1. Specific Opportunity Title",
          "period": "Timing Window (e.g. Q1 (January – March) or specific Dasha phase)",
          "whySupportive": "Detailed astrological reason why this window is supportive for ${seekerName}",
          "howToMaximize": "Actionable steps to capitalize",
          "carefulAbout": "Potential pitfall or sensitivity"
        },
        {
          "title": "2. Opportunity Title 2",
          "period": "Timing Window (e.g. Q2 (April – June))",
          "whySupportive": "Astrological reason",
          "howToMaximize": "Actionable steps",
          "carefulAbout": "Pitfall"
        },
        {
          "title": "3. Opportunity Title 3",
          "period": "Timing Window (e.g. Q3 (July – September))",
          "whySupportive": "Astrological reason",
          "howToMaximize": "Actionable steps",
          "carefulAbout": "Pitfall"
        },
        {
          "title": "4. Opportunity Title 4",
          "period": "Timing Window (e.g. Q4 (October – December))",
          "whySupportive": "Astrological reason",
          "howToMaximize": "Actionable steps",
          "carefulAbout": "Pitfall"
        }
      ],
      "challenges": [
        {
          "title": "1. Key Challenge Title",
          "whyArises": "Astrological cause of this challenge",
          "earlyWarnings": "Behavioral/environmental warning signs",
          "howToPrepare": "Proactive preparation steps",
          "minimizeImpact": "Mitigation strategy"
        },
        {
          "title": "2. Key Challenge 2",
          "whyArises": "Astrological cause",
          "earlyWarnings": "Warning signs",
          "howToPrepare": "Preparation steps",
          "minimizeImpact": "Mitigation strategy"
        },
        {
          "title": "3. Key Challenge 3",
          "whyArises": "Astrological cause",
          "earlyWarnings": "Warning signs",
          "howToPrepare": "Preparation steps",
          "minimizeImpact": "Mitigation strategy"
        }
      ],
      "insights": [
        {
          "category": "Decision-Making Style",
          "observation": "Personalized behavioral insight derived from planetary placements"
        },
        {
          "category": "Stress Response Pattern",
          "observation": "Personalized stress response observation"
        },
        {
          "category": "Work & Ownership Ethos",
          "observation": "Workplace/ownership behavioral habit"
        },
        {
          "category": "Money & Wealth Psychology",
          "observation": "Financial mindset observation"
        },
        {
          "category": "Relationship Loyalty Style",
          "observation": "Relational commitment style observation"
        },
        {
          "category": "A blind spot",
          "observation": "Key blind spot and growth awareness"
        }
      ],
      "turningPoints": [
        {
          "timeWindow": "Exact dates of the current Dasha sub-period within the year, from the fact sheet",
          "title": "1. A Good Time to Grow and Explore New Opportunities",
          "opportunity": "Plain language opportunity for career, money, or personal growth",
          "reason": "Simple astrological explanation of what the chart indicates",
          "action": "Practical step the user can take"
        },
        {
          "timeWindow": "Exact date the next Dasha sub-period begins, if it falls in the year",
          "title": "2. Time for Review and New Priorities",
          "opportunity": "Helpful turning point in daily life",
          "reason": "Simple astrological explanation",
          "action": "Practical, realistic step"
        },
        {
          "timeWindow": "Exact dates of the following sub-period within the year",
          "title": "3. Focused Work and Skill Building",
          "opportunity": "Opportunity to learn and refine skills",
          "reason": "Simple astrological explanation",
          "action": "Practical, realistic step"
        },
        {
          "timeWindow": "First Half (January – June)",
          "title": "4. Building Strong Foundations & Early Planning",
          "opportunity": "Opportunity to organize finances and home",
          "reason": "Simple astrological explanation",
          "action": "Practical, realistic step"
        },
        {
          "timeWindow": "Second Half (July – December)",
          "title": "5. Seeing Results and Planning Ahead",
          "opportunity": "Harvesting rewards and enjoying stability",
          "reason": "Simple astrological explanation",
          "action": "Practical, realistic step"
        }
      ],
      "blueprint": [
        {
          "period": "Next 30 Days (Starting Steps)",
          "title": "1. Building Good Habits & Clearing Workload",
          "action": "Concrete 30-day priorities in simple language",
          "why": "Clear, friendly reason why this helps right now"
        },
        {
          "period": "Next 90 Days (Taking Action)",
          "title": "2. Making Steady Progress & Reaching Out",
          "action": "Concrete 90-day priorities in simple language",
          "why": "Clear, friendly reason"
        },
        {
          "period": "Next 6 Months (Mid-Year Review)",
          "title": "3. Reviewing Progress & Managing Money Carefully",
          "action": "Concrete 6-month priorities in simple language",
          "why": "Clear, friendly reason"
        },
        {
          "period": "Next 12 Months (Looking Ahead)",
          "title": "4. Celebrating Results & Setting Future Goals",
          "action": "Concrete 12-month priorities in simple language",
          "why": "Clear, friendly reason"
        }
      ]
    }
  `;
}

function buildCareerPrompt(data: any, astroData: any, currentDateStr: string, currentYear: number): string {
  const seekerName = data.name || data.seekerName || 'Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || 'Not Provided';
  const pob = data.birthPlace || data.pob || 'Not Provided';
  const lang = data.lang || 'en';

  const factSheetPrompt = astroData?.factSheet
    ? formatAstrologyFactSheetForPrompt(astroData.factSheet)
    : (astroData ? `PLANETARY POSITIONS & CHART DATA (Vedic Nirayana):\n${JSON.stringify(astroData, null, 2)}` : '');

  return `
    ACT AS ASTROKUNDLI AI. You are a knowledgeable, warm, and trusted life advisor explaining the user's career path and financial growth in simple, natural, everyday language — like an experienced mentor or knowledgeable family advisor speaking directly with them.
    CURRENT DATE: ${currentDateStr} (Career & Wealth Blueprint for ${currentYear} and beyond)
    CLIENT NAME: ${seekerName}
    BIRTH DETAILS: Date of Birth: ${dob}, Time of Birth: ${tob}, Place of Birth: ${pob}
    REPORT TYPE: Career & Wealth Blueprint
    TARGET LANGUAGE: ${lang}
    ${buildSpecificityRules(seekerName)}
    ${buildSummaryMarkerRules(false)}

    ${factSheetPrompt}

    CRITICAL LANGUAGE & EDITORIAL GUIDELINES (STRICT COMPLIANCE):
    1. ANALYZE THIS SPECIFIC CLIENT'S BIRTH CHART:
       - Use the authoritative AstrologyFactSheet above as the sole source of astrological facts.
       - Base all career tendencies, work styles, natural talents, timing windows, and practical advice directly on ${seekerName}'s verified planetary positions and life cycles.
    2. USE SIMPLE, WARM, EVERYDAY LANGUAGE (NO ASTROLOGY JARGON & NO CORPORATE BUZZWORDS):
       - Speak as a knowledgeable person explaining the user's career and wealth in simple, natural language — NOT like an astrology textbook and NOT like a corporate management consultant.
       - AVOID heavy Sanskrit or astrology terminology in interpretation sections (do NOT write "10th lord in 1st house", "Rahu Mahadasha", "Budhaditya yoga", "Shadbala", or "combust planet").
       - AVOID corporate and management-consulting buzzwords. Strictly avoid phrases like:
         * "Strategic Expansion Phase" (prefer: "a good time to grow and explore new opportunities")
         * "Capital Preservation" (prefer: "be careful with your money and avoid unnecessary spending")
         * "Emotional Rhythms" (prefer: "changes in how you may feel")
         * "Nervous System Regulation" (prefer: "managing stress and getting enough rest")
         * "Institutional Patience" (prefer: "be patient with workplace rules and processes")
         * "High-leverage initiatives" (prefer: "work that can bring meaningful results")
         * "Professional trajectory" (prefer: "career path")
         * "Financial accumulation" (prefer: "building savings and wealth")
         * "Relationship dynamics" (prefer: "how you and your colleagues or partner interact")
         * "Period of transformation" (prefer: "a time of important changes")
    3. THE 3-STEP PRACTICAL EXPLANATION PATTERN:
       - Whenever an astrological factor or timing window is explained, follow this 3-step sequence:
         1. What the chart suggests (state the observation simply).
         2. What it means in daily life (concrete impact on daily work, teamwork, money, or decisions).
         3. What practical steps they can consider (a realistic, actionable suggestion).
    4. ADDRESS THE 6 CORE CAREER QUESTIONS CLEARLY IN EVERYDAY WORDS:
       - 1. Strongest Career Tendencies: What kind of work naturally suits ${seekerName}'s abilities?
       - 2. Work Environment: Does ${seekerName} do better working in an established company, running an independent business, doing technical/creative work, or consulting?
       - 3. Natural Talents: What natural strengths help ${seekerName} do good work and solve problems?
       - 4. Growth Areas & Pitfalls: What work habits, stress reactions, or communication habits should they be mindful of?
       - 5. Supportive Timing: What upcoming periods are favorable for job changes, promotions, new projects, or business growth?
       - 6. Practical Action Steps: What clear priorities should ${seekerName} focus on over the next 30 days, 90 days, and 12 months?
    5. BALANCED, ENCOURAGING TONE (NO FEAR OR FALSE CERTAINTY):
       - Never use alarmist language (e.g., "financial disaster", "career destruction").
       - Avoid deterministic claims like "You will definitely become CEO next year". Use measured, encouraging phrasing: "shows a natural talent for", "highlights a good time for", "suggests focusing on".
    6. NATURAL CONVERSATIONAL HINDI (सहज बोलचाल की हिंदी):
       - If TARGET LANGUAGE is Hindi ('hi'), write in fluent, warm, everyday Hindi (सहज बोलचाल की हिंदी).
       - Do NOT use hyper-formal, archaic, or textbook Sanskrit words.
       - Freely use commonly understood everyday words in Devanagari: करियर, सेविंग्स, बजट, प्लानिंग, टीम, पार्टनर, रिश्ते, सपोर्ट, गोल, स्ट्रेस, फोकस.
    7. STRUCTURE & DEPTH:
       - Output clear, well-structured paragraphs with clear headings.
  `;
}

function buildRelationshipPrompt(data: any, astroData: any, currentDateStr: string, currentYear: number): string {
  const seekerName = data.name || data.seekerName || 'Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || 'Not Provided';
  const pob = data.birthPlace || data.pob || 'Not Provided';
  const lang = data.lang || 'en';
  const isHindi = ['hi', 'hindi'].includes(lang.toLowerCase());
  const relStatus = (data.relationshipStatus || 'single').toLowerCase().trim();

  const factSheetPrompt = astroData?.factSheet
    ? formatAstrologyFactSheetForPrompt(astroData.factSheet)
    : (astroData ? `PLANETARY POSITIONS & CHART DATA (Vedic Nirayana):\n${JSON.stringify(astroData, null, 2)}` : '');

  const statusInstructions = buildRelationshipPromptInstructions(relStatus, isHindi);

  return `
    ACT AS ASTROKUNDLI AI. You are a knowledgeable, warm, and trusted life advisor explaining the user's relationships and personal life in simple, natural, everyday language — like an empathetic family mentor or trusted advisor speaking directly with them.
    CURRENT DATE: ${currentDateStr} (Relationship & Marriage Blueprint for ${currentYear})
    CLIENT NAME: ${seekerName}
    BIRTH DETAILS: Date of Birth: ${dob}, Time of Birth: ${tob}, Place of Birth: ${pob}
    RELATIONSHIP STATUS: ${relStatus}
    REPORT TYPE: Relationship & Marriage Blueprint
    TARGET LANGUAGE: ${lang}
    ${buildSpecificityRules(seekerName)}
    ${buildSummaryMarkerRules(false)}

    ${factSheetPrompt}

    ${statusInstructions}

    CRITICAL LANGUAGE & EDITORIAL GUIDELINES (STRICT COMPLIANCE):
    1. ANALYZE THIS SPECIFIC CLIENT'S BIRTH CHART:
       - Use the authoritative AstrologyFactSheet above as the sole source of astrological facts.
       - Base all emotional patterns, communication habits, relationship tendencies, and timing windows on verified planetary placements.
    2. USE SIMPLE, WARM, EVERYDAY LANGUAGE (NO ASTROLOGY JARGON & NO CORPORATE BUZZWORDS):
       - Speak as a knowledgeable person explaining the user's relationship life in simple, natural language — NOT like an astrology textbook and NOT like a corporate business report.
       - AVOID heavy Sanskrit or astrology terminology in interpretation sections (do NOT write "7th lord in 8th house", "Manglik dosha", "Kuja dosha", "Venus in 12th", or "Rahu-Ketu axis").
       - AVOID corporate and management-consulting buzzwords. Strictly avoid phrases like:
         * "Strategic Expansion Phase" (prefer: "a good time to grow and explore new opportunities")
         * "Capital Preservation" (prefer: "be careful with your money and avoid unnecessary spending")
         * "Emotional Rhythms" (prefer: "changes in how you may feel")
         * "Nervous System Regulation" (prefer: "managing stress and getting enough rest")
         * "Institutional Patience" (prefer: "be patient with workplace rules and processes")
         * "High-leverage initiatives" (prefer: "work that can bring meaningful results")
         * "Professional trajectory" (prefer: "career path")
         * "Financial accumulation" (prefer: "building savings and wealth")
         * "Relationship dynamics" (prefer: "how you and your partner interact")
         * "Period of transformation" (prefer: "a time of important changes")
    3. THE 3-STEP PRACTICAL EXPLANATION PATTERN:
       - Whenever an astrological factor or timing window is explained, follow this 3-step sequence:
         1. What the chart suggests (state the observation simply).
         2. What it means in daily life (concrete impact on feelings, conversations, trust, or daily habits).
         3. What practical steps they can consider (a realistic, actionable suggestion).
    4. ZERO CAREER / BUSINESS LEAKAGE:
       - This is strictly a personal relationship report.
       - NEVER mention workplace promotions, salary, clients, business deals, office politics, or corporate strategy.
    5. SENSITIVE, BALANCED & NON-FATALISTIC:
       - Never make absolute or fear-inducing claims about marriage timing, divorce, infidelity, infertility, or death.
       - Frame sensitive periods as constructive growth opportunities requiring patience, conscious dialogue, and mutual understanding.
    6. NATURAL CONVERSATIONAL HINDI (सहज बोलचाल की हिंदी):
       - If TARGET LANGUAGE is Hindi ('hi'), write in fluent, warm, everyday Hindi (सहज बोलचाल की हिंदी).
       - Do NOT use hyper-formal, archaic, or textbook Sanskrit words.
       - Freely use commonly understood everyday words in Devanagari: पार्टनर, रिश्ते, सपोर्ट, गोल, बातचीत, प्यार, समझदारी, भरोसा.
    7. STRUCTURED CONTENT:
       - Provide warm, clear paragraphs covering:
         * Natural relationship & communication style
         * Deep dynamic analysis suited to their relationship status (${relStatus})
         * Core strengths & practical growth areas
         * Sensitive moments and how to handle them gracefully
         * Upcoming supportive connection windows
         * Clear, actionable guidance for immediate and long-term relationship happiness
  `;
}

function buildCompatibilityPrompt(data: any, astroData: any, currentDateStr: string, currentYear: number): string {
  const partnerA = data.name || data.seekerName || 'Partner A';
  const partnerB = data.partnerName || 'Partner B';
  const dobA = data.dob || 'Not Provided';
  const tobA = data.tob || 'Not Provided';
  const pobA = data.birthPlace || data.pob || 'Specified Location';

  const dobB = data.partnerDob || dobA;
  const tobB = data.partnerTob || tobA;
  const pobB = data.partnerBirthPlace || data.partnerPob || pobA;
  const lang = data.lang || 'en';

  const factSheetPrompt = astroData?.factSheet
    ? formatAstrologyFactSheetForPrompt(astroData.factSheet)
    : (astroData ? `PLANETARY POSITIONS & CHART DATA (Vedic Nirayana):\n${JSON.stringify(astroData, null, 2)}` : '');

  return `
    ACT AS ASTROKUNDLI AI. You are a knowledgeable, warm, and trusted relationship advisor explaining the couple's compatibility in simple, natural, everyday language — like an experienced, caring family mentor counseling two people on building a happy life together.
    CURRENT DATE: ${currentDateStr} (Compatibility Analysis for ${currentYear})
    PARTNER 1 (Partner A): ${partnerA} (Birth details: ${dobA} ${tobA} at ${pobA})
    PARTNER 2 (Partner B): ${partnerB} (Birth details: ${dobB} ${tobB} at ${pobB})
    REPORT TYPE: Relationship Compatibility Blueprint
    TARGET LANGUAGE: ${lang}
    ${buildSpecificityRules(`${partnerA} and ${partnerB}`)}
    ${buildSummaryMarkerRules(true)}

    ${factSheetPrompt}

    CRITICAL LANGUAGE & EDITORIAL GUIDELINES (STRICT COMPLIANCE):
    1. ANALYZE THIS SPECIFIC COUPLE'S BIRTH CHARTS:
       - Use the verified planetary positions and Ashtakoota factors from the AstrologyFactSheet above.
       - Base all compatibility dynamics, communication tendencies, and advice directly on the astrological facts between ${partnerA} and ${partnerB}.
    2. USE SIMPLE, WARM, EVERYDAY LANGUAGE (NO ASTROLOGY JARGON & NO CORPORATE BUZZWORDS):
       - Speak as a knowledgeable person explaining the couple's connection in simple, natural language — NOT like an astrology textbook and NOT like a corporate business report.
       - Explain classical Vedic factors (Gun Milan score, Moon signs, Manglik energy) in plain, practical terms: how they affect daily conversations, household teamwork, mutual affection, and emotional security.
       - AVOID corporate and management-consulting buzzwords. Strictly avoid phrases like:
         * "Strategic Expansion Phase" (prefer: "a good time to grow and explore new opportunities")
         * "Capital Preservation" (prefer: "be careful with your money and avoid unnecessary spending")
         * "Emotional Rhythms" (prefer: "changes in how you may feel")
         * "Nervous System Regulation" (prefer: "managing stress and getting enough rest")
         * "Institutional Patience" (prefer: "be patient with workplace rules and processes")
         * "High-leverage initiatives" (prefer: "work that can bring meaningful results")
         * "Professional trajectory" (prefer: "career path")
         * "Financial accumulation" (prefer: "building savings and wealth")
         * "Relationship dynamics" (prefer: "how you and your partner interact")
         * "Period of transformation" (prefer: "a time of important changes")
    3. THE 3-STEP PRACTICAL EXPLANATION PATTERN:
       - Whenever an astrological factor or score is explained, follow this 3-step sequence:
         1. What the chart suggests (state the observation simply).
         2. What it means in daily life (concrete impact on how the two partners interact, communicate, or feel).
         3. What practical steps they can consider (a realistic, actionable suggestion).
    4. MEASURED, BALANCED PREDICTIONS (NO FALSE CERTAINTY & NO FATALISM):
       - Never present astrology as absolute, unalterable fate.
       - Avoid deterministic claims like "You are guaranteed to divorce" or "This is a flawless match".
       - In each section, naturally weave together both supportive elements and realistic areas for patience, listening, or conscious care.
    5. ZERO CAREER / BUSINESS LEAKAGE:
       - Strictly focus on interpersonal, emotional, household, and life-partnership dynamics.
    6. NATURAL CONVERSATIONAL HINDI (सहज बोलचाल की हिंदी):
       - If TARGET LANGUAGE is Hindi ('hi'), write in fluent, warm, everyday Hindi (सहज बोलचाल की हिंदी).
       - Do NOT use hyper-formal, archaic, or textbook Sanskrit words.
       - Freely use commonly understood everyday words in Devanagari: पार्टनर, रिश्ते, सपोर्ट, गोल, बातचीत, प्यार, समझदारी, भरोसा.
    7. TECHNICAL REQUIREMENT:
       - OUTPUT EXCLUSIVELY A VALID JSON OBJECT (wrapped in \`\`\`json ... \`\`\` or raw JSON).
       - DO NOT ALTER, RENAME, ADD, OR REMOVE ANY KEYS FROM THE JSON SCHEMA.

    JSON SCHEMA:
    {
      "gunMilanScore": "<the exact Gun Milan total from the fact sheet>",
      "gunRating": "Strong Astakoota Synergy",
      "gunMilanDesc": "2-sentence nuanced description of Astakoota Gun Milan synergy.",
      "manglikStatus": "Balanced Mars Energy",
      "manglikIndication": "Harmonious Energy Balance",
      "manglikDesc": "2-sentence balanced explanation of Manglik alignment and neutralization.",
      "traditionalMeetsModern": "Paragraph explaining how classical Vedic principles synthesize into modern relationship dynamics.",
      "overallTitle": "Profound Emotional Harmony & Grounded Partnership",
      "overallDesc": "Personalized 2-3 sentence overview of astrological synergy and practical potential.",
      "scorecards": [
        { "dimension": "Emotional Compatibility", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
        { "dimension": "Communication & Intellect", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
        { "dimension": "Long-term Value Alignment", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
        { "dimension": "Intimacy & Physical Synergy", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
        { "dimension": "Spiritual & Karmic Harmony", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." }
      ],
      "relationshipPillars": [
        {
          "title": "1. Emotional Safety & Vulnerability",
          "items": [
            { "label": "Natural Interaction", "value": "Specific description of emotional interaction patterns" },
            { "label": "Biggest Strength", "value": "Core supportive emotional habit" },
            { "label": "Biggest Challenge", "value": "Key sensitivity or growth area" }
          ]
        }
      ],
      "complementarySections": [
        { "title": "${partnerA} Brings", "type": "bullets", "items": ["Point 1", "Point 2", "Point 3", "Point 4"] },
        { "title": "${partnerB} Brings", "type": "bullets", "items": ["Point 1", "Point 2", "Point 3", "Point 4"] },
        { "title": "Shared Synergy", "type": "paragraph", "text": "Balanced synergy paragraph" },
        { "title": "Growth Opportunities", "type": "paragraph", "text": "Thoughtful growth opportunities paragraph" }
      ],
      "conflictAnalysis": {
        "howDisagreementsBegin": "Causal description of root conflict triggers",
        "partnerAReaction": "Partner A stress response pattern",
        "partnerBReaction": "Partner B stress response pattern",
        "whatEscalates": "Specific behaviors that heighten friction",
        "whatResolvesFastest": "Most effective grounding and de-escalation practice",
        "communicationSuggestions": ["Actionable suggestion 1", "Actionable suggestion 2", "Actionable suggestion 3"]
      },
      "timelineMilestones": [
        { "title": "1. Relationship Foundation Phase", "description": "Analysis of foundation dynamic" },
        { "title": "2. Current Chapter Dynamics", "description": "Current relationship phase and transit analysis" },
        { "title": "3. Growth & Adjustment Window (3–6 Months)", "description": "Upcoming opportunities and sensitivities" },
        { "title": "4. Future Evolution Window (6–12 Months)", "description": "Longer term partnership development" }
      ],
      "strengths": [{ "title": "Mutual Respect & Autonomy", "desc": "Detailed explanation" }],
      "growthAreas": [{ "title": "Navigating Expressive Differences", "desc": "Detailed explanation" }],
      "blindSpots": [{ "spot": "1. Unspoken Expectations", "impact": "Impact on harmony", "growth": "Constructive practice" }],
      "calendarMonths": [
        { "monthLabel": "Month 1", "focus": "Establishing Emotional Cadence", "rating": "High Synergy", "note": "Monthly guidance" },
        { "monthLabel": "Month 2", "focus": "Verbal Clarity & Planning", "rating": "Favorable Period", "note": "Monthly guidance" },
        { "monthLabel": "Month 3", "focus": "Financial & Household Teamwork", "rating": "High Synergy", "note": "Monthly guidance" },
        { "monthLabel": "Month 4", "focus": "Joint Ventures & Shared Goals", "rating": "Growth Window", "note": "Monthly guidance" },
        { "monthLabel": "Month 5", "focus": "Patience & Deep Listening", "rating": "Patience Needed", "note": "Monthly guidance" },
        { "monthLabel": "Month 6", "focus": "Intimacy & Emotional Renewal", "rating": "High Synergy", "note": "Monthly guidance" },
        { "monthLabel": "Month 7", "focus": "Aligning Long-Term Visions", "rating": "Favorable Period", "note": "Monthly guidance" },
        { "monthLabel": "Month 8", "focus": "Harmonizing External Stresses", "rating": "High Synergy", "note": "Monthly guidance" },
        { "monthLabel": "Month 9", "focus": "Domestic Comfort & Stability", "rating": "Favorable Period", "note": "Monthly guidance" },
        { "monthLabel": "Month 10", "focus": "Mutual Backing & Growth", "rating": "Growth Window", "note": "Monthly guidance" },
        { "monthLabel": "Month 11", "focus": "Shared Values & Reflection", "rating": "High Synergy", "note": "Monthly guidance" },
        { "monthLabel": "Month 12", "focus": "Annual Renewal & Celebration", "rating": "High Synergy", "note": "Monthly guidance" }
      ],
      "actionPlan": {
        "next30Days": ["Action 1", "Action 2"],
        "next90Days": ["Action 1", "Action 2"],
        "next12Months": ["Action 1", "Action 2"]
      }
    }
  `;
}

function buildBasicPrompt(data: any, astroData: any, currentDateStr: string, currentYear: number): string {
  const seekerName = data.name || data.seekerName || 'Seeker';
  const dob = data.dob || 'Not Provided';
  const tob = data.tob || 'Not Provided';
  const pob = data.birthPlace || data.pob || 'Not Provided';
  const lang = data.lang || 'en';

  const factSheetPrompt = astroData?.factSheet
    ? formatAstrologyFactSheetForPrompt(astroData.factSheet)
    : (astroData ? `PLANETARY POSITIONS & CHART DATA (Vedic Nirayana):\n${JSON.stringify(astroData, null, 2)}` : '');

  return `
    ACT AS ASTROKUNDLI AI. You are a knowledgeable, warm, and trusted life advisor explaining the user's birth chart in simple, natural, everyday language — like an experienced family mentor or trusted elder speaking directly with them.
    CURRENT DATE: ${currentDateStr} (Basic Kundli Analysis for ${currentYear})
    CLIENT NAME: ${seekerName}
    BIRTH DETAILS: Date of Birth: ${dob}, Time of Birth: ${tob}, Place of Birth: ${pob}
    REPORT TYPE: Basic Kundli Report (Discover Yourself)
    TARGET LANGUAGE: ${lang}
    ${buildSpecificityRules(seekerName)}
    ${buildSummaryMarkerRules(false)}

    ${factSheetPrompt}

    CRITICAL LANGUAGE & EDITORIAL GUIDELINES (STRICT COMPLIANCE):
    1. ANALYZE THIS SPECIFIC CLIENT'S BIRTH CHART:
       - Use the authoritative AstrologyFactSheet above as the sole source of astrological facts.
       - Derive all personality traits, core strengths, growth areas, life themes, and timing perspectives from ${seekerName}'s verified placements.
    2. USE SIMPLE, WARM, EVERYDAY LANGUAGE (NO ASTROLOGY JARGON & NO CORPORATE BUZZWORDS):
       - Speak as a knowledgeable person explaining the user's life in simple, natural language — NOT like an astrology textbook and NOT like a corporate business report.
       - AVOID heavy Sanskrit or astrology terminology in interpretation sections (do NOT write "10th lord in 1st house", "Rahu Mahadasha", "Budhaditya yoga", "Shadbala", or "combust planet").
       - AVOID corporate and management-consulting buzzwords. Strictly avoid phrases like:
         * "Strategic Expansion Phase" (prefer: "a good time to grow and explore new opportunities")
         * "Capital Preservation" (prefer: "be careful with your money and avoid unnecessary spending")
         * "Emotional Rhythms" (prefer: "changes in how you may feel")
         * "Nervous System Regulation" (prefer: "managing stress and getting enough rest")
         * "Institutional Patience" (prefer: "be patient with workplace rules and processes")
         * "High-leverage initiatives" (prefer: "work that can bring meaningful results")
         * "Professional trajectory" (prefer: "career path")
         * "Financial accumulation" (prefer: "building savings and wealth")
         * "Relationship dynamics" (prefer: "how you and your partner interact")
         * "Period of transformation" (prefer: "a time of important changes")
    3. THE 3-STEP PRACTICAL EXPLANATION PATTERN:
       - Whenever an astrological factor or life area is explained, follow this 3-step sequence:
         1. What the chart suggests (state the observation simply).
         2. What it means in daily life (concrete impact on daily habits, work, relationships, or feelings).
         3. What practical steps they can consider (a realistic, actionable suggestion).
    4. BALANCED & CONSTRUCTIVE:
       - Highlight both natural strengths and constructive growth areas.
       - No fear-based or fatalistic predictions.
       - No deterministic claims. Use encouraging phrasing: "highlights a natural talent for", "indicates steady support for", "suggests focusing attention on".
    5. FOUR CORE LIFE PILLARS SYNTHESIS (IN EXACT ORDER):
       - 1. Career & Purpose: Career direction, professional growth, natural work abilities, suitable opportunities & challenges, sense of purpose.
       - 2. Health & Well-being: General vitality, energy, daily routine, rest & recovery, stress management & emotional calm. (Strictly general & cautious: NO medical predictions, diseases, lifespan, or medical advice).
       - 3. Wealth & Finances: Financial tendencies, savings habits, money management, potential for building stability, financial discipline.
       - 4. Relationships & Family: Personal connections, family harmony, emotional understanding, communication strengths, supportive bonds.
    6. NATURAL CONVERSATIONAL HINDI (सहज बोलचाल की हिंदी):
       - If TARGET LANGUAGE is Hindi ('hi'), write in fluent, warm, everyday Hindi (सहज बोलचाल की हिंदी).
       - Do NOT use hyper-formal, archaic, or textbook Sanskrit words.
       - Freely use commonly understood everyday words in Devanagari: करियर, सेविंग्स, बजट, प्लानिंग, टीम, पार्टनर, रिश्ते, सपोर्ट, गोल, स्ट्रेस, फोकस.
  `;
}

function buildUnifiedReportPrompt(data: any, astroData: any, currentDateStr: string, currentYear: number): string {
  const planLower = (data.plan || "").toLowerCase();
  const typeLower = (data.type || "").toLowerCase();
  const planIdLower = (data.planId || "").toLowerCase();
  const isMatchPlan = planLower.includes("compatibility") || planLower.includes("match") || planIdLower === 'match';
  const isYearlyPlan = !isMatchPlan && (
    planLower.includes('yearly') ||
    planLower.includes('forecast') ||
    planLower.includes('annual') ||
    planLower.includes('2026') ||
    planLower.includes('499') ||
    planLower.includes('फोरकास्ट') ||
    planLower.includes('वार्षिक') ||
    typeLower.includes('yearly') ||
    typeLower.includes('forecast') ||
    planIdLower === 'yearly'
  );
  const isCareerPlan = !isMatchPlan && !isYearlyPlan && (
    planLower.includes('career') ||
    typeLower.includes('career') ||
    planLower.includes('prosperity') ||
    planIdLower === 'career'
  );
  const isRelationshipPlan = !isMatchPlan && !isYearlyPlan && !isCareerPlan && (
    planLower.includes('marriage') ||
    planLower.includes('relationship') ||
    typeLower.includes('marriage') ||
    typeLower.includes('relationship') ||
    planIdLower === 'marriage'
  );

  if (isMatchPlan) {
    return buildCompatibilityPrompt(data, astroData, currentDateStr, currentYear);
  }
  if (isYearlyPlan) {
    return buildYearlyForecastPrompt(data, astroData, currentDateStr, Number(data.forecastYear) || getForecastYear());
  }
  if (isCareerPlan) {
    return buildCareerPrompt(data, astroData, currentDateStr, currentYear);
  }
  if (isRelationshipPlan) {
    return buildRelationshipPrompt(data, astroData, currentDateStr, currentYear);
  }
  return buildBasicPrompt(data, astroData, currentDateStr, currentYear);
}


  // Dedicated PDF Generation Helper using Server-Side Puppeteer
  async function renderPdfWithPuppeteer(data: any, reportText: string, isHindi: boolean): Promise<string> {
    const planLower = (data.plan || "").toLowerCase();
    const typeLower = (data.type || "").toLowerCase();
    const planIdLower = (data.planId || "").toLowerCase();
    const amountVal = Number(data.amount || 0);

    const isCompatibilityReport = planLower.includes('compatibility') || planLower.includes('match') || planLower.includes('अनुकूलता') || planIdLower === 'match' || amountVal === 399;
    const isCareerReport = !isCompatibilityReport && (planLower.includes('career') || typeLower.includes('career') || planLower.includes('prosperity') || planLower.includes('करियर') || planIdLower === 'career' || amountVal === 199);
    const isRelationshipReport = !isCompatibilityReport && (planLower.includes('marriage') || planLower.includes('relationship') || typeLower.includes('marriage') || typeLower.includes('relationship') || planLower.includes('मैरिज') || planLower.includes('रिलेशनशिप') || planLower.includes('विवाह') || planIdLower === 'marriage' || amountVal === 299);
    const isYearlyReport = !isCompatibilityReport && (
      planLower.includes('yearly') || 
      planLower.includes('forecast') || 
      planLower.includes('annual') || 
      planLower.includes('2026') || 
      planLower.includes('499') ||
      planLower.includes('फोरकास्ट') ||
      planLower.includes('वार्षिक') ||
      typeLower.includes('yearly') || 
      typeLower.includes('forecast') || 
      planIdLower === 'yearly' ||
      amountVal === 499
    );
    const isBasicReport = !isCompatibilityReport && !isYearlyReport && (
      planLower.includes('basic') || 
      planLower.includes('discover') || 
      planLower.includes('free') || 
      planLower.includes('खोजें') || 
      planLower.includes('स्वयं') || 
      typeLower.includes('basic') || 
      typeLower.includes('discover') || 
      planIdLower === 'basic' || 
      planLower === 'basic kundli' || 
      amountVal === 0
    );

    console.log(`[PDF-ROUTER] Routing orderId=${data.orderId}, plan="${data.plan}", amount=${data.amount} => isYearly=${isYearlyReport}, isComp=${isCompatibilityReport}, isCareer=${isCareerReport}, isRel=${isRelationshipReport}, isBasic=${isBasicReport}`);

    if (isYearlyReport) {
      const yearlyHtml = generateCompleteYearlyForecastReportHTML({
        seekerName: data.name || data.seekerName || 'Seeker',
        dob: data.dob || 'Not Provided',
        tob: data.tob || 'Not Provided',
        pob: data.birthPlace || data.pob || 'Not Provided',
        orderId: data.orderId || ('AK-YF-' + Math.floor(1000 + Math.random() * 9000)),
        isHindi: isHindi || data.lang === 'hi',
        reportText: reportText,
        astroData: data.astroData,
        forecastYear: Number(data.forecastYear) || getForecastYear()
      });
      const pdfBuffer = await renderHtmlToPdfBuffer(yearlyHtml);
      return pdfBuffer.toString('base64');
    }

    if (isCompatibilityReport) {
      const compHtml = generateCompleteCompatibilityReportHTML({
        seekerName: data.name || data.seekerName || 'Partner A',
        name: data.name || data.seekerName || 'Partner A',
        dob: data.dob || 'Not Provided',
        tob: data.tob || 'Not Provided',
        pob: data.birthPlace || data.pob || 'Not Provided',
        partnerName: data.partnerName || 'Partner B',
        partnerDob: data.partnerDob || 'Not Provided',
        partnerTob: data.partnerTob || 'Not Provided',
        partnerBirthPlace: data.partnerBirthPlace || 'Not Provided',
        orderId: data.orderId || ('AK-COMP-' + Math.floor(1000 + Math.random() * 9000)),
        isHindi: isHindi || data.lang === 'hi',
        reportText: reportText,
        reportFocus: data.reportFocus || 'General Compatibility',
        astroData: data.astroData
      });
      const pdfBuffer = await renderHtmlToPdfBuffer(compHtml);
      return pdfBuffer.toString('base64');
    }

    if (isCareerReport) {
      const careerHtml = generateCompleteCareerReportHTML({
        seekerName: data.name || data.seekerName || 'Seeker',
        dob: data.dob || 'Not Provided',
        tob: data.tob || 'Not Provided',
        pob: data.birthPlace || data.pob || 'Not Provided',
        orderId: data.orderId || ('AK-CAREER-' + Math.floor(1000 + Math.random() * 9000)),
        isHindi: isHindi || data.lang === 'hi',
        reportText: reportText,
        astroData: data.astroData
      });
      const pdfBuffer = await renderHtmlToPdfBuffer(careerHtml);
      return pdfBuffer.toString('base64');
    }

    if (isRelationshipReport) {
      const relHtml = generateCompleteRelationshipReportHTML({
        seekerName: data.name || data.seekerName || 'Seeker',
        dob: data.dob || 'Not Provided',
        tob: data.tob || 'Not Provided',
        pob: data.birthPlace || data.pob || 'Not Provided',
        orderId: data.orderId || ('AK-REL-' + Math.floor(1000 + Math.random() * 9000)),
        isHindi: isHindi || data.lang === 'hi',
        reportText: reportText,
        relationshipStatus: data.relationshipStatus,
        marriageMonthYear: data.marriageMonthYear,
        reportIntent: data.reportIntent,
        astroData: data.astroData
      });
      const pdfBuffer = await renderHtmlToPdfBuffer(relHtml);
      return pdfBuffer.toString('base64');
    }

    if (isBasicReport) {
      const basicHtml = generateCompleteBasicReportHTML({
        seekerName: data.name || data.seekerName || 'Seeker',
        dob: data.dob || 'Not Provided',
        tob: data.tob || 'Not Provided',
        pob: data.birthPlace || data.pob || 'Not Provided',
        orderId: data.orderId || ('AK-FREE-' + Math.floor(1000 + Math.random() * 9000)),
        isHindi: isHindi || data.lang === 'hi',
        reportText: reportText,
        astroData: data.astroData
      });
      const pdfBuffer = await renderHtmlToPdfBuffer(basicHtml);
      return pdfBuffer.toString('base64');
    }

    const rawFirstLine = (reportText.split('\n')[0] || "YOUR VEDIC BLUEPRINT").replace(/[#*]/g, '').trim().toUpperCase();
    let cleanTitle = (reportText.split('\n')[0] || "YOUR VEDIC BLUEPRINT").replace(/[#*]/g, '').trim();
    // Remove "Astrokundli AI:" or "Astrokundli AI" or variations from the header
    cleanTitle = cleanTitle.replace(/^astrokundli\s*ai\s*:\s*/i, "");
    cleanTitle = cleanTitle.replace(/^astrokundli\s*ai\s*-\s*/i, "");
    cleanTitle = cleanTitle.replace(/^astrokundli\s*ai\s*/i, "");
    cleanTitle = cleanTitle.trim().toUpperCase();

    const sections = reportText.split(/###|##/).filter((s: string, i: number) => i > 0 || (s.trim().length > 0 && !s.includes(rawFirstLine.substring(0, 5))));

    const greetingText = isHindi ? 'प्रणाम' : 'Pranaam';
    const labelName = isHindi ? 'नाम' : 'Name';
    const labelDob = isHindi ? 'जन्म तिथि' : 'Date of Birth';
    const labelTob = isHindi ? 'जन्म समय' : 'Time of Birth';
    const labelPob = isHindi ? 'जन्म स्थान' : 'Place of Birth';
    const labelType = isHindi ? 'कुंडली का प्रकार' : 'Kundli Type';
    const valNotProvided = isHindi ? 'उपलब्ध नहीं' : 'Not provided';
    const valPlan = data.plan || (isHindi ? 'प्रीमियम वैदिक रिपोर्ट' : 'Premium Vedic Report');
    const textClosing = isHindi ? 'शांति एवं प्रसन्नता,' : 'Peace & Happiness,';

    const isMatchPlan = (data.plan || "").toLowerCase().includes("compatibility") || (data.plan || "").toLowerCase().includes("match");

    // Fetch on-the-fly secondary Gemini summary
    const aiSummary = await generateAIPredictedSummary(reportText, data.name, isHindi, isMatchPlan);

    // Helper function for non-technical summaries
    const getNonTechnicalSummary = (text: string, clientName: string, isHi: boolean, isMatch: boolean) => {
      if (aiSummary) {
        return aiSummary;
      }
      // Default high-quality fallback bullets
      let directionDefault = isHi ? [
        "यह वर्ष गहन व्यक्तिगत विकास, आत्म-खोज और सकारात्मक जीवन ऊर्जा का संकेत देता है।",
        "आपके ग्रहों की स्थिति साहसिक पहलों और पुरानी बाधाओं से मुक्त होने के लिए अत्यधिक अनुकूल है।",
        "निरंतर सीखते रहने और अपने आंतरिक मार्गदर्शन पर भरोसा करने पर ध्यान केंद्रित करें।"
      ] : [
        "A highly empowering phase focused on self-actualization, deep personal discovery, and positive transformation.",
        "Your planetary alignments favor taking bold initiatives and moving past stagnant cycles.",
        "Focus on expanding your horizons and trust your intuitive feelings when making big life choices."
      ];

      let careerDefault = isHi ? [
        "व्यावसायिक रूप से महत्वपूर्ण प्रगति, नई शुरुआत और निरंतर धन संचय के लिए ग्रह अत्यधिक अनुकूल हैं।",
        "नए व्यावसायिक उद्यम शुरू करने, नई भूमिकाओं या नेतृत्व की जिम्मेदारियां लेने के लिए यह आदर्श समय है।",
        "अनुशासित वित्तीय नियोजन का अभ्यास करें और बिना सोचे-समझे किए गए उच्च जोखिम वाले वित्तीय निर्णयों से बचें।"
      ] : [
        "Significant professional breakthroughs, career progression, and wealth accumulation are highly favored.",
        "An excellent time for initiating new projects, taking on leadership roles, or exploring creative avenues.",
        "Incorporate highly disciplined financial budgeting and avoid impulsive high-risk speculations."
      ];

      let loveDefault = isHi ? [
        "पारिवारिक और व्यक्तिगत संबंधों में आपसी समझ, संवेदनशीलता और सामंजस्य बढ़ेगा।",
        "खुले संवाद और सहानुभूतिपूर्ण व्यवहार के माध्यम से पुराने पारिवारिक या व्यक्तिगत मतभेदों को सुलझाने के लिए अनुकूल समय है।",
        "पारस्परिक सम्मान, स्वस्थ सीमाएं बनाने और अपने प्रियजनों के साथ मूल्यवान समय बिताने को प्राथमिकता दें।"
      ] : [
        "Relationships are highlighted by emotional maturity, deeper bonding, and supportive family dynamics.",
        "A supportive phase for resolving past friction through honest, compassionate, and clear communication.",
        "Prioritize mutual respect, healthy boundaries, and quality shared moments with loved ones."
      ];

      let healthDefault = isHi ? [
        "संतुलित दिनचर्या, नियमित व्यायाम और ध्यान को अपनाने से मानसिक शांति और शारीरिक ऊर्जा बनी रहेगी।",
        "अपने सोने के पैटर्न में सुधार करने और प्राकृतिक वातावरण से जुड़ने के लिए यह एक उत्तम समय है।",
        "नियमित अंतराल पर डिजिटल दुनिया से दूरी बनाकर मानसिक थकान और तनाव से खुद को सुरक्षित रखें।"
      ] : [
        "Your vital energy is best sustained by integrating meditation and wholesome nutrition into daily routines.",
        "An ideal timeline to restore healthy sleep hygiene and engage in light physical activities like yoga.",
        "Protect against mental strain by scheduling regular digital detoxes and spending peaceful time outdoors."
      ];

      if (isMatch) {
        directionDefault = isHi ? [
          "आप दोनों के बीच एक गहरा मानसिक और वैचारिक तालमेल है जो इस संबंध की सबसे बड़ी ताकत है।",
          "पारस्परिक विश्वास और सम्मान आपके रिश्ते के मूलभूत स्तंभों के रूप में कार्य करते हैं।",
          "आपकी ऊर्जाएं मिलकर जीवन की बड़ी चुनौतियों को आसानी से हल करने में सक्षम हैं।"
        ] : [
          "A profound mental and intellectual alignment exists between both partners, creating a resilient connection.",
          "Mutual trust and profound respect serve as the core foundation stones of your relationship.",
          "Your blended energies create a harmonious synergy that naturally dissolves external life stressors."
        ];
        careerDefault = isHi ? [
          "समान जीवन लक्ष्यों और मूल्यों की साझेदारी आपको मिलकर आर्थिक समृद्धि हासिल करने में मदद करेगी।",
          "एक-दूसरे के करियर और महत्वाकांक्षाओं के लिए आप दोनों अत्यधिक सहायक और प्रेरणादायक साबित होंगे।",
          "दीर्घकालिक वित्तीय निवेश या गृह निर्माण जैसे महत्वपूर्ण कार्य मिलकर करना अत्यधिक शुभ रहेगा।"
        ] : [
          "Shared life goals and values will help you build solid financial prosperity and stability together.",
          "You will act as powerful pillars of support for each other's career growth and ambitions.",
          "Collaborative decisions regarding long-term investments or property planning are highly favored."
        ];
        loveDefault = isHi ? [
          "यह रिश्ता आपसी सहयोग, गहरा प्रेम और एक-दूसरे के प्रति संवेदनशीलता से परिपूर्ण रहेगा।",
          "संवाद की स्पष्टता भविष्य की किसी भी गलतफहमी को दूर करने की सबसे बड़ी कुंजी है।",
          "आप दोनों एक-दूसरे की आंतरिक दुनिया को समझते हैं जिससे गहरा भावनात्मक संतोष प्राप्त होता है।"
        ] : [
          "The relationship is rich in affectionate care, emotional intelligence, and lasting warmth.",
          "Clear, honest communication is your absolute superpower for dissolving minor relationship issues.",
          "You share an intuitive understanding of each other's inner needs, ensuring emotional satisfaction."
        ];
        healthDefault = isHi ? [
          "साथ मिलकर योग, ध्यान या शांतिपूर्ण यात्राएं करना आपके रिश्ते की ऊर्जा को और अधिक ऊर्जस्वित करेगा।",
          "एक-दूसरे की शारीरिक और मानसिक तंदुरुस्ती का ध्यान रखना आपसी संबंध को और भी मजबूत बनाएगा।",
          "एक खुशहाल और तनावमुक्त घर का वातावरण आप दोनों को स्वस्थ और दीर्घायु बनाने में सहायक होगा।"
        ] : [
          "Engaging in shared wellness activities, yoga, or nature walks will recharge your relationship dynamics.",
          "Nurturing each other's wellness and physical health serves to deepen your sacred marital bond.",
          "Creating a joyous, clutter-free home atmosphere naturally boosts the immune and mental health of both."
        ];
      }

      let direction = [...directionDefault];
      let career = [...careerDefault];
      let love = [...loveDefault];
      let health = [...healthDefault];

      if (text) {
        const paragraphs = text.split('\n').map(p => p.trim()).filter(p => p.length > 30);
        
        const extractBulletsForKeywords = (keywords: string[], defaults: string[]): string[] => {
          const matchedParas = paragraphs.filter(p => keywords.some(k => p.toLowerCase().includes(k)));
          if (matchedParas.length === 0) return defaults;
          
          let sentences: string[] = [];
          matchedParas.forEach(p => {
            let clean = p.replace(/[#*`>]/g, '').trim();
            const rawSentences = clean.split(/[.।?!]/).map(s => s.trim()).filter(s => s.length > 20);
            
            rawSentences.forEach(s => {
              const lower = s.toLowerCase();
              const JargonWords = [
                'saturn', 'mars', 'jupiter', 'mercury', 'venus', 'rahu', 'ketu', 'sun', 'moon',
                'shani', 'mangal', 'guru', 'budh', 'shukra', 'surya', 'chandra',
                'dasha', 'bhukti', 'transit', 'conjunction', 'combust', 'exalted', 'debilitated',
                'retrograde', 'house', 'lagna', 'ascendant', 'nakshatra', 'rashi', 'sign',
                'astrology', 'astrological', 'kundli', 'milan', 'dosha', 'gun milan', 'guna', 'ashtakoota'
              ];
              // Keep it if it has low jargon count
              const jargonCount = JargonWords.filter(j => lower.includes(j)).length;
              if (jargonCount <= 1) {
                let cleaned = s.replace(/^[\s\-\*•\d\.\)]+/, '').trim();
                if (cleaned.length > 25 && cleaned.length < 150) {
                  sentences.push(cleaned);
                }
              }
            });
          });

          sentences = [...new Set(sentences)];
          if (sentences.length >= 2) {
            return sentences.slice(0, 3).map(s => s.endsWith('.') || s.endsWith('।') ? s : s + (isHi ? '।' : '.'));
          }
          return defaults;
        };

        const careerKeywords = isHi ? ['करियर', 'काम', 'नौकरी', 'व्यवसाय', 'धन', 'आर्थिक', 'सफलता'] : ['career', 'job', 'work', 'business', 'money', 'finance', 'professional', 'prosperity'];
        const loveKeywords = isHi ? ['रिश्ते', 'प्रेम', 'विवाह', 'संबंध', 'पारिवारिक', 'साथी', 'सामंजस्य'] : ['relationship', 'love', 'marriage', 'partner', 'family', 'bond', 'harmony', 'compatibility'];
        const healthKeywords = isHi ? ['स्वास्थ्य', 'शरीर', 'योग', 'मानसिक', 'ऊर्जा', 'बीमारी', 'तंदुरुस्ती'] : ['health', 'body', 'physical', 'mental', 'vitality', 'wellness', 'energy', 'well-being'];
        const generalKeywords = isHi ? ['दिशा', 'जीवन', 'विकास', 'परिवर्तन', 'लक्ष्य'] : ['life', 'path', 'direction', 'growth', 'journey', 'destiny'];

        direction = extractBulletsForKeywords(generalKeywords, directionDefault);
        career = extractBulletsForKeywords(careerKeywords, careerDefault);
        love = extractBulletsForKeywords(loveKeywords, loveDefault);
        health = extractBulletsForKeywords(healthKeywords, healthDefault);
      }

      return { direction, career, love, health };
    };

    const summary = getNonTechnicalSummary(reportText, data.name, isHindi, isMatchPlan);

    let htmlBody = "";
    if (isMatchPlan) {
      htmlBody = `
        <div class="first-page">
          <div class="title" style="margin-top: 10px;">${cleanTitle}</div>
          <div class="title-rule"></div>
          <div class="greeting">${greetingText} ${data.name} & ${data.partnerName || 'Partner'},</div>
          <div class="basic-details">
            <div class="detail-row"><span class="detail-label">${isHindi ? 'आप' : 'You'}</span> <span class="detail-value">${data.name || valNotProvided}</span></div>
            <div class="detail-row"><span class="detail-label">${isHindi ? 'साथी' : 'Partner'}</span> <span class="detail-value">${data.partnerName || valNotProvided}</span></div>
            <div class="detail-row"><span class="detail-label">${isHindi ? 'आपकी जन्म तिथि' : 'Your DOB'}</span> <span class="detail-value">${data.dob || valNotProvided}</span></div>
            <div class="detail-row"><span class="detail-label">${isHindi ? 'साथी की जन्म तिथि' : 'Partner DOB'}</span> <span class="detail-value">${data.partnerDob || valNotProvided}</span></div>
            <div class="detail-row" style="grid-column: span 2;"><span class="detail-label">${labelType}</span> <span class="detail-value">${valPlan}</span></div>
          </div>
          
          <div class="astro-summary-box">
            <div class="astro-summary-title">${isHindi ? 'संबंध अनुकूलता सारांश (Non-Technical Summary)' : 'Relationship Compatibility Summary'}</div>
            <ul class="astro-summary-list">
              <li>
                <div class="summary-section-title">🌟 ${isHindi ? 'साझा जीवन पथ एवं ऊर्जा' : 'Shared Path & Union'}</div>
                <ul class="summary-bullets">
                  ${summary.direction.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
              <li>
                <div class="summary-section-title">💼 ${isHindi ? 'साझे मूल्य और लक्ष्य' : 'Shared Values & Partnership'}</div>
                <ul class="summary-bullets">
                  ${summary.career.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
              <li>
                <div class="summary-section-title">🌱 ${isHindi ? 'भावात्मक और व्यक्तिगत सामंजस्य' : 'Emotional & Personal Harmony'}</div>
                <ul class="summary-bullets">
                  ${summary.love.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
              <li>
                <div class="summary-section-title">🔋 ${isHindi ? 'भविष्य की ऊर्जा और स्वास्थ्य' : 'Future Vitality & Wellness'}</div>
                <ul class="summary-bullets">
                  ${summary.health.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
            </ul>
          </div>
          
          <div class="summary-footer">
            <p>${isHindi ? '* विस्तृत मिलान विश्लेषण एवं सुधारात्मक उपाय अगले पृष्ठ से प्रारंभ हैं।' : '* Detailed compatibility analysis and custom astro-remedies begin on the next page.'}</p>
          </div>
        </div>
        <div style="page-break-before: always;"></div>
      `;
    } else {
      htmlBody = `
        <div class="first-page">
          <div class="title" style="margin-top: 10px;">${cleanTitle}</div>
          <div class="title-rule"></div>
          <div class="greeting">${greetingText} ${data.name},</div>
          <div class="basic-details">
            <div class="detail-row"><span class="detail-label">${labelName}</span> <span class="detail-value">${data.name || valNotProvided}</span></div>
            <div class="detail-row"><span class="detail-label">${labelDob}</span> <span class="detail-value">${data.dob || valNotProvided}</span></div>
            <div class="detail-row"><span class="detail-label">${labelTob}</span> <span class="detail-value">${data.tob || valNotProvided}</span></div>
            <div class="detail-row"><span class="detail-label">${labelPob}</span> <span class="detail-value">${data.birthPlace || valNotProvided}</span></div>
            <div class="detail-row" style="grid-column: span 2;"><span class="detail-label">${labelType}</span> <span class="detail-value">${valPlan}</span></div>
          </div>
          
          <div class="astro-summary-box">
            <div class="astro-summary-title">${isHindi ? 'जीवन सारांश एवं मार्गदर्शन (Non-Technical Life Guide)' : 'Personal Life Path & Core Essence Summary'}</div>
            <ul class="astro-summary-list">
              <li>
                <div class="summary-section-title">🌟 ${isHindi ? 'जीवन की दिशा और ऊर्जा' : 'Life Direction & Path'}</div>
                <ul class="summary-bullets">
                  ${summary.direction.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
              <li>
                <div class="summary-section-title">💼 ${isHindi ? 'करियर, धन और समृद्धि' : 'Career, Wealth & Growth'}</div>
                <ul class="summary-bullets">
                  ${summary.career.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
              <li>
                <div class="summary-section-title">🌱 ${isHindi ? 'रिश्ते और सामाजिक समन्वय' : 'Relationships & Personal Harmony'}</div>
                <ul class="summary-bullets">
                  ${summary.love.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
              <li>
                <div class="summary-section-title">🔋 ${isHindi ? 'स्वास्थ्य और मानसिक ऊर्जा' : 'Vitality & Well-Being'}</div>
                <ul class="summary-bullets">
                  ${summary.health.map((b: string) => `<li>${b}</li>`).join('')}
                </ul>
              </li>
            </ul>
          </div>
          
          <div class="summary-footer">
            <p>${isHindi ? '* विस्तृत ग्रह विश्लेषण, जीवन प्रभाव, करियर, स्वास्थ्य, एवं महादशा भविष्यफल अगले पृष्ठ से प्रारंभ है।' : '* Detailed astrological analysis, lifestyle impacts, career, relationships, and remedies begin on the next page.'}</p>
          </div>
        </div>
        <div style="page-break-before: always;"></div>
      `;
    }

    sections.forEach((section: string) => {
      const lines = section.trim().split('\n');
      const title = lines[0].replace(/[#*]/g, '').trim();
      const bodyLines = lines.slice(1).map(l => l.replace(/[#*]/g, '').trim()).filter(l => l.length > 0);
      
      const filteredBodyLines = bodyLines.filter(l => {
        const lower = l.toLowerCase();
        const trimmed = l.trim();
        if (/^-{2,}$/.test(trimmed)) return false;
        if (/^name\s*:/i.test(trimmed) && trimmed.toLowerCase().includes((data.name || '').toLowerCase())) return false;
        return !lower.startsWith('client name:') &&
               !lower.startsWith('prepared for:') &&
               !lower.startsWith('birth details:') &&
               !lower.startsWith('date of birth:') &&
               !lower.startsWith('time of birth:') &&
               !lower.startsWith('place of birth:') &&
               !lower.startsWith('report type:') &&
               !lower.includes('peace & happiness') &&
               !lower.includes('astrokundli') &&
               !lower.includes('शांति एवं प्रसन्नता') &&
               !l.toUpperCase().includes(cleanTitle.toUpperCase());
      });

      const isRepeatedTitle = title.toUpperCase().includes(cleanTitle.toUpperCase()) || cleanTitle.toUpperCase().includes(title.toUpperCase());
      const finalTitle = isRepeatedTitle ? '' : title;

      if (!finalTitle && filteredBodyLines.length === 0) return;

      if (finalTitle) {
        htmlBody += `<div class="section-title">${finalTitle}</div><div class="section-divider"></div>`;
      }
      if (filteredBodyLines.length > 0) {
        htmlBody += `<div class="content">${filteredBodyLines.map(l => `<p>${l}</p>`).join('')}</div>`;
      }
    });

    htmlBody += `
      <div class="closing">
        <p>${textClosing}<br><strong>AstroKundli AI</strong></p>
      </div>
    `;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Devanagari:wght@300;400;500;600;700&display=swap');

          *, *::before, *::after { box-sizing: border-box; }

          html, body {
            background-color: #ffffff !important;
            color: #0f172a;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          body {
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif;
            line-height: 1.6;
            font-size: 16px;
            padding: 24px 28px;
            margin: 0;
          }

          body::before {
            content: '';
            position: fixed;
            top: 0; left: 10px; right: 10px; bottom: 10px;
            border: 2px solid;
            border-image: linear-gradient(135deg, #d97706, #6d28d9) 1;
            border-top: none;
            pointer-events: none;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            z-index: 9999;
          }

          .title {
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            color: #6d28d9;
            font-size: 26px;
            font-weight: 700;
            margin-top: 8px;
            margin-bottom: 6px;
            text-transform: uppercase;
            letter-spacing: 1px;
            line-height: 1.35;
          }

          .title-rule {
            height: 1.5px;
            background: linear-gradient(to right, #d97706, #6d28d9, transparent);
            margin-bottom: 20px;
            width: 60%;
          }

          .greeting {
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            margin-bottom: 22px;
            font-size: 18px;
            font-weight: 500;
            color: #1e293b;
            letter-spacing: 0.3px;
          }

          .basic-details, .astro-summary-box {
            border: 1.5px solid #8b5cf6;
            background: #faf8fe !important;
            padding: 18px 22px;
            margin-bottom: 28px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(139, 92, 246, 0.05);
            page-break-inside: avoid;
          }

          .basic-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 14px 28px;
          }

          .astro-summary-box {
            border: 1.5px solid #d97706;
            background: #fefbf1 !important;
            display: flex;
            flex-direction: column;
            gap: 12px;
            box-shadow: 0 4px 12px rgba(217, 119, 6, 0.05);
          }

          .astro-summary-title {
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            font-weight: 700;
            color: #b45309;
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 1px;
            border-bottom: 1px solid rgba(217, 119, 6, 0.2);
            padding-bottom: 6px;
          }

          .astro-summary-list {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .summary-section-title {
            font-size: 14.5px;
            font-weight: 700;
            color: #b45309;
            margin-bottom: 2px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .summary-bullets {
            list-style-type: none;
            padding-left: 14px;
            margin: 4px 0 0 0;
            display: flex;
            flex-direction: column;
            gap: 4px;
          }

          .summary-bullets li {
            position: relative;
            font-size: 15px;
            color: #334155;
            line-height: 1.5;
          }

          .summary-bullets li::before {
            content: "•";
            position: absolute;
            left: -12px;
            color: #d97706;
            font-weight: bold;
          }

          .summary-footer {
            margin-top: 20px;
            font-style: italic;
            font-size: 13px;
            color: #475569;
          }

          .detail-row { display: flex; flex-direction: column; }

          .detail-label {
            font-size: 11px;
            color: #6d28d9;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            margin-bottom: 1px;
          }

          .detail-value {
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            font-weight: 600;
            font-size: 15px;
            color: #0f172a;
          }

          .section-title {
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            font-weight: 700;
            font-size: 18.5px;
            color: #6d28d9;
            margin-top: 32px;
            margin-bottom: 4px;
            page-break-after: avoid;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .section-divider {
            height: 1px;
            background: linear-gradient(to right, #d97706, #6d28d9, transparent);
            margin-bottom: 14px;
            width: 100%;
          }

          .content p {
            margin-bottom: 13px;
            color: #1e293b;
            text-align: justify;
            orphans: 3;
            widows: 3;
          }

          .content { page-break-inside: avoid; }

          .closing {
            margin-top: 44px;
            font-family: 'Inter', 'Noto Sans Devanagari', -apple-system, sans-serif;
            font-size: 17px;
            page-break-inside: avoid;
            border-top: 1.5px solid #8b5cf6;
            padding-top: 18px;
            color: #1e293b;
          }

          .closing strong {
            font-style: normal;
            font-weight: 700;
            color: #6d28d9;
            letter-spacing: 0.5px;
          }
        </style>
      </head>
      <body>
        ${htmlBody}
      </body>
      </html>
    `;

    const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

    const pdfBuffer = await renderHtmlToPdfBuffer(htmlContent, {
      margin: { top: '80px', bottom: '52px', left: '44px', right: '44px' },
      displayHeaderFooter: true,
      headerTemplate: `
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          #header, #footer { padding: 0 !important; margin: 0 !important; }
        </style>
        <div style="
          width: 100%;
          padding: 0 44px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 100%;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          position: relative;
          background: #ffffff;
        ">
          <div style="display:flex; align-items:center; gap:8px; font-family:'Times New Roman',serif; font-weight:bold; font-size:13px; color:#1e293b; letter-spacing:1.5px;">
            <div style="position:relative; width:15px; height:15px; flex-shrink:0;">
              <div style="position:absolute; inset:0; border:2px solid #8b5cf6; border-radius:50%;"></div>
              <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:6px; height:6px; background:#d97706; border-radius:50%;"></div>
            </div>
            ASTROKUNDLIAI
          </div>
          <div style="font-family:sans-serif; font-weight:600; letter-spacing:1px; color:#b45309; font-size:9px;">
            ${dateStr}
          </div>
          <div style="position:absolute; left:10px; right:10px; bottom:0; height:2px; background:linear-gradient(to right, #d97706, #6d28d9); -webkit-print-color-adjust:exact; print-color-adjust:exact;"></div>
        </div>
      `,
      footerTemplate: `
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          #header, #footer { padding: 0 !important; margin: 0 !important; }
        </style>
        <div style="
          width: 100%;
          padding: 0 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          font-size: 9.5px;
          color: #475569;
          font-family: sans-serif;
          letter-spacing: 0.5px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          background: #ffffff;
        ">
          Page <span class="pageNumber" style="margin:0 3px;"></span> of <span class="totalPages" style="margin:0 3px;"></span> &nbsp;·&nbsp; AstroKundli - Peek Into Your Destiny
        </div>
      `
    });

    return pdfBuffer.toString('base64');
  }

  // 1. REGENERATE FROM SCRATCH (Saves to DB, returns base64 PDF, no automatic email sent, no refund on error!)
  apiRouter.post("/admin/regenerate-scratch", requireAdminAuth, async (req, res) => {
    try {
      const { orderId } = req.body;
      if (!orderId) return res.status(400).json({ error: "Order ID required" });

      const reportRef = doc(db, 'reports', orderId);
      const snap = await getDoc(reportRef);
      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      const data = snap.data();
      console.log(`[ADMIN-REGENERATE-SCRATCH] Starting manual regeneration for: ${orderId}`);
      
      // Update status to processing
      await updateDoc(reportRef, { status: 'processing', updatedAt: serverTimestamp() });

      const genAI = getGemini();
      if (!genAI) throw new Error("GEMINI_API_KEY missing");

      // Authoritative Deterministic Vedic Astrology Calculation
      let astroData: any = null;
      try {
        const factSheet = calculateAstrologyFactSheet(data);
        astroData = convertFactSheetToLegacyAstroData(factSheet);
        console.info(`[ADMIN-REGENERATE-SCRATCH-ASTRO] Deterministic calculation complete for: ${data.name || 'Seeker'}`);
      } catch (err: any) {
        console.error(`[ADMIN-REGENERATE-SCRATCH-ASTRO-ERR] Calculation failed:`, err);
        await updateDoc(reportRef, { status: 'failed', errorMessage: `Astrology calculation failed: ${err.message}`, updatedAt: serverTimestamp() });
        return res.status(400).json({ error: `Astrology calculation failed: ${err.message}` });
      }

      // Gemini Text Generation
      const modelToUse = (data.plan || "").toLowerCase().includes('yearly') ? "gemini-2.5-pro" : "gemini-2.5-flash";

      const isHindi = ['hi', 'hindi'].includes((data.lang || '').toLowerCase());
      const currentDateRaw = new Date();
      const currentYear = currentDateRaw.getFullYear(); 
      const currentDateStr = currentDateRaw.toLocaleDateString('en-GB');
      
      let basePrompt = "";
      const planLower = (data.plan || "").toLowerCase();
      const typeLower = (data.type || "").toLowerCase();
      const planIdLower = (data.planId || "").toLowerCase();
      const isMatchPlan = planLower.includes("compatibility") || planLower.includes("match");
      const isYearlyPlan = !isMatchPlan && (
        planLower.includes('yearly') ||
        planLower.includes('forecast') ||
        planLower.includes('annual') ||
        planLower.includes('2026') ||
        planLower.includes('499') ||
        planLower.includes('फोरकास्ट') ||
        planLower.includes('वार्षिक') ||
        typeLower.includes('yearly') ||
        typeLower.includes('forecast') ||
        planIdLower === 'yearly'
      );
      
      if (isMatchPlan) {
        const partnerA = data.name || data.seekerName || 'Partner A';
        const partnerB = data.partnerName || 'Partner B';
        const dobA = data.dob || 'Not Provided';
        const tobA = data.tob || 'Not Provided';
        const pobA = data.birthPlace || data.pob || 'Specified Location';

        const dobB = data.partnerDob || dobA;
        const tobB = data.partnerTob || tobA;
        const pobB = data.partnerBirthPlace || data.partnerPob || pobA;

        basePrompt = `
          ACT AS A SENIOR VEDIC RELATIONSHIP ASTROLOGER WITH 30+ YEARS OF PRACTICAL CONSULTING EXPERIENCE.
          CURRENT DATE: ${currentDateStr} (Compatibility Analysis for ${currentYear})
          PARTNER 1 (Partner A): ${partnerA} (Birth details: ${dobA} ${tobA} at ${pobA})
          PARTNER 2 (Partner B): ${partnerB} (Birth details: ${dobB} ${tobB} at ${pobB})
          REPORT TYPE: ${data.plan || 'Compatibility Analysis'}
          TARGET LANGUAGE: ${data.lang || 'en'}
          ${buildSpecificityRules(`${data.name || 'Partner A'} and ${data.partnerName || 'Partner B'}`)}
          ${buildSummaryMarkerRules(true)}

          CONSULTANT VOICE & TONE GUIDELINES:
          1. TONE & PERSONA: Speak in the calm, measured, objective, and deeply empathetic voice of a master Vedic astrologer with decades of experience counseling couples. Your goal is to guide, empower, and provide clarity — not to impress, exaggerate, sell, or generate hype. Avoid fear-mongering, alarmist language, or superficial cheerleading.
          2. NUANCED & MEASURED PREDICTIONS (REDUCE ABSOLUTE CERTAINTY):
             - Never present astrology as absolute, unalterable destiny or deterministic certainty.
             - ABSOLUTELY AVOID PHRASES LIKE: "You will...", "This guarantees...", "Perfect match", "Phenomenal compatibility", "Flawless alignment", "Powerhouse couple", "Always", "Never".
             - INSTEAD PREFER MEASURED CONSULTANT PHRASING: "indicates", "suggests", "often creates", "has the potential to", "may experience friction when", "tends to foster", "is likely to", "shows a natural inclination toward".
          3. BALANCED & HONEST ANALYSIS:
             - Every genuine relationship contains both supportive dynamics AND practical growth opportunities/challenges. Avoid reports where every section is overwhelmingly positive or celebratory.
             - In each section, naturally weave together both supportive elements and realistic areas for patience or adjustment. (e.g., instead of "You communicate exceptionally well", write "Communication is generally open and respectful, although both partners may occasionally hold firmly to their viewpoints before reaching common ground.")
          4. AVOID REPETITIVE PRAISE & ASTROLOGICAL BUZZWORDS:
             - Eliminate overuse of superlative praise: "excellent", "exceptional", "phenomenal", "perfect", "outstanding", "remarkable", "incredible", "beautiful", "powerful".
             - Eliminate superficial pseudo-astrological buzzwords: "cosmic energy", "divine timing", "universe", "soulmate", "destiny", "written in the stars", "perfect union".
             - Translate planetary positions into observable real-world relationship tendencies: emotional coping habits, communication rhythms, decision styles, conflict behavior, shared priorities, and family dynamics.
          5. TRADITIONAL MEETS MODERN TRANSLATION:
             - In "traditionalMeetsModern" and throughout, explain specifically HOW classical Vedic compatibility principles (Astakoota Gun Milan score, Moon sign alignments, Nakshatra lord relationships, and Mars/Manglik balances) translate into modern relationship behavior. Connect astrology to practical themes like mutual trust, emotional security, financial mindset, family boundaries, intimacy, and shared decision-making.
          6. DEEP CAUSAL PERSONALIZATION:
             - Avoid generic boilerplate relationship advice (e.g., avoid plain "Have weekly date nights").
             - Every insight and recommendation MUST explain WHY based on the astrological dynamic between ${partnerA} and ${partnerB} (e.g., "Because one partner naturally expresses affection through dependable actions while the other feels valued through verbal appreciation, setting aside dedicated quiet time for verbal expression strengthens emotional security.")
          7. VARIED WRITING STYLE:
             - Vary sentence structures, opening observations, and analytical angles across different sections so the report feels organically written by a human consultant.
          8. TIMELINE & CALENDAR REALISM:
             - "timelineMilestones": Use natural, tailored milestone titles suited to their chart dynamic (e.g., "Relationship Foundation", "Current Chapter", "Growth Window", "Adjustment Phase", "Shared Opportunity", "Future Evolution").
             - "calendarMonths": MUST CONTAIN EXACTLY 12 OBJECTS (Month 1 through Month 12). Base each month's guidance on realistic astrological transits and tendencies — explaining why that month is favorable or sensitive, what to emphasize, and what sensitive reactions to avoid.
          9. PRACTICAL ACTION PLAN:
             - Provide specific, personalized, practical relationship practices directly derived from the compatibility analysis.

          CRITICAL TECHNICAL REQUIREMENTS:
          - OUTPUT EXCLUSIVELY A VALID JSON OBJECT (wrapped in \`\`\`json ... \`\`\` or raw JSON).
          - DO NOT ALTER, RENAME, ADD, OR REMOVE ANY KEYS FROM THE JSON SCHEMA.
          - IF TARGET LANGUAGE IS HINDI ('hi'), WRITE ALL TEXT CONTENT IN DEEPLY THOUGHTFUL, NATURAL, ELEGANT HINDI (देवनागरी).

          JSON SCHEMA:
          {
            "gunMilanScore": "<the exact Gun Milan total from the fact sheet>",
            "gunRating": "Strong Astakoota Synergy",
            "gunMilanDesc": "2-sentence nuanced description of Astakoota Gun Milan synergy.",
            "manglikStatus": "Balanced Mars Energy",
            "manglikIndication": "Harmonious Energy Balance",
            "manglikDesc": "2-sentence balanced explanation of Manglik alignment and neutralization.",
            "traditionalMeetsModern": "Paragraph explaining how classical Vedic principles synthesize into modern relationship dynamics.",
            "overallTitle": "Profound Emotional Harmony & Grounded Partnership",
            "overallDesc": "Personalized 2-3 sentence overview of astrological synergy and practical potential.",
            "scorecards": [
              { "dimension": "Emotional Compatibility", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
              { "dimension": "Communication & Intellect", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
              { "dimension": "Long-term Value Alignment", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
              { "dimension": "Intimacy & Physical Synergy", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." },
              { "dimension": "Spiritual & Karmic Harmony", "score": "<integer 0-100 from these two charts; use the full range, do not default to the 80s>", "interpretation": "1-2 sentence realistic interpretation strictly matching the score." }
            ],
            "relationshipPillars": [
              {
                "title": "1. Emotional Safety & Vulnerability",
                "items": [
                  { "label": "Natural Interaction", "value": "Specific description of emotional interaction patterns" },
                  { "label": "Biggest Strength", "value": "Core supportive emotional habit" },
                  { "label": "Biggest Challenge", "value": "Key sensitivity or growth area" }
                ]
              }
            ],
            "complementarySections": [
              { "title": "${partnerA} Brings", "type": "bullets", "items": ["Point 1", "Point 2", "Point 3", "Point 4"] },
              { "title": "${partnerB} Brings", "type": "bullets", "items": ["Point 1", "Point 2", "Point 3", "Point 4"] },
              { "title": "Shared Synergy", "type": "paragraph", "text": "Balanced synergy paragraph" },
              { "title": "Growth Opportunities", "type": "paragraph", "text": "Thoughtful growth opportunities paragraph" }
            ],
            "conflictAnalysis": {
              "howDisagreementsBegin": "Causal description of root conflict triggers",
              "partnerAReaction": "Partner A stress response pattern",
              "partnerBReaction": "Partner B stress response pattern",
              "whatEscalates": "Specific behaviors that heighten friction",
              "whatResolvesFastest": "Most effective grounding and de-escalation practice",
              "communicationSuggestions": ["Actionable suggestion 1", "Actionable suggestion 2", "Actionable suggestion 3"]
            },
            "timelineMilestones": [
              { "title": "1. Relationship Foundation Phase", "description": "Analysis of foundation dynamic" },
              { "title": "2. Current Chapter Dynamics", "description": "Current relationship phase and transit analysis" },
              { "title": "3. Growth & Adjustment Window (3–6 Months)", "description": "Upcoming opportunities and sensitivities" },
              { "title": "4. Future Evolution Window (6–12 Months)", "description": "Longer term partnership development" }
            ],
            "strengths": [{ "title": "Mutual Respect & Autonomy", "desc": "Detailed explanation" }],
            "growthAreas": [{ "title": "Navigating Expressive Differences", "desc": "Detailed explanation" }],
            "blindSpots": [{ "spot": "1. Unspoken Expectations", "impact": "Impact on harmony", "growth": "Constructive practice" }],
            "calendarMonths": [
              { "monthLabel": "Month 1", "focus": "Establishing Emotional Cadence", "rating": "High Synergy", "note": "Monthly guidance" },
              { "monthLabel": "Month 2", "focus": "Verbal Clarity & Planning", "rating": "Favorable Period", "note": "Monthly guidance" },
              { "monthLabel": "Month 3", "focus": "Financial & Household Teamwork", "rating": "High Synergy", "note": "Monthly guidance" },
              { "monthLabel": "Month 4", "focus": "Joint Ventures & Shared Goals", "rating": "Growth Window", "note": "Monthly guidance" },
              { "monthLabel": "Month 5", "focus": "Patience & Deep Listening", "rating": "Patience Needed", "note": "Monthly guidance" },
              { "monthLabel": "Month 6", "focus": "Intimacy & Emotional Renewal", "rating": "High Synergy", "note": "Monthly guidance" },
              { "monthLabel": "Month 7", "focus": "Aligning Long-Term Visions", "rating": "Favorable Period", "note": "Monthly guidance" },
              { "monthLabel": "Month 8", "focus": "Harmonizing External Stresses", "rating": "High Synergy", "note": "Monthly guidance" },
              { "monthLabel": "Month 9", "focus": "Domestic Comfort & Stability", "rating": "Favorable Period", "note": "Monthly guidance" },
              { "monthLabel": "Month 10", "focus": "Career Support & Mutual Backing", "rating": "Growth Window", "note": "Monthly guidance" },
              { "monthLabel": "Month 11", "focus": "Shared Values & Reflection", "rating": "High Synergy", "note": "Monthly guidance" },
              { "monthLabel": "Month 12", "focus": "Annual Renewal & Celebration", "rating": "High Synergy", "note": "Monthly guidance" }
            ],
            "actionPlan": {
              "next30Days": ["Action 1", "Action 2"],
              "next90Days": ["Action 1", "Action 2"],
              "next12Months": ["Action 1", "Action 2"]
            }
          }
        `;
      } else {
        basePrompt = buildUnifiedReportPrompt(data, astroData, currentDateStr, currentYear);
      }

      const isRelReport1 = (data.plan || "").toLowerCase().includes("marriage") || (data.plan || "").toLowerCase().includes("relationship") || data.planId === "marriage";

      const aiNoHumanAstrologerClaimInstruction = `
CRITICAL FORMATTING INSTRUCTIONS:
- You must write the report as an objective, calculated AI analysis (AstroKundli AI).
- DO NOT output any cover page headers, report titles, client names, birth details, or metadata headers at the beginning of the text (e.g. DO NOT write "ASTROKUNDLI AI:", "Prepared for:", "Birth Details:", "Analytical Framework:"). The cover page and customer details are rendered automatically by our PDF engine. Begin immediately with the core astrological analysis paragraphs.
- DO NOT use claims of being a human senior or individual astrologer (e.g. NEVER write "As a Senior Vedic Astrologer, I have analyzed..."). Write from an analytical perspective, for example: "Your birth chart has been analyzed..." or "The planetary alignments indicate...".
- At the end of the report, use the signature "Peace & Happiness, AstroKundli AI" (or "शांति एवं प्रसन्नता, एस्ट्रोकुंडली एआई" if in Hindi). DO NOT use "Senior Vedic Astrologer" or human name signatures.
${isRelReport1 ? buildRelationshipPromptInstructions(data.relationshipStatus, isHindi) : ''}
\n\n`;

      const languageInstruction = isHindi
        ? `महत्वपूर्ण भाषा निर्देश: यह संपूर्ण रिपोर्ट सहज, आत्मीय और बोलचाल की स्वाभाविक हिंदी (देवनागरी लिपि) में लिखें। अत्यधिक कठिन, अकादमिक या क्लिष्ट संस्कृतनिष्ठ शब्दों से बचें। वाक्य छोटे, स्पष्ट और समझने में आसान होने चाहिए। सामान्य बोलचाल के व्यावहारिक शब्द (जैसे: करियर, सेविंग्स, बजट, प्लानिंग, टीम, पार्टनर, रिश्ते, सपोर्ट, गोल) का प्रयोग पूरी तरह स्वाभाविक और स्वागत योग्य है। लहजा किसी अनुभवी, आत्मीय शुभचिंतक की तरह हो जो पाठक को सीधे उनके जीवन की बातें समझा रहा हो।\n\n`
        : '';
      const finalPrompt = aiNoHumanAstrologerClaimInstruction + languageInstruction + basePrompt;

      const reportText = await generateContentWithFallback(genAI, modelToUse, finalPrompt);
      if (!reportText) throw new Error("Empty report generated");

      if (astroData) {
        data.astroData = astroData;
      }

      // Immediate Intermediate Save to Firestore (Guarantees text and astroData are persisted even if PDF fails)
      await updateDoc(reportRef, {
        reportText,
        astroData: astroData || null,
        status: 'completed',
        updatedAt: serverTimestamp()
      });
      console.log(`[ADMIN-REGENERATE-SCRATCH] Successfully saved reportText and astroData to DB for ${orderId}`);

      // Decoupled PDF Generation
      let pdfBase64 = "";
      try {
        pdfBase64 = await renderPdfWithPuppeteer(data, reportText, isHindi);
      } catch (pdfErr: any) {
        console.warn("[ADMIN-REGENERATE-SCRATCH-PDF-WARN] PDF render warning:", pdfErr.message);
      }

      res.json({ success: true, reportText, pdfBase64 });
    } catch (error: any) {
      console.error("[ADMIN-REGENERATE-SCRATCH-ERR]", error);
      // Mark as failed in DB on error but DO NOT trigger refund
      try {
        await updateDoc(doc(db, 'reports', req.body.orderId), { status: 'failed', updatedAt: serverTimestamp() });
      } catch (dbErr) {
        console.error("Marking fail status also failed:", dbErr);
      }
      res.status(500).json({ error: error.message });
    }
  });

  // 2. GENERATE PDF FROM EXISTING DATA (Retrieves reportText from Firebase, renders PDF with Puppeteer, no refund!)
  apiRouter.post("/admin/generate-pdf", requireAdminAuth, async (req, res) => {
    try {
      const { orderId } = req.body;
      if (!orderId) return res.status(400).json({ error: "Order ID required" });

      const reportRef = doc(db, 'reports', orderId);
      const snap = await getDoc(reportRef);
      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      const data = snap.data();
      if (!data.reportText) {
        return res.status(400).json({ error: "No existing report text found in the database. Please regenerate from scratch first." });
      }

      console.log(`[ADMIN-GENERATE-PDF] Rendering PDF from existing data for: ${orderId}`);
      const isHindi = ['hi', 'hindi'].includes((data.lang || '').toLowerCase());
      
      const pdfBase64 = await renderPdfWithPuppeteer(data, data.reportText, isHindi);

      res.json({ success: true, pdfBase64 });
    } catch (error: any) {
      console.error("[ADMIN-GENERATE-PDF-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  // 3. SEND EMAIL (Accepts uploaded file base64 and filename, emails attachment directly, no refund on error!)
  apiRouter.post("/admin/send-email", requireAdminAuth, async (req, res) => {
    try {
      const { orderId, fileBase64, filename, customMessage } = req.body;
      if (!orderId) return res.status(400).json({ error: "Order ID required" });
      if (!fileBase64 || !filename) return res.status(400).json({ error: "Uploaded report file is required" });

      const reportRef = doc(db, 'reports', orderId);
      const snap = await getDoc(reportRef);
      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      const data = snap.data();
      if (!data.email) {
        return res.status(400).json({ error: "Customer has no email address associated with this order" });
      }

      const resend = getResend();
      if (!resend) throw new Error("Resend email service is not configured on this server.");

      console.log(`[ADMIN-SEND-EMAIL] Sending manually uploaded file ${filename} to ${data.email} for order: ${orderId}`);

      const isHindi = ['hi', 'hindi'].includes((data.lang || '').toLowerCase());
      const reportName = getReportTitleName(data.plan, isHindi);
      const emailSubject = getTransactionalEmailSubject(data.plan, data.name, isHindi);
      const emailHtml = buildTransactionalReportEmailHtml({
        customerName: data.name,
        orderId: orderId,
        reportName,
        customMessage,
        isHindi
      });

      await resend.emails.send({
        from: "AstroKundli AI <reports@astrokundliai.com>",
        to: [data.email],
        subject: emailSubject,
        html: emailHtml,
        attachments: [
          {
            filename: filename,
            content: fileBase64
          }
        ]
      });

      // Update report status to completed in Firebase
      await updateDoc(reportRef, {
        status: 'completed',
        updatedAt: serverTimestamp()
      });

      res.json({ success: true, message: `Report successfully emailed to ${data.email}` });
    } catch (error: any) {
      console.error("[ADMIN-SEND-EMAIL-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  // 4. SEND WHATSAPP (Sends via Meta Cloud API if configured or generates instant WhatsApp Web link)
  apiRouter.post("/admin/send-whatsapp", requireAdminAuth, async (req, res) => {
    try {
      const { orderId, customMessage, fileBase64 } = req.body;
      if (!orderId) return res.status(400).json({ error: "Order ID required" });

      const reportRef = doc(db, 'reports', orderId);
      const snap = await getDoc(reportRef);
      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found" });
      }

      const data = snap.data();
      const targetPhone = data.whatsappPhone || data.phone || '';
      if (!targetPhone) {
        return res.status(400).json({ error: "Customer has no phone number associated with this order" });
      }

      let cleanCC = (data.countryCode || '+91').replace(/\+/g, '');
      let rawPhone = targetPhone.replace(/\D/g, '');
      if (!rawPhone.startsWith(cleanCC) && cleanCC === '91' && rawPhone.length === 10) {
        rawPhone = '91' + rawPhone;
      } else if (!rawPhone.startsWith(cleanCC)) {
        rawPhone = cleanCC + rawPhone;
      }

      const defaultMsg = `Pranam ${data.name}! 🙏\n\nYour AstroKundli Vedic Report (Order ID: ${orderId}) is ready!\n${customMessage ? `\nNote from Admin: "${customMessage}"\n` : ''}\nView or track your report: https://astrokundliai.com/?orderId=${orderId}\n\n⭐ Leave a review: https://astrokundliai.com/?review=true&orderId=${orderId}&name=${encodeURIComponent(data.name || '')}\n\nThank you for choosing AstroKundli AI! ✨`;
      
      const whatsappWebUrl = `https://api.whatsapp.com/send?phone=${rawPhone}&text=${encodeURIComponent(defaultMsg)}`;

      let pdfToSend = fileBase64 || data.pdfBase64;
      if (!pdfToSend && data.reportText) {
        try {
          const isHindi = ['hi', 'hindi'].includes((data.lang || '').toLowerCase());
          pdfToSend = await renderPdfWithPuppeteer(data, data.reportText, isHindi);
        } catch (pdfErr: any) {
          console.error("[ADMIN-WHATSAPP-PDF-GEN-ERR]", pdfErr);
        }
      }

      const waResult = await sendWhatsAppNotification(
        targetPhone,
        data.countryCode || '+91',
        data.name,
        orderId,
        pdfToSend
      );
      const apiDispatched = waResult.success;
      const isUnconfigured = !!waResult.unconfigured;
      const apiError = waResult.metaError || waResult.error;

      await updateDoc(reportRef, {
        whatsappDispatched: true,
        updatedAt: serverTimestamp()
      });

      let statusMsg = '';
      if (apiDispatched) {
        statusMsg = `PDF report & notification sent directly to customer's WhatsApp (+${rawPhone}) via Meta API!`;
      } else if (isUnconfigured) {
        statusMsg = `Meta WhatsApp API token not set in environment variables. Opening WhatsApp Web link for +${rawPhone}...`;
      } else {
        const errDetail = typeof apiError === 'object' ? apiError?.message || JSON.stringify(apiError) : apiError;
        statusMsg = `Meta API Error (${errDetail}). Opening WhatsApp Web link as fallback for +${rawPhone}...`;
      }

      res.json({
        success: true,
        apiDispatched,
        isUnconfigured,
        apiError: typeof apiError === 'object' ? apiError : { message: apiError || 'WhatsApp API Error' },
        whatsappWebUrl,
        targetPhone: rawPhone,
        message: statusMsg
      });
    } catch (error: any) {
      console.error("[ADMIN-SEND-WHATSAPP-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/queue-report", async (req, res) => {
    try {
      console.log(`[QUEUE] Received request for order: ${req.body.orderId}`);
      const { 
        orderId, paymentId, amount, name, email, phone, whatsappPhone, countryCode, deliveryMethod, dob, tob, birthPlace, lang, plan, geoData,
        partnerName, partnerDob, partnerTob, partnerBirthPlace, relationshipStatus, marriageMonthYear, reportIntent, couponCode 
      } = req.body;
      if (!orderId || !name || (!email && !phone && !whatsappPhone)) {
        console.warn("[QUEUE] Validation failed: Missing required fields.");
        return res.status(400).json({ error: "Missing required fields (orderId, name, and email or phone)." });
      }

      console.log(`[QUEUE] Saving metadata to Firestore for: ${orderId}`);
      const reportRef = doc(db, 'reports', orderId);
      
      const existingSnap = await getDoc(reportRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data();
        if (existingData.status === 'processing' || existingData.status === 'completed' || (existingData.reportText && existingData.reportText.length > 200)) {
          console.log(`[QUEUE-LOCK] Order ${orderId} is already in status '${existingData.status}'. Skipping duplicate trigger.`);
          return res.json({ success: true, message: `Report is already ${existingData.status}.` });
        }
      }

      if (activeProcessingReports.has(orderId)) {
        console.log(`[QUEUE-LOCK] Order ${orderId} is currently being processed in memory. Skipping duplicate trigger.`);
        return res.json({ success: true, message: "Report is already processing." });
      }
      
      // ---- Payment integrity: the plan and amount are decided here, not by the browser ----
      const existingOrder: any = existingSnap.exists() ? existingSnap.data() : null;
      const requestedPlanId = resolvePlanId(req.body.planId, plan);
      const planId: PlanId | null = (existingOrder?.planId as PlanId) || resolvePlanId(null, existingOrder?.plan) || requestedPlanId;
      if (!planId) {
        return res.status(400).json({ error: "Unknown report plan." });
      }
      if (existingOrder?.planId && requestedPlanId && requestedPlanId !== existingOrder.planId) {
        console.warn(`[QUEUE] Plan mismatch for ${orderId}: paid for ${existingOrder.planId}, requested ${requestedPlanId}. Using the paid plan.`);
      }
      const trustedForecastYear = Number(existingOrder?.forecastYear) || Number((String(plan || '').match(/\b(20\d{2})\b/) || [])[1]) || getForecastYear();
      let trustedAmount = 0;
      if (PLAN_PRICES_INR[planId] > 0) {
        const minAmount = Number(existingOrder?.expectedAmount) || (await computeServerPrice(planId, existingOrder?.couponCode || couponCode)).amount;
        const check = await confirmPaidOrder(orderId, paymentId || existingOrder?.paymentId, existingOrder, minAmount);
        if (!check.ok) {
          console.warn(`[QUEUE] Payment not confirmed for ${orderId} (${planId}): ${check.reason}`);
          return res.status(402).json({ error: `Payment could not be confirmed for this order. ${check.reason || ''}`.trim() });
        }
        trustedAmount = check.amountInr ?? minAmount;
      }
      const trustedPlanName = (resolvePlanId(null, plan) === planId && plan)
        ? plan
        : (existingOrder?.plan && resolvePlanId(null, existingOrder.plan) === planId ? existingOrder.plan : canonicalPlanName(planId, trustedForecastYear));
      // Everything downstream (routing, worker, refunds) uses the trusted values.
      req.body.plan = trustedPlanName;
      req.body.planId = planId;
      req.body.amount = trustedAmount;
      req.body.forecastYear = trustedForecastYear;
      if (!paymentId && existingOrder?.paymentId) req.body.paymentId = existingOrder.paymentId;

      // Store amount directly in Rupees
      const parsedAmount = trustedAmount;

      const reportData: any = {
        orderId,
        paymentId: req.body.paymentId || null,
        amount: parsedAmount,
        planId,
        name: name || '',
        email: email || 'N/A',
        phone: phone || '',
        whatsappPhone: whatsappPhone || phone || '',
        countryCode: countryCode || '+91',
        deliveryMethod: deliveryMethod || 'both',
        dob: dob || '',
        tob: tob || '',
        birthPlace: birthPlace || '',
        lang: lang || 'English',
        plan: trustedPlanName,
        geoData: geoData || null,
        partnerName: partnerName || null,
        partnerDob: partnerDob || null,
        partnerTob: partnerTob || null,
        partnerBirthPlace: partnerBirthPlace || null,
        relationshipStatus: relationshipStatus || null,
        marriageMonthYear: marriageMonthYear || null,
        reportIntent: reportIntent || null,
        couponCode: existingOrder?.couponCode ?? (couponCode || null),
        // The forecast year shown in the plan name at purchase ("2027 Life Forecast"); the report must match it.
        forecastYear: trustedForecastYear,
        status: req.body.status || 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      try {
        await setDoc(reportRef, reportData, { merge: true });
        console.log(`[QUEUE] Firestore save successful for: ${orderId}`);
      } catch (dbErr: any) {
        console.error(`[QUEUE-DB-ERROR] Failed to save to Firestore for ${orderId}:`, dbErr);
        throw new Error(`Database Error: ${dbErr.message}`);
      }

      // Mark the coupon as redeemed if applicable
      if (couponCode) {
        try {
          const couponRef = doc(db, 'coupons', couponCode.toUpperCase().trim());
          const couponSnap = await getDoc(couponRef);
          if (couponSnap.exists() && !couponSnap.data().used) {
            await updateDoc(couponRef, {
              used: true,
              usedByEmail: email,
              usedAt: serverTimestamp()
            });
            console.log(`[QUEUE] Coupon code ${couponCode} successfully marked as used for ${email}`);
          }
        } catch (couponErr) {
          console.error("[QUEUE-COUPON-USE-ERR]", couponErr);
        }
      }

      // Respond immediately to UI
      res.json({ success: true, message: "Report queued for background generation." });

      // Create Cloud Task for reliable processing
      if (req.body.status !== 'completed') {
        const isTestOrder = orderId.startsWith('TEST-');
        
        try {
          let taskName = null;
          
          if (!isTestOrder) {
            console.log(`[QUEUE] Initiating task creation for: ${orderId}`);
            // Send all birth details to worker
            taskName = await createCloudTask(orderId, { ...req.body });
          } else {
            console.log(`[QUEUE] Test order detected, bypassing Cloud Tasks for: ${orderId}`);
          }

          if (!taskName) {
            // Fallback for local dev, test orders, or missing config
            console.log(`[TASKS] No task created, falling back to local background processing for: ${orderId}`);
            processReportInBackground(orderId, { ...req.body }, true).catch(err => {
              console.error(`[BACKGROUND-FALLBACK] Final failure for ${orderId}:`, err);
            });
          } else {
            console.log(`[TASKS] Task created successfully: ${taskName}`);
          }
        } catch (taskErr: any) {
          if (taskErr.message?.includes('PERMISSION_DENIED')) {
            console.warn(`[TASKS-WARN] IAM Permission Denied for Cloud Tasks. Falling back to local processing for ${orderId}.`);
          } else {
            console.error(`[TASKS-ERROR] Failed to create task for ${orderId}:`, taskErr);
          }
          
          // Fallback
          console.log(`[QUEUE] Falling back to local background processing for: ${orderId}`);
          processReportInBackground(orderId, { ...req.body }, true).catch(err => {
            console.error(`[BACKGROUND-LOCAL] Final failure for ${orderId}:`, err);
          });
        }
      }
    } catch (error: any) {
      console.error(`[QUEUE-CRITICAL] Error in /queue-report for ${req.body.orderId || 'unknown'}:`, error);
      if (!res.headersSent) {
        res.status(500).json({ error: error.message, stack: process.env.NODE_ENV === 'development' ? error.stack : undefined });
      }
    }
  });

  // Dedicated Worker Endpoint for Cloud Tasks
  apiRouter.post("/worker/process-report", async (req, res) => {
    const { reportId, data } = req.body;
    const taskSecret = req.headers['x-task-secret'];
    const expectedSecret = runtimeTaskSecret;
    
    // Cloud Tasks headers for retries
    const retryCount = parseInt(req.headers['x-cloudtasks-taskretrycount'] as string || '0');

    if (taskSecret !== expectedSecret) {
      console.warn("[WORKER] Unauthorized task attempt from:", req.ip);
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!reportId || !data) {
      return res.status(400).json({ error: "Invalid payload" });
    }

    console.log(`[WORKER] Start processing ${reportId} (Attempt ${retryCount + 1})`);
    try {
      // Keep worker connection open so Cloud Run maintains 100% CPU throughout PDF generation and email dispatch
      await processReportInBackground(reportId, data, true);
      console.log(`[WORKER] Successfully processed ${reportId}`);
      return res.status(200).json({ success: true, message: "Report processed successfully" });
    } catch (error: any) {
      console.error(`[WORKER-ERROR] Report failed for ${reportId} (Attempt ${retryCount + 1}):`, error.message);
      if (retryCount >= 2) {
        console.error(`[WORKER-CRITICAL] Retries reached for ${reportId}. Initiating refund flow.`);
        try {
          await handleTaskFailureAndRefund(reportId, data, error.message);
          console.log(`[WORKER] Refund flow completed for ${reportId}`);
        } catch (refundErr: any) {
          console.error(`[WORKER-REFUND-ERROR] Failed to process refund for ${reportId}:`, refundErr);
        }
        // Return 200 so Cloud Tasks acknowledges and stops retry loop once refund has occurred
        return res.status(200).json({ success: false, error: error.message, refunded: true });
      }
      // If retries remain (< 2), return 500 so Cloud Tasks can retry the task
      return res.status(500).json({ error: error.message });
    }
  });

  async function handleTaskFailureAndRefund(reportId: string, data: any, errorMessage: string) {
    const reportRef = doc(db, 'reports', reportId);
    const reportSnap = await getDoc(reportRef);
    const reportData = reportSnap.data();
    
    const paymentId = reportData?.paymentId || data.paymentId;
    const amount = reportData?.amount !== undefined ? reportData.amount : data.amount;
    const email = reportData?.email || data.email;
    const name = reportData?.name || data.name;

    const parsedAmount = typeof amount === 'number' ? amount : (parseFloat(amount) || 0);
    const isFreePlan = parsedAmount === 0 || (paymentId && typeof paymentId === 'string' && paymentId.startsWith('free_'));

    console.log(`[REFUND] Processing for Order: ${reportId}, Payment: ${paymentId}, Database Amount: ${amount}, isFreePlan: ${isFreePlan}`);

    let refundStatus = isFreePlan ? "N/A - Free Plan" : "Not attempted - no payment ID";
    let refundId = null;

    if (!isFreePlan && paymentId && key_id && key_secret) {
      try {
        const razorpay = new Razorpay({ key_id, key_secret });
        // Razorpay expects refund amount in paise. Since we store everything in Rupees, always multiply by 100.
        let refundAmountInPaise = 0;
        if (typeof amount === 'number') {
          refundAmountInPaise = Math.round(amount * 100);
        } else if (typeof amount === 'string') {
          const parsed = parseFloat(amount);
          if (!isNaN(parsed)) {
            refundAmountInPaise = Math.round(parsed * 100);
          }
        }
        
        console.log(`[REFUND] Attempting Razorpay refund of ${refundAmountInPaise} paise for payment ${paymentId}`);
        const refundResponse = await razorpay.payments.refund(paymentId, {
          amount: refundAmountInPaise, // Full refund in paise
          notes: { reason: "Automated refund due to report generation failure", orderId: reportId }
        });
        refundId = refundResponse.id;
        refundStatus = "Refund Successful";
        console.log(`[REFUND] Success for ${reportId}: ${refundId}`);
      } catch (err: any) {
        refundStatus = `Refund Failed: ${err.message}`;
        console.error(`[REFUND] Razorpay Error:`, err);
      }
    }

    // Update Status in DB
    await updateDoc(reportRef, { 
      status: (!isFreePlan && refundStatus.includes('Successful')) ? 'refunded' : 'failed', 
      refundId, 
      refundStatus,
      refundAmount: (!isFreePlan && refundStatus.includes('Successful')) ? parsedAmount : null,
      lastError: errorMessage,
      updatedAt: serverTimestamp() 
    });

    // Send generic professional email to customer notifying the failure (without technical details)
    const resend = getResend();
    if (resend && email) {
      try {
        const isHindi = ['hi', 'hindi'].includes((reportData?.lang || data.lang || '').toLowerCase());
        const emailSubject = isHindi
          ? (isFreePlan 
              ? `⚠️ आपकी कुंडली रिपोर्ट के संबंध में महत्वपूर्ण सूचना - ${name}` 
              : `⚠️ आपके रिफंड और रिपोर्ट के संबंध में महत्वपूर्ण सूचना - ${name}`)
          : (isFreePlan
              ? `⚠️ Important Update regarding your Kundli Report - ${name}`
              : `⚠️ Important Update regarding your Refund & Report - ${name}`);

        const customerHtml = isHindi
          ? `<div style="font-family: serif; padding: 40px; background: #fffaf0; border: 1px solid #f59e0b; border-radius: 16px; color: #1a0f00; max-width: 600px; margin: 0 auto;">
               <h1 style="color: #92400e; font-size: 22px; margin-bottom: 20px;">प्रणाम ${name} 🙏</h1>
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">हम आपको सूचित करने के लिए लिख रहे हैं कि आपकी प्रीमियम वैदिक कुंडली रिपोर्ट (ऑर्डर आईडी: <strong>${reportId}</strong>) तैयार करते समय हमें एक अप्रत्याशित तकनीकी रुकावट का सामना करना पड़ा।</p>
               
               ${isFreePlan ? `
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">इस रुकावट के लिए हम ईमानदारी से क्षमा चाहते हैं। हमारी तकनीकी टीम इस समस्या के समाधान पर सक्रिय रूप से कार्य कर रही है। हम आपसे कुछ समय बाद पुनः प्रयास करने का अनुरोध करते हैं।</p>
               ` : `
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">चूंकि आपकी संतुष्टि हमारी सर्वोच्च प्राथमिकता है, हमने स्वचालित रूप से आपके भुगतान का पूरा रिफंड शुरू कर दिया है। आपको कोई अतिरिक्त कार्रवाई करने की आवश्यकता नहीं है। रिफंड की गई राशि 2-3 व्यावसायिक दिनों के भीतर आपके बैंक खाते में आ जाएगी।</p>
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">इस असुविधा के लिए हमें गहरा खेद है। हम आपसे अनुरोध करते हैं कि सितारों के अनुकूल होने पर आप पुनः प्रयास करें।</p>
               `}
               
               <p style="font-size: 14px; color: #78350f; margin-top: 30px; line-height: 1.5;">सादर,<br><strong>एस्ट्रोकुंडली AI टीम</strong></p>
             </div>`
          : `<div style="font-family: serif; padding: 40px; background: #fffaf0; border: 1px solid #f59e0b; border-radius: 16px; color: #1a0f00; max-width: 600px; margin: 0 auto;">
               <h1 style="color: #92400e; font-size: 22px; margin-bottom: 20px;">Pranam ${name} 🙏</h1>
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">We are writing to inform you that we encountered an unexpected technical interruption while generating your premium Vedic Kundli report (Order ID: <strong>${reportId}</strong>).</p>
               
               ${isFreePlan ? `
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">We sincerely apologize for this interruption. Our engineering team has been notified and is actively resolving the issue. We would like to warmly invite you to try generating your free report again in a short while.</p>
               ` : `
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">Because your satisfaction is our highest priority, we have automatically initiated a full refund of your payment. No action is required on your part. The refunded amount should reflect in your bank account within 2-3 business days.</p>
               <p style="font-size: 15px; line-height: 1.6; margin-bottom: 15px;">We apologize for the inconvenience and invite you to try generating your report again soon.</p>
               `}
               
               <p style="font-size: 14px; color: #78350f; margin-top: 30px; line-height: 1.5;">Warm regards,<br><strong>AstroKundli AI Team</strong></p>
             </div>`;

        await resend.emails.send({
          from: "AstroKundli AI <reports@astrokundliai.com>",
          to: [email],
          subject: emailSubject,
          html: customerHtml
        });
        console.log(`[REFUND] Generic notification email sent to customer ${email}`);
      } catch (custEmailErr: any) {
        console.error(`[REFUND] Failed to send customer failure email:`, custEmailErr);
      }
    }

    // Alert Admin
    if (resend) {
      const adminSubject = isFreePlan 
        ? `🚨 FAILED (FREE PLAN): Order ${reportId}`
        : `🚨 FAILED & REFUNDED: Order ${reportId}`;

      await resend.emails.send({
        from: "AstroKundli System <alerts@astrokundliai.com>",
        to: ["ayush.mawandia90@gmail.com"], // Admin
        subject: adminSubject,
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #fee2e2; border-radius: 8px;">
            <h2 style="color: #991b1b;">Report Generation Failure</h2>
            <p><strong>Order ID:</strong> ${reportId}</p>
            <p><strong>Customer:</strong> ${name} (${email})</p>
            <p><strong>Payment ID:</strong> ${paymentId || "N/A"}</p>
            <p><strong>Refund Status:</strong> ${refundStatus}</p>
            <p><strong>Refund ID:</strong> ${refundId || "N/A"}</p>
            <hr />
            <p><strong>Error Message:</strong></p>
            <pre style="background: #f8fafc; padding: 10px; border-radius: 4px;">${errorMessage}</pre>
          </div>
        `
      });
    }
  }

  async function processReportInBackground(reportId: string, data: any, shouldRefundOnFailure = false) {
    if (activeProcessingReports.has(reportId)) {
      console.log(`[BACKGROUND-LOCK] In-memory active processing lock for ${reportId}. Skipping duplicate execution.`);
      return;
    }

    try {
      const reportRef = doc(db, 'reports', reportId);
      const snap = await getDoc(reportRef);
      if (snap.exists()) {
        const reportData = snap.data();
        const currentStatus = reportData?.status;
        if (currentStatus === 'completed' || (reportData?.reportText && reportData.reportText.length > 200)) {
          console.log(`[BACKGROUND-LOCK] Report ${reportId} is already completed/has text. Skipping duplicate execution.`);
          return;
        }
        if (currentStatus === 'processing') {
          const updatedAt = reportData?.updatedAt?.toDate ? reportData.updatedAt.toDate() : new Date(reportData?.updatedAt || Date.now());
          const ageInMs = Date.now() - updatedAt.getTime();
          if (ageInMs < 3 * 60 * 1000) {
            console.log(`[BACKGROUND-LOCK] Report ${reportId} is actively processing in DB (${Math.round(ageInMs / 1000)}s ago). Skipping duplicate execution.`);
            return;
          } else {
            console.warn(`[BACKGROUND-LOCK] Report ${reportId} was stuck in 'processing' for over 3 minutes. Re-attempting generation.`);
          }
        }
      }

      activeProcessingReports.add(reportId);
      console.log(`[BACKGROUND] Processing ${reportId} for ${data.name}...`);
      await updateDoc(reportRef, { status: 'processing', updatedAt: serverTimestamp() });

      const genAI = getGemini();
      const resend = getResend();
      if (!genAI) throw new Error("GEMINI_API_KEY missing");

      // 1. Authoritative Deterministic Vedic Astrology Calculation
      let astroData: any = null;
      try {
        const factSheet = calculateAstrologyFactSheet(data);
        astroData = convertFactSheetToLegacyAstroData(factSheet);
        console.info(`[BACKGROUND-ASTRO] Deterministic calculation complete for report ${reportId} (${data.name})`);
      } catch (err: any) {
        console.error(`[BACKGROUND-ASTRO-ERR] Deterministic astrology calculation failed for report ${reportId}:`, err);
        await updateDoc(reportRef, {
          status: 'failed',
          errorMessage: `Astrology calculation failed: ${err.message}`,
          updatedAt: serverTimestamp()
        });
        return; // Deterministic failure: do not proceed to Gemini or guess
      }

      // 2. Report Generation with Gemini
      const modelToUse = (data.plan || "").toLowerCase().includes('yearly') ? "gemini-2.5-pro" : "gemini-2.5-flash";

      const isHindi = ['hi', 'hindi'].includes((data.lang || '').toLowerCase());
      const currentDateRaw = new Date();
      const currentYear = currentDateRaw.getFullYear(); 
      const currentDateStr = currentDateRaw.toLocaleDateString('en-GB');
      
      let basePrompt = "";
      const planLower = (data.plan || "").toLowerCase();
      const typeLower = (data.type || "").toLowerCase();
      const planIdLower = (data.planId || "").toLowerCase();
      const isMatchPlan = planLower.includes("compatibility") || planLower.includes("match");
      const isYearlyPlan = !isMatchPlan && (
        planLower.includes('yearly') ||
        planLower.includes('forecast') ||
        planLower.includes('annual') ||
        planLower.includes('2026') ||
        planLower.includes('499') ||
        planLower.includes('फोरकास्ट') ||
        planLower.includes('वार्षिक') ||
        typeLower.includes('yearly') ||
        typeLower.includes('forecast') ||
        planIdLower === 'yearly'
      );
      
      basePrompt = buildUnifiedReportPrompt(data, astroData, currentDateStr, currentYear);

      const isRelReport2 = (data.plan || "").toLowerCase().includes("marriage") || (data.plan || "").toLowerCase().includes("relationship") || data.planId === "marriage";

      const aiNoHumanAstrologerClaimInstruction = `
CRITICAL FORMATTING INSTRUCTIONS:
- You must write the report as an objective, calculated AI analysis (AstroKundli AI).
- DO NOT output any cover page headers, report titles, client names, birth details, or metadata headers at the beginning of the text (e.g. DO NOT write "ASTROKUNDLI AI:", "Prepared for:", "Birth Details:", "Analytical Framework:"). The cover page and customer details are rendered automatically by our PDF engine. Begin immediately with the core astrological analysis paragraphs.
- DO NOT use claims of being a human senior or individual astrologer (e.g. NEVER write "As a Senior Vedic Astrologer, I have analyzed..."). Write from an analytical perspective, for example: "Your birth chart has been analyzed..." or "The planetary alignments indicate...".
- At the end of the report, use the signature "Peace & Happiness, AstroKundli AI" (or "शांति एवं प्रसन्नता, एस्ट्रोकुंडली एआई" if in Hindi). DO NOT use "Senior Vedic Astrologer" or human name signatures.
${isRelReport2 ? buildRelationshipPromptInstructions(data.relationshipStatus, isHindi) : ''}
\n\n`;

      const languageInstruction = isHindi
        ? `महत्वपूर्ण भाषा निर्देश: यह संपूर्ण रिपोर्ट सहज, आत्मीय और बोलचाल की स्वाभाविक हिंदी (देवनागरी लिपि) में लिखें। अत्यधिक कठिन, अकादमिक या क्लिष्ट संस्कृतनिष्ठ शब्दों से बचें। वाक्य छोटे, स्पष्ट और समझने में आसान होने चाहिए। सामान्य बोलचाल के व्यावहारिक शब्द (जैसे: करियर, सेविंग्स, बजट, प्लानिंग, टीम, पार्टनर, रिश्ते, सपोर्ट, गोल) का प्रयोग पूरी तरह स्वाभाविक और स्वागत योग्य है। लहजा किसी अनुभवी, आत्मीय शुभचिंतक की तरह हो जो पाठक को सीधे उनके जीवन की बातें समझा रहा हो।\n\n`
        : '';
      const finalPrompt = aiNoHumanAstrologerClaimInstruction + languageInstruction + basePrompt;

      const rawReportText = await generateContentWithFallback(genAI, modelToUse, finalPrompt);

      if (!rawReportText) throw new Error("Empty report generated");

      // Validate & sanitize the generated report text
      const validation = validateAndSanitizeReportText(rawReportText, isHindi);
      const reportText = validation.sanitizedText || rawReportText;

      if (astroData) {
        data.astroData = astroData;
      }

      // 3. Immediate Intermediate Save (Guarantees text & astroData are saved before PDF rendering)
      await updateDoc(doc(db, 'reports', reportId), {
        reportText,
        astroData: astroData || null,
        status: 'completed',
        updatedAt: serverTimestamp()
      });
      console.log(`[BACKGROUND] Saved reportText and astroData to DB for ${reportId}`);

      // 4. Decoupled PDF Generation (Guarded so PDF failures don't cause report loss or unnecessary refunds)
      let pdfBase64 = "";
      try {
        pdfBase64 = await renderPdfWithPuppeteer(data, reportText, isHindi);
        console.log(`[BACKGROUND-PDF] PDF generated successfully for ${reportId} (length: ${pdfBase64?.length || 0})`);
      } catch (pdfErr: any) {
        console.warn(`[BACKGROUND-PDF-WARN] PDF generation warning for ${reportId}:`, pdfErr.message);
        try {
          console.log(`[BACKGROUND-PDF] Attempting single immediate retry for ${reportId}...`);
          pdfBase64 = await renderPdfWithPuppeteer(data, reportText, isHindi);
          console.log(`[BACKGROUND-PDF] PDF retry succeeded for ${reportId} (length: ${pdfBase64?.length || 0})`);
        } catch (retryErr: any) {
          console.error(`[BACKGROUND-PDF-RETRY-ERR] PDF retry failed for ${reportId}:`, retryErr.message);
        }
      }

      // 5. Coupon Auto-Generation & Email Dispatch
      if (resend && data.email) {
        let voucherCode = "";
        try {
          voucherCode = "AK-" + Math.random().toString(36).substring(2, 8).toUpperCase();
          await setDoc(doc(db, 'coupons', voucherCode), {
            code: voucherCode,
            discount: 100,
            used: false,
            usedByEmail: null,
            createdByEmail: data.email,
            createdAt: serverTimestamp()
          });
          console.log(`[BACKGROUND] Generated and saved unique voucher ${voucherCode} for ${data.email}`);
        } catch (voucherErr: any) {
          console.error("[BACKGROUND-VOUCHER-ERR] Failed to create coupon code:", voucherErr);
        }

        const isHindi = ['hi', 'hindi'].includes((data.lang || '').toLowerCase());
        const reportName = getReportTitleName(data.plan, isHindi);
        const emailSubject = getTransactionalEmailSubject(data.plan, data.name, isHindi);

        const emailHtml = buildTransactionalReportEmailHtml({
          customerName: data.name,
          orderId: reportId,
          reportName,
          voucherCode,
          isHindi
        });

        const cleanBase64 = pdfBase64 && pdfBase64.length > 1000 ? (pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64) : null;
        const emailAttachments = cleanBase64 ? [{
          filename: `${(data.name || 'Kundli').replace(/[^a-zA-Z0-9_-]/g, '_')}_Report.pdf`,
          content: Buffer.from(cleanBase64, 'base64')
        }] : [];
        console.log(`[BACKGROUND] Dispatching email to ${data.email} with ${emailAttachments.length} attachment(s)...`);

        await resend.emails.send({
          from: "AstroKundli AI <reports@astrokundliai.com>",
          to: [data.email],
          subject: emailSubject,
          html: emailHtml,
          attachments: emailAttachments
        });
        console.log(`[BACKGROUND] Email sent to ${data.email}`);
      }

      // 6. WhatsApp Dispatch
      const targetPhone = data.whatsappPhone || data.phone;
      if (targetPhone) {
        try {
          const waResult = await sendWhatsAppNotification(
            targetPhone,
            data.countryCode || '+91',
            data.name,
            reportId,
            pdfBase64
          );
          console.log(`[BACKGROUND] WhatsApp notification logged for ${targetPhone}:`, waResult);
        } catch (waErr: any) {
          console.error(`[BACKGROUND-WHATSAPP-ERR] Failed for ${reportId}:`, waErr.message);
        }
      }

    } catch (error: any) {
      console.error(`[BACKGROUND] Failed for ${reportId}:`, error.message);
      if (shouldRefundOnFailure) {
        await handleTaskFailureAndRefund(reportId, data, error.message).catch(refundErr => {
          console.error(`[BACKGROUND-REFUND-ERROR] for ${reportId}:`, refundErr);
        });
      }
      throw error;
    } finally {
      activeProcessingReports.delete(reportId);
    }
  }

  apiRouter.post("/dispatch-report", rateLimiter(10, 60 * 1000), async (req, res) => {
    try {
      const { email, report, name, attachment, plan, orderId, isHindi } = req.body;
      if (!orderId) {
        return res.status(400).json({ error: "Order ID required" });
      }

      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : (req.headers["x-admin-token"] as string);
      const workerSecret = req.headers["x-task-secret"] as string;
      const isAuthorized = (token && activeAdminTokens.has(token)) || (workerSecret && workerSecret === runtimeTaskSecret);

      const reportRef = doc(db, 'reports', String(orderId).toUpperCase().trim());
      const snap = await getDoc(reportRef);
      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found." });
      }
      const orderData = snap.data();

      const targetEmail = (email || orderData.email || '').trim().toLowerCase();
      if (!isAuthorized && targetEmail !== (orderData.email || '').trim().toLowerCase()) {
        return res.status(403).json({ error: "Unauthorized dispatch recipient email." });
      }

      const resend = getResend();
      if (!resend) throw new Error("Resend not configured");
      const hindiBool = isHindi || orderData.lang === 'hi' || false;
      const customerName = name || orderData.name || 'Valued Customer';
      const reportPlan = plan || orderData.plan || 'personal';
      const reportName = getReportTitleName(reportPlan, hindiBool);
      const emailSubject = getTransactionalEmailSubject(reportPlan, customerName, hindiBool);

      const emailHtml = buildTransactionalReportEmailHtml({
        customerName,
        orderId: orderData.orderId || orderId,
        reportName,
        isHindi: hindiBool
      });

      const emailOptions: any = {
        from: "AstroKundli AI <reports@astrokundliai.com>",
        to: [targetEmail],
        subject: emailSubject,
        html: emailHtml
      };
      let finalAttachment = attachment;
      if (!finalAttachment && orderData.reportText) {
        try {
          console.log(`[DISPATCH] Generating PDF on-the-fly for dispatch of order ${orderId}...`);
          finalAttachment = await renderPdfWithPuppeteer(orderData, orderData.reportText, hindiBool);
        } catch (pdfErr: any) {
          console.warn(`[DISPATCH-PDF-WARN] Failed on-the-fly PDF generation:`, pdfErr.message);
        }
      }
      if (finalAttachment && finalAttachment.length > 1000) {
        const cleanBase64 = finalAttachment.includes(',') ? finalAttachment.split(',')[1] : finalAttachment;
        emailOptions.attachments = [{
          filename: `${customerName.replace(/[^a-zA-Z0-9_-]/g, '_')}_Report.pdf`,
          content: Buffer.from(cleanBase64, 'base64')
        }];
      }
      await resend.emails.send(emailOptions);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  apiRouter.get("/config/maps", (req, res) => res.json({ apiKey: process.env.VITE_GOOGLE_PLACES_API_KEY || '' }));

  // Backend-powered Google Places Autocomplete Endpoint with Caching & Cost Optimization
  const placesCache = new Map<string, { timestamp: number; predictions: any[] }>();

  const FALLBACK_CITIES = [
    "Delhi, India", "New Delhi, Delhi, India", "Mumbai, Maharashtra, India",
    "Bengaluru, Karnataka, India", "Kolkata, West Bengal, India", "Chennai, Tamil Nadu, India",
    "Hyderabad, Telangana, India", "Pune, Maharashtra, India", "Ahmedabad, Gujarat, India",
    "Jaipur, Rajasthan, India", "Lucknow, Uttar Pradesh, India", "Chandigarh, India",
    "Surat, Gujarat, India", "Kanpur, Uttar Pradesh, India", "Nagpur, Maharashtra, India",
    "Indore, Madhya Pradesh, India", "Thane, Maharashtra, India", "Bhopal, Madhya Pradesh, India",
    "Visakhapatnam, Andhra Pradesh, India", "Patna, Bihar, India", "Vadodara, Gujarat, India",
    "Ghaziabad, Uttar Pradesh, India", "Ludhiana, Punjab, India", "Agra, Uttar Pradesh, India",
    "Nashik, Maharashtra, India", "Faridabad, Haryana, India", "Meerut, Uttar Pradesh, India",
    "Rajkot, Gujarat, India", "Kalyan, Maharashtra, India", "Varanasi, Uttar Pradesh, India",
    "Srinagar, Jammu and Kashmir, India", "Aurangabad, Maharashtra, India", "Dhanbad, Jharkhand, India",
    "Amritsar, Punjab, India", "Navi Mumbai, Maharashtra, India", "Allahabad, Uttar Pradesh, India",
    "Ranchi, Jharkhand, India", "Howrah, West Bengal, India", "Coimbatore, Tamil Nadu, India",
    "Jabalpur, Madhya Pradesh, India", "Gwalior, Madhya Pradesh, India", "Vijayawada, Andhra Pradesh, India",
    "Jodhpur, Rajasthan, India", "Madurai, Tamil Nadu, India", "Raipur, Chhattisgarh, India",
    "Kota, Rajasthan, India", "Guwahati, Assam, India", "Dehradun, Uttarakhand, India",
    "Noida, Uttar Pradesh, India", "Gurugram, Haryana, India",
    "New York, NY, USA", "London, United Kingdom", "Dubai, United Arab Emirates",
    "Singapore", "Toronto, ON, Canada", "Sydney, Australia", "Kathmandu, Nepal",
    "Dhaka, Bangladesh", "Colombo, Sri Lanka"
  ];

  apiRouter.get("/places/autocomplete", async (req, res) => {
    try {
      const input = typeof req.query.input === 'string' ? req.query.input.trim() : '';
      if (!input || input.length < 2) {
        return res.json({ predictions: [] });
      }

      const queryStr = input.toLowerCase();

      // 1. Check in-memory server cache (24 hours TTL)
      const cached = placesCache.get(queryStr);
      if (cached && (Date.now() - cached.timestamp < 24 * 60 * 60 * 1000)) {
        return res.json({ predictions: cached.predictions, source: 'cache' });
      }

      const apiKey = process.env.VITE_GOOGLE_PLACES_API_KEY || process.env.GOOGLE_PLACES_API_KEY || process.env.GEMINI_API_KEY || '';

      if (!apiKey) {
        const fallbackMatches = FALLBACK_CITIES.filter(c => c.toLowerCase().includes(queryStr)).map((c, i) => ({
          placeId: `fallback_${i}`,
          description: c,
          mainText: c.split(',')[0],
          secondaryText: c.split(',').slice(1).join(',').trim()
        }));
        return res.json({ predictions: fallbackMatches, source: 'fallback' });
      }

      // 2. Query Google Places Autocomplete REST API safely
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(queryStr)}&types=(cities)&key=${apiKey}`;
      
      let data: any = null;
      let fetchSuccess = false;

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        const rawText = await response.text();
        if (response.ok && rawText && rawText.trim().startsWith('{')) {
          try {
            data = JSON.parse(rawText);
            fetchSuccess = true;
          } catch (parseErr) {
            console.warn(`[PLACES-PARSE-WARN] Non-JSON payload received from Places API: ${rawText.slice(0, 100)}`);
          }
        } else {
          console.warn(`[PLACES-HTTP-WARN] Non-OK (${response.status}) or non-JSON response from Places API: ${rawText.slice(0, 100)}`);
        }
      } catch (networkErr: any) {
        console.warn(`[PLACES-FETCH-WARN] Places API network/timeout error: ${networkErr?.message || networkErr}`);
      }

      if (fetchSuccess && data && data.status === 'OK' && Array.isArray(data.predictions)) {
        const predictions = data.predictions.map((p: any) => ({
          placeId: p.place_id,
          description: p.description,
          mainText: p.structured_formatting?.main_text || p.description.split(',')[0],
          secondaryText: p.structured_formatting?.secondary_text || p.description.split(',').slice(1).join(',').trim()
        }));

        // Cache result for 24h
        placesCache.set(queryStr, { timestamp: Date.now(), predictions });
        return res.json({ predictions, source: 'google' });
      } else {
        if (data?.status) {
          console.warn(`[PLACES-API] Google Places API status: ${data.status} - ${data.error_message || ''}`);
        }
        
        const fallbackMatches = FALLBACK_CITIES.filter(c => c.toLowerCase().includes(queryStr)).map((c, i) => ({
          placeId: `fallback_${i}`,
          description: c,
          mainText: c.split(',')[0],
          secondaryText: c.split(',').slice(1).join(',').trim()
        }));

        placesCache.set(queryStr, { timestamp: Date.now() - (24 * 60 * 60 * 1000 - 10 * 60 * 1000), predictions: fallbackMatches });
        return res.json({ predictions: fallbackMatches, source: 'fallback', statusNotice: data?.status || 'FALLBACK' });
      }
    } catch (error: any) {
      console.error("[PLACES-AUTOCOMPLETE-ERROR]", error);
      res.json({ predictions: [] });
    }
  });
  apiRouter.post("/contact-support", async (req, res) => {
    try {
      const { name, contact, message, orderId } = req.body;
      
      const transporter = getTransporter();
      if (transporter) {
        // Use Gmail SMTP if configured
        await transporter.sendMail({
          from: `"AstroKundli Support" <${process.env.SMTP_USER}>`,
          to: "monikajhnjhnwl@gmail.com",
          subject: `Support Request from ${name}`,
          html: `<p><strong>Name:</strong> ${name}</p><p><strong>Contact:</strong> ${contact}</p><p><strong>Order:</strong> ${orderId}</p><p>${message}</p>`
        });
        console.log("[CONTACT] Support email sent via Gmail SMTP");
      } else {
        // Fallback to Resend if SMTP not configured
        const resend = getResend();
        if (!resend) throw new Error("Email service (SMTP/Resend) not configured");
        await resend.emails.send({
          from: "AstroKundli Support <reports@astrokundliai.com>",
          to: ["monikajhnjhnwl@gmail.com"],
          subject: `Support Request from ${name}`,
          html: `<p><strong>Name:</strong> ${name}</p><p><strong>Contact:</strong> ${contact}</p><p><strong>Order:</strong> ${orderId}</p><p>${message}</p>`
        });
        console.log("[CONTACT] Support email sent via Resend");
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("[CONTACT-ERR]", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  apiRouter.post("/validate-coupon", async (req, res) => {
    try {
      const { code } = req.body;
      if (!code) {
        return res.status(400).json({ error: "Coupon code is required." });
      }

      const codeUpper = code.toUpperCase().trim();
      const couponRef = doc(db, 'coupons', codeUpper);
      const snap = await getDoc(couponRef);

      if (!snap.exists()) {
        return res.status(404).json({ error: "Coupon code not found." });
      }

      const data = snap.data();
      if (data.used) {
        return res.status(400).json({ error: "This coupon has already been used." });
      }

      res.json({ success: true, code: data.code, discount: data.discount || 100 });
    } catch (error: any) {
      console.error("[VALIDATE-COUPON-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.get("/testimonials", async (req, res) => {
    // Only real, order-verified customer reviews are returned. No placeholder or
    // seeded reviews: showing invented testimonials erodes trust and is misleading.
    try {
      const feedbackCol = collection(db, 'feedback');
      const snap = await getDocs(feedbackCol);
      const list: any[] = [];
      snap.forEach(docSnap => {
        const item: any = docSnap.data();
        if (!item || typeof item.comment !== 'string' || !item.comment.trim()) return;
        const rating = Number(item.rating);
        if (!(rating >= 1 && rating <= 5)) return;
        const createdAtMs = item.createdAt?.seconds ? item.createdAt.seconds * 1000 : null;
        // Public fields only: never expose the order ID.
        list.push({
          id: docSnap.id,
          name: item.isAnonymous ? 'Anonymous' : (item.name || 'Anonymous'),
          rating,
          comment: item.comment.replace(/Career Zenith/gi, "Career & Wealth Blueprint"),
          category: item.category || undefined,
          verified: Boolean(item.verified && item.orderId),
          createdAt: createdAtMs ? new Date(createdAtMs).toISOString() : null
        });
      });
      list.sort((a, b) => (b.createdAt ? Date.parse(b.createdAt) : 0) - (a.createdAt ? Date.parse(a.createdAt) : 0));
      res.json(list);
    } catch (err: any) {
      console.error("[GET-TESTIMONIALS-ERR]", err);
      res.json([]);
    }
  });

  apiRouter.post("/feedback", async (req, res) => {
    try {
      const { name, rating, comment, orderId, isAnonymous } = req.body;
      if (!rating || !comment) {
        return res.status(400).json({ error: "Rating and comment are required." });
      }

      if (!orderId) {
        return res.status(400).json({ error: "Order ID (e.g., AK-XXXXXXXX or FREE-XXXXXX) is required to submit a verified review." });
      }

      // Verify purchase
      const cleanOrderId = orderId.toUpperCase().trim();
      const reportRef = doc(db, 'reports', cleanOrderId);
      const reportSnap = await getDoc(reportRef);

      if (!reportSnap.exists()) {
        return res.status(404).json({ error: `Order ID "${cleanOrderId}" could not be found. Only customers with verified reports can submit testimonials.` });
      }

      const reportData = reportSnap.data();
      if (reportData.status === 'failed') {
        return res.status(400).json({ error: "The order associated with this ID has failed. Only verified orders can submit testimonials." });
      }

      const ratingNum = parseInt(rating);
      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        return res.status(400).json({ error: "Rating must be between 1 and 5." });
      }

      // Anonymous posting logic: if selected, do not store user's name
      const storeName = (isAnonymous || !name) ? "Anonymous" : name.trim();

      const feedbackId = `FB-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      await setDoc(doc(db, 'feedback', feedbackId), {
        id: feedbackId,
        name: storeName,
        rating: ratingNum,
        comment: comment.trim(),
        orderId: cleanOrderId,
        verified: true,
        isAnonymous: !!isAnonymous,
        createdAt: serverTimestamp()
      });
      res.json({ success: true, message: "Thank you! Your verified review has been successfully posted." });
    } catch (err: any) {
      console.error("[SUBMIT-FEEDBACK-ERR]", err);
      res.status(500).json({ error: err.message });
    }
  });

  apiRouter.post("/support/chat", async (req, res) => {
    try {
      const { messages, orderId } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required." });
      }

      // Check if orderId is provided or can be found in the user messages
      let lookupId = orderId;
      if (!lookupId) {
        // Look for pattern "AK-XXXXXXXX" (AK- followed by 8 hex characters)
        const textToSearch = messages.map((m: any) => m.content || m.text || "").join(" ");
        const match = textToSearch.match(/AK-[0-9A-F]{8}/i);
        if (match) {
          lookupId = match[0].toUpperCase();
          console.log(`[CHATBOT] Auto-detected order ID in message content: ${lookupId}`);
        }
      }

      let orderContext = "";
      let orderInfo: any = null;
      if (lookupId) {
        try {
          const reportRef = doc(db, 'reports', lookupId.toUpperCase());
          const snap = await getDoc(reportRef);
          if (snap.exists()) {
            const data = snap.data();
            const rawDate = data.createdAt?.toDate ? data.createdAt.toDate() : (data.createdAt ? new Date(data.createdAt) : null);
            const formattedDate = rawDate ? rawDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Recent';

            orderInfo = {
              orderId: lookupId.toUpperCase(),
              name: data.name || 'N/A',
              email: data.email || 'N/A',
              status: data.status || 'pending',
              createdAt: formattedDate,
              reportText: data.reportText || '',
              reportType: data.reportType || 'Vedic Horoscope',
              lang: data.lang || 'en'
            };

            orderContext = `
[ORDER INFORMATION RETRIEVED FROM DATABASE]
Order ID: ${lookupId.toUpperCase()}
Customer Name: ${data.name || 'N/A'}
Customer Email: ${data.email || 'N/A'}
Report Language: ${data.lang === 'hi' ? 'Hindi (हिन्दी)' : 'English'}
Report Plan: ${data.reportType || 'Vedic Astrology Blueprint'}
Birth Details: Date: ${data.dob || '(unprovided)'}, Time: ${data.tob || '(unprovided)'}, Place: ${data.birthPlace || '(unprovided)'}
Status of Order: ${data.status || 'pending'}
Delivery Status: ${data.emailSent ? 'Sent via Email' : 'Email pending'} | ${data.whatsappSent ? 'Sent via WhatsApp' : 'WhatsApp pending'}
Refund Details:
 - Status: ${data.refundStatus || 'None'}
 - Amount: ₹${data.refundAmount === null || data.refundAmount === undefined ? '0.00' : data.refundAmount}
Creation Date: ${formattedDate}
`;
          } else {
            orderContext = `\n[ORDER LOOKUP ATTEMPTED] Order ID "${lookupId.toUpperCase()}" was searched in the database but NOT found. Advise the user to verify the exact format (e.g. AK-XXXXXXXX) or check their email receipt.\n`;
          }
        } catch (dbErr: any) {
          console.error("[CHATBOT-DB-ERR]", dbErr);
        }
      }

      // Latest comprehensive knowledge base for AstroKundli AI
      const systemInstruction = `You are "AstroKundli Support AI Advisor", an extremely polite, helpful, and concise customer support agent for AstroKundli AI (https://astrokundliai.com).

TONE & BEHAVIOR:
- Always be polite, warm, and reassuring. Greet with "Namaste" or "Pranam" when appropriate.
- Keep answers crisp, direct, and actionable (2-3 concise sentences maximum). Avoid long walls of text.
- If the user asks in Hindi or writes in Devanagari/Hinglish, reply in warm, polite Hindi (नमस्ते / प्रणाम).
- When asked about features, pricing, or orders, provide accurate facts based on the knowledge base below.

LATEST APPLICATION OFFERINGS & PRICING (these are the only prices; never mention discounts, "was" prices or offers):
1. **Discover Yourself — Free Kundli (₹0)**: Birth chart, Ascendant, Moon sign and Nakshatra, personality overview, life tendencies and current Dasha period, as an instant PDF.
2. **${getForecastYear()} Life Forecast — ₹${PLAN_PRICES_INR.yearly}**: Month-by-month outlook for the year, best and careful periods with dates, career, money, relationships and health guidance.
3. **Compatibility Analysis (Kundli Milan) — ₹${PLAN_PRICES_INR.match}**: 36-point Ashtakoot Gun Milan, Nadi/Bhakoot/Gana checks, emotional and practical compatibility, and remedies.
4. **Relationship & Marriage Blueprint — ₹${PLAN_PRICES_INR.marriage}**: Relationship style, ideal partner traits, marriage timing windows, Manglik check and remedies.
5. **Career & Wealth Blueprint — ₹${PLAN_PRICES_INR.career}**: Career strengths, suitable fields, business vs job direction and timing for growth.

DELIVERY & REPORT DETAILS:
- All reports are multi-page PDF documents. Positions are calculated with an astronomical ephemeris (Lahiri Ayanamsa) and interpreted using classical Parashari rules.
- Delivery takes only **1 to 2 minutes** after order confirmation.
- Reports are delivered automatically to the user's **WhatsApp number** and **Email address** as PDF attachments.
- Users can also track their order or re-download their report anytime using the **"Track Order"** link in the top menu or by entering their Order ID (AK-XXXXXXXX) here in the chat.

SAMPLE REPORTS:
- Users can preview authentic sample reports for all 5 blueprints directly on the website in both **English and Hindi** before purchasing.

REFUND & ACCURACY GUARANTEE:
- Planetary positions are calculated with a standard astronomical ephemeris and Lahiri Ayanamsa. Interpretations are guidance, not guarantees; never promise outcomes.
- If a technical error occurs during generation, the system automatically triggers a full refund.
- Since reports are personalized, custom-generated digital products, completed and delivered reports are non-refundable.

ORDER STATUS QUERIES:
If order details are provided in [ORDER INFORMATION RETRIEVED FROM DATABASE]:
- Summarize the status cleanly:
  📌 **Order Reference:** [OrderID]
  • **Customer Name:** [Name]
  • **Plan:** [Report Plan]
  • **Status:** [Status] (e.g. Completed, Processing)
  • **Date:** [Date]
- If completed, let them know it was sent to their registered WhatsApp and email, and they can track or download it on the site.
- If they need the email updated or manual re-send, guide them to click "Contact Us" or use the email update feature.`;

      // Helper function for intelligent rule-based fallback if AI is unreachable
      const generateRuleBasedReply = (lastUserMsg: string, lookupId?: string, orderInfo?: any): string => {
        const lower = lastUserMsg.toLowerCase();
        const isHindi = /[\u0900-\u097F]/.test(lastUserMsg) || lower.includes('namaste') || lower.includes('pranam') || lower.includes('kaise') || lower.includes('kripya') || lower.includes('kya');

        if (orderInfo) {
          if (isHindi) {
            return `प्रणाम! 🙏 आपका ऑर्डर मिल गया है:\n\n📌 **ऑर्डर संदर्भ:** ${orderInfo.orderId}\n• **नाम:** ${orderInfo.name}\n• **स्थिति:** ${orderInfo.status === 'completed' ? 'पूर्ण (Completed)' : 'प्रक्रियाधीन (Processing)'}\n• **तारीख:** ${orderInfo.createdAt}\n\nयदि रिपोर्ट प्राप्त नहीं हुई है तो नीचे दिए गए 'Contact us' से संपर्क करें।`;
          }
          return `Namaste! 🙏 Here are your order details:\n\n📌 **Order Reference:** ${orderInfo.orderId}\n• **Customer Name:** ${orderInfo.name}\n• **Status:** ${orderInfo.status}\n• **Date:** ${orderInfo.createdAt}\n\nYour PDF report is delivered to your registered WhatsApp and email. If you need any assistance, click "Contact us" below!`;
        }

        if (lookupId && !orderInfo) {
          if (isHindi) {
            return `प्रणाम! ऑर्डर ID **${lookupId}** हमारे सिस्टम में नहीं मिला। कृपया अपनी रसीद से सही ID (e.g. AK-XXXXXXXX) जांचें या 'Contact us' से संपर्क करें।`;
          }
          return `Order ID **${lookupId}** was not found in our records. Please double-check your Order ID format (e.g. AK-XXXXXXXX) or reach out via 'Contact us' below.`;
        }

        if (lower.includes('refund') || lower.includes('money back') || lower.includes('paisa') || lower.includes('wapas')) {
          if (isHindi) {
            return `प्रणाम! यदि रिपोर्ट जनरेशन में कोई तकनीकी त्रुटि होती है, तो सिस्टम स्वतः 100% रिफंड प्रोसेस कर देता है। सफल डिलीवरी के बाद रिपोर्ट गैर-वापसी योग्य होती हैं।`;
          }
          return `Namaste! We offer an automatic 100% refund if a technical calculation issue occurs. Once a personalized report is successfully generated and delivered, it is non-refundable.`;
        }

        if (lower.includes('where is my report') || lower.includes('not received') || lower.includes('missing') || lower.includes('email') || lower.includes('whatsapp') || lower.includes('download')) {
          if (isHindi) {
            return `प्रणाम! आपकी रिपोर्ट भुगतान के 1-2 मिनट के भीतर आपके व्हाट्सएप और ईमेल पर PDF के रूप में भेजी जाती है। आप वेबसाइट पर 'Track Order' से भी डाउनलोड कर सकते हैं।`;
          }
          return `Namaste! Reports are generated within 1-2 minutes and delivered directly to your registered WhatsApp and email address as PDF attachments. You can also view or download them using the "Track Order" button.`;
        }

        if (lower.includes('price') || lower.includes('cost') || lower.includes('fees') || lower.includes('rate') || lower.includes('kitna') || lower.includes('charge')) {
          if (isHindi) {
            return `प्रणाम! हमारी मूल्य सूची:\n• मुफ़्त कुंडली (Discover Yourself): ₹0\n• ${getForecastYear()} वार्षिक भविष्यफल: ₹${PLAN_PRICES_INR.yearly}\n• कुंडली मिलान / अनुकूलता: ₹${PLAN_PRICES_INR.match}\n• विवाह एवं संबंध ब्लूप्रिंट: ₹${PLAN_PRICES_INR.marriage}\n• करियर एवं धन ब्लूप्रिंट: ₹${PLAN_PRICES_INR.career}`;
          }
          return `Namaste! Here are our current plans:\n• Free Kundli (Discover Yourself): ₹0\n• ${getForecastYear()} Life Forecast: ₹${PLAN_PRICES_INR.yearly}\n• Compatibility Analysis (Kundli Milan): ₹${PLAN_PRICES_INR.match}\n• Relationship & Marriage Blueprint: ₹${PLAN_PRICES_INR.marriage}\n• Career & Wealth Blueprint: ₹${PLAN_PRICES_INR.career}`;
        }

        if (lower.includes('match') || lower.includes('milan') || lower.includes('gun') || lower.includes('compatibility') || lower.includes('shadi') || lower.includes('marriage')) {
          if (isHindi) {
            return `प्रणाम! हाँ, हम ₹${PLAN_PRICES_INR.match} में संपूर्ण 36-गुण मिलान, नाड़ी/भकूट दोष विश्लेषण और वैवाहिक सामंजस्य रिपोर्ट प्रदान करते हैं।`;
          }
          return `Namaste! Yes, we provide a complete 36-point Ashtakoot Gun Milan, Nadi/Bhakoot dosha checks, and relationship compatibility analysis for ₹${PLAN_PRICES_INR.match}.`;
        }

        if (lower.includes('accurate') || lower.includes('accuracy') || lower.includes('astronomy') || lower.includes('vedic')) {
          if (isHindi) {
            return `प्रणाम! एस्ट्रोकंुडली वृहत पराशर होरा शास्त्र के गणितीय सूत्रों और उच्च-सटीक ग्रहीय गणनाओं (Ephemeris) पर आधारित है।`;
          }
          return `Namaste! AstroKundli AI uses precise mathematical planetary algorithms based on Brihat Parashara Hora Shastra, combined with personalized analytical insights for maximum accuracy.`;
        }

        if (isHindi) {
          return `नमस्ते! 🙏 मैं एस्ट्रोकंुडली सपोर्ट एआई हूँ। मैं आपके ऑर्डर, रिपोर्ट या कुंडली संबंधित प्रश्नों में आपकी कैसे सहायता कर सकता हूँ?`;
        }
        return `Namaste! 🙏 I am AstroKundli Support AI. How can I assist you with your report, order status, or astrological queries today?`;
      };

      // Try AI generation first
      const client = getGoogleGenAI();
      let replyText = "";

      if (client) {
        try {
          const formattedContents = messages.map((msg: any) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content || msg.text || "" }]
          }));

          const genRes = await client.models.generateContent({
            model: "gemini-2.5-flash",
            contents: formattedContents,
            config: {
              systemInstruction: orderContext ? `${systemInstruction}\n\n[ORDER LOOKUP CONTEXT]\n${orderContext}` : systemInstruction,
              temperature: 0.6,
            }
          });

          replyText = genRes.text || "";
        } catch (aiErr: any) {
          console.warn("[SUPPORT-CHAT-AI-WARN] Gemini call failed, using rule-based engine:", aiErr.message);
        }
      }

      // Fallback if AI response is empty
      if (!replyText || !replyText.trim()) {
        const lastMsg = messages[messages.length - 1]?.content || messages[messages.length - 1]?.text || "";
        replyText = generateRuleBasedReply(lastMsg, lookupId, orderInfo);
      }

      res.json({ 
        text: replyText, 
        orderDetected: lookupId ? lookupId.toUpperCase() : null,
        orderInfo
      });

    } catch (error: any) {
      console.error("[SUPPORT-CHAT-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/support/update-email", rateLimiter(10, 60 * 1000), async (req, res) => {
    try {
      const { orderId, email, verificationKey } = req.body;
      if (!orderId || !email) {
        return res.status(400).json({ error: "Order ID and email are required." });
      }
      const reportRef = doc(db, 'reports', orderId.toUpperCase().trim());
      const snap = await getDoc(reportRef);
      if (!snap.exists()) {
        return res.status(404).json({ error: "Order not found." });
      }
      const data = snap.data();

      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : (req.headers["x-admin-token"] as string);
      const isAdmin = token && activeAdminTokens.has(token);

      if (!isAdmin) {
        if (!verificationKey) {
          return res.status(403).json({ error: "Verification required (e.g. registered phone number or original email) to update email." });
        }
        const cleanKey = String(verificationKey).toLowerCase().trim().replace(/\D/g, '');
        const origPhone = String(data.phone || '').replace(/\D/g, '');
        const origWaPhone = String(data.whatsappPhone || '').replace(/\D/g, '');
        const origEmail = String(data.email || '').toLowerCase().trim();
        const inputKeyLower = String(verificationKey).toLowerCase().trim();

        const matchesPhone = cleanKey && (origPhone.endsWith(cleanKey) || cleanKey.endsWith(origPhone) || origWaPhone.endsWith(cleanKey));
        const matchesEmail = inputKeyLower && origEmail === inputKeyLower;

        if (!matchesPhone && !matchesEmail) {
          return res.status(403).json({ error: "Verification failed. The provided details do not match this order." });
        }
      }
      
      // Update email in the database
      await updateDoc(reportRef, { 
        email: email.trim().toLowerCase(), 
        updatedAt: serverTimestamp() 
      });
      console.log(`[CHATBOT] Updated email to ${email} for order ${orderId}`);
      res.json({ success: true, message: "Email updated successfully in database." });
    } catch (error: any) {
      console.error("[UPDATE-EMAIL-ERR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Search Engine Indexing Enhancements
  app.get("/robots.txt", (req, res) => {
    res.type("text/plain");
    res.send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: https://astrokundliai.com/sitemap.xml
`);
  });

  app.get("/sitemap.xml", (req, res) => {
    // Always advertise the canonical domain, whichever host served the request.
    const host = 'astrokundliai.com';
    const protocol = 'https';
    res.type("application/xml");
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${protocol}://${host}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
  });

  app.use("/api", apiRouter);
  return app;
}

async function seedDefaultCoupons() {
  // Static coupons are disabled per user guidelines, uniquely generated dynamic coupons are generated on successful purchase
}

async function startLocalServer() {
  const app = await createExpressApp();
  await seedDefaultCoupons();
  const PORT = process.env.PORT || 3000;
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }
  app.listen(Number(PORT), "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
}

if (process.env.NETLIFY !== 'true' && !process.env.LAMBDA_TASK_ROOT && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  startLocalServer().catch(err => console.error("Failed to start server:", err));
}
