import {
  ClipboardCheck,
  GraduationCap,
  Home,
  LayoutGrid,
  Menu,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import type { AppTab, ThemeMode } from '../../types/domain'
import { Logo } from '../ui/Logo'

interface NavItem {
  id: AppTab
  label: string
  icon: typeof Home
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'classes', label: 'الأقسام', icon: LayoutGrid },
  { id: 'attendance', label: 'المواظبة', icon: ClipboardCheck },
  { id: 'grading', label: 'التقييم', icon: GraduationCap },
  { id: 'more', label: 'المزيد', icon: Menu },
] as const

interface AppShellProps {
  activeTab: AppTab
  onTabChange: (tab: AppTab) => void
  teacherName: string
  subject: string
  academicYear: string
  theme: ThemeMode
  isDark: boolean
  onToggleTheme: () => void
  children: ReactNode
}

export function AppShell({
  activeTab,
  onTabChange,
  teacherName,
  subject,
  academicYear,
  isDark,
  onToggleTheme,
  children,
}: AppShellProps) {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  )

  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const activeLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'نقطة'

  return (
    <div className="min-h-dvh bg-paper text-ink flex flex-col lg:flex-row">
      {/* شريط جانبي يمين على الحاسوب */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-surface border-l border-border-soft px-4 py-6">
        <div className="flex items-center gap-3 px-2 mb-7">
          <Logo size={40} />
          <div className="min-w-0">
            <div className="text-xl font-extrabold text-ink leading-tight">نقطة</div>
            <div className="text-xs text-ink-muted truncate">دفتر الأستاذ الرقمي</div>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1.5" aria-label="القائمة الرئيسية">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-[15px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-ink-muted hover:bg-surface-alt hover:text-ink'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-4 pt-4 border-t border-border-soft space-y-3">
          <div className="px-2">
            <div className="text-sm font-bold text-ink truncate">{teacherName || 'الأستاذ'}</div>
            <div className="text-xs text-ink-muted truncate mt-0.5">
              {[subject, academicYear].filter(Boolean).join(' • ')}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-alt text-ink text-sm font-semibold hover:opacity-90 transition cursor-pointer"
          >
            <span>{isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
            {isDark ? <Sun className="w-4 h-4 text-amber" /> : <Moon className="w-4 h-4 text-brand" />}
          </button>

          {isOffline && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-soft text-amber text-xs font-semibold">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>تعمل دون إنترنت — بياناتك محفوظة</span>
            </div>
          )}
        </div>
      </aside>

      {/* العمود الرئيسي */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* رأس علوي مدمج للهاتف */}
        <header className="lg:hidden sticky top-0 z-30 bg-surface/92 backdrop-blur-md border-b border-border-soft safe-top">
          <div className="flex items-center justify-between px-4 h-15">
            <div className="flex items-center gap-2.5 min-w-0">
              <Logo size={32} className="shrink-0" />
              <div className="min-w-0">
                <span className="text-base font-extrabold text-ink block leading-none">
                  {activeTab === 'home' ? 'نقطة' : activeLabel}
                </span>
                <span className="text-[11px] text-ink-muted block mt-1 truncate">
                  {academicYear}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isOffline && (
                <span
                  title="وضع دون إنترنت"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-soft text-amber text-xs font-bold"
                >
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>محلي</span>
                </span>
              )}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
                className="w-10 h-10 rounded-xl bg-surface-alt flex items-center justify-center text-ink hover:opacity-85 transition cursor-pointer"
              >
                {isDark ? <Sun className="w-5 h-5 text-amber" /> : <Moon className="w-5 h-5 text-brand" />}
              </button>
            </div>
          </div>
        </header>

        {/* محتوى الصفحة */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 lg:py-8">
          {children}
        </main>

        {/* شريط سفلي ثابت للهاتف: الرئيسية، الأقسام، المواظبة، التقييم، المزيد */}
        <nav
          aria-label="التنقل السفلي"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/96 backdrop-blur-md border-t border-border-soft safe-bottom"
        >
          <div className="grid grid-cols-5 h-[62px] max-w-lg mx-auto px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 rounded-2xl mx-0.5 my-1 transition-colors cursor-pointer ${
                    active ? 'text-brand bg-brand-soft/70' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className={`text-[11px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}
