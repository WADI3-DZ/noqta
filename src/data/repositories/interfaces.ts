import type {
  AppSettings,
  ClassGroup,
  ClassSummary,
  EducationStage,
  Gender,
  GradingConfig,
  Student,
  ThemeMode,
} from '../../types/domain'

export interface CreateClassInput {
  name: string
  stage: EducationStage
  level: string
  stream: string | null
  techSpecialty: string | null
  groupNumber: string
  academicYear: string
  colorHex: string
  isDemo?: boolean
}

export interface UpdateClassInput {
  name?: string
  stage?: EducationStage
  level?: string
  stream?: string | null
  techSpecialty?: string | null
  groupNumber?: string
  academicYear?: string
  colorHex?: string
  archived?: boolean
}

export interface CreateStudentInput {
  classId: string
  lastName: string
  firstName: string
  gender: Gender
  /** اختياري: تاريخ الميلاد بصيغة YYYY-MM-DD */
  birthDate?: string
  /** اختياري: رقم التسجيل */
  registrationNumber?: string
  note?: string
  sortOrder?: number
  isDemo?: boolean
}

export interface SettingsUpdateInput {
  onboardingCompleted?: boolean
  teacherName?: string
  schoolName?: string
  subject?: string
  academicYear?: string
  theme?: ThemeMode
  absenceAlertThreshold?: number
  absenceDeductionPerSession?: number
  passingGrade?: number
  hasDemoData?: boolean
}

export interface SettingsRepository {
  get(): Promise<AppSettings>
  update(patch: SettingsUpdateInput): Promise<AppSettings>
}

export interface ClassRepository {
  list(options?: { includeArchived?: boolean }): Promise<ClassGroup[]>
  listSummaries(): Promise<ClassSummary[]>
  getById(id: string): Promise<ClassGroup | undefined>
  create(input: CreateClassInput): Promise<ClassGroup>
  update(id: string, patch: UpdateClassInput): Promise<ClassGroup>
  setArchived(id: string, archived: boolean): Promise<ClassGroup>
  /** حذف ناعم للحفاظ على توافق المزامنة المستقبلية */
  remove(id: string): Promise<void>
  countActive(): Promise<number>
}

export interface StudentRepository {
  listByClass(classId: string): Promise<Student[]>
  listAllActive(): Promise<Student[]>
  create(input: CreateStudentInput): Promise<Student>
  countActive(): Promise<number>
}

export interface GradingConfigRepository {
  getByClass(classId: string): Promise<GradingConfig | undefined>
  createDefaultForClass(classGroup: ClassGroup): Promise<GradingConfig>
}

export interface DemoDataRepository {
  hasDemoData(): Promise<boolean>
  countDemoRecords(): Promise<{ classes: number; students: number }>
  loadDemoData(): Promise<{ classes: number; students: number }>
  deleteDemoData(): Promise<{ deletedClasses: number; deletedStudents: number }>
}

export interface DataRepositories {
  settings: SettingsRepository
  classes: ClassRepository
  students: StudentRepository
  gradingConfigs: GradingConfigRepository
  demo: DemoDataRepository
  /** حذف جميع البيانات المحلية نهائياً (بتأكيد من المستخدم) */
  wipeAllData(): Promise<void>
}
