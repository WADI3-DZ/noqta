import { useCallback, useEffect, useState } from 'react'
import { ClassFormModal } from './components/classes/ClassFormModal'
import { AppShell } from './components/layout/AppShell'
import { OnboardingScreen } from './components/onboarding/OnboardingScreen'
import { Button } from './components/ui/Button'
import { Toast, type ToastMessage, type ToastType } from './components/ui/Feedback'
import { Logo } from './components/ui/Logo'
import { Modal } from './components/ui/Modal'
import {
  repositories,
  type CreateClassInput,
  type SettingsUpdateInput,
} from './data/repositories'
import { useTheme } from './hooks/useTheme'
import { ClassesPage } from './pages/ClassesPage'
import { HomePage } from './pages/HomePage'
import { MorePage } from './pages/MorePage'
import { PhasePlaceholderPage } from './pages/PhasePlaceholderPage'
import type { AppSettings, AppTab, ClassGroup, ClassSummary } from './types/domain'
import { createId } from './utils/format'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [classSummaries, setClassSummaries] = useState<ClassSummary[]>([])
  const [demoCounts, setDemoCounts] = useState({ classes: 0, students: 0 })
  const [activeTab, setActiveTab] = useState<AppTab>('home')

  const [classModalOpen, setClassModalOpen] = useState(false)
  const [editingClass, setEditingClass] = useState<ClassGroup | null>(null)
  const [confirmDeleteDemoOpen, setConfirmDeleteDemoOpen] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const { isDark } = useTheme(settings?.theme ?? 'system')

  const showToast = useCallback((text: string, type: ToastType = 'success') => {
    const id = createId()
    setToast({ id, type, text })
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev))
    }, 3000)
  }, [])

  const refreshData = useCallback(async () => {
    const [loadedSettings, summaries, demo] = await Promise.all([
      repositories.settings.get(),
      repositories.classes.listSummaries(),
      repositories.demo.countDemoRecords(),
    ])
    setSettings(loadedSettings)
    setClassSummaries(summaries)
    setDemoCounts(demo)
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      repositories.settings.get(),
      repositories.classes.listSummaries(),
      repositories.demo.countDemoRecords(),
    ])
      .then(([loadedSettings, summaries, demo]) => {
        if (!active) return
        setSettings(loadedSettings)
        setClassSummaries(summaries)
        setDemoCounts(demo)
      })
      .catch((err) => {
        console.error('Failed to initialize local database:', err)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleCompleteOnboarding = async (data: {
    teacherName: string
    schoolName: string
    subject: string
    academicYear: string
    loadDemoData: boolean
  }) => {
    await repositories.settings.update({
      teacherName: data.teacherName,
      schoolName: data.schoolName,
      subject: data.subject,
      academicYear: data.academicYear,
      onboardingCompleted: true,
    })

    if (data.loadDemoData) {
      await repositories.demo.loadDemoData()
    }

    await refreshData()
    showToast(
      data.loadDemoData
        ? 'تم التجهيز وتحميل 5 أقسام و77 تلميذاً تجريبياً'
        : 'تم حفظ إعداداتك بنجاح',
    )
  }

  const handleUpdateSettings = async (patch: SettingsUpdateInput) => {
    const updated = await repositories.settings.update(patch)
    setSettings(updated)
    if (patch.teacherName || patch.schoolName || patch.subject || patch.academicYear) {
      showToast('تم تحديث البيانات بنجاح')
    }
  }

  const handleToggleTheme = async () => {
    const nextTheme = isDark ? 'light' : 'dark'
    await handleUpdateSettings({ theme: nextTheme })
  }

  const handleOpenAddClass = () => {
    setEditingClass(null)
    setClassModalOpen(true)
  }

  const handleOpenEditClass = (cls: ClassGroup) => {
    setEditingClass(cls)
    setClassModalOpen(true)
  }

  const handleSaveClass = async (data: CreateClassInput, editingId: string | null) => {
    if (editingId) {
      await repositories.classes.update(editingId, data)
      showToast('تم تعديل القسم بنجاح')
    } else {
      await repositories.classes.create(data)
      showToast('تمت إضافة القسم بنجاح')
    }
    await refreshData()
  }

  const handleToggleArchiveClass = async (cls: ClassGroup) => {
    await repositories.classes.setArchived(cls.id, !cls.archived)
    await refreshData()
    showToast(cls.archived ? 'تم استرجاع القسم إلى القائمة النشطة' : 'تمت أرشفة القسم بنجاح', 'info')
  }

  const handleDeleteClass = async (cls: ClassGroup) => {
    await repositories.classes.remove(cls.id)
    await refreshData()
    showToast('تم حذف القسم', 'warning')
  }

  const handleLoadDemo = async () => {
    const result = await repositories.demo.loadDemoData()
    await refreshData()
    showToast(`تم تحميل ${result.classes} أقسام و${result.students} تلميذاً تجريبياً`)
  }

  const handleDeleteDemo = async () => {
    const result = await repositories.demo.deleteDemoData()
    await refreshData()
    showToast(`تم حذف ${result.deletedClasses} أقسام و${result.deletedStudents} تلميذاً تجريبياً`, 'info')
  }

  const handleWipeAllData = async () => {
    await repositories.wipeAllData()
    setActiveTab('home')
    await refreshData()
    showToast('تم مسح جميع البيانات وإعادة الضبط', 'warning')
  }

  if (loading || !settings) {
    return (
      <div className="min-h-dvh bg-paper flex flex-col items-center justify-center gap-3">
        <Logo size={52} />
        <p className="text-sm font-semibold text-ink-muted">جاري فتح دفتر الأستاذ...</p>
      </div>
    )
  }

  if (!settings.onboardingCompleted) {
    return (
      <>
        <OnboardingScreen onComplete={handleCompleteOnboarding} />
        <Toast toast={toast} />
      </>
    )
  }

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onTabChange={setActiveTab}
        teacherName={settings.teacherName}
        subject={settings.subject}
        academicYear={settings.academicYear}
        theme={settings.theme}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      >
        {activeTab === 'home' && (
          <HomePage
            settings={settings}
            classSummaries={classSummaries}
            demoCounts={demoCounts}
            onNavigate={setActiveTab}
            onOpenAddClass={handleOpenAddClass}
            onRequestDeleteDemo={() => setConfirmDeleteDemoOpen(true)}
          />
        )}

        {activeTab === 'classes' && (
          <ClassesPage
            summaries={classSummaries}
            onAdd={handleOpenAddClass}
            onEdit={handleOpenEditClass}
            onToggleArchive={handleToggleArchiveClass}
            onDelete={handleDeleteClass}
            onLoadClassStudents={(classId) => repositories.students.listByClass(classId)}
          />
        )}

        {activeTab === 'attendance' && (
          <PhasePlaceholderPage kind="attendance" onGoToClasses={() => setActiveTab('classes')} />
        )}

        {activeTab === 'grading' && (
          <PhasePlaceholderPage kind="grading" onGoToClasses={() => setActiveTab('classes')} />
        )}

        {activeTab === 'more' && (
          <MorePage
            settings={settings}
            demoCounts={demoCounts}
            onUpdateSettings={handleUpdateSettings}
            onLoadDemo={handleLoadDemo}
            onRequestDeleteDemo={() => setConfirmDeleteDemoOpen(true)}
            onWipeAllData={handleWipeAllData}
          />
        )}
      </AppShell>

      {classModalOpen && (
        <ClassFormModal
          key={editingClass?.id ?? 'new-class'}
          open={classModalOpen}
          editingClass={editingClass}
          defaultAcademicYear={settings.academicYear}
          onClose={() => setClassModalOpen(false)}
          onSave={handleSaveClass}
        />
      )}

      <Modal
        open={confirmDeleteDemoOpen}
        onClose={() => setConfirmDeleteDemoOpen(false)}
        title="حذف بيانات التجربة"
        subtitle={`${demoCounts.classes} أقسام و${demoCounts.students} تلميذاً وهمياً`}
        footer={
          <div className="flex gap-2.5">
            <Button variant="outline" className="flex-1" onClick={() => setConfirmDeleteDemoOpen(false)}>
              إلغاء
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={async () => {
                setConfirmDeleteDemoOpen(false)
                await handleDeleteDemo()
              }}
            >
              حذف التجربة
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink-muted leading-relaxed">
          سيتم حذف الأقسام والتلاميذ الذين يحملون علامة <strong className="text-ink">تجربة</strong> فقط.
          أقسامك الحقيقية التي أضفتها بنفسك ستبقى محفوظة بالكامل.
        </p>
      </Modal>

      <Toast toast={toast} />
    </>
  )
}
