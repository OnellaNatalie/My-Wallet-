import type { FinanceState } from "../types/finance";

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getMonthPrefix(dateIso = getTodayIso()): string {
  return dateIso.slice(0, 7);
}

export function createDefaultFinanceState(): FinanceState {
  return {
    currency: "Rs. ",
    monthlyIncomeEstimate: 0,
    cashBalance: 0,
    banks: [],
    transactions: [],
    fixedExpenses: [],
    dailyRecurring: [],
    thresholds: [],
    readAlertIds: [],
    dismissedAlertIds: [],
  };
}
