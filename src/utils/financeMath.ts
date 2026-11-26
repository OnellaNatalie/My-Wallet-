import type {
  AlertThreshold,
  ComputedAlert,
  ExpenseCategory,
  FinanceState,
  Transaction,
} from "../types/finance";
import { getMonthPrefix, getTodayIso } from "../data/defaultState";

export function formatMoney(amount: number, currency = "Rs. ", showSign = false): string {
  const abs = Math.abs(amount);
  const hasCents = Math.round(abs * 100) % 100 !== 0;
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  });
  if (amount < 0) {
    return `-${currency}${formatted}`;
  }
  if (showSign && amount > 0) {
    return `+${currency}${formatted}`;
  }
  return `${currency}${formatted}`;
}

export function getDaysInCurrentMonth(): { dayOfMonth: number; daysInMonth: number; monthLabel: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  return {
    dayOfMonth: now.getDate(),
    daysInMonth,
    monthLabel,
  };
}

export interface WeeklyBarPoint {
  label: string;
  dateIso: string;
  amount: number;
}

export interface FinanceMetrics {
  totalBankBalance: number;
  totalLiquidity: number;
  monthlyIncome: number;
  monthlySpentTotal: number;
  cardSpentTotal: number;
  cashSpentTotal: number;
  atmWithdrawnTotal: number;
  todaySpentTotal: number;
  fixedExpensesMonthlyTotal: number;
  fixedExpensesPaidTotal: number;
  fixedExpensesUnpaidTotal: number;
  dailyRecurringProjectedMonthly: number;
  fixedSavingsTargetMonthly: number;
  actualSavedThisMonth: number;
  categoryBreakdown: Array<{ category: ExpenseCategory; amount: number; share: number }>;
  dailyCumulativeSeries: Array<{
    day: number;
    actualCumulative: number | null;
    budgetPace: number;
  }>;
  weeklySpendBars: WeeklyBarPoint[];
  monthlyBudgetCap: number;
  alerts: ComputedAlert[];
  unreadAlertsCount: number;
}

export function computeFinanceMetrics(state: FinanceState): FinanceMetrics {
  const today = getTodayIso();
  const monthPrefix = getMonthPrefix(today);
  const { dayOfMonth, daysInMonth } = getDaysInCurrentMonth();

  const totalBankBalance = state.banks.reduce((sum, b) => sum + b.balance, 0);
  const totalLiquidity = totalBankBalance + state.cashBalance;

  const monthTransactions = state.transactions.filter((t) => t.date.startsWith(monthPrefix));

  // Strictly count kind === 'expense' so ATM withdrawals & savings transfers never duplicate spend!
  const monthExpenses = monthTransactions.filter((t) => t.kind === "expense");
  const monthlySpentTotal = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const cardSpentTotal = monthExpenses
    .filter((t) => t.paymentMethod === "card")
    .reduce((sum, t) => sum + t.amount, 0);
  const cashSpentTotal = monthExpenses
    .filter((t) => t.paymentMethod === "cash")
    .reduce((sum, t) => sum + t.amount, 0);

  const atmWithdrawnTotal = monthTransactions
    .filter((t) => t.kind === "atm_withdrawal")
    .reduce((sum, t) => sum + t.amount, 0);

  const recordedIncome = monthTransactions
    .filter((t) => t.kind === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyIncome = Math.max(state.monthlyIncomeEstimate, recordedIncome);

  const todaySpentTotal = monthExpenses
    .filter((t) => t.date === today)
    .reduce((sum, t) => sum + t.amount, 0);

  const activeFixed = state.fixedExpenses.filter((f) => f.isActive);
  const fixedExpensesMonthlyTotal = activeFixed.reduce((sum, f) => sum + f.amount, 0);
  const fixedExpensesPaidTotal = activeFixed
    .filter((f) => f.paidForMonth === monthPrefix)
    .reduce((sum, f) => sum + f.amount, 0);
  const fixedExpensesUnpaidTotal = Math.max(0, fixedExpensesMonthlyTotal - fixedExpensesPaidTotal);

  const dailyRecurringProjectedMonthly = state.dailyRecurring
    .filter((d) => d.isActive)
    .reduce((sum, d) => sum + d.amount * ((d.daysPerWeek / 7) * daysInMonth), 0);

  const fixedSavingsTargetMonthly = state.banks
    .filter((b) => b.hasFixedMonthlySavings)
    .reduce((sum, b) => sum + b.fixedMonthlySavingsAmount, 0);

  const actualSavedThisMonth = state.banks.reduce((sum, b) => sum + b.savedThisMonth, 0);

  const categoryMap = new Map<ExpenseCategory, number>();
  for (const tx of monthExpenses) {
    categoryMap.set(tx.category, (categoryMap.get(tx.category) ?? 0) + tx.amount);
  }
  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      share: monthlySpentTotal > 0 ? (amount / monthlySpentTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const monthlyCapThreshold = state.thresholds.find(
    (th) => th.enabled && th.metric === "monthly_total_spend"
  );
  const monthlyBudgetCap =
    monthlyCapThreshold?.limitAmount ??
    Math.max(0, monthlyIncome - fixedSavingsTargetMonthly);

  // Build daily cumulative spending series
  const dailySpendByDay = new Map<number, number>();
  for (const tx of monthExpenses) {
    const dayNum = Number(tx.date.slice(8, 10));
    if (!Number.isNaN(dayNum)) {
      dailySpendByDay.set(dayNum, (dailySpendByDay.get(dayNum) ?? 0) + tx.amount);
    }
  }

  let running = 0;
  const dailyCumulativeSeries: FinanceMetrics["dailyCumulativeSeries"] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    if (day <= dayOfMonth) {
      running += dailySpendByDay.get(day) ?? 0;
      dailyCumulativeSeries.push({
        day,
        actualCumulative: Number(running.toFixed(2)),
        budgetPace: Number(((monthlyBudgetCap / daysInMonth) * day).toFixed(2)),
      });
    } else {
      dailyCumulativeSeries.push({
        day,
        actualCumulative: null,
        budgetPace: Number(((monthlyBudgetCap / daysInMonth) * day).toFixed(2)),
      });
    }
  }

  // Last 7 days bar series
  const weeklySpendBars: WeeklyBarPoint[] = [];
  const baseDate = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dayStr = String(d.getDate()).padStart(2, "0");
    const dateIso = `${y}-${m}-${dayStr}`;
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const amount = state.transactions
      .filter((t) => t.kind === "expense" && t.date === dateIso)
      .reduce((sum, t) => sum + t.amount, 0);
    weeklySpendBars.push({ label, dateIso, amount });
  }

  const alerts = evaluateThresholds(
    state,
    {
      monthlySpentTotal,
      todaySpentTotal,
      categoryMap,
    },
    state.readAlertIds,
    state.dismissedAlertIds
  );

  const unreadAlertsCount = alerts.filter((a) => !a.isDismissed && !a.isRead).length;

  return {
    totalBankBalance,
    totalLiquidity,
    monthlyIncome,
    monthlySpentTotal,
    cardSpentTotal,
    cashSpentTotal,
    atmWithdrawnTotal,
    todaySpentTotal,
    fixedExpensesMonthlyTotal,
    fixedExpensesPaidTotal,
    fixedExpensesUnpaidTotal,
    dailyRecurringProjectedMonthly,
    fixedSavingsTargetMonthly,
    actualSavedThisMonth,
    categoryBreakdown,
    dailyCumulativeSeries,
    weeklySpendBars,
    monthlyBudgetCap,
    alerts,
    unreadAlertsCount,
  };
}

export function evaluateThresholdMetric(
  th: AlertThreshold,
  state: FinanceState,
  monthlySpentTotal: number,
  todaySpentTotal: number,
  categoryMap: Map<ExpenseCategory, number>
): { current: number; percent: number; triggered: boolean; severity: "warning" | "critical" } {
  if (th.metric === "cash_low") {
    const current = state.cashBalance;
    const triggered = current <= th.limitAmount;
    const critical = current <= th.limitAmount * 0.4;
    const percent = th.limitAmount > 0 ? Math.min(100, (current / th.limitAmount) * 100) : 100;
    return {
      current,
      percent,
      triggered,
      severity: critical ? "critical" : "warning",
    };
  }

  if (th.metric === "bank_low") {
    const targetBank = th.bankId
      ? state.banks.find((b) => b.id === th.bankId)
      : state.banks.find((b) => b.accountType === "checking") ?? state.banks[0];
    const current = targetBank?.balance ?? 0;
    const triggered = Boolean(targetBank) && current <= th.limitAmount;
    const critical = current <= th.limitAmount * 0.4;
    const percent = th.limitAmount > 0 ? Math.min(100, (current / th.limitAmount) * 100) : 100;
    return {
      current,
      percent,
      triggered,
      severity: critical ? "critical" : "warning",
    };
  }

  let current = 0;
  if (th.metric === "monthly_total_spend") {
    current = monthlySpentTotal;
  } else if (th.metric === "daily_spend") {
    current = todaySpentTotal;
  } else if (th.metric === "category_spend" && th.category) {
    current = categoryMap.get(th.category) ?? 0;
  }

  const percent = th.limitAmount > 0 ? (current / th.limitAmount) * 100 : 0;
  const triggered = percent >= th.warnAtPercent;
  const severity = percent >= 100 ? "critical" : "warning";
  return { current, percent, triggered, severity };
}

function evaluateThresholds(
  state: FinanceState,
  totals: {
    monthlySpentTotal: number;
    todaySpentTotal: number;
    categoryMap: Map<ExpenseCategory, number>;
  },
  readAlertIds: string[],
  dismissedAlertIds: string[]
): ComputedAlert[] {
  const alerts: ComputedAlert[] = [];

  for (const th of state.thresholds) {
    if (!th.enabled) continue;
    const evalResult = evaluateThresholdMetric(
      th,
      state,
      totals.monthlySpentTotal,
      totals.todaySpentTotal,
      totals.categoryMap
    );

    if (!evalResult.triggered) continue;

    const alertId = `alert-${th.id}-${evalResult.severity}`;
    const isLowBalance = th.metric === "cash_low" || th.metric === "bank_low";
    const title = isLowBalance
      ? `${th.name}: Low balance`
      : evalResult.severity === "critical"
      ? `${th.name} exceeded`
      : `${th.name} nearing limit`;

    const detail = isLowBalance
      ? `Current balance (${formatMoney(evalResult.current, state.currency)}) is at or below your ${formatMoney(th.limitAmount, state.currency)} alert floor.`
      : `${formatMoney(evalResult.current, state.currency)} spent of ${formatMoney(th.limitAmount, state.currency)} limit (${Math.round(evalResult.percent)}%).`;

    alerts.push({
      id: alertId,
      thresholdId: th.id,
      title,
      detail,
      severity: evalResult.severity,
      currentValue: evalResult.current,
      limitValue: th.limitAmount,
      percent: evalResult.percent,
      isRead: readAlertIds.includes(alertId),
      isDismissed: dismissedAlertIds.includes(alertId),
    });
  }

  return alerts;
}

export function sortTransactionsNewest(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });
}
