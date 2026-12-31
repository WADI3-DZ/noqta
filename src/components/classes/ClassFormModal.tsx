import { useState, type FormEvent } from 'react'
import {
  ACADEMIC_YEARS,
  CLASS_COLORS,
  getLevelsForStage,
  getStreamsForLevel,
  TECH_MATH_SPECIALTIES,
} from '../../constants/algeria'
import type { CreateClassInput } from '../../data/repositories'
import type { ClassGroup, EducationStage } from '../../types/domain'
import { buildSuggestedClassName, normalizeDigits } from '../../utils/format'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface ClassFormModalProps {
  open: boolean
  editingClass: ClassGroup | null
  defaultAcademicYear: string
  onClose: () => void
  onSave: (data: CreateClassInput, editingId: string | null) => Promise<void>
}

export function ClassFormModal({
  open,
  editingClass,
  defaultAcademicYear,
  onClose,
  onSave,
}: ClassFormModalProps) {
  const [stage, setStage] = useState<EducationStage>(editingClass?.stage ?? 'middle')
  const [level, setLevel] = useState(editingClass?.level ?? '1 متوسط')
  const [stream, setStream] = useState<string | null>(editingClass?.stream ?? null)
  const [techSpecialty, setTechSpecialty] = useState<string | null>(editingClass?.techSpecialty ?? null)
  const [groupNumber, setGroupNumber] = useState(editingClass?.groupNumber ?? '1')
  const [customName, setCustomName] = useState<string | null>(editingClass ? editingClass.name : null)
  const [academicYear, setAcademicYear] = useState(editingClass?.academicYear ?? defaultAcademicYear)
  const [colorHex, setColorHex] = useState<string>(editingClass?.colorHex ?? CLASS_COLORS[0].hex)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const displayedName =
    customName !== null
      ? customName
      : buildSuggestedClassName(level, stream, techSpecialty, groupNumber)

  function handleStageChange(nextStage: EducationStage) {
    setStage(nextStage)
    const levels = getLevelsForStage(nextStage)
    const nextLevel = levels[0]
    setLevel(nextLevel)
    const streams = getStreamsForLevel(nextStage, nextLevel)
    setStream(streams.length > 0 ? streams[0] : null)
    setTechSpecialty(null)
  }

  function handleLevelChange(nextLevel: string) {
    setLevel(nextLevel)
    const streams = getStreamsForLevel(stage, nextLevel)
    if (streams.length === 0) {
      setStream(null)
      setTechSpecialty(null)
    } else if (!stream || !streams.includes(stream)) {
      setStream(streams[0])
      setTechSpecialty(null)
    }
  }

  function handleStreamChange(nextStream: string) {
    setStream(nextStream)
    if (nextStream === 'تقني رياضي') {
      setTechSpecialty(TECH_MATH_SPECIALTIES[0])
    } else {
      setTechSpecialty(null)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!displayedName.trim()) {
      setError('يرجى إدخال اسم القسم')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave(
        {
          name: displayedName.trim(),
          stage,
          level,
          stream: stage === 'high' ? stream : null,
          techSpecialty: stage === 'high' && stream === 'تقني رياضي' ? techSpecialty : null,
          groupNumber: normalizeDigits(groupNumber.trim()),
          academicYear,
          colorHex,
        },
        editingClass ? editingClass.id : null,
      )
      onClose()
    } catch {
      setError('تعذّر حفظ القسم. يرجى المحاولة مجدداً.')
      setSaving(false)
    }
  }

  const levels = getLevelsForStage(stage)
  const streams = getStreamsForLevel(stage, level)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingClass ? 'تعديل القسم' : 'إضافة قسم جديد'}
      subtitle={
        stage === 'middle'
          ? 'صيغة المعدل الافتراضية للمتوسط: (تقويم مستمر + فرض + اختبار×2) ÷ 4'
          : 'صيغة المعدل الافتراضية للثانوي: (تقويم مستمر + أ.تطبيقية/شفوي + فرض + اختبار×2) ÷ 5'
      }
      footer={
        <div className="flex gap-2.5">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            إلغاء
          </Button>
          <Button type="submit" form="class-form" disabled={saving} className="flex-[1.5]">
            {saving ? 'جاري الحفظ...' : editingClass ? 'حفظ التعديلات' : 'إضافة القسم'}
          </Button>
        </div>
      }
    >
      <form id="class-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="block text-sm font-bold text-ink mb-2">الطور</span>
          <div className="grid grid-cols-2 gap-2.5">
            {(['middle', 'high'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleStageChange(s)}
                className={`h-12 rounded-xl font-bold text-sm border transition-all cursor-pointer ${
                  stage === s
                    ? 'bg-brand text-white border-brand shadow-sm'
                    : 'bg-paper text-ink border-border-strong hover:bg-surface-alt'
                }`}
              >
                {s === 'middle' ? 'التعليم المتوسط' : 'التعليم الثانوي'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label htmlFor="cls-level" className="block text-sm font-bold text-ink mb-1.5">
              المستوى
            </label>
            <select
              id="cls-level"
              value={level}
              onChange={(e) => handleLevelChange(e.target.value)}
              className="w-full h-12 px-3 rounded-xl bg-paper border border-border-strong text-ink text-[15px] focus:outline-none focus:border-brand"
            >
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cls-group" className="block text-sm font-bold text-ink mb-1.5">
              الفوج
            </label>
            <input
              id="cls-group"
              type="text"
              inputMode="text"
              value={groupNumber}
              onChange={(e) => setGroupNumber(e.target.value)}
              placeholder="1"
              className="w-full h-12 px-3 rounded-xl bg-paper border border-border-strong text-ink text-[15px] text-center tabular-nums focus:outline-none focus:border-brand"
            />
          </div>
        </div>

        {streams.length > 0 && (
          <div>
            <label htmlFor="cls-stream" className="block text-sm font-bold text-ink mb-1.5">
              الشعبة
            </label>
            <select
              id="cls-stream"
              value={stream ?? streams[0]}
              onChange={(e) => handleStreamChange(e.target.value)}
              className="w-full h-12 px-3 rounded-xl bg-paper border border-border-strong text-ink text-[15px] focus:outline-none focus:border-brand"
            >
              {streams.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        )}

        {stage === 'high' && stream === 'تقني رياضي' && (
          <div>
            <label htmlFor="cls-tech" className="block text-sm font-bold text-ink mb-1.5">
              تخصص تقني رياضي
            </label>
            <select
              id="cls-tech"
              value={techSpecialty ?? TECH_MATH_SPECIALTIES[0]}
              onChange={(e) => setTechSpecialty(e.target.value)}
              className="w-full h-12 px-3 rounded-xl bg-paper border border-border-strong text-ink text-[15px] focus:outline-none focus:border-brand"
            >
              {TECH_MATH_SPECIALTIES.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="cls-name" className="block text-sm font-bold text-ink mb-1.5">
            اسم القسم (كما يظهر في الدفتر)
          </label>
          <input
            id="cls-name"
            type="text"
            value={displayedName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="مثال: 2 ثانوي — علوم ت. — فوج 1"
            className="w-full h-12 px-4 rounded-xl bg-paper border border-border-strong text-ink text-[15px] focus:outline-none focus:border-brand"
          />
        </div>

        <div>
          <label htmlFor="cls-year" className="block text-sm font-bold text-ink mb-1.5">
            السنة الدراسية
          </label>
          <select
            id="cls-year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="w-full h-12 px-3 rounded-xl bg-paper border border-border-strong text-ink text-[15px] tabular-nums focus:outline-none focus:border-brand"
          >
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-sm font-bold text-ink mb-2">لون تمييز القسم</span>
        <div className="flex flex-wrap gap-2">
          {CLASS_COLORS.map((c) => {
            const selected = colorHex === c.hex
            return (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                aria-label={c.name}
                onClick={() => setColorHex(c.hex)}
                style={{ backgroundColor: c.hex }}
                className={`w-8 h-8 rounded-full cursor-pointer transition-transform ${
                  selected ? 'scale-110 ring-2 ring-offset-2 ring-ink' : 'opacity-85 hover:opacity-100'
                }`}
              />
            )
          })}
        </div>
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-danger bg-danger-soft px-3.5 py-2.5 rounded-xl">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
