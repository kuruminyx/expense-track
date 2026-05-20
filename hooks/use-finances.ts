"use client"

import { useMemo } from "react"
import { useStore } from "@/lib/store"
import { INCOME_CATEGORIES } from "@/lib/categories"

export function useFinances() {
  const transactions = useStore((s) => s.transactions)
  const budgets = useStore((s) => s.budgets)

  return useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const inMonth = (d: Date, m: number, y: number) =>
      d.getMonth() === m && d.getFullYear() === y

    const monthTx = transactions.filter((t) => {
      const d = new Date(t.date)
      return inMonth(d, currentMonth, currentYear)
    })

    const prevDate = new Date(currentYear, currentMonth - 1, 1)
    const prevMonthTx = transactions.filter((t) => {
      const d = new Date(t.date)
      return inMonth(d, prevDate.getMonth(), prevDate.getFullYear())
    })

    const sumBy = (arr: typeof transactions, type: "income" | "expense") =>
      arr.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0)

    const monthIncome = sumBy(monthTx, "income")
    const monthExpense = sumBy(monthTx, "expense")
    const prevExpense = sumBy(prevMonthTx, "expense")
    const prevIncome = sumBy(prevMonthTx, "income")

    const totalIncome = sumBy(transactions, "income")
    const totalExpense = sumBy(transactions, "expense")
    const balance = totalIncome - totalExpense

    const savings = monthIncome - monthExpense
    const savingsRate = monthIncome > 0 ? (savings / monthIncome) * 100 : 0

    // category breakdown for current month
    const byCategory: Record<string, number> = {}
    for (const t of monthTx) {
      if (t.type !== "expense") continue
      byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount
    }

    // last 6 months income vs expense
    const months: { label: string; income: number; expense: number; key: string }[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1)
      const m = d.getMonth()
      const y = d.getFullYear()
      const arr = transactions.filter((t) => {
        const td = new Date(t.date)
        return td.getMonth() === m && td.getFullYear() === y
      })
      months.push({
        key: `${y}-${m}`,
        label: d.toLocaleString("en-IN", { month: "short" }),
        income: sumBy(arr, "income"),
        expense: sumBy(arr, "expense"),
      })
    }

    // daily expenses for current month
    const daily: { day: number; amount: number }[] = []
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
    for (let d = 1; d <= daysInMonth; d++) {
      const total = monthTx
        .filter((t) => t.type === "expense" && new Date(t.date).getDate() === d)
        .reduce((s, t) => s + t.amount, 0)
      daily.push({ day: d, amount: total })
    }

    // budgets
    const budgetStatus = budgets.map((b) => {
      const spent = byCategory[b.category] ?? 0
      return {
        ...b,
        spent,
        remaining: Math.max(0, b.monthlyLimit - spent),
        percent: b.monthlyLimit > 0 ? Math.min(100, (spent / b.monthlyLimit) * 100) : 0,
      }
    })

    const expenseChange = prevExpense > 0 ? ((monthExpense - prevExpense) / prevExpense) * 100 : 0
    const incomeChange = prevIncome > 0 ? ((monthIncome - prevIncome) / prevIncome) * 100 : 0

    // financial health score 0-100
    const score = Math.max(
      0,
      Math.min(100, Math.round(50 + savingsRate * 0.7 + (expenseChange < 0 ? 10 : -5)))
    )

    return {
      transactions,
      monthTx,
      monthIncome,
      monthExpense,
      prevExpense,
      totalIncome,
      totalExpense,
      balance,
      savings,
      savingsRate,
      byCategory,
      months,
      daily,
      budgetStatus,
      expenseChange,
      incomeChange,
      score,
      isIncome: (cat: string) => INCOME_CATEGORIES.includes(cat as never),
    }
  }, [transactions, budgets])
}
