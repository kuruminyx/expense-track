"use client"

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { CATEGORIES, getCategory } from "@/lib/categories"
import { formatINR } from "@/lib/format"
import { useCountUp } from "@/hooks/use-count-up"

export function CategoryDonut({
  data,
  total,
}: {
  data: Record<string, number>
  total: number
}) {
  const entries = Object.entries(data)
    .map(([k, v]) => ({ id: k, value: v, ...getCategory(k) }))
    .sort((a, b) => b.value - a.value)

  const display = useCountUp(total)

  if (entries.length === 0) {
    return (
      <div className="mt-6 flex h-[220px] items-center justify-center text-sm text-muted-foreground">
        No expenses yet this month.
      </div>
    )
  }

  const top = entries.slice(0, 4)

  return (
    <div className="mt-2">
      <div className="relative mx-auto h-[200px] w-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={entries}
              dataKey="value"
              innerRadius={68}
              outerRadius={92}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
            >
              {entries.map((e) => (
                <Cell key={e.id} fill={e.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
            Total
          </span>
          <span className="mt-0.5 text-lg font-semibold tabular-nums">
            {formatINR(display, { compact: true })}
          </span>
        </div>
      </div>

      <ul className="mt-4 flex flex-col gap-1.5">
        {top.map((e) => {
          const pct = total > 0 ? (e.value / total) * 100 : 0
          return (
            <li
              key={e.id}
              className="flex items-center justify-between gap-2 text-[12.5px]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: e.color }}
                />
                <span className="truncate">{e.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                <span className="text-muted-foreground">{pct.toFixed(0)}%</span>
                <span>{formatINR(e.value, { compact: true })}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
