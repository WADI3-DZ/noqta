import { ShieldCheck, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ACADEMIC_YEARS, COMMON_SUBJECTS, DEFAULT_ACADEMIC_YEAR } from '../../constants/algeria'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

interface OnboardingScreenProps {
  onComplete: (data: {
    teacherName: string
    schoolName: string
    subject: string
    academicYear: string
    loadDemoData: boolean
  }) => Promise<void>
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [teacherName, setTeacherName] = useState('')
  const [schoolName, setSchoolName] = useState('')
  const [subject, setSubject] = useState('الرياضيات')
  const [academicYear, setAcademicYear] = useState<string>(DEFAULT_ACADEMIC_YEAR)
  const [loadDemoData, setLoadDemoData] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!teacherName.trim()) {
      setError('يرجى كتابة اسم الأستاذ')
      return
    }
    if (!schoolName.trim()) {
      setError('يرجى كتابة اسم المؤسسة')
      return
    }
    if (!subject.trim()) {
      setError('يرجى اختيار أو كتابة المادة')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onComplete({
        teacherName: teacherName.trim(),
        schoolName: schoolName.trim(),
        subject: subject.trim(),
        academicYear,
        loadDemoData,
      })
    } catch {
      setError('حدث خطأ أثناء حفظ الإعدادات. يرجى المحاولة مرة أخرى.')
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-dvh bg-paper flex flex-col justify-center px-4 py-8 safe-top safe-bottom">
      <div className="w-full max-w-md mx-auto animate-fade-up">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-4">
            <Logo size={64} className="shadow-md rounded-2xl" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink">مرحباً بك في نقطة</h1>
          <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
            دفتر أستاذ رقمي لأساتذة المتوسط والثانوي في الجزائر.
            <br />
            كل بياناتك تُحفظ على هاتفك وتعمل دون إنترنت.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-elevated rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <label htmlFor="onb-teacher" className="block text-sm font-bold text-ink mb-1.5">
              اسم الأستاذ(ة)
            </label>
            <input
              id="onb-teacher"
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="مثال: بن علي كمال"
              autoComplete="name"
              className="w-full h-12 px-4 rounded-xl bg-paper border border-border-strong text-ink placeholder:text-ink-subtle text-[15px] focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div>
            <label htmlFor="onb-school" className="block text-sm font-bold text-ink mb-1.5">
              المؤسسة التربوية
            </label>
            <input
              id="onb-school"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="مثال: متوسطة الشهيد... أو ثانوية..."
              className="w-full h-12 px-4 rounded-xl bg-paper border border-border-strong text-ink placeholder:text-ink-subtle text-[15px] focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div>
            <label htmlFor="onb-subject" className="block text-sm font-bold text-ink mb-1.5">
              المادة
            </label>
            <input
              id="onb-subject"
              list="algerian-subjects-list"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="اختر أو اكتب اسم المادة"
              className="w-full h-12 px-4 rounded-xl bg-paper border border-border-strong text-ink placeholder:text-ink-subtle text-[15px] focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <datalist id="algerian-subjects-list">
              {COMMON_SUBJECTS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="onb-year" className="block text-sm font-bold text-ink mb-1.5">
              السنة الدراسية
            </label>
            <select
              id="onb-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-paper border border-border-strong text-ink text-[15px] tabular-nums focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <label
            htmlFor="onb-demo"
            className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-colors ${
              loadDemoData
                ? 'bg-brand-soft/65 border-brand/35'
                : 'bg-surface-alt/60 border-border-soft'
            }`}
          >
            <input
              id="onb-demo"
              type="checkbox"
              checked={loadDemoData}
              onChange={(e) => setLoadDemoData(e.target.checked)}
              className="mt-1 w-5 h-5 accent-brand rounded shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <Sparkles className="w-4 h-4 text-amber shrink-0" />
                <span>تحميل بيانات تجربة لاستكشاف التطبيق</span>
              </div>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                يضيف 5 أقسام و77 تلميذاً بأسماء وهمية، ويمكنك حذفها بضغطة واحدة في أي وقت.
              </p>
            </div>
          </label>

          {error && (
            <p role="alert" className="text-sm font-semibold text-danger bg-danger-soft px-3.5 py-2.5 rounded-xl">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" fullWidth disabled={submitting}>
            {submitting ? 'جاري التجهيز...' : 'ابدأ العمل الآن'}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-ink-muted text-center">
          <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
          <span>لا إعلانات، لا تتبع، ولا تُرسل أي بيانات خارج هاتفك.</span>
        </div>
      </div>
    </div>
  )
}
