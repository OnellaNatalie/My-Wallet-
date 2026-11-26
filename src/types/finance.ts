export type ThemeMode = "light" | "dark";

export type AppTab = "home" | "banks" | "plans" | "analytics" | "alerts";

export type BankAccent = "teal" | "indigo" | "amber" | "emerald" | "sky";

export interface BankAccount {
  id: string;
  name: string;
  institution: string;
  accountType: "checking" | "savings";
  balance: number;
  hasFixedMonthlySavings: boolean;
  fixedMonthlySavingsAmount: number;
  savedThisMonth: number;
  lastFour: string;
  accent: BankAccent;
}

export type TransactionKind = "expense" | "atm_withdrawal" | "savings_transfer" | "income";

export type PaymentMethod = "card" | "cash" | "bank_transfer";

export type ExpenseCategory =
  | "Food & Dining"
  | "Transport"
  | "Subscriptions"
  | "Housing & Bills"
  | "Groceries"
  | "Shopping"
  | "Health"
  | "Daily Habit"
  | "Cash Transfer"
  | "Savings"
  | "Income";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
  kind: TransactionKind;
  paymentMethod: PaymentMethod;
  bankId?: string;
  toBankId?: string;
  category: ExpenseCategory;
  sourceType: "manual" | "fixed_expense" | "daily_recurring";
  note?: string;
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  category: "Subscriptions" | "Transport" | "Housing & Bills" | "Health" | "Shopping";
  dueDay: number;
  paymentMethod: "card" | "cash";
  bankId?: string;
  isActive: boolean;
  paidForMonth: string | null; // YYYY-MM
}

export interface DailyRecurringItem {
  id: string;
  name: string;
  amount: number;
  category: "Daily Habit" | "Food & Dining" | "Transport";
  paymentMethod: "card" | "cash";
  bankId?: string;
  daysPerWeek: number;
  isActive: boolean;
  lastLoggedDate: string | null; // YYYY-MM-DD
}

export type ThresholdMetric =
  | "monthly_total_spend"
  | "category_spend"
  | "daily_spend"
  | "cash_low"
  | "bank_low";

export interface AlertThreshold {
  id: string;
  name: string;
  metric: ThresholdMetric;
  category?: ExpenseCategory;
  bankId?: string;
  limitAmount: number;
  warnAtPercent: number;
  enabled: boolean;
}

export interface ComputedAlert {
  id: string;
  thresholdId: string;
  title: string;
  detail: string;
  severity: "warning" | "critical";
  currentValue: number;
  limitValue: number;
  percent: number;
  isRead: boolean;
  isDismissed: boolean;
}

export interface AiRecommendation {
  title: string;
  impactAmountMonthly: number;
  actionDetail: string;
  priority: "high" | "medium" | "low";
}

export interface AiPredictionResult {
  projectedMonthEndSpend: number;
  projectedNetSavings: number;
  riskLevel: "on_track" | "watch" | "high_risk";
  headline: string;
  summary: string;
  recommendations: AiRecommendation[];
  questionAnswer: string;
  generatedAt: string;
}

export interface FinanceState {
  currency: string;
  monthlyIncomeEstimate: number;
  cashBalance: number;
  banks: BankAccount[];
  transactions: Transaction[];
  fixedExpenses: FixedExpense[];
  dailyRecurring: DailyRecurringItem[];
  thresholds: AlertThreshold[];
  readAlertIds: string[];
  dismissedAlertIds: string[];
}
