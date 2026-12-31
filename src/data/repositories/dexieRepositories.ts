import { DEFAULT_ACADEMIC_YEAR } from '../../constants/algeria'
import type {
  AppSettings,
  ClassGroup,
  ClassSummary,
  GradingConfig,
  Student,
} from '../../types/domain'
import { createId, normalizeDigits, nowIso } from '../../utils/format'
import type { NoqtaDatabase } from '../db'
import { buildDemoDataset } from '../seed/demoData'
import type {
  ClassRepository,
  CreateClassInput,
  CreateStudentInput,
  DataRepositories,
  DemoDataRepository,
  GradingConfigRepository,
  SettingsRepository,
  SettingsUpdateInput,
  StudentRepository,
  UpdateClassInput,
} from './interfaces'

export const SETTINGS_ID = 'default-settings'

export function createDefaultSettings(): AppSettings {
  const ts = nowIso()
  return {
    id: SETTINGS_ID,
    createdAt: ts,
    updatedAt: ts,
    deletedAt: null,
    syncStatus: 'local',
    ownerId: null,
    onboardingCompleted: false,
    teacherName: '',
    schoolName: '',
    subject: '',
    academicYear: DEFAULT_ACADEMIC_YEAR,
    theme: 'system',
    absenceAlertThreshold: 3,
    absenceDeductionPerSession: 0.25,
    passingGrade: 10,
    pinEnabled: false,
    pinHash: null,
    pinSalt: null,
    recoveryCodeHash: null,
    recoveryCodeSalt: null,
    lastBackupAt: null,
    backupReminderDays: 7,
    changesSinceBackup: 0,
    hasDemoData: false,
    analyticsConsentAcceptedAt: null,
  }
}

export function buildDefaultGradingConfig(classGroup: ClassGroup): GradingConfig {
  const ts = nowIso()
  const isHigh = classGroup.stage === 'high'
  return {
    id: createId(),
    createdAt: ts,
    updatedAt: ts,
    deletedAt: null,
    syncStatus: 'local',
    ownerId: null,
    classId: classGroup.id,
    preset: isHigh ? 'high_div5' : 'middle_div4',
    // إجابات الأستاذ المعتمدة:
    missingGradePolicy: 'zero',
    unexcusedAbsencePolicy: 'zero',
    excusedAbsencePolicy: 'exempt',
    decimalPlaces: 2,
    truncateWithoutRounding: true,
    passingGrade: 10,
    continuousWeight: 1,
    practicalWeight: isHigh ? 1 : 0,
    testWeight: 1,
    examWeight: 2,
  }
}

async function bumpChangeCounter(database: NoqtaDatabase): Promise<void> {
  const existing = await database.settings.get(SETTINGS_ID)
  if (existing) {
    await database.settings.update(SETTINGS_ID, {
      changesSinceBackup: (existing.changesSinceBackup ?? 0) + 1,
      updatedAt: nowIso(),
    })
  }
}

export function createDexieRepositories(database: NoqtaDatabase): DataRepositories {
  const settings: SettingsRepository = {
    async get(): Promise<AppSettings> {
      const existing = await database.settings.get(SETTINGS_ID)
      if (existing) return existing
      const created = createDefaultSettings()
      await database.settings.put(created)
      return created
    },

    async update(patch: SettingsUpdateInput): Promise<AppSettings> {
      const current = await this.get()
      const updated: AppSettings = {
        ...current,
        ...patch,
        updatedAt: nowIso(),
        syncStatus: 'local',
      }
      await database.settings.put(updated)
      return updated
    },
  }

  const gradingConfigs: GradingConfigRepository = {
    async getByClass(classId: string): Promise<GradingConfig | undefined> {
      return database.gradingConfigs
        .where('classId')
        .equals(classId)
        .filter((cfg) => cfg.deletedAt === null)
        .first()
    },

    async createDefaultForClass(classGroup: ClassGroup): Promise<GradingConfig> {
      const existing = await this.getByClass(classGroup.id)
      if (existing) return existing
      const cfg = buildDefaultGradingConfig(classGroup)
      await database.gradingConfigs.put(cfg)
      return cfg
    },
  }

  const classes: ClassRepository = {
    async list(options?: { includeArchived?: boolean }): Promise<ClassGroup[]> {
      const includeArchived = options?.includeArchived ?? true
      const rows = await database.classes
        .filter((c) => c.deletedAt === null && (includeArchived || !c.archived))
        .toArray()
      return rows.sort((a, b) => {
        if (a.archived !== b.archived) return a.archived ? 1 : -1
        if (a.stage !== b.stage) return a.stage === 'middle' ? -1 : 1
        return a.name.localeCompare(b.name, 'ar')
      })
    },

    async listSummaries(): Promise<ClassSummary[]> {
      const [allClasses, allStudents] = await Promise.all([
        this.list({ includeArchived: true }),
        database.students.filter((s) => s.deletedAt === null).toArray(),
      ])

      const statsMap = new Map<string, { total: number; male: number; female: number }>()
      for (const s of allStudents) {
        const entry = statsMap.get(s.classId) ?? { total: 0, male: 0, female: 0 }
        entry.total += 1
        if (s.gender === 'male') entry.male += 1
        else entry.female += 1
        statsMap.set(s.classId, entry)
      }

      return allClasses.map((classGroup) => {
        const stats = statsMap.get(classGroup.id) ?? { total: 0, male: 0, female: 0 }
        return {
          classGroup,
          studentCount: stats.total,
          maleCount: stats.male,
          femaleCount: stats.female,
        }
      })
    },

    async getById(id: string): Promise<ClassGroup | undefined> {
      const cls = await database.classes.get(id)
      return cls && cls.deletedAt === null ? cls : undefined
    },

    async create(input: CreateClassInput): Promise<ClassGroup> {
      const ts = nowIso()
      const cls: ClassGroup = {
        id: createId(),
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        syncStatus: 'local',
        ownerId: null,
        name: input.name.trim(),
        stage: input.stage,
        level: input.level,
        stream: input.stage === 'high' ? input.stream : null,
        techSpecialty: input.stage === 'high' && input.stream === 'تقني رياضي' ? input.techSpecialty : null,
        groupNumber: input.groupNumber.trim(),
        academicYear: input.academicYear.trim(),
        colorHex: input.colorHex,
        archived: false,
        isDemo: input.isDemo ?? false,
      }
      await database.transaction('rw', [database.classes, database.gradingConfigs, database.settings], async () => {
        await database.classes.put(cls)
        await database.gradingConfigs.put(buildDefaultGradingConfig(cls))
        await bumpChangeCounter(database)
      })
      return cls
    },

    async update(id: string, patch: UpdateClassInput): Promise<ClassGroup> {
      const existing = await database.classes.get(id)
      if (!existing || existing.deletedAt !== null) {
        throw new Error('القسم غير موجود')
      }
      const nextStage = patch.stage ?? existing.stage
      const nextStream = nextStage === 'high' ? (patch.stream !== undefined ? patch.stream : existing.stream) : null
      const nextTech =
        nextStage === 'high' && nextStream === 'تقني رياضي'
          ? patch.techSpecialty !== undefined
            ? patch.techSpecialty
            : existing.techSpecialty
          : null

      const updated: ClassGroup = {
        ...existing,
        ...patch,
        name: (patch.name ?? existing.name).trim(),
        stage: nextStage,
        stream: nextStream,
        techSpecialty: nextTech,
        groupNumber: (patch.groupNumber ?? existing.groupNumber).trim(),
        updatedAt: nowIso(),
        syncStatus: 'local',
      }
      await database.transaction('rw', [database.classes, database.gradingConfigs, database.settings], async () => {
        await database.classes.put(updated)
        // إن تغيّر الطور نحدّث الصيغة الافتراضية فقط إن لم يغيّرها الأستاذ إلى مخصّصة
        if (existing.stage !== nextStage) {
          const cfg = await database.gradingConfigs
            .where('classId')
            .equals(id)
            .filter((item) => item.deletedAt === null)
            .first()
          if (cfg && cfg.preset !== 'custom_weighted') {
            await database.gradingConfigs.update(cfg.id, {
              preset: nextStage === 'high' ? 'high_div5' : 'middle_div4',
              practicalWeight: nextStage === 'high' ? 1 : 0,
              updatedAt: nowIso(),
            })
          }
        }
        await bumpChangeCounter(database)
      })
      return updated
    },

    async setArchived(id: string, archived: boolean): Promise<ClassGroup> {
      return this.update(id, { archived })
    },

    async remove(id: string): Promise<void> {
      const ts = nowIso()
      await database.transaction(
        'rw',
        [
          database.classes,
          database.students,
          database.attendanceSessions,
          database.attendanceRecords,
          database.assessmentColumns,
          database.gradingConfigs,
          database.grades,
          database.settings,
        ],
        async () => {
          await database.classes.update(id, { deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await database.students
            .where('classId')
            .equals(id)
            .modify({ deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await database.attendanceSessions
            .where('classId')
            .equals(id)
            .modify({ deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await database.attendanceRecords
            .where('classId')
            .equals(id)
            .modify({ deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await database.assessmentColumns
            .where('classId')
            .equals(id)
            .modify({ deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await database.gradingConfigs
            .where('classId')
            .equals(id)
            .modify({ deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await database.grades
            .where('classId')
            .equals(id)
            .modify({ deletedAt: ts, updatedAt: ts, syncStatus: 'local' })
          await bumpChangeCounter(database)
        },
      )
    },

    async countActive(): Promise<number> {
      return database.classes.filter((c) => c.deletedAt === null && !c.archived).count()
    },
  }

  const students: StudentRepository = {
    async listByClass(classId: string): Promise<Student[]> {
      const rows = await database.students
        .where('classId')
        .equals(classId)
        .filter((s) => s.deletedAt === null)
        .toArray()
      return rows.sort((a, b) => {
        const ln = a.lastName.localeCompare(b.lastName, 'ar')
        if (ln !== 0) return ln
        return a.firstName.localeCompare(b.firstName, 'ar')
      })
    },

    async listAllActive(): Promise<Student[]> {
      const activeClassIds = new Set(
        (await database.classes.filter((c) => c.deletedAt === null && !c.archived).toArray()).map((c) => c.id),
      )
      return database.students
        .filter((s) => s.deletedAt === null && activeClassIds.has(s.classId))
        .toArray()
    },

    async create(input: CreateStudentInput): Promise<Student> {
      const ts = nowIso()
      const student: Student = {
        id: createId(),
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        syncStatus: 'local',
        ownerId: null,
        classId: input.classId,
        lastName: input.lastName.trim(),
        firstName: input.firstName.trim(),
        gender: input.gender,
        birthDate: normalizeDigits((input.birthDate ?? '').trim()),
        registrationNumber: normalizeDigits((input.registrationNumber ?? '').trim()),
        note: (input.note ?? '').trim(),
        sortOrder: input.sortOrder ?? 0,
        isDemo: input.isDemo ?? false,
      }
      await database.transaction('rw', [database.students, database.settings], async () => {
        await database.students.put(student)
        await bumpChangeCounter(database)
      })
      return student
    },

    async countActive(): Promise<number> {
      const all = await this.listAllActive()
      return all.length
    },
  }

  const demo: DemoDataRepository = {
    async hasDemoData(): Promise<boolean> {
      const counts = await this.countDemoRecords()
      return counts.classes > 0 || counts.students > 0
    },

    async countDemoRecords(): Promise<{ classes: number; students: number }> {
      const [demoClasses, demoStudents] = await Promise.all([
        database.classes.filter((c) => c.isDemo && c.deletedAt === null).count(),
        database.students.filter((s) => s.isDemo && s.deletedAt === null).count(),
      ])
      return { classes: demoClasses, students: demoStudents }
    },

    async loadDemoData(): Promise<{ classes: number; students: number }> {
      const existingCount = await this.countDemoRecords()
      if (existingCount.classes > 0) {
        await settings.update({ hasDemoData: true })
        return existingCount
      }
      const currentSettings = await settings.get()
      const dataset = buildDemoDataset(currentSettings.academicYear)
      const configs = dataset.classes.map((c) => buildDefaultGradingConfig(c))

      await database.transaction(
        'rw',
        [database.classes, database.students, database.gradingConfigs, database.settings],
        async () => {
          await database.classes.bulkPut(dataset.classes)
          await database.students.bulkPut(dataset.students)
          await database.gradingConfigs.bulkPut(configs)
          await database.settings.update(SETTINGS_ID, {
            hasDemoData: true,
            updatedAt: nowIso(),
          })
        },
      )

      return {
        classes: dataset.classes.length,
        students: dataset.students.length,
      }
    },

    async deleteDemoData(): Promise<{ deletedClasses: number; deletedStudents: number }> {
      const ts = nowIso()
      let deletedClasses = 0
      let deletedStudents = 0

      await database.transaction(
        'rw',
        [
          database.classes,
          database.students,
          database.attendanceSessions,
          database.attendanceRecords,
          database.assessmentColumns,
          database.gradingConfigs,
          database.grades,
          database.settings,
        ],
        async () => {
          const demoClassRows = await database.classes.filter((c) => c.isDemo).toArray()
          const demoClassIds = new Set(demoClassRows.map((c) => c.id))
          deletedClasses = demoClassRows.filter((c) => c.deletedAt === null).length

          const demoStudentRows = await database.students
            .filter((s) => s.isDemo || demoClassIds.has(s.classId))
            .toArray()
          deletedStudents = demoStudentRows.filter((s) => s.deletedAt === null).length

          // حذف نهائي للبيانات التجريبية لإبقاء الخزانة نظيفة تماماً دون المساس ببيانات الأستاذ
          await database.classes.bulkDelete(demoClassRows.map((c) => c.id))
          await database.students.bulkDelete(demoStudentRows.map((s) => s.id))

          if (demoClassIds.size > 0) {
            const configsToDelete = await database.gradingConfigs
              .filter((cfg) => demoClassIds.has(cfg.classId))
              .primaryKeys()
            await database.gradingConfigs.bulkDelete(configsToDelete)
          }

          const demoSessionIds = await database.attendanceSessions
            .filter((s) => s.isDemo || demoClassIds.has(s.classId))
            .primaryKeys()
          if (demoSessionIds.length > 0) await database.attendanceSessions.bulkDelete(demoSessionIds)

          const demoRecordIds = await database.attendanceRecords
            .filter((r) => r.isDemo || demoClassIds.has(r.classId))
            .primaryKeys()
          if (demoRecordIds.length > 0) await database.attendanceRecords.bulkDelete(demoRecordIds)

          const demoColIds = await database.assessmentColumns
            .filter((c) => c.isDemo || demoClassIds.has(c.classId))
            .primaryKeys()
          if (demoColIds.length > 0) await database.assessmentColumns.bulkDelete(demoColIds)

          const demoGradeIds = await database.grades
            .filter((g) => g.isDemo || demoClassIds.has(g.classId))
            .primaryKeys()
          if (demoGradeIds.length > 0) await database.grades.bulkDelete(demoGradeIds)

          await database.settings.update(SETTINGS_ID, {
            hasDemoData: false,
            updatedAt: ts,
          })
        },
      )

      return { deletedClasses, deletedStudents }
    },
  }

  async function wipeAllData(): Promise<void> {
    await database.transaction(
      'rw',
      [
        database.settings,
        database.classes,
        database.students,
        database.attendanceSessions,
        database.attendanceRecords,
        database.assessmentColumns,
        database.gradingConfigs,
        database.grades,
        database.backupLogs,
      ],
      async () => {
        await Promise.all([
          database.classes.clear(),
          database.students.clear(),
          database.attendanceSessions.clear(),
          database.attendanceRecords.clear(),
          database.assessmentColumns.clear(),
          database.gradingConfigs.clear(),
          database.grades.clear(),
          database.backupLogs.clear(),
          database.settings.clear(),
        ])
      },
    )
  }

  return {
    settings,
    classes,
    students,
    gradingConfigs,
    demo,
    wipeAllData,
  }
}
