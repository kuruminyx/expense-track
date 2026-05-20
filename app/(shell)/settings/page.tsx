"use client"

import { useTheme } from "next-themes"
import { motion } from "framer-motion"
import { useStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Download, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useState, useEffect } from "react"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const profile = useStore((s) => s.profile)
  const setProfile = useStore((s) => s.setProfile)
  const transactions = useStore((s) => s.transactions)
  const clearAll = useStore((s) => s.clearAll)
  const [name, setName] = useState(profile.name)
  const [mounted, setMounted] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  useEffect(() => setMounted(true), [])

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const exportCSV = () => {
    if (transactions.length === 0) {
      toast.error("No transactions to export")
      return
    }
    const rows = [
      ["Date", "Type", "Category", "Merchant", "Note", "Amount (INR)"],
      ...transactions.map((t) => [
        new Date(t.date).toISOString(),
        t.type,
        t.category,
        t.merchant ?? "",
        t.note,
        String(t.amount),
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ledger-export-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Exported transactions as CSV")
  }

  return (
    <div className="px-4 md:px-8 py-6 md:py-8 max-w-[900px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your profile, preferences and data.
        </p>
      </motion.div>

      {/* Profile */}
      <Section title="Your name" desc="Used for the friendly greeting on your dashboard.">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14 ring-1 ring-border">
            <AvatarFallback className="bg-gradient-to-br from-primary/30 to-primary/10 text-sm font-medium">
              {initials || "··"}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              placeholder="What should we call you?"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            onClick={() => {
              setProfile({ name: name || "You" })
              toast.success("Saved")
            }}
          >
            Save
          </Button>
        </div>
      </Section>

      {/* Appearance */}
      <Section title="Appearance" desc="Switch between dark and light themes.">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Dark mode</div>
            <p className="text-xs text-muted-foreground">
              Easier on the eyes after sundown.
            </p>
          </div>
          <Switch
            checked={mounted ? theme === "dark" : true}
            onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
          />
        </div>
      </Section>

      {/* Data */}
      <Section title="Your data" desc="Export everything to CSV or wipe local storage.">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" className="gap-2" onClick={exportCSV}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          {!confirmClear ? (
            <Button
              variant="ghost"
              className="gap-2 text-destructive hover:text-destructive"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 className="h-4 w-4" /> Clear all data
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Are you sure?</span>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  clearAll()
                  setConfirmClear(false)
                  toast.success("All data cleared")
                }}
              >
                Yes, clear
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      </Section>
    </div>
  )
}

function Section({
  title,
  desc,
  children,
}: {
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mt-5 rounded-2xl border border-border/70 bg-card p-5 md:p-6 shadow-soft"
    >
      <div className="mb-4">
        <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      {children}
    </motion.section>
  )
}
