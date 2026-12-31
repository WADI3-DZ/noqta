import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { NoqtaDatabase } from '../data/db'
import { createDexieRepositories } from '../data/repositories/dexieRepositories'
import type { DataRepositories } from '../data/repositories'

describe('طبقة البيانات المحلية (Dexie Repositories)', () => {
  let testDb: NoqtaDatabase
  let repos: DataRepositories

  beforeEach(() => {
    testDb = new NoqtaDatabase(`noqta_test_${Math.random().toString(36).slice(2)}`)
    repos = createDexieRepositories(testDb)
  })

  afterEach(async () => {
    await testDb.delete()
  })

  it('تهيّئ الإعدادات الافتراضية وفق إجابات الأستاذ', async () => {
    const settings = await repos.settings.get()
    expect(settings.academicYear).toBe('2026-2027')
    expect(settings.passingGrade).toBe(10)
    expect(settings.absenceDeductionPerSession).toBe(0.25)
    expect(settings.onboardingCompleted).toBe(false)

    const updated = await repos.settings.update({
      teacherName: 'أحمد بوزيد',
      schoolName: 'متوسطة الأمل',
      subject: 'الرياضيات',
      onboardingCompleted: true,
    })
    expect(updated.onboardingCompleted).toBe(true)
    expect(updated.teacherName).toBe('أحمد بوزيد')
  })

  it('تنشئ أقساماً للمتوسط (÷4) وللثانوي (÷5) مع دعم الأرشفة والحذف الناعم', async () => {
    const mid = await repos.classes.create({
      name: '1 متوسط — فوج 1',
      stage: 'middle',
      level: '1 متوسط',
      stream: null,
      techSpecialty: null,
      groupNumber: '1',
      academicYear: '2026-2027',
      colorHex: '#0F6B5B',
    })

    const high = await repos.classes.create({
      name: '2 ثانوي — علوم ت. — فوج 1',
      stage: 'high',
      level: '2 ثانوي',
      stream: 'علوم تجريبية',
      techSpecialty: null,
      groupNumber: '1',
      academicYear: '2026-2027',
      colorHex: '#B86E16',
    })

    const midCfg = await repos.gradingConfigs.getByClass(mid.id)
    const highCfg = await repos.gradingConfigs.getByClass(high.id)

    expect(midCfg?.preset).toBe('middle_div4')
    expect(midCfg?.missingGradePolicy).toBe('zero')
    expect(midCfg?.unexcusedAbsencePolicy).toBe('zero')
    expect(midCfg?.truncateWithoutRounding).toBe(true)
    expect(midCfg?.passingGrade).toBe(10)

    expect(highCfg?.preset).toBe('high_div5')
    expect(highCfg?.practicalWeight).toBe(1)

    await repos.classes.setArchived(mid.id, true)
    expect(await repos.classes.countActive()).toBe(1)

    await repos.classes.setArchived(mid.id, false)
    expect(await repos.classes.countActive()).toBe(2)

    await repos.classes.remove(mid.id)
    expect(await repos.classes.countActive()).toBe(1)
    // الحذف ناعم: يظل موجوداً في القاعدة بعلامة deletedAt للمزامنة لاحقاً
    const raw = await testDb.classes.get(mid.id)
    expect(raw?.deletedAt).not.toBeNull()
  })

  it('تحمّل بيانات التجربة وتحذفها دون المساس بالأقسام والتلاميذ الحقيقيين', async () => {
    const realClass = await repos.classes.create({
      name: '4 متوسط — حقيقي',
      stage: 'middle',
      level: '4 متوسط',
      stream: null,
      techSpecialty: null,
      groupNumber: '3',
      academicYear: '2026-2027',
      colorHex: '#0F6B5B',
    })
    await repos.students.create({
      classId: realClass.id,
      lastName: 'عماري',
      firstName: 'نور',
      gender: 'female',
    })
    const withOptional = await repos.students.create({
      classId: realClass.id,
      lastName: 'عماري',
      firstName: 'نور',
      gender: 'female',
      birthDate: '٢٠١٢-٠٤-١٤',
      registrationNumber: '٢٦-٢٠٥٠',
    })
    expect(withOptional.birthDate).toBe('2012-04-14')
    expect(withOptional.registrationNumber).toBe('26-2050')

    const loaded = await repos.demo.loadDemoData()
    expect(loaded).toEqual({ classes: 5, students: 77 })
    expect(await repos.classes.countActive()).toBe(6)
    expect(await repos.students.countActive()).toBe(79)

    // تحميل مرتين لا يضاعف البيانات
    const loadedAgain = await repos.demo.loadDemoData()
    expect(loadedAgain).toEqual({ classes: 5, students: 77 })

    const deleted = await repos.demo.deleteDemoData()
    expect(deleted).toEqual({ deletedClasses: 5, deletedStudents: 77 })

    // القسم والتلميذتان الحقيقيتان محفوظتان مع تمييزهما برقم التسجيل وتاريخ الميلاد
    expect(await repos.classes.countActive()).toBe(1)
    expect(await repos.students.countActive()).toBe(2)
    const remainingStudents = await repos.students.listByClass(realClass.id)
    expect(remainingStudents.some((s) => s.birthDate === '' && s.registrationNumber === '')).toBe(true)
    expect(remainingStudents.some((s) => s.registrationNumber === '26-2050')).toBe(true)
  })

  it('تمسح جميع البيانات عند طلب الحذف النهائي', async () => {
    await repos.demo.loadDemoData()
    await repos.wipeAllData()
    expect(await repos.classes.countActive()).toBe(0)
    expect(await repos.students.countActive()).toBe(0)
    const freshSettings = await repos.settings.get()
    expect(freshSettings.onboardingCompleted).toBe(false)
  })

  it('ترحّل تلاميذ النسخة 1 إلى النسخة 2 دون فقدان وتضيف حقلي الميلاد والتسجيل فارغين', async () => {
    const Dexie = (await import('dexie')).default
    const migDbName = `noqta_mig_${Math.random().toString(36).slice(2)}`
    const legacyDb = new Dexie(migDbName)
    legacyDb.version(1).stores({
      settings: 'id, updatedAt',
      classes: 'id, academicYear, stage, archived, isDemo, deletedAt, updatedAt',
      students: 'id, classId, lastName, gender, isDemo, deletedAt, updatedAt, [classId+deletedAt]',
      attendanceSessions: 'id, classId, date, term, isDemo, deletedAt, [classId+date]',
      attendanceRecords: 'id, sessionId, studentId, classId, status, isDemo, deletedAt',
      assessmentColumns: 'id, classId, term, category, isDemo, deletedAt, [classId+term]',
      gradingConfigs: 'id, classId, deletedAt',
      grades: 'id, columnId, studentId, classId, term, isDemo, deletedAt, [columnId+studentId]',
      backupLogs: 'id, exportedAt',
    })
    await legacyDb.table('students').put({
      id: 'old-st-1',
      createdAt: '2026-12-30T00:00:00.000Z',
      updatedAt: '2026-12-30T00:00:00.000Z',
      deletedAt: null,
      syncStatus: 'local',
      ownerId: null,
      classId: 'old-cls-1',
      lastName: 'بوزيد',
      firstName: 'أمين',
      gender: 'male',
      note: '',
      sortOrder: 1,
      isDemo: false,
    })
    legacyDb.close()

    const upgradedDb = new NoqtaDatabase(migDbName)
    try {
      const migrated = await upgradedDb.students.get('old-st-1')
      expect(migrated?.lastName).toBe('بوزيد')
      expect(migrated?.firstName).toBe('أمين')
      expect(migrated?.birthDate).toBe('')
      expect(migrated?.registrationNumber).toBe('')
    } finally {
      await upgradedDb.delete()
    }
  })
})
