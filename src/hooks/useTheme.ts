import { useEffect, useState } from 'react'
import type { ThemeMode } from '../types/domain'

function resolveDark(mode: ThemeMode): boolean {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return false
}

export function applyThemeToDocument(mode: ThemeMode): boolean {
  const isDark = resolveDark(mode)
  document.documentElement.classList.toggle('dark', isDark)
  try {
    localStorage.setItem('noqta_theme', mode)
  } catch {
    // تجاهل أخطاء التخزين المقيد
  }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', isDark ? '#161F24' : '#0F6B5B')
  }
  return isDark
}

export function useTheme(mode: ThemeMode) {
  const [systemDark, setSystemDark] = useState<boolean>(() => resolveDark('system'))

  useEffect(() => {
    applyThemeToDocument(mode)

    if (mode !== 'system' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => {
      setSystemDark(e.matches)
      applyThemeToDocument('system')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [mode])

  const isDark = mode === 'system' ? systemDark : mode === 'dark'
  return { isDark }
}
