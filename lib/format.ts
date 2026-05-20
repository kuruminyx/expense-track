export function formatINR(amount: number, opts: { compact?: boolean; signed?: boolean } = {}) {
  const { compact = false, signed = false } = opts
  const abs = Math.abs(amount)
  let formatted: string
  if (compact && abs >= 100000) {
    if (abs >= 10000000) {
      formatted = `₹${(abs / 10000000).toFixed(2)} Cr`
    } else {
      formatted = `₹${(abs / 100000).toFixed(2)} L`
    }
  } else {
    formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(abs)
  }
  if (signed) return amount < 0 ? `-${formatted}` : `+${formatted}`
  return amount < 0 ? `-${formatted}` : formatted
}

export function formatINRPlain(amount: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)
}
