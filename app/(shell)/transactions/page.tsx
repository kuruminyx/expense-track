"use client"

import { useMemo, useState } from "react"
import { useStore, type Transaction } from "@/lib/store"
import { TransactionRow } from "@/components/app/transaction-row"
import { TransactionDialog } from "@/components/app/transaction-dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORIES } from "@/lib/categories"
import { Plus, Search, Trash2, Pencil } from "lucide-react"
import { motion } from "framer-motion"
import { formatINR } from "@/lib/format"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"

export default function TransactionsPage() {
  const transactions = useStore((s) => s.transactions)
  const deleteTransaction = useStore((s) => s.deleteTransaction)
  const [q, setQ] = useState("")
  const [type, setType] = useState<"all" | "income" | "expense">("all")
  const [cat, setCat] = useState<string>("all")
  const [sort, setSort] = useState<"newest" | "oldest" | "high" | "low">("newest")
  const [edit, setEdit] = useState<Transaction | null>(null)
  const [confirm, setConfirm] = useState<Transaction | null>(null)

  const filtered = useMemo(() => {
    let arr = [...transactions]
    if (type !== "all") arr = arr.filter((t) => t.type === type)
    if (cat !== "all") arr = arr.filter((t) => t.category === cat)
    if (q.trim()) {
      const s = q.toLowerCase()
      arr = arr.filter(
        (t) =>
          (t.merchant?.toLowerCase().includes(s) ?? false) ||
          t.note.toLowerCase().includes(s) ||
          t.category.includes(s)
      )
    }
    arr.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return +new Date(a.date) - +new Date(b.date)
        case "high":
          return b.amount - a.amount
        case "low":
          return a.amount - b.amount
        default:
          return +new Date(b.date) - +new Date(a.date)
      }
    })
    return arr
  }, [transactions, q, type, cat, sort])

  // group by date
  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>()
    for (const t of filtered) {
      const key = new Date(t.date).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
      const list = map.get(key) ?? []
      list.push(t)
      map.set(key, list)
    }
    return Array.from(map.entries())
  }, [filtered])

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 max-w-[1400px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "entry" : "entries"} ·{" "}
            {formatINR(
              filtered.reduce(
                (s, t) => (t.type === "expense" ? s + t.amount : s),
                0
              ),
              { compact: true }
            )}{" "}
            spent
          </p>
        </div>
        <TransactionDialog>
          <Button className="mt-3 md:mt-0 gap-1.5">
            <Plus className="h-4 w-4" /> New transaction
          </Button>
        </TransactionDialog>
      </motion.div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search merchant, note, category…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
              <SelectItem value="income">Income</SelectItem>
            </SelectContent>
          </Select>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-[170px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="high">Highest amount</SelectItem>
              <SelectItem value="low">Lowest amount</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* List */}
      <div className="mt-5 rounded-2xl border border-border/70 bg-card shadow-soft p-2 md:p-3">
        {groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="mt-3 text-sm font-medium">No transactions found</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Try adjusting your filters or add a new transaction.
            </p>
          </div>
        ) : (
          groups.map(([date, txs]) => (
            <div key={date} className="mb-2">
              <div className="flex items-center justify-between px-3 pt-3 pb-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {date}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {formatINR(
                    txs.reduce(
                      (s, t) =>
                        t.type === "expense" ? s + t.amount : s - t.amount,
                      0
                    ),
                    { compact: true, signed: true }
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                {txs.map((t, i) => (
                  <div key={t.id} className="group/row relative">
                    <TransactionRow tx={t} index={i} onClick={() => setEdit(t)} />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 group-hover/row:pointer-events-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setEdit(t)
                        }}
                        className="rounded-md bg-background p-1.5 shadow-soft hover:bg-secondary"
                        aria-label="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setConfirm(t)
                        }}
                        className="rounded-md bg-background p-1.5 shadow-soft hover:bg-destructive/15 hover:text-destructive"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <TransactionDialog
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        edit={edit ?? undefined}
      />

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete transaction?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently remove{" "}
            <span className="font-medium text-foreground">
              {confirm?.merchant ?? confirm?.category}
            </span>{" "}
            of {confirm ? formatINR(confirm.amount) : ""}.
          </p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm) {
                  deleteTransaction(confirm.id)
                  toast.success("Transaction deleted")
                  setConfirm(null)
                }
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
