"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  BarChart3,
  Settings,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { APP_NAME } from "@/lib/categories"

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <aside className="flex h-full w-full flex-col bg-sidebar">
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-8">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-soft">
          <Sparkles className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col">
          <span className="text-[15px] font-semibold tracking-tight">{APP_NAME}</span>
          <span className="text-[11px] text-muted-foreground">Private · INR</span>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5 px-3">
        {nav.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
              )}
            >
              {active && (
                <motion.div
                  layoutId="active-nav"
                  className="absolute inset-0 rounded-lg bg-sidebar-accent"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <Icon className="relative z-10 h-[17px] w-[17px]" strokeWidth={2} />
              <span className="relative z-10 font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto p-3">
        <div className="rounded-xl border border-sidebar-border bg-gradient-to-b from-sidebar-accent/40 to-transparent p-4">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            <span className="text-xs font-medium text-foreground">A gentle nudge</span>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
            Small, regular check-ins beat big monthly audits. You&apos;ve got this.
          </p>
        </div>
      </div>
    </aside>
  )
}
