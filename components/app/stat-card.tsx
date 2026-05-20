"use client"

import { motion } from "framer-motion"
import { useCountUp } from "@/hooks/use-count-up"
import { formatINR } from "@/lib/format"
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  label: string
  value: number
  change?: number
  icon: LucideIcon
  accent?: "primary" | "neutral"
  inverted?: boolean // for expenses, lower is good
  delay?: number
  compact?: boolean
}

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  accent = "neutral",
  inverted = false,
  delay = 0,
  compact = true,
}: Props) {
  const display = useCountUp(value)
  const isPositive = change !== undefined && (inverted ? change < 0 : change > 0)
  const isNeg = change !== undefined && change !== 0 && !isPositive

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-soft transition-colors hover:border-border"
    >
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-medium text-muted-foreground">{label}</span>
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            accent === "primary"
              ? "bg-primary/15 text-primary"
              : "bg-secondary text-foreground/80"
          )}
        >
          <Icon className="h-4 w-4" strokeWidth={2} />
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[28px] font-semibold tracking-tight tabular-nums">
          {formatINR(display, { compact })}
        </span>
      </div>
      {change !== undefined && (
        <div className="mt-2 flex items-center gap-1.5 text-[12px]">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium tabular-nums",
              isPositive && "bg-primary/15 text-primary",
              isNeg && "bg-destructive/15 text-destructive",
              !isPositive && !isNeg && "bg-secondary text-muted-foreground"
            )}
          >
            {change > 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : change < 0 ? (
              <ArrowDownRight className="h-3 w-3" />
            ) : null}
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-muted-foreground">vs last month</span>
        </div>
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/[0.07] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />
    </motion.div>
  )
}
