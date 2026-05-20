export const APP_NAME = "Ledger"

export const CATEGORIES = [
  { id: "food", label: "Food & Dining", icon: "UtensilsCrossed", color: "#f59e0b" },
  { id: "transport", label: "Transport", icon: "Car", color: "#06b6d4" },
  { id: "shopping", label: "Shopping", icon: "ShoppingBag", color: "#ec4899" },
  { id: "entertainment", label: "Entertainment", icon: "Film", color: "#8b5cf6" },
  { id: "bills", label: "Bills & Utilities", icon: "Zap", color: "#ef4444" },
  { id: "health", label: "Health", icon: "HeartPulse", color: "#10b981" },
  { id: "education", label: "Education", icon: "GraduationCap", color: "#3b82f6" },
  { id: "travel", label: "Travel", icon: "Plane", color: "#14b8a6" },
  { id: "rent", label: "Rent & Housing", icon: "Home", color: "#f97316" },
  { id: "groceries", label: "Groceries", icon: "ShoppingCart", color: "#84cc16" },
  { id: "salary", label: "Salary", icon: "Briefcase", color: "#22c55e" },
  { id: "freelance", label: "Freelance", icon: "Laptop", color: "#0ea5e9" },
  { id: "investment", label: "Investments", icon: "TrendingUp", color: "#a855f7" },
  { id: "other", label: "Other", icon: "Sparkles", color: "#64748b" },
] as const

export type CategoryId = (typeof CATEGORIES)[number]["id"]

export const INCOME_CATEGORIES: CategoryId[] = ["salary", "freelance", "investment", "other"]

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]
}
