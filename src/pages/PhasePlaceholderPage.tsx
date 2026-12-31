import { ClipboardCheck, GraduationCap } from 'lucide-react'
import { Button } from '../components/ui/Button'

interface PhasePlaceholderPageProps {
  kind: 'attendance' | 'grading'
  onGoToClasses: () => void
}

export function PhasePlaceholderPage({ kind, onGoToClasses }: PhasePlaceholderPageProps) {
  const isAttendance = kind === 'attendance'

  return (
    <div className="max-w-lg mx-auto pt-4 animate-fade-up">
      <div className="card-elevated rounded-3xl p-6 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-soft text-brand flex items-center justify-center">
          {isAttendance ? (
            <ClipboardCheck className="w-8 h-8" />
          ) : (
            <GraduationCap className="w-8 h-8" />
          )}
        </div>

        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-amber-soft text-amber text-xs font-bold mb-2">
            {isAttendance ? 'قادم في المرحلة 1ج' : 'قادم في المرحلة 1د'}
          </span>
          <h1 className="text-xl font-extrabold text-ink">
            {isAttendance ? 'سجل المواظبة لكل حصة' : 'دفتر التقييم والمعدلات'}
          </h1>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            {isAttendance
              ? 'ستُبنى هذه الشاشة لتسجيل غياب قسم من 40 تلميذاً في أقل من دقيقة بلمسة واحدة.'
              : 'ستُبنى هذه الشاشة برصد سريع للعلامات من 0 إلى 20 وحفظ تلقائي فوري لا يضيّع أي علامة.'}
          </p>
        </div>

        <div className="text-right rounded-2xl bg-paper border border-border-soft p-4 space-y-2">
          <div className="text-xs font-extrabold text-brand">القواعد التي اعتمدتها أنت لهذه الشاشة:</div>
          <ul className="text-xs text-ink-muted space-y-1.5 list-disc pr-4 leading-relaxed">
            {isAttendance ? (
              <>
                <li>الجميع حاضر افتراضياً ولمسة واحدة تغيّر الحالة (غائب / متأخر / مبرر).</li>
                <li>تسجيل الحضور لكل حصة منفردة.</li>
                <li>خصم <strong className="text-ink tabular-nums">0.25</strong> من علامة الحضور في التقويم المستمر لكل غياب غير مبرر.</li>
                <li>سجل مواظبة كامل لكل تلميذ وتنبيه عند بلوغ الحد الذي تحدده.</li>
              </>
            ) : (
              <>
                <li>المتوسط: (تقويم مستمر + فرض + اختبار×2) ÷ <strong className="text-ink tabular-nums">4</strong>.</li>
                <li>الثانوي: (تقويم مستمر + أعمال تطبيقية/شفوي + فرض + اختبار×2) ÷ <strong className="text-ink tabular-nums">5</strong>.</li>
                <li>العلامة الناقصة والغياب غير المبرر يُحسبان <strong className="text-ink tabular-nums">0</strong> افتراضياً.</li>
                <li>رقمان بعد الفاصلة بدون تقريب، وعتبة النجاح <strong className="text-ink tabular-nums">10.00</strong>.</li>
                <li>ثلاثة فصول، أعمدة مرنة، نسخ ولصق عمود كامل.</li>
              </>
            )}
          </ul>
        </div>

        <Button variant="secondary" fullWidth onClick={onGoToClasses}>
          العودة إلى الأقسام
        </Button>
      </div>
    </div>
  )
}
