import type { EducationStage } from '../types/domain'

export const ALGERIAN_MONTHS = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const

export const ARABIC_WEEKDAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const

export const ACADEMIC_YEARS = ['2025-2026', '2026-2027', '2027-2028'] as const
export const DEFAULT_ACADEMIC_YEAR = '2026-2027'

export const STAGE_LABELS: Record<EducationStage, string> = {
  middle: 'التعليم المتوسط',
  high: 'التعليم الثانوي',
}

export const MIDDLE_LEVELS = [
  '1 متوسط',
  '2 متوسط',
  '3 متوسط',
  '4 متوسط',
] as const

export const HIGH_LEVELS = [
  '1 ثانوي',
  '2 ثانوي',
  '3 ثانوي',
] as const

export const HIGH_YEAR1_STREAMS = [
  'جذع مشترك علوم وتكنولوجيا',
  'جذع مشترك آداب',
] as const

export const HIGH_YEAR2_3_STREAMS = [
  'علوم تجريبية',
  'رياضيات',
  'تقني رياضي',
  'تسيير واقتصاد',
  'آداب وفلسفة',
  'لغات أجنبية',
] as const

export const TECH_MATH_SPECIALTIES = [
  'هندسة مدنية',
  'هندسة كهربائية',
  'هندسة ميكانيكية',
  'هندسة الطرائق',
] as const

export const COMMON_SUBJECTS = [
  'اللغة العربية',
  'الرياضيات',
  'اللغة الفرنسية',
  'اللغة الإنجليزية',
  'العلوم الفيزيائية والتكنولوجيا',
  'علوم الطبيعة والحياة',
  'التاريخ والجغرافيا',
  'العلوم الإسلامية',
  'الفلسفة',
  'التربية المدنية',
  'المعلوماتية',
  'التسيير المحاسبي والمالي',
  'الاقتصاد والمناجمنت',
  'القانون',
  'اللغة الأمازيغية',
  'التربية البدنية والرياضية',
] as const

export const CLASS_COLORS = [
  { hex: '#0F6B5B', name: 'زمردي' },
  { hex: '#25638F', name: 'نيلي' },
  { hex: '#B86E16', name: 'كهرماني' },
  { hex: '#7A543E', name: 'بني دافئ' },
  { hex: '#4B6B3B', name: 'زيتوني' },
  { hex: '#9D3B4A', name: 'عنابي' },
  { hex: '#375A64', name: 'رمادي مزرق' },
  { hex: '#5D5670', name: 'خزامي هادئ' },
] as const

export function getLevelsForStage(stage: EducationStage): readonly string[] {
  return stage === 'middle' ? MIDDLE_LEVELS : HIGH_LEVELS
}

export function getStreamsForLevel(stage: EducationStage, level: string): readonly string[] {
  if (stage === 'middle') return []
  if (level === '1 ثانوي') return HIGH_YEAR1_STREAMS
  return HIGH_YEAR2_3_STREAMS
}

export const STREAM_SHORT_LABELS: Record<string, string> = {
  'جذع مشترك علوم وتكنولوجيا': 'ج.م علوم',
  'جذع مشترك آداب': 'ج.م آداب',
  'علوم تجريبية': 'علوم ت.',
  'رياضيات': 'رياضيات',
  'تقني رياضي': 'تقني ر.',
  'تسيير واقتصاد': 'تسيير',
  'آداب وفلسفة': 'آداب وفلسفة',
  'لغات أجنبية': 'لغات',
}
