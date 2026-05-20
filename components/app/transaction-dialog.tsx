"use client"

import { useState, type ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { CATEGORIES, INCOME_CATEGORIES, type CategoryId } from "@/lib/categories"
import { useStore, type Transaction } from "@/lib/store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Props {
  children?: ReactNode
  open?: boolean
  onOpenChange?: (v: boolean) => void
  edit?: Transaction
}

export function TransactionDialog({ children, open, onOpenChange, edit }: Props) {
  const [internal, setInternal] = useState(false)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internal
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setInternal

  const addTransaction = useStore((s) => s.addTransaction)
  const updateTransaction = useStore((s) => s.updateTransaction)

  const [type, setType] = useState<"income" | "expense">(edit?.type ?? "expense")
  const [amount, setAmount] = useState(edit ? String(edit.amount) : "")
  const [category, setCategory] = useState<CategoryId>(edit?.category ?? "food")
  const [merchant, setMerchant] = useState(edit?.merchant ?? "")
  const [note, setNote] = useState(edit?.note ?? "")
  const [date, setDate] = useState(
    (edit?.date ?? new Date().toISOString()).slice(0, 10)
  )

  const filteredCats = CATEGORIES.filter((c) =>
    type === "income" ? INCOME_CATEGORIES.includes(c.id) : !INCOME_CATEGORIES.includes(c.id)
  )

  const submit = () => {
    const num = Number.parseFloat(amount)
    if (!num || num <= 0) {
      toast.error("Please enter a valid amount")
      return
    }
    const payload = {
      type,
      amount: Math.round(num),
      category,
      merchant: merchant.trim() || undefined,
      note: note.trim(),
      date: new Date(date).toISOString(),
    }
    if (edit) {
      updateTransaction(edit.id, payload)
      toast.success("Transaction updated")
    } else {
      addTransaction(payload)
      toast.success("Transaction added")
    }
    setOpen(false)
    if (!edit) {
      setAmount("")
      setMerchant("")
      setNote("")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-xl tracking-tight">
            {edit ? "Edit transaction" : "Add transaction"}
          </DialogTitle>
          <DialogDescription>
            Track your money movement with a single tap.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary/60 p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setType(t)
                  setCategory(t === "income" ? "salary" : "food")
                }}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-all",
                  type === t
                    ? "bg-background text-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-11 text-lg font-medium"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as CategoryId)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {filteredCats.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="merchant">Merchant</Label>
            <Input
              id="merchant"
              placeholder="e.g. Swiggy, Uber, Amazon"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Textarea
              id="note"
              placeholder="Add a memo…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit}>{edit ? "Save changes" : "Add transaction"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
