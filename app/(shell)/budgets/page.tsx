"use client"

import { useState } from "react"
import * as Icons from "lucide-react"
import { motion } from "framer-motion"
import { useFinances } from "@/hooks/use-finances"
import { CATEGORIES, getCategory, INCOME_CATEGORIES, type CategoryId } from "@/lib/categories"
import { useStore } from "@/lib/store"
import { formatINR } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, AlertTriangle, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function BudgetsPage() {
  const fin = useFinances()
  const setBudget = useStore((s) => s.setBudget)
  const removeBudget = useStore((s) => s.removeBudget)
  const [open, setOpen] = useState(false)
  const [cat, setCat] = useState<CategoryId>("food")
  const [limit, setLimit] = useState("")

  const totalLimit = fin.budgetStatus.reduce((s, b) => s + b.monthlyLimit, 0)
  const totalSpent = fin.budgetStatus.reduce((s, b) => s + b.spent, 0)
  const overall = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0

  const submit = () => {
    const num = Number.parseFloat(limit)
    if (!num || num <= 0) {
      toast.error("Enter a valid limit")
      return
    }
    setBudget({ category: cat, monthlyLimit: Math.round(num) })
    toast.success("Budget saved")
    setOpen(false)
    setLimit("")
  }

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight">Budgets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Set spending limits per category and stay in control.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="mt-3 md:mt-0 gap-1.5">
              <Plus className="h-4 w-4" /> New budget
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[420px]">
            <DialogHeader>
              <DialogTitle>Create budget</DialogTitle>
              <DialogDescription>
                Set a monthly spending cap for any category.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid gap-2">
                <Label>Category</Label>
                <Select value={cat} onValueChange={(v) => setCat(v as CategoryId)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.filter((c) => !INCOME_CATEGORIES.includes(c.id)).map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="limit">Monthly limit (₹)</Label>
                <Input
                  id="limit"
                  inputMode="decimal"
                  placeholder="0"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="h-11 text-lg font-medium"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit}>Save budget</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Overall card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 rounded-2xl border border-border/70 bg-card p-5 md:p-6 shadow-soft"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Overall budget
            </p>
            <h2 className="mt-1 font-display text-3xl tracking-tight tabular-nums">
              {formatINR(totalSpent)}{" "}
              <span className="text-muted-foreground text-lg">
                / {formatINR(totalLimit)}
              </span>
            </h2>
          </div>
          <div className="text-right">
            <span
              className={cn(
                "text-sm font-mono tabular-nums",
                overall > 100
                  ? "text-destructive"
                  : overall > 80
                  ? "text-amber-500"
                  : "text-primary"
              )}
            >
              {overall.toFixed(0)}% used
            </span>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatINR(Math.max(0, totalLimit - totalSpent))} remaining
            </p>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, overall)}%` }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "h-full rounded-full",
              overall > 100
                ? "bg-destructive"
                : overall > 80
                ? "bg-amber-500"
                : "bg-primary"
            )}
          />
        </div>
      </motion.div>

      {/* Grid of budgets */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {fin.budgetStatus.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
            <p className="text-sm font-medium">No budgets yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create one to start tracking your spending limits.
            </p>
          </div>
        )}
        {fin.budgetStatus.map((b, i) => {
          const c = getCategory(b.category)
          const Icon =
            (Icons as unknown as Record<string, Icons.LucideIcon>)[c.icon] ?? Icons.Sparkles
          const over = b.spent > b.monthlyLimit
          const warn = b.percent > 80 && !over
          return (
            <motion.div
              key={b.category}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              className="group relative rounded-2xl border border-border/70 bg-card p-5 shadow-soft"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${c.color}1f`, color: c.color }}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{c.label}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Monthly cap · {formatINR(b.monthlyLimit, { compact: true })}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    removeBudget(b.category)
                    toast.success("Budget removed")
                  }}
                  className="opacity-0 transition-opacity group-hover:opacity-100 rounded-md p-1.5 hover:bg-secondary"
                  aria-label="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>

              <div className="mt-5 flex items-baseline justify-between">
                <div>
                  <span className="font-display text-2xl tabular-nums">
                    {formatINR(b.spent, { compact: true })}
                  </span>
                  <span className="ml-1.5 text-xs text-muted-foreground">spent</span>
                </div>
                <span
                  className={cn(
                    "text-[11px] font-mono tabular-nums",
                    over
                      ? "text-destructive"
                      : warn
                      ? "text-amber-500"
                      : "text-muted-foreground"
                  )}
                >
                  {b.percent.toFixed(0)}%
                </span>
              </div>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${b.percent}%` }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "h-full rounded-full",
                    over ? "bg-destructive" : warn ? "bg-amber-500" : "bg-primary"
                  )}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {over
                    ? `Over by ${formatINR(b.spent - b.monthlyLimit, { compact: true })}`
                    : `${formatINR(b.remaining, { compact: true })} left`}
                </span>
                {over && (
                  <span className="flex items-center gap-1 text-destructive">
                    <AlertTriangle className="h-3 w-3" /> Limit exceeded
                  </span>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
