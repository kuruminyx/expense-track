"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { CategoryId } from "@/lib/categories"
import { INCOME_CATEGORIES } from "@/lib/categories"

export type TxType = "income" | "expense"

export interface Transaction {
  id: string
  type: TxType
  amount: number
  category: CategoryId
  note: string
  merchant?: string
  date: string // ISO
}

export interface Budget {
  category: CategoryId
  monthlyLimit: number
}

interface State {
  transactions: Transaction[]
  budgets: Budget[]
  profile: { name: string; email: string; avatar?: string }
  hydrated: boolean
  addTransaction: (t: Omit<Transaction, "id">) => void
  updateTransaction: (id: string, t: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void
  setBudget: (b: Budget) => void
  removeBudget: (cat: CategoryId) => void
  setProfile: (p: Partial<State["profile"]>) => void
  clearAll: () => void
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      transactions: [],
      budgets: [],
      profile: { name: "You", email: "" },
      hydrated: false,
      addTransaction: (t) =>
        set((s) => ({ transactions: [{ ...t, id: uid() }, ...s.transactions] })),
      updateTransaction: (id, t) =>
        set((s) => ({
          transactions: s.transactions.map((x) => (x.id === id ? { ...x, ...t } : x)),
        })),
      deleteTransaction: (id) =>
        set((s) => ({ transactions: s.transactions.filter((x) => x.id !== id) })),
      setBudget: (b) =>
        set((s) => {
          const exists = s.budgets.find((x) => x.category === b.category)
          return {
            budgets: exists
              ? s.budgets.map((x) => (x.category === b.category ? b : x))
              : [...s.budgets, b],
          }
        }),
      removeBudget: (cat) =>
        set((s) => ({ budgets: s.budgets.filter((b) => b.category !== cat) })),
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      clearAll: () =>
        set({ transactions: [], budgets: [], profile: { name: "You", email: "" } }),
    }),
    {
      name: "ledger-store-v1",
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true
      },
    }
  )
)

export function isIncomeCategory(c: CategoryId) {
  return INCOME_CATEGORIES.includes(c)
}
