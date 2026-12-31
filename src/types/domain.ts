export type SyncStatus = 'local' | 'pending' | 'synced' | 'conflict'

export interface SyncMeta {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  syncStatus: SyncStatus
  /** مهيأ للمرحلة 2 عند إضافة الحسابات والمزامنة */
  ownerId: string | null
}

export type ThemeMode = 'light' | 'dark' | 'system'
export type EducationStage = 'middle' | 'high'
export type Gender = 'male' | 'female'
export type TermNumber = 1 | 2 | 3

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

export type AssessmentCategory =
  | 'continuous' // التقويم المستمر (أو مكوناته مثل استجواب، مشروع)
  | 'practical' // الأعمال التطبيقية / التعبير الشفوي (الثانوي)
  | 'quiz' // استجواب
  | 'project' // مشروع / بحث
  | 'test' // فرض
  | 'exam' // اختبار

export type GradeStatus = 'scored' | 'absent' | 'absent_excused' | 'missing' | 'exempt'

export interface AppSettings extends SyncMeta {
  onboardingCompleted: boolean
  teacherName: string
  schoolName: string
  subject: string
  academicYear: string
  theme: ThemeMode
  /** حد التنبيه الافتراضي للغيابات غير المبررة في الفصل */
  absenceAlertThreshold: number
  /** خصم كل غياب غير مبرر من علامة الحضور ضمن التقويم المستمر */
  absenceDeductionPerSession: number
  /** عتبة النجاح الافتراضية للتقارير (10.00) */
  passingGrade: number
  /** إعدادات القفل برقم سري (ستُفعّل في المرحلة 1هـ) */
  pinEnabled: boolean
  pinHash: string | null
  pinSalt: string | null
  recoveryCodeHash: string | null
  recoveryCodeSalt: string | null
  /** تتبع النسخ الاحتياطي */
  lastBackupAt: string | null
  backupReminderDays: number
  changesSinceBackup: number
  /** هل تم تحميل بيانات التجربة */
  hasDemoData: boolean
  /** مهيأ للمرحلة 3: موافقة صريحة على التشخيص مجهول الهوية */
  analyticsConsentAcceptedAt: string | null
}

export interface ClassGroup extends SyncMeta {
  name: string
  stage: EducationStage
  level: string
  stream: string | null
  techSpecialty: string | null
  groupNumber: string
  academicYear: string
  colorHex: string
  archived: boolean
  isDemo: boolean
}

export interface Student extends SyncMeta {
  classId: string
  lastName: string
  firstName: string
  gender: Gender
  /** اختياري: تاريخ الميلاد بصيغة YYYY-MM-DD لمنع الخلط بين تشابه الأسماء */
  birthDate: string
  /** اختياري: رقم التسجيل لمنع الخلط بين التلاميذ في أقسام متعددة أو في الأرشيف */
  registrationNumber: string
  note: string
  sortOrder: number
  isDemo: boolean
}

export interface AttendanceSession extends SyncMeta {
  classId: string
  /** YYYY-MM-DD */
  date: string
  /** الحصة المنفردة مثل: 08:00-09:00 أو الحصة 1 */
  periodLabel: string
  term: TermNumber
  note: string
  confirmedAt: string | null
  isDemo: boolean
}

export interface AttendanceRecord extends SyncMeta {
  sessionId: string
  studentId: string
  classId: string
  /** لا نخزن 'present' كسجل دائم إلا عند الحاجة؛ الافتراضي للجميع حاضر */
  status: AttendanceStatus
  reason: string
  isDemo: boolean
}

export interface AssessmentColumn extends SyncMeta {
  classId: string
  term: TermNumber
  title: string
  category: AssessmentCategory
  maxScore: number
  weight: number
  order: number
  includedInAverage: boolean
  isDemo: boolean
}

export interface GradingConfig extends SyncMeta {
  classId: string
  /** المتوسط: ÷4 | الثانوي: ÷5 | مخصص: معاملات يضبطها الأستاذ */
  preset: 'middle_div4' | 'high_div5' | 'custom_weighted'
  missingGradePolicy: 'zero' | 'exclude' | 'incomplete'
  unexcusedAbsencePolicy: 'zero' | 'exclude'
  excusedAbsencePolicy: 'exempt' | 'zero'
  decimalPlaces: number
  truncateWithoutRounding: boolean
  passingGrade: number
  continuousWeight: number
  practicalWeight: number
  testWeight: number
  examWeight: number
}

export interface Grade extends SyncMeta {
  columnId: string
  studentId: string
  classId: string
  term: TermNumber
  value: number | null
  status: GradeStatus
  note: string
  isDemo: boolean
}

export interface BackupLog extends SyncMeta {
  exportedAt: string
  recordCount: number
  encrypted: boolean
  appVersion: string
}

/** أنواع مهيأة للمرحلة 2 (المزامنة والحسابات) — لا تُبنى الآن */
export interface FutureSyncQueueItem {
  id: string
  table: string
  recordId: string
  operation: 'upsert' | 'delete'
  queuedAt: string
  attempts: number
}

export type AppTab = 'home' | 'classes' | 'attendance' | 'grading' | 'more'

export interface ClassSummary {
  classGroup: ClassGroup
  studentCount: number
  maleCount: number
  femaleCount: number
}
