import Dexie, { type Table } from 'dexie'
import type {
  AppSettings,
  AssessmentColumn,
  AttendanceRecord,
  AttendanceSession,
  BackupLog,
  ClassGroup,
  Grade,
  GradingConfig,
  Student,
} from '../types/domain'

export const DB_NAME = 'noqta_gradebook_db'

export class NoqtaDatabase extends Dexie {
  settings!: Table<AppSettings, string>
  classes!: Table<ClassGroup, string>
  students!: Table<Student, string>
  attendanceSessions!: Table<AttendanceSession, string>
  attendanceRecords!: Table<AttendanceRecord, string>
  assessmentColumns!: Table<AssessmentColumn, string>
  gradingConfigs!: Table<GradingConfig, string>
  grades!: Table<Grade, string>
  backupLogs!: Table<BackupLog, string>

  constructor(name: string = DB_NAME) {
    super(name)
    this.version(1).stores({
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

    this.version(2)
      .stores({
        students:
          'id, classId, lastName, gender, registrationNumber, isDemo, deletedAt, updatedAt, [classId+deletedAt]',
      })
      .upgrade(async (tx) => {
        await tx
          .table('students')
          .toCollection()
          .modify((student: Partial<Student>) => {
            if (typeof student.birthDate !== 'string') student.birthDate = ''
            if (typeof student.registrationNumber !== 'string') student.registrationNumber = ''
          })
      })
  }
}

export const db = new NoqtaDatabase()
