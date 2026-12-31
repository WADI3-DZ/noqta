import {
  ArrowLeft,
  ClipboardCheck,
  GraduationCap,
  LayoutGrid,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import type { AppSettings, AppTab, ClassSummary } from '../types/domain'
import { formatAlgerianDate } from '../utils/format'

interface HomePageProps {
  settings: AppSettings
  classSummaries: ClassSummary[]
  demoCounts: { classes: number; students: number }
  onNavigate: (tab: AppTab) => void
  onOpenAddClass: () => void
  onRequestDeleteDemo: () => void
}

export function HomePage({
  settings,
  classSummaries,
  demoCounts,
  onNavigate,
  onOpenAddClass,
  onRequestDeleteDemo,
}: HomePageProps) {
  const activeSummaries = classSummaries.filter((s) => !s.classGroup.archived)
  const totalStudents = activeSummaries.reduce((sum, s) => sum + s.studentCount, 0)
  const [todayLabel] = useState(() => formatAlgerianDate(new Date(), true))

  return (
    <div className="space-y-5 animate-fade-up">
      {/* الترحيب والتاريخ الجزائري */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-ink-muted">{todayLabel}</p>
          <h1 className="text-2xl font-extrabold text-ink mt-1">
            أهلاً أستاذ {settings.teacherName.split(' ')[0] || ''}
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {[settings.subject, settings.schoolName].filter(Boolean).join(' • ')}
          </p>
        </div>

        <Button
          onClick={onOpenAddClass}
          icon={<Plus className="w-4 h-4" />}
          className="self-start sm:self-auto"
        >
          قسم جديد
        </Button>
      </section>

      {/* تنبيه بيانات التجربة مع زر حذف مباشر */}
      {(demoCounts.classes > 0 || demoCounts.students > 0) && (
        <section className="rounded-2xl border border-amber/35 bg-amber-soft/75 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-amber shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">
              <strong className="text-ink font-bold block">تتصفّح الآن بيانات تجربة</strong>
              <span className="text-ink-muted tabular-nums">
                {demoCounts.classes} أقسام و{demoCounts.students} تلميذاً وهمياً. يمكنك حذفها في أي وقت دون المساس بأقسامك الحقيقية.
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRequestDeleteDemo}
            icon={<Trash2 className="w-4 h-4 text-danger" />}
            className="shrink-0 text-danger border-danger/30 hover:bg-danger-soft"
          >
            حذف بيانات التجربة
          </Button>
        </section>
      )}

      {/* بطاقات المؤشرات الأساسية */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('classes')}
          className="card-elevated rounded-2xl p-4 text-right hover:border-brand/40 transition cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center mb-3">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-ink tabular-nums leading-none">
            {activeSummaries.length}
          </div>
          <div className="text-sm font-semibold text-ink-muted mt-1.5">الأقسام النشطة</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('classes')}
          className="card-elevated rounded-2xl p-4 text-right hover:border-brand/40 transition cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-info-soft text-info flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-3xl font-extrabold text-ink tabular-nums leading-none">
            {totalStudents}
          </div>
          <div className="text-sm font-semibold text-ink-muted mt-1.5">إجمالي التلاميذ</div>
        </button>

        <div className="card-elevated rounded-2xl p-4 text-right opacity-85">
          <div className="w-10 h-10 rounded-xl bg-surface-alt text-ink-muted flex items-center justify-center mb-3">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div className="text-xl font-bold text-ink-subtle leading-tight">المرحلة 1ج</div>
          <div className="text-xs font-medium text-ink-muted mt-1.5">غيابات وتأخرات اليوم</div>
        </div>

        <div className="card-elevated rounded-2xl p-4 text-right opacity-85">
          <div className="w-10 h-10 rounded-xl bg-surface-alt text-ink-muted flex items-center justify-center mb-3">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="text-xl font-bold text-ink-subtle leading-tight">المرحلة 1د</div>
          <div className="text-xs font-medium text-ink-muted mt-1.5">تقدّم التنقيط</div>
        </div>
      </section>

      {/* ملخص الأقسام */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">أقسامك</h2>
          <button
            type="button"
            onClick={() => onNavigate('classes')}
            className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline cursor-pointer"
          >
            <span>إدارة الكل</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {activeSummaries.length === 0 ? (
          <div className="card-elevated rounded-3xl p-6 text-center">
            <p className="text-sm text-ink-muted mb-4">
              لا توجد أقسام مضافة بعد. ابدأ بإضافة أول قسم لك.
            </p>
            <Button onClick={onOpenAddClass} icon={<Plus className="w-4 h-4" />}>
              إضافة أول قسم
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeSummaries.slice(0, 6).map(({ classGroup, studentCount }) => (
              <button
                key={classGroup.id}
                type="button"
                onClick={() => onNavigate('classes')}
                className="card-elevated rounded-2xl p-4 flex items-center justify-between gap-3 text-right hover:border-brand/40 transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-3.5 h-10 rounded-full shrink-0"
                    style={{ backgroundColor: classGroup.colorHex }}
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-ink text-[15px] truncate">{classGroup.name}</div>
                    <div className="text-xs text-ink-muted mt-0.5 truncate">
                      {classGroup.stage === 'middle' ? 'تعليم متوسط' : 'تعليم ثانوي'}
                      {classGroup.isDemo ? ' • تجربة' : ''}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-xl bg-surface-alt text-ink text-xs font-bold tabular-nums">
                  {studentCount} تلميذ
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* شريط حالة المرحلة الحالية */}
      <section className="card-elevated rounded-2xl p-4 bg-brand-soft/35 border-brand/20">
        <div className="text-sm font-bold text-brand">المرحلة 1أ جاهزة للتجربة</div>
        <p className="text-xs text-ink-muted mt-1 leading-relaxed">
          تم بناء الأساس العربي، الوضع الفاتح والداكن، العمل دون إنترنت، الإعداد الأول، إدارة الأقسام، وبيانات التجربة.
          القواعد المعتمدة محفوظة تلقائياً لكل قسم (المتوسط ÷ 4، الثانوي ÷ 5، رقمين بعد الفاصلة دون تقريب، عتبة النجاح 10.00).
        </p>
      </section>
    </div>
  )
}
