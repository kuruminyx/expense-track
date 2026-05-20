"use client"

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts"
import { formatINR } from "@/lib/format"

export function DailySpendChart({
  data,
}: {
  data: { day: number; amount: number }[]
}) {
  return (
    <div className="mt-3 h-[140px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} barCategoryGap={2}>
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            interval={4}
          />
          <Tooltip
            cursor={{ fill: "var(--secondary)", opacity: 0.6 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload as { day: number; amount: number }
              return (
                <div className="rounded-md border border-border bg-popover px-2.5 py-1.5 text-[11px] shadow-soft">
                  <div className="text-muted-foreground">Day {d.day}</div>
                  <div className="font-mono tabular-nums">{formatINR(d.amount)}</div>
                </div>
              )
            }}
          />
          <Bar dataKey="amount" fill="var(--primary)" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
