import { describe, expect, it } from 'vitest'
import { buildDemoDataset } from '../data/seed/demoData'

describe('بيانات التجربة', () => {
  it('تنشئ 5 أقسام و77 تلميذاً بالضبط بعلامة isDemo=true', () => {
    const dataset = buildDemoDataset('2026-2027')

    expect(dataset.classes).toHaveLength(5)
    expect(dataset.students).toHaveLength(77)

    expect(dataset.classes.every((c) => c.isDemo && c.academicYear === '2026-2027')).toBe(true)
    expect(dataset.students.every((s) => s.isDemo)).toBe(true)

    // التأكد من عدم وجود معرّفات مكررة أو تلاميذ بلا قسم صالح
    const classIds = new Set(dataset.classes.map((c) => c.id))
    expect(classIds.size).toBe(5)
    expect(dataset.students.every((s) => classIds.has(s.classId))).toBe(true)
    expect(new Set(dataset.students.map((s) => s.id)).size).toBe(77)

    // التأكد من تنوّع الأطوار (متوسط وثانوي) والجنسين
    expect(dataset.classes.some((c) => c.stage === 'middle')).toBe(true)
    expect(dataset.classes.some((c) => c.stage === 'high')).toBe(true)
    expect(dataset.students.some((s) => s.gender === 'male')).toBe(true)
    expect(dataset.students.some((s) => s.gender === 'female')).toBe(true)

    // التأكد من وجود خانات تاريخ الميلاد ورقم التسجيل الاختيارية (مملوءة وفارغة)
    expect(dataset.students.some((s) => /^\d{4}-\d{2}-\d{2}$/.test(s.birthDate))).toBe(true)
    expect(dataset.students.some((s) => s.birthDate === '')).toBe(true)
    expect(dataset.students.some((s) => s.registrationNumber.length > 0)).toBe(true)
    expect(dataset.students.some((s) => s.registrationNumber === '')).toBe(true)
  })
})
