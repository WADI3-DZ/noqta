import {
  CheckCircle2,
  Circle,
  Lock,
  Monitor,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ACADEMIC_YEARS, COMMON_SUBJECTS } from '../constants/algeria'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import type { AppSettings, ThemeMode } from '../types/domain'

interface MorePageProps {
  settings: AppSettings
  demoCounts: { classes: number; students: number }
  onUpdateSettings: (patch: {
    teacherName?: string
    schoolName?: string
    subject?: string
    academicYear?: string
    theme?: ThemeMode
  }) => Promise<void>
  onLoadDemo: () => Promise<void>
  onRequestDeleteDemo: () => void
  onWipeAllData: () => Promise<void>
}

export function MorePage({
  settings,
  demoCounts,
  onUpdateSettings,
  onLoadDemo,
  onRequestDeleteDemo,
  onWipeAllData,
}: MorePageProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [teacherName, setTeacherName] = useState(settings.teacherName)
  const [schoolName, setSchoolName] = useState(settings.schoolName)
  const [subject, setSubject] = useState(settings.subject)
  const [academicYear, setAcademicYear] = useState(settings.academicYear)

  const [wipeOpen, setWipeOpen] = useState(false)
  const [wipeText, setWipeText] = useState('')
  const [privacyOpen, setPrivacyOpen] = useState(false)

  function openProfile() {
    setTeacherName(settings.teacherName)
    setSchoolName(settings.schoolName)
    setSubject(settings.subject)
    setAcademicYear(settings.academicYear)
    setProfileOpen(true)
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault()
    if (!teacherName.trim() || !schoolName.trim() || !subject.trim()) return
    await onUpdateSettings({
      teacherName: teacherName.trim(),
      schoolName: schoolName.trim(),
      subject: subject.trim(),
      academicYear,
    })
    setProfileOpen(false)
  }

  const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'فاتح', icon: Sun },
    { value: 'dark', label: 'داكن', icon: Moon },
    { value: 'system', label: 'تلقائي', icon: Monitor },
  ]

  const phases = [
    { label: '1أ — الأساس والإعداد والأقسام وبيانات التجربة', done: true },
    { label: '1ب — التلاميذ واستيراد Excel/CSV وكشف التكرار', done: false },
    { label: '1ج — المواظبة لكل حصة ولوحة التحكم اليومية', done: false },
    { label: '1د — التقييم (3 فصول، ÷4 و÷5، نسخ ولصق عمود)', done: false },
    { label: '1هـ — التقارير، PDF عربي، النسخ المشفر، القفل بـ 4 أرقام', done: false },
  ]

  return (
    <div className="space-y-5 animate-fade-up">
      <h1 className="text-2xl font-extrabold text-ink">المزيد</h1>

      {/* بطاقة الأستاذ */}
      <section className="card-elevated rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <UserRound className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold text-ink truncate">{settings.teacherName}</div>
            <div className="text-xs text-ink-muted truncate mt-0.5">{settings.schoolName}</div>
            <div className="text-xs text-ink-subtle truncate mt-0.5 tabular-nums">
              {settings.subject} • {settings.academicYear}
            </div>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={openProfile}>
          تعديل
        </Button>
      </section>

      {/* المظهر */}
      <section className="card-elevated rounded-2xl p-4 space-y-3">
        <div className="text-sm font-extrabold text-ink">المظهر</div>
        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map(({ value, label, icon: Icon }) => {
            const active = settings.theme === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => onUpdateSettings({ theme: value })}
                className={`min-h-[48px] rounded-xl border flex items-center justify-center gap-1.5 text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'bg-brand text-white border-brand'
                    : 'bg-paper text-ink-muted border-border-soft hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* إدارة بيانات التجربة */}
      <section className="card-elevated rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
          <Sparkles className="w-4 h-4 text-amber" />
          <span>بيانات التجربة</span>
        </div>
        <p className="text-xs text-ink-muted leading-relaxed tabular-nums">
          {demoCounts.classes > 0 || demoCounts.students > 0
            ? `توجد حالياً ${demoCounts.classes} أقسام و${demoCounts.students} تلميذاً وهمياً بعلامة «تجربة». حذفها لا يمسّ بأقسامك الحقيقية.`
            : 'لا توجد بيانات تجربة حالياً. يمكنك تحميل 5 أقسام و77 تلميذاً وهمياً للاستكشاف في أي وقت.'}
        </p>
        {demoCounts.classes > 0 || demoCounts.students > 0 ? (
          <Button
            variant="outline"
            fullWidth
            onClick={onRequestDeleteDemo}
            icon={<Trash2 className="w-4 h-4 text-danger" />}
            className="text-danger border-danger/30 hover:bg-danger-soft"
          >
            حذف بيانات التجربة نهائياً
          </Button>
        ) : (
          <Button variant="secondary" fullWidth onClick={onLoadDemo} icon={<Sparkles className="w-4 h-4" />}>
            تحميل 5 أقسام و77 تلميذاً تجريبياً
          </Button>
        )}
      </section>

      {/* الخصوصية والأمان */}
      <section className="card-elevated rounded-2xl divide-y divide-border-soft overflow-hidden">
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-surface-alt/60 transition cursor-pointer text-right"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-brand shrink-0" />
            <div>
              <div className="text-sm font-bold text-ink">سياسة الخصوصية وحماية القاصرين</div>
              <div className="text-xs text-ink-muted mt-0.5">كيف تُحفظ بياناتك على الهاتف</div>
            </div>
          </div>
        </button>

        <div className="px-4 py-4 flex items-center justify-between gap-3 opacity-75">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-ink-muted shrink-0" />
            <div>
              <div className="text-sm font-bold text-ink">القفل برقم سري (4 أرقام) + رمز استرجاع</div>
              <div className="text-xs text-ink-muted mt-0.5">والنسخ الاحتياطي المشفر — في المرحلة 1هـ</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setWipeText('')
            setWipeOpen(true)
          }}
          className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-danger-soft/60 transition cursor-pointer text-right"
        >
          <div className="flex items-center gap-3">
            <Trash2 className="w-5 h-5 text-danger shrink-0" />
            <div>
              <div className="text-sm font-bold text-danger">حذف جميع البيانات نهائياً</div>
              <div className="text-xs text-ink-muted mt-0.5">يمسح كل شيء ويعيد التطبيق للبداية</div>
            </div>
          </div>
        </button>
      </section>

      {/* حالة المراحل */}
      <section className="card-elevated rounded-2xl p-4 space-y-2.5">
        <div className="text-sm font-extrabold text-ink">تقدّم بناء «نقطة»</div>
        <div className="space-y-2">
          {phases.map((p) => (
            <div key={p.label} className="flex items-start gap-2.5 text-xs">
              {p.done ? (
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-4 h-4 text-ink-subtle shrink-0 mt-0.5" />
              )}
              <span className={p.done ? 'font-bold text-ink' : 'text-ink-muted'}>{p.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* نافذة تعديل بيانات الأستاذ */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="تعديل بيانات الأستاذ"
        footer={
          <div className="flex gap-2.5">
            <Button variant="outline" className="flex-1" onClick={() => setProfileOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" form="profile-form" className="flex-1">
              حفظ
            </Button>
          </div>
        }
      >
        <form id="profile-form" onSubmit={saveProfile} className="space-y-3.5">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-bold text-ink mb-1">اسم الأستاذ(ة)</label>
            <input
              id="prof-name"
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-paper border border-border-strong text-ink text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label htmlFor="prof-school" className="block text-sm font-bold text-ink mb-1">المؤسسة</label>
            <input
              id="prof-school"
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-paper border border-border-strong text-ink text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label htmlFor="prof-subject" className="block text-sm font-bold text-ink mb-1">المادة</label>
            <input
              id="prof-subject"
              list="prof-subjects"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-paper border border-border-strong text-ink text-sm focus:outline-none focus:border-brand"
            />
            <datalist id="prof-subjects">
              {COMMON_SUBJECTS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="prof-year" className="block text-sm font-bold text-ink mb-1">السنة الدراسية</label>
            <select
              id="prof-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-paper border border-border-strong text-ink text-sm tabular-nums focus:outline-none focus:border-brand"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* نافذة سياسة الخصوصية المختصرة */}
      <Modal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        title="سياسة الخصوصية"
        footer={
          <Button fullWidth variant="secondary" onClick={() => setPrivacyOpen(false)}>
            فهمت
          </Button>
        }
      >
        <div className="space-y-3 text-sm text-ink-muted leading-relaxed">
          <p>
            <strong className="text-ink">1. البيانات على هاتفك فقط:</strong> كل الأقسام والتلاميذ والسجلات تُحفظ محلياً داخل هاتفك عبر <span dir="ltr">IndexedDB</span> ولا تُرسل إلى أي خادم خارجي.
          </p>
          <p>
            <strong className="text-ink">2. أقل قدر من البيانات لقاصرين:</strong> الحقول الأساسية هي اللقب، الاسم، والجنس فقط. وتُضاف خانات <strong>تاريخ الميلاد</strong>، <strong>رقم التسجيل</strong>، و<strong>الملاحظة</strong> بشكل <strong>اختياري</strong> لمنع الخلط عند تشابه الأسماء في أقسام متعددة أو في الأرشيف.
          </p>
          <p>
            <strong className="text-ink">3. لا تتبع ولا إعلانات:</strong> لا توجد أي خدمات تحليل خارجية أو خطوط محمّلة من الإنترنت.
          </p>
          <p>
            <strong className="text-ink">4. تحكّم كامل:</strong> يمكنك حذف بيانات التجربة أو مسح كل البيانات نهائياً في أي وقت.
          </p>
        </div>
      </Modal>

      {/* نافذة الحذف النهائي المزدوج */}
      <Modal
        open={wipeOpen}
        onClose={() => setWipeOpen(false)}
        title="حذف جميع البيانات نهائياً"
        subtitle="هذا الإجراء لا يمكن التراجع عنه"
        footer={
          <div className="flex gap-2.5">
            <Button variant="outline" className="flex-1" onClick={() => setWipeOpen(false)}>
              إلغاء
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              disabled={wipeText.trim() !== 'حذف'}
              onClick={async () => {
                setWipeOpen(false)
                await onWipeAllData()
              }}
            >
              مسح نهائي
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-ink-muted leading-relaxed">
            سيتم مسح جميع الأقسام والتلاميذ والإعدادات من هذا الهاتف. للتأكيد اكتب كلمة{' '}
            <strong className="text-danger">حذف</strong> في المربع أدناه:
          </p>
          <input
            type="text"
            value={wipeText}
            onChange={(e) => setWipeText(e.target.value)}
            placeholder="اكتب: حذف"
            className="w-full h-12 px-4 rounded-xl bg-paper border border-danger/40 text-ink text-center font-bold focus:outline-none focus:border-danger"
          />
        </div>
      </Modal>
    </div>
  )
}
