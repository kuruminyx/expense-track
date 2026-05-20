"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import { AppSidebar } from "@/components/app/app-sidebar"
import { AppTopbar } from "@/components/app/app-topbar"

export default function AppLayout({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="flex min-h-svh bg-background">
      <div className="hidden md:block w-64 shrink-0 border-r border-border/60 sticky top-0 h-svh">
        <AppSidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar />
        <main className="flex-1">
          {mounted ? children : null}
        </main>
      </div>
    </div>
  )
}
