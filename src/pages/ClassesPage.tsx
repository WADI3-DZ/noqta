import {
  Archive,
  ArchiveRestore,
  Edit3,
  LayoutGrid,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Feedback'
import { Modal } from '../components/ui/Modal'
import type { ClassGroup, ClassSummary, EducationStage, Student } from '../types/domain'
import { formatDateKeyAlgerian, getClassSubtitle } from '../utils/format'

interface ClassesPageProps {
  summaries: ClassSummary[]
  onAdd: () => void
  onEdit: (cls: ClassGroup) => void
  onToggleArchive: (cls: ClassGroup) => Promise<void>
  onDelete: (cls: ClassGroup) => Promise<void>
  onLoadClassStudents: (classId: string) => Promise<Student[]>
}

export function ClassesPage({
  summaries,
  onAdd,
  onEdit,
  onToggleArchive,
  onDelete,
  onLoadClassStudents,
}: ClassesPageProps) {
  const [view, setView] = useState<'active' | 'archived'>('active')
  const [stageFilter, setStageFilter] = useState<'all' | EducationStage>('all')
  const [query, setQuery] = useState('')
  const [confirmDeleteClass, setConfirmDeleteClass] = useState<ClassGroup | null>(null)
  const [previewClass, setPreviewClass] = useState<ClassGroup | null>(null)
  const [previewStudents, setPreviewStudents] = useState<Student[]>([])
  const [loadingPreview, setLoadingPreview] = useState(false)

  const activeCount = summaries.filter((s) => !s.classGroup.archived).length
  const archivedCount = summaries.filter((s) => s.classGroup.archived).length

  const filtered = summaries.filter(({ classGroup }) => {
    if (view === 'active' && classGroup.archived) return false
    if (view === 'archived' && !classGroup.archived) return false
    if (stageFilter !== 'all' && classGroup.stage !== stageFilter) return false
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      const hay = `${classGroup.name} ${classGroup.level} ${classGroup.stream ?? ''} ${classGroup.techSpecialty ?? ''}`.toLowerCase()
      return hay.includes(q)
    }
    return true
  })

  async function openStudentsPreview(cls: ClassGroup) {
    setPreviewClass(cls)
    setLoadingPreview(true)
    try {
      const list = await onLoadClassStudents(cls.id)
      setPreviewStudents(list)
    } finally {
      setLoadingPreview(false)
    }
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* الرأس */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">الأقسام</h1>
          <p className="text-sm text-ink-muted mt-0.5 tabular-nums">
            {activeCount} نشط • {archivedCount} مؤرشف
          </p>
        </div>
        <Button onClick={onAdd} icon={<Plus className="w-4 h-4" />}>
          إضافة قسم
        </Button>
      </div>

      {/* تبويب النشطة / المؤرشفة */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-surface-alt border border-border-soft">
        <button
          type="button"
          onClick={() => setView('active')}
          className={`h-11 rounded-xl text-sm font-bold transition cursor-pointer tabular-nums ${
            view === 'active' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
          }`}
        >
          النشطة ({activeCount})
        </button>
        <button
          type="button"
          onClick={() => setView('archived')}
          className={`h-11 rounded-xl text-sm font-bold transition cursor-pointer tabular-nums ${
            view === 'archived' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
          }`}
        >
          المؤرشفة ({archivedCount})
        </button>
      </div>

      {/* بحث وفلتر الطور */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-subtle absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم القسم أو المستوى..."
            className="w-full h-11 pr-10 pl-3 rounded-xl bg-surface border border-border-soft text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-brand"
          />
        </div>

        <div className="flex gap-1.5">
          {([
            ['all', 'الكل'],
            ['middle', 'متوسط'],
            ['high', 'ثانوي'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStageFilter(key)}
              className={`h-11 px-3.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                stageFilter === key
                  ? 'bg-brand text-white border-brand'
                  : 'bg-surface text-ink-muted border-border-soft hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* قائمة الأقسام */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid className="w-7 h-7" />}
          title={view === 'active' ? 'لا توجد أقسام مطابقة' : 'الأرشيف فارغ'}
          description={
            view === 'active'
              ? 'أضف أول قسم لك لتنظيم تلاميذك ومتابعة حضورهم ونقطهم بسهولة.'
              : 'الأقسام التي تقوم بأرشفتها ستظهر هنا ويمكنك استرجاعها في أي وقت.'
          }
          action={
            view === 'active' ? (
              <Button fullWidth onClick={onAdd} icon={<Plus className="w-4 h-4" />}>
                إضافة قسم جديد
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map(({ classGroup, studentCount, maleCount, femaleCount }) => (
            <article
              key={classGroup.id}
              className="card-elevated rounded-2xl p-4 flex flex-col gap-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="w-3 h-12 rounded-full shrink-0 mt-0.5"
                    style={{ backgroundColor: classGroup.colorHex }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-extrabold text-ink leading-snug">
                        {classGroup.name}
                      </h2>
                      {classGroup.isDemo && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-soft text-amber text-[11px] font-bold">
                          تجربة
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted mt-1">{getClassSubtitle(classGroup)}</p>
                    <p className="text-[11px] text-ink-subtle mt-1 tabular-nums">
                      السنة: {classGroup.academicYear} • صيغة المعدل:{' '}
                      {classGroup.stage === 'high' ? '÷ 5' : '÷ 4'}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-left">
                  <div className="px-2.5 py-1 rounded-xl bg-brand-soft text-brand text-xs font-extrabold tabular-nums">
                    {studentCount} تلميذ
                  </div>
                  {studentCount > 0 && (
                    <div className="text-[11px] text-ink-subtle mt-1 tabular-nums">
                      {maleCount} ذ / {femaleCount} أ
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-2.5 border-t border-border-soft">
                <button
                  type="button"
                  onClick={() => openStudentsPreview(classGroup)}
                  className="min-h-[42px] rounded-xl bg-surface-alt hover:bg-brand-soft hover:text-brand text-ink text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>التلاميذ</span>
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(classGroup)}
                  className="min-h-[42px] rounded-xl bg-surface-alt hover:bg-info-soft hover:text-info text-ink text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleArchive(classGroup)}
                  className="min-h-[42px] rounded-xl bg-surface-alt hover:bg-amber-soft hover:text-amber text-ink text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  {classGroup.archived ? (
                    <>
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      <span>استرجاع</span>
                    </>
                  ) : (
                    <>
                      <Archive className="w-3.5 h-3.5" />
                      <span>أرشفة</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDeleteClass(classGroup)}
                  className="min-h-[42px] rounded-xl bg-surface-alt hover:bg-danger-soft hover:text-danger text-ink-muted text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* نافذة تأكيد حذف قسم */}
      <Modal
        open={confirmDeleteClass !== null}
        onClose={() => setConfirmDeleteClass(null)}
        title="تأكيد حذف القسم"
        subtitle={confirmDeleteClass?.name}
        footer={
          <div className="flex gap-2.5">
            <Button variant="outline" className="flex-1" onClick={() => setConfirmDeleteClass(null)}>
              إلغاء
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={async () => {
                if (!confirmDeleteClass) return
                const target = confirmDeleteClass
                setConfirmDeleteClass(null)
                await onDelete(target)
              }}
            >
              نعم، احذف
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-muted leading-relaxed">
          سيتم حذف القسم <strong className="text-ink">{confirmDeleteClass?.name}</strong> وكل تلاميذه وسجلاته.
          إن كنت تريد الاحتفاظ به للسنة القادمة، يُفضّل استخدام زر <strong>أرشفة</strong> بدلاً من الحذف.
        </p>
      </Modal>

      {/* معاينة قائمة تلاميذ القسم (الإضافة والاستيراد في المرحلة 1ب) */}
      <Modal
        open={previewClass !== null}
        onClose={() => setPreviewClass(null)}
        title={previewClass ? `تلاميذ ${previewClass.name}` : 'التلاميذ'}
        subtitle="الإضافة اليدوية واستيراد Excel/CSV ستُفعّل في المرحلة 1ب"
        footer={
          <Button variant="outline" fullWidth onClick={() => setPreviewClass(null)}>
            إغلاق
          </Button>
        }
      >
        {loadingPreview ? (
          <p className="text-sm text-ink-muted text-center py-6">جاري تحميل القائمة...</p>
        ) : previewStudents.length === 0 ? (
          <p className="text-sm text-ink-muted text-center py-6 leading-relaxed">
            لا يوجد تلاميذ في هذا القسم بعد.
            <br />
            ستتمكن في <strong>المرحلة 1ب</strong> من إضافتهم يدوياً أو استيرادهم من Excel/CSV.
          </p>
        ) : (
          <div className="divide-y divide-border-soft -my-1">
            {previewStudents.map((st, idx) => (
              <div key={st.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-surface-alt text-ink-muted text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-ink truncate">
                      {st.lastName} {st.firstName}
                    </div>
                    {(st.registrationNumber || st.birthDate) && (
                      <div className="text-[11px] text-ink-muted mt-0.5 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {st.registrationNumber && (
                          <span className="font-semibold text-ink-subtle">
                            ر.ت: {st.registrationNumber}
                          </span>
                        )}
                        {st.birthDate && (
                          <span>مواليد: {formatDateKeyAlgerian(st.birthDate)}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                    st.gender === 'female' ? 'bg-amber-soft text-amber' : 'bg-info-soft text-info'
                  }`}
                >
                  {st.gender === 'female' ? 'أنثى' : 'ذكر'}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}
