"use client"

import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  Moon,
  PiggyBank,
  Plus,
  Settings,
  Sun,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useState } from "react"
import { TransactionDialog } from "./transaction-dialog"

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const router = useRouter()
  const { setTheme } = useTheme()
  const [openTx, setOpenTx] = useState(false)

  const go = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <>
      <CommandDialog open={open} onOpenChange={onOpenChange}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() => {
                onOpenChange(false)
                setOpenTx(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Add transaction
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Navigation">
            <CommandItem onSelect={() => go("/")}>
              <LayoutDashboard className="mr-2 h-4 w-4" /> Overview
            </CommandItem>
            <CommandItem onSelect={() => go("/transactions")}>
              <ArrowLeftRight className="mr-2 h-4 w-4" /> Transactions
            </CommandItem>
            <CommandItem onSelect={() => go("/budgets")}>
              <PiggyBank className="mr-2 h-4 w-4" /> Budgets
            </CommandItem>
            <CommandItem onSelect={() => go("/analytics")}>
              <BarChart3 className="mr-2 h-4 w-4" /> Analytics
            </CommandItem>
            <CommandItem onSelect={() => go("/settings")}>
              <Settings className="mr-2 h-4 w-4" /> Settings
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Theme">
            <CommandItem onSelect={() => setTheme("light")}>
              <Sun className="mr-2 h-4 w-4" /> Light mode
            </CommandItem>
            <CommandItem onSelect={() => setTheme("dark")}>
              <Moon className="mr-2 h-4 w-4" /> Dark mode
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <TransactionDialog open={openTx} onOpenChange={setOpenTx} />
    </>
  )
}
