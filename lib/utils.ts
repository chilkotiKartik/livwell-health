import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ---------- Indian localisation ----------

const inrWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
const inrPaise = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 })

/** Formats a number as Indian Rupees, e.g. 1499 -> "₹1,499", 125000 -> "₹1,25,000", 49.5 -> "₹49.50" */
export function formatINR(amount: number): string {
  return Number.isInteger(amount) ? inrWhole.format(amount) : inrPaise.format(amount)
}

/** Flat delivery fee (₹) and the order value above which delivery is free */
export const DELIVERY_FEE = 40
export const FREE_DELIVERY_THRESHOLD = 499

export function getDeliveryFee(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
}
