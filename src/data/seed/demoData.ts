import { DEFAULT_ACADEMIC_YEAR } from '../../constants/algeria'
import type { ClassGroup, EducationStage, Gender, Student } from '../../types/domain'
import { createId, nowIso } from '../../utils/format'

interface DemoClassSpec {
  name: string
  stage: EducationStage
  level: string
  stream: string | null
  techSpecialty: string | null
  groupNumber: string
  colorHex: string
  studentCount: number
}

/**
 * مواصفات بيانات التجربة المطلوبة: 5 أقسام و77 تلميذاً بالضبط
 * المجموع: 16 + 15 + 16 + 15 + 15 = 77 تلميذاً
 */
export const DEMO_CLASS_SPECS: readonly DemoClassSpec[] = [
  {
    name: '1 متوسط — فوج 1',
    stage: 'middle',
    level: '1 متوسط',
    stream: null,
    techSpecialty: null,
    groupNumber: '1',
    colorHex: '#0F6B5B',
    studentCount: 16,
  },
  {
    name: '3 متوسط — فوج 2',
    stage: 'middle',
    level: '3 متوسط',
    stream: null,
    techSpecialty: null,
    groupNumber: '2',
    colorHex: '#25638F',
    studentCount: 15,
  },
  {
    name: '4 متوسط — فوج 1',
    stage: 'middle',
    level: '4 متوسط',
    stream: null,
    techSpecialty: null,
    groupNumber: '1',
    colorHex: '#4B6B3B',
    studentCount: 16,
  },
  {
    name: '1 ثانوي — ج.م علوم — فوج 1',
    stage: 'high',
    level: '1 ثانوي',
    stream: 'جذع مشترك علوم وتكنولوجيا',
    techSpecialty: null,
    groupNumber: '1',
    colorHex: '#B86E16',
    studentCount: 15,
  },
  {
    name: '2 ثانوي — علوم ت. — فوج 1',
    stage: 'high',
    level: '2 ثانوي',
    stream: 'علوم تجريبية',
    techSpecialty: null,
    groupNumber: '1',
    colorHex: '#9D3B4A',
    studentCount: 15,
  },
] as const

const ALGERIAN_LAST_NAMES = [
  'بن علي', 'بوزيد', 'خالدي', 'دريس', 'عماري', 'مراد', 'بلقاسم', 'حداد',
  'مختاري', 'سعدي', 'قاسمي', 'تومي', 'راشدي', 'بن يوسف', 'زروقي', 'حمادي',
  'بوضياف', 'شريف', 'بن محمد', 'منصوري', 'لعربي', 'كريمي', 'ناصر', 'بوعلام',
  'حسين', 'بن عمر', 'غالم', 'طاهري', 'عيسى', 'بن سالم', 'فرحات', 'براهيمي',
  'سليماني', 'رحماني', 'مدني', 'مرابط', 'بشير', 'قدور', 'دحماني', 'صادقي',
] as const

const MALE_FIRST_NAMES = [
  'يوسف', 'أمين', 'محمد', 'ياسين', 'عبد الرحمن', 'بلال', 'رياض', 'أيوب',
  'إسلام', 'سيف الدين', 'زكرياء', 'حمزة', 'طارق', 'رضا', 'فارس', 'أنس',
  'هشام', 'عمر', 'كريم', 'وليد',
] as const

const FEMALE_FIRST_NAMES = [
  'أمينة', 'سارة', 'إيناس', 'مريم', 'خديجة', 'فاطمة الزهراء', 'رانيا', 'لينا',
  'شيماء', 'هديل', 'أسماء', 'نور الهدى', 'ملاك', 'سلمى', 'ياسمين', 'دعاء',
  'رحمة', 'صفاء', 'إيمان', 'نسرين',
] as const

const LEVEL_BIRTH_YEAR: Record<string, number> = {
  '1 متوسط': 2015,
  '2 متوسط': 2014,
  '3 متوسط': 2013,
  '4 متوسط': 2012,
  '1 ثانوي': 2011,
  '2 ثانوي': 2010,
  '3 ثانوي': 2009,
}

export function buildDemoDataset(academicYear: string = DEFAULT_ACADEMIC_YEAR): {
  classes: ClassGroup[]
  students: Student[]
} {
  const ts = nowIso()
  const classes: ClassGroup[] = []
  const students: Student[] = []

  let globalIndex = 0
  let maleIdx = 0
  let femaleIdx = 0

  for (const spec of DEMO_CLASS_SPECS) {
    const classId = createId()
    classes.push({
      id: classId,
      createdAt: ts,
      updatedAt: ts,
      deletedAt: null,
      syncStatus: 'local',
      ownerId: null,
      name: spec.name,
      stage: spec.stage,
      level: spec.level,
      stream: spec.stream,
      techSpecialty: spec.techSpecialty,
      groupNumber: spec.groupNumber,
      academicYear,
      colorHex: spec.colorHex,
      archived: false,
      isDemo: true,
    })

    const baseBirthYear = LEVEL_BIRTH_YEAR[spec.level] ?? 2012

    for (let i = 0; i < spec.studentCount; i++) {
      const gender: Gender = globalIndex % 2 === 0 ? 'female' : 'male'
      const lastName = ALGERIAN_LAST_NAMES[(globalIndex * 7 + i * 3) % ALGERIAN_LAST_NAMES.length]
      const firstName =
        gender === 'male'
          ? MALE_FIRST_NAMES[maleIdx++ % MALE_FIRST_NAMES.length]
          : FEMALE_FIRST_NAMES[femaleIdx++ % FEMALE_FIRST_NAMES.length]

      // نترك بعض الخانات فارغة عمداً لتوضيح أنها اختيارية
      const leaveBirthDateEmpty = globalIndex % 13 === 0
      const leaveRegEmpty = globalIndex % 17 === 0
      const month = String(((globalIndex * 5 + i) % 12) + 1).padStart(2, '0')
      const day = String(((globalIndex * 3 + i * 2) % 28) + 1).padStart(2, '0')
      const birthDate = leaveBirthDateEmpty ? '' : `${baseBirthYear}-${month}-${day}`
      const registrationNumber = leaveRegEmpty ? '' : `26-${String(1001 + globalIndex)}`

      students.push({
        id: createId(),
        createdAt: ts,
        updatedAt: ts,
        deletedAt: null,
        syncStatus: 'local',
        ownerId: null,
        classId,
        lastName,
        firstName,
        gender,
        birthDate,
        registrationNumber,
        note: '',
        sortOrder: i + 1,
        isDemo: true,
      })

      globalIndex += 1
    }
  }

  return { classes, students }
}
