import { describe, expect, it } from 'vitest'
import {
  buildSuggestedClassName,
  formatAlgerianDate,
  formatDateKeyAlgerian,
  formatScore,
  normalizeDigits,
  truncateDecimals,
} from '../utils/format'

describe('تنسيق التاريخ الجزائري والأرقام', () => {
  it('يعرض الأشهر الجزائرية (جانفي، فيفري، جوان، جويلية، أوت) بأرقام 0-9', () => {
    expect(formatAlgerianDate(new Date(2027, 0, 12), false)).toBe('12 جانفي 2027')
    expect(formatAlgerianDate(new Date(2027, 1, 5), false)).toBe('5 فيفري 2027')
    expect(formatAlgerianDate(new Date(2027, 3, 20), false)).toBe('20 أفريل 2027')
    expect(formatAlgerianDate(new Date(2027, 5, 1), false)).toBe('1 جوان 2027')
    expect(formatAlgerianDate(new Date(2027, 6, 5), false)).toBe('5 جويلية 2027')
    expect(formatAlgerianDate(new Date(2027, 7, 20), false)).toBe('20 أوت 2027')
  })

  it('ينسّق تاريخ الميلاد YYYY-MM-DD بالطريقة الجزائرية دون انزياح اليوم', () => {
    expect(formatDateKeyAlgerian('2012-04-14')).toBe('14 أفريل 2012')
    expect(formatDateKeyAlgerian('2015-01-01')).toBe('1 جانفي 2015')
    expect(formatDateKeyAlgerian('2010-08-20')).toBe('20 أوت 2010')
  })

  it('يحوّل الأرقام المشرقية إلى قياسية 0-9', () => {
    expect(normalizeDigits('١٤,٢٥')).toBe('14,25')
    expect(normalizeDigits('فوج ٣')).toBe('فوج 3')
  })

  it('يقطع المعدل عند رقمين بعد الفاصلة بدون تقريب', () => {
    expect(truncateDecimals(12.759, 2)).toBe(12.75)
    expect(formatScore(12.759)).toBe('12.75')
    expect(formatScore(9.999)).toBe('9.99')
    expect(formatScore(10)).toBe('10.00')
    // حماية من أخطاء الفاصلة العائمة مثل 1.14 * 100 = 113.99999999999999
    expect(formatScore(1.14)).toBe('1.14')
    expect(formatScore(14.5)).toBe('14.50')
  })

  it('يبني أسماء الأقسام للمتوسط والثانوي بشكل سليم', () => {
    expect(buildSuggestedClassName('2 متوسط', null, null, '1')).toBe('2 متوسط — فوج 1')
    expect(buildSuggestedClassName('2 ثانوي', 'علوم تجريبية', null, '2')).toBe(
      '2 ثانوي — علوم ت. — فوج 2',
    )
    expect(buildSuggestedClassName('3 ثانوي', 'تقني رياضي', 'هندسة مدنية', '1')).toBe(
      '3 ثانوي — تقني ر. — مدنية — فوج 1',
    )
  })
})
