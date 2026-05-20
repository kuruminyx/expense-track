"use client"

import { useFinances } from "@/hooks/use-finances"
import { StatCard } from "@/components/app/stat-card"
import { TransactionRow } from "@/components/app/transaction-row"
import { useStore } from "@/lib/store"
import {
  Wallet,
  TrendingDown,
  TrendingUp,
  PiggyBank,
  Sparkles,
} from "lucide-react"
import { motion } from "framer-motion"
import { formatINR } from "@/lib/format"
import { CashflowChart } from "@/components/app/charts/cashflow-chart"
import { CategoryDonut } from "@/components/app/charts/category-donut"
import { DailySpendChart } from "@/components/app/charts/daily-spend-chart"
import { HealthScore } from "@/components/app/health-score"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { TransactionDialog } from "@/components/app/transaction-dialog"
import { useState } from "react"
import type { Transaction } from "@/lib/store"

export default function DashboardPage() {
  const fin = useFinances()
  const profile = useStore((s) => s.profile)
  const [editTx, setEditTx] = useState<Transaction | null>(null)

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return "Good morning"
    if (h < 18) return "Good afternoon"
    return "Good evening"
  })()

  const recent = fin.transactions.slice(0, 7)

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="text-[13px] text-muted-foreground">{greeting},</p>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight text-balance">
            {profile.name === "You" ? "welcome back." : `${profile.name.split(" ")[0]}.`}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground text-balance">
            Here&apos;s a calm look at your money this month.
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          label="Total balance"
          value={fin.balance}
          icon={Wallet}
          accent="primary"
          delay={0}
        />
        <StatCard
          label="Income this month"
          value={fin.monthIncome}
          change={fin.incomeChange}
          icon={TrendingUp}
          delay={0}
        />
        <StatCard
          label="Spent this month"
          value={fin.monthExpense}
          change={fin.expenseChange}
          icon={TrendingDown}
          inverted
          delay={0}
        />
        <StatCard
          label="Savings"
          value={fin.savings}
          icon={PiggyBank}
          delay={0}
        />
      </div>

      {/* Charts */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-2 rounded-2xl border border-border/70 bg-card shadow-soft p-5 md:p-6"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">Cashflow</h2>
              <p className="text-xs text-muted-foreground">
                Income vs expense · last 6 months
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11.5px]">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" /> Income
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-foreground/40" /> Expense
              </span>
            </div>
          </div>
          <div className="mt-4 -mx-2">
            <CashflowChart data={fin.months} />
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl border border-border/70 bg-card shadow-soft p-5 md:p-6"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">Spend by category</h2>
              <p className="text-xs text-muted-foreground">This month</p>
            </div>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </div>
          <CategoryDonut data={fin.byCategory} total={fin.monthExpense} />
        </motion.section>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent transactions */}
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-2 rounded-2xl border border-border/70 bg-card shadow-soft p-2 md:p-3"
        >
          <div className="flex items-center justify-between px-3 pt-3 pb-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">Recent activity</h2>
              <p className="text-xs text-muted-foreground">Latest 7 transactions</p>
            </div>
            <Button variant="ghost" size="sm" asChild className="h-8 gap-1 text-xs">
              <Link href="/transactions">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
          <div className="flex flex-col gap-0.5 px-1 pb-2">
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm font-medium">No transactions yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add your first one to start tracking.
                </p>
              </div>
            ) : (
              recent.map((t, i) => (
                <TransactionRow
                  key={t.id}
                  tx={t}
                  index={i}
                  onClick={() => setEditTx(t)}
                />
              ))
            )}
          </div>
        </motion.section>

        {/* Right column: health + daily */}
        <div className="flex flex-col gap-4">
          <motion.section
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-border/70 bg-card shadow-soft p-5"
          >
            <h2 className="text-[15px] font-semibold tracking-tight">Financial health</h2>
            <p className="text-xs text-muted-foreground">
              Composite score from your cashflow
            </p>
            <HealthScore score={fin.score} />
            <div className="mt-4 grid grid-cols-2 gap-3 text-[11.5px]">
              <div className="rounded-lg bg-secondary/60 p-3">
                <div className="text-muted-foreground">Savings rate</div>
                <div className="mt-1 font-mono text-sm tabular-nums">
                  {fin.savingsRate.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-lg bg-secondary/60 p-3">
                <div className="text-muted-foreground">Avg / day</div>
                <div className="mt-1 font-mono text-sm tabular-nums">
                  {formatINR(
                    Math.round(fin.monthExpense / Math.max(1, new Date().getDate()))
                  )}
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-border/70 bg-card shadow-soft p-5"
          >
            <h2 className="text-[15px] font-semibold tracking-tight">Daily spend</h2>
            <p className="text-xs text-muted-foreground">Pattern this month</p>
            <DailySpendChart data={fin.daily} />
          </motion.section>
        </div>
      </div>

      <TransactionDialog
        open={!!editTx}
        onOpenChange={(o) => !o && setEditTx(null)}
        edit={editTx ?? undefined}
      />
    </div>
  )
}
