"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useStore } from "@/lib/store"
import { useFinances } from "@/hooks/use-finances"
import { CashflowChart } from "@/components/app/charts/cashflow-chart"
import { CategoryDonut } from "@/components/app/charts/category-donut"
import { formatINR } from "@/lib/format"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { getCategory } from "@/lib/categories"
import { ArrowDownRight, ArrowUpRight, Sparkle } from "lucide-react"
import { cn } from "@/lib/utils"

type Range = "week" | "month" | "year"

export default function AnalyticsPage() {
  const transactions = useStore((s) => s.transactions)
  const fin = useFinances()
  const [range, setRange] = useState<Range>("month")

  const periodTx = useMemo(() => {
    const now = new Date()
    const cutoff = new Date(now)
    if (range === "week") cutoff.setDate(cutoff.getDate() - 7)
    if (range === "month") cutoff.setMonth(cutoff.getMonth() - 1)
    if (range === "year") cutoff.setFullYear(cutoff.getFullYear() - 1)
    return transactions.filter((t) => new Date(t.date) >= cutoff)
  }, [transactions, range])

  const expenseByCat: Record<string, number> = {}
  let totalExp = 0
  for (const t of periodTx) {
    if (t.type !== "expense") continue
    expenseByCat[t.category] = (expenseByCat[t.category] ?? 0) + t.amount
    totalExp += t.amount
  }

  const topCats = Object.entries(expenseByCat)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k, v]) => ({ id: k, value: v, ...getCategory(k) }))

  const insights = [
    {
      title: "Top category",
      value: topCats[0] ? topCats[0].label : "—",
      detail: topCats[0]
        ? `${formatINR(topCats[0].value, { compact: true })} · ${(
            (topCats[0].value / totalExp) *
            100
          ).toFixed(0)}% of spending`
        : "Add transactions to see insights",
    },
    {
      title: "Expense trend",
      value: `${fin.expenseChange > 0 ? "+" : ""}${fin.expenseChange.toFixed(1)}%`,
      detail: fin.expenseChange < 0 ? "Spending less than last month" : "More than last month",
      trend: fin.expenseChange < 0 ? "down" : "up",
    },
    {
      title: "Best saving day",
      value: bestSavingDay(fin.daily),
      detail: "Day with lowest expense this month",
    },
  ]

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Understand patterns in how you earn and spend.
          </p>
        </div>
        <Tabs value={range} onValueChange={(v) => setRange(v as Range)}>
          <TabsList>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="year">Year</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Insights row */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {insights.map((ins, i) => (
          <motion.div
            key={ins.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-soft"
          >
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
              <Sparkle className="h-3 w-3 text-primary" /> {ins.title}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl tracking-tight">{ins.value}</span>
              {"trend" in ins && (
                <span
                  className={cn(
                    "rounded-md p-1",
                    ins.trend === "down"
                      ? "bg-primary/15 text-primary"
                      : "bg-destructive/15 text-destructive"
                  )}
                >
                  {ins.trend === "down" ? (
                    <ArrowDownRight className="h-3 w-3" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3" />
                  )}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{ins.detail}</p>
          </motion.div>
        ))}
      </div>

      {/* Cashflow + donut */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-border/70 bg-card shadow-soft p-5 md:p-6">
          <h2 className="text-[15px] font-semibold tracking-tight">Income vs Expense</h2>
          <p className="text-xs text-muted-foreground">Last 6 months trend</p>
          <div className="mt-4 -mx-2">
            <CashflowChart data={fin.months} />
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card shadow-soft p-5 md:p-6">
          <h2 className="text-[15px] font-semibold tracking-tight">Category split</h2>
          <p className="text-xs text-muted-foreground">Selected period</p>
          <CategoryDonut data={expenseByCat} total={totalExp} />
        </div>
      </div>

      {/* Top categories bar */}
      <div className="mt-4 rounded-2xl border border-border/70 bg-card shadow-soft p-5 md:p-6">
        <h2 className="text-[15px] font-semibold tracking-tight">
          Top categories this period
        </h2>
        <p className="text-xs text-muted-foreground">Where most of your money went</p>
        <div className="mt-4 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topCats}
              layout="vertical"
              margin={{ top: 0, right: 16, bottom: 0, left: 8 }}
            >
              <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" opacity={0.5} />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickFormatter={(v) => formatINR(v as number, { compact: true })}
              />
              <YAxis
                type="category"
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                width={120}
              />
              <Tooltip
                cursor={{ fill: "var(--secondary)", opacity: 0.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const d = payload[0].payload as { label: string; value: number }
                  return (
                    <div className="rounded-md border border-border bg-popover px-2.5 py-1.5 text-[11px] shadow-soft">
                      <div className="font-medium">{d.label}</div>
                      <div className="font-mono tabular-nums">{formatINR(d.value)}</div>
                    </div>
                  )
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 6, 6]} barSize={18}>
                {topCats.map((c) => (
                  <Cell key={c.id} fill={c.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function bestSavingDay(daily: { day: number; amount: number }[]) {
  const min = daily.filter((d) => d.amount > 0).sort((a, b) => a.amount - b.amount)[0]
  if (!min) return "—"
  return `Day ${min.day}`
}
