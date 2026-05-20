"use client"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { formatINR } from "@/lib/format"

interface Datum {
  label: string
  income: number
  expense: number
}

export function CashflowChart({ data }: { data: Datum[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--foreground)" stopOpacity={0.18} />
              <stop offset="95%" stopColor="var(--foreground)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} opacity={0.5} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={(v) => formatINR(v as number, { compact: true }).replace("₹", "₹")}
            width={56}
          />
          <Tooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return (
                <div className="rounded-lg border border-border bg-popover/95 backdrop-blur px-3 py-2 text-xs shadow-soft">
                  <div className="font-medium">{label}</div>
                  <div className="mt-1 flex flex-col gap-0.5">
                    {payload.map((p) => (
                      <div key={p.dataKey} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-muted-foreground capitalize">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          {p.dataKey}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatINR(p.value as number)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            stroke="var(--foreground)"
            strokeOpacity={0.5}
            strokeWidth={1.5}
            fill="url(#expenseFill)"
          />
          <Area
            type="monotone"
            dataKey="income"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="url(#incomeFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
