"use client"

import { motion } from "framer-motion"
import { useCountUp } from "@/hooks/use-count-up"

export function HealthScore({ score }: { score: number }) {
  const display = useCountUp(score, 0.7)
  const r = 56
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(100, Math.max(0, score)) / 100) * c

  const label =
    score >= 80
      ? "Excellent"
      : score >= 60
      ? "Healthy"
      : score >= 40
      ? "Watchful"
      : "At risk"

  return (
    <div className="relative mt-5 flex items-center justify-center">
      <svg width="160" height="160" viewBox="0 0 160 160" className="-rotate-90">
        <circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="var(--secondary)"
          strokeWidth="10"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl tracking-tight tabular-nums">
          {Math.round(display)}
        </span>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
    </div>
  )
}
