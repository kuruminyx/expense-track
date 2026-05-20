"use client"

import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { Menu, Moon, Search, Sun, Plus, Command } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { AppSidebar } from "./app-sidebar"
import { useStore } from "@/lib/store"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { TransactionDialog } from "./transaction-dialog"
import { CommandPalette } from "./command-palette"

export function AppTopbar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const profile = useStore((s) => s.profile)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCmdOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-3 px-4 md:px-6">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden h-9 w-9">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <AppSidebar onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <button
          onClick={() => setCmdOpen(true)}
          className="group hidden md:flex flex-1 max-w-md items-center gap-2 rounded-lg border border-border/70 bg-secondary/50 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary"
        >
          <Search className="h-4 w-4" />
          <span>Search transactions, budgets…</span>
          <span className="ml-auto flex items-center gap-1 text-[10.5px] text-muted-foreground/70">
            <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono">
              <Command className="inline h-2.5 w-2.5" />K
            </kbd>
          </span>
        </button>

        <div className="ml-auto md:ml-0 flex items-center gap-1.5">
          <TransactionDialog>
            <Button size="sm" className="h-9 gap-1.5 rounded-lg shadow-soft">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add</span>
            </Button>
          </TransactionDialog>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-[17px] w-[17px]" />
            ) : (
              <Moon className="h-[17px] w-[17px]" />
            )}
          </Button>
          <Avatar className="ml-1 h-8 w-8 ring-1 ring-border">
            <AvatarFallback className="bg-gradient-to-br from-primary/30 to-primary/10 text-[11px] font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </header>
  )
}
