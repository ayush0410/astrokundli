/**
 * Report Framework Core Types
 * Flexible, extensible data structures for Vedic Astrology & General Analytics Reports
 */

export type LanguageCode = 'en' | 'hi';

export type ReportPlanType = 
  | 'vedic_blueprint'
  | 'yearly_forecast'
  | 'kundli_matching'
  | 'gemstone_remedy'
  | 'career_wealth'
  | 'custom';

export interface BirthDetails {
  name: string;
  dob?: string;
  tob?: string;
  pob?: string;
  gender?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  ayanamsa?: string;
  sunSign?: string;
  moonSign?: string;
  ascendantSign?: string;
  nakshatra?: string;
}

export interface PartnerBirthDetails extends BirthDetails {
  partnerName: string;
}

export interface PlanetPosition {
  name: string;
  nameHi?: string;
  sign: string;
  signHi?: string;
  degree: string;
  house: number;
  nakshatra: string;
  pada?: number;
  isRetrograde?: boolean;
  isCombust?: boolean;
}

export interface DashaPeriod {
  planet: string;
  planetHi?: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  subPeriods?: DashaPeriod[];
}

export interface KeyInsightBullet {
  title: string;
  description: string;
  category?: 'direction' | 'career' | 'relationship' | 'health' | 'remedy';
  impactLevel?: 'positive' | 'neutral' | 'caution';
}

export interface RemedyItem {
  type: 'gemstone' | 'mantra' | 'rudraksha' | 'puja' | 'charity' | 'lifestyle';
  title: string;
  subtitle?: string;
  instructions: string[];
  bestTime?: string;
  icon?: string;
}

export type SectionType =
  | 'cover_page'
  | 'executive_summary'
  | 'birth_chart'
  | 'planetary_positions'
  | 'dasha_timeline'
  | 'yogas_and_doshas'
  | 'domain_insights'
  | 'remedies_and_solutions'
  | 'compatibility_scores'
  | 'custom_markdown'
  | 'disclaimer_footer';

export interface ReportSection {
  id: string;
  type: SectionType;
  title: string;
  subtitle?: string;
  order: number;
  enabled: boolean;
  pageBreakBefore?: boolean;
  pageBreakAfter?: boolean;
  data: Record<string, any>;
  customStyles?: Record<string, string>;
}

export interface ThemeColors {
  primary: string;       // e.g. '#B45309' (Amber-700)
  secondary: string;     // e.g. '#451A03' (Amber-950)
  accent: string;        // e.g. '#D97706' (Amber-600)
  background: string;    // e.g. '#FFFBEB' (Amber-50) or '#FFFFFF'
  cardBackground: string;// e.g. '#FFFFFF'
  textPrimary: string;   // e.g. '#1E293B' (Slate-800)
  textSecondary: string; // e.g. '#64748B' (Slate-500)
  border: string;        // e.g. '#FDE68A' (Amber-200)
  highlight: string;     // e.g. '#FEF3C7' (Amber-100)
}

export interface ReportTheme {
  id: string;
  name: string;
  colors: ThemeColors;
  fontFamilyHeader: string;
  fontFamilyBody: string;
  headerLogoUrl?: string;
  watermarkText?: string;
  borderPattern?: 'celestial' | 'classic' | 'minimal' | 'royal';
}

export interface HeaderFooterConfig {
  showHeader: boolean;
  showFooter: boolean;
  headerText?: string;
  footerLeftText?: string;
  showPageNumbers?: boolean;
}

export interface ReportLayoutConfig {
  layoutId: string;
  title: string;
  language: LanguageCode;
  theme: ReportTheme;
  headerFooter: HeaderFooterConfig;
  sections: ReportSection[];
}

export interface CompiledReportData {
  metadata: {
    orderId?: string;
    reportTitle: string;
    generatedAt: string;
    planType: ReportPlanType;
    language: LanguageCode;
  };
  customer: BirthDetails;
  partner?: BirthDetails;
  sections: ReportSection[];
  theme: ReportTheme;
}

export interface RenderResult {
  html: string;
  css: string;
  pageCountEstimate: number;
  sectionsCount: number;
}
