import {
  ALGERIAN_MONTHS,
  ARABIC_WEEKDAYS,
  STREAM_SHORT_LABELS,
} from '../constants/algeria'
import type { ClassGroup } from '../types/domain'

/** توليد معرّف فريد مناسب للعمل المحلي والمزامنة المستقبلية */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export function nowIso(): string {
  return new Date().toISOString()
}

/** تحويل الأرقام المشرقية إلى أرقام قياسية 0-9 إن أُدخلت من لوحة المفاتيح */
export function normalizeDigits(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
}

/** تنسيق التاريخ بالطريقة الجزائرية وبأرقام 0-9 */
export function formatAlgerianDate(dateInput: Date | string, includeWeekday = true): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  if (Number.isNaN(date.getTime())) return ''
  const day = date.getDate()
  const month = ALGERIAN_MONTHS[date.getMonth()]
  const year = date.getFullYear()
  if (!includeWeekday) {
    return `${day} ${month} ${year}`
  }
  const weekday = ARABIC_WEEKDAYS[date.getDay()]
  return `${weekday} ${day} ${month} ${year}`
}

/** تنسيق تاريخ بصيغة YYYY-MM-DD بالطريقة الجزائرية دون انزياح المنطقة الزمنية */
export function formatDateKeyAlgerian(dateKey: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim())
  if (!match) return dateKey.trim()
  const year = Number(match[1])
  const monthIdx = Number(match[2]) - 1
  const day = Number(match[3])
  const month = ALGERIAN_MONTHS[monthIdx]
  if (!month || day < 1 || day > 31) return dateKey.trim()
  return `${day} ${month} ${year}`
}

/** صيغة تاريخ YYYY-MM-DD للتخزين الآمن */
export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** تنسيق الرقم برقمين بعد الفاصلة بدون تقريب (قطع) — متفق عليه مع الأستاذ */
export function truncateDecimals(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals)
  const epsilon = value >= 0 ? 1e-9 : -1e-9
  return Math.trunc((value + epsilon) * factor) / factor
}

export function formatScore(value: number, decimals = 2): string {
  return truncateDecimals(value, decimals).toFixed(decimals)
}

/** توليد اسم مقترح للقسم بناءً على المستوى والشعبة والفوج */
export function buildSuggestedClassName(
  level: string,
  stream: string | null,
  techSpecialty: string | null,
  groupNumber: string,
): string {
  const parts: string[] = [level]
  if (stream) {
    parts.push(STREAM_SHORT_LABELS[stream] ?? stream)
    if (stream === 'تقني رياضي' && techSpecialty) {
      parts.push(techSpecialty.replace('هندسة ', ''))
    }
  }
  if (groupNumber.trim()) {
    parts.push(`فوج ${normalizeDigits(groupNumber.trim())}`)
  }
  return parts.join(' — ')
}

export function getClassSubtitle(cls: Pick<ClassGroup, 'stage' | 'level' | 'stream' | 'techSpecialty' | 'groupNumber'>): string {
  const items: string[] = [cls.stage === 'middle' ? 'متوسط' : 'ثانوي']
  if (cls.stream) {
    items.push(cls.stream)
  }
  if (cls.techSpecialty) {
    items.push(cls.techSpecialty)
  }
  if (cls.groupNumber) {
    items.push(`فوج ${cls.groupNumber}`)
  }
  return items.join(' • ')
}
