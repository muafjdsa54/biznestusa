'use client'
import { CheckCircle2, Circle } from 'lucide-react'
import { passwordRuleResults } from '@/lib/validation'

export default function PasswordChecklist({ password }: { password: string }) {
  const rules = passwordRuleResults(password)
  return (
    <ul className="mt-2 space-y-1" aria-label="Password requirements">
      {rules.map((r) => (
        <li key={r.id} className={`flex items-center gap-1.5 text-[11px] font-semibold ${r.passed ? 'text-emerald-600' : 'text-slate-400'}`}>
          {r.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
          {r.label}
        </li>
      ))}
    </ul>
  )
}
