"use client"

import { motion } from "framer-motion"
import * as Icons from "lucide-react"
import { getCategory } from "@/lib/categories"
import { formatINR } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/lib/store"
import { isIncomeCategory } from "@/lib/store"

export function TransactionRow({
  tx,
  onClick,
  index = 0,
}: {
  tx: Transaction
  onClick?: () => void
  index?: number
}) {
  const cat = getCategory(tx.category)
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[cat.icon] ?? Icons.Sparkles
  const isInc = tx.type === "income" || isIncomeCategory(tx.category)
  const date = new Date(tx.date)

  return (
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.012, 0.15) }}
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary/60"
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${cat.color}1f`, color: cat.color }}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">
            {tx.merchant || cat.label}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <span>{cat.label}</span>
          <span>·</span>
          <span>
            {date.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}
          </span>
          {tx.note && (
            <>
              <span>·</span>
              <span className="truncate">{tx.note}</span>
            </>
          )}
        </div>
      </div>
      <div
        className={cn(
          "shrink-0 text-right font-mono text-sm tabular-nums",
          isInc ? "text-primary" : "text-foreground"
        )}
      >
        {isInc ? "+" : "−"}
        {formatINR(tx.amount).replace("₹", "₹")}
      </div>
    </motion.button>
  )
}
