import { ReportLayoutConfig } from '../types/report';
import { VEDIC_BLUEPRINT_TEMPLATE } from './vedicBlueprint';
import { YEARLY_FORECAST_TEMPLATE } from './yearlyForecast';
import { COMPATIBILITY_MATCHING_TEMPLATE } from './compatibilityMatching';

export * from './vedicBlueprint';
export * from './yearlyForecast';
export * from './compatibilityMatching';

export const TEMPLATE_REGISTRY: Record<string, Partial<ReportLayoutConfig>> = {
  vedic_blueprint: VEDIC_BLUEPRINT_TEMPLATE,
  yearly_forecast: YEARLY_FORECAST_TEMPLATE,
  compatibility_matching: COMPATIBILITY_MATCHING_TEMPLATE,
};

export function getTemplateById(templateId: string): Partial<ReportLayoutConfig> {
  return TEMPLATE_REGISTRY[templateId] || VEDIC_BLUEPRINT_TEMPLATE;
}
