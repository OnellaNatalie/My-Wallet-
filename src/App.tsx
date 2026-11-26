/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  Calculator,
  CalendarClock,
  Home,
  Landmark,
  Moon,
  Plus,
  Sun,
} from "lucide-react";
import type {
  AiPredictionResult,
  AlertThreshold,
  AppTab,
  DailyRecurringItem,
  ExpenseCategory,
  FinanceState,
  FixedExpense,
  ThemeMode,
  Transaction,
  TransactionKind,
} from "./types/finance";
import {
  createDefaultFinanceState,
  getMonthPrefix,
  getTodayIso,
} from "./data/defaultState";
import { computeFinanceMetrics } from "./utils/financeMath";
import { OverviewView } from "./components/OverviewView";
import { BanksView } from "./components/BanksView";
import { PlansView } from "./components/PlansView";
import { AnalyticsView } from "./components/AnalyticsView";
import { AlertsView } from "./components/AlertsView";
import { TransactionSheet } from "./components/TransactionSheet";
import { CalculatorSheet } from "./components/CalculatorSheet";
import { CuteMascotAvatar } from "./components/CuteIcons";

const STORAGE_KEY = "pocketledger_state_v3";
const THEME_KEY = "pocketledger_theme";

function loadInitialState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceState;
      if (parsed && Array.isArray(parsed.banks) && Array.isArray(parsed.transactions)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean LKR state
  }
  return createDefaultFinanceState();
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    // Default light
  }
  return "light";
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [state, setState] = useState<FinanceState>(loadInitialState);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [txSheetOpen, setTxSheetOpen] = useState(false);
  const [txInitialMode, setTxInitialMode] = useState<
    "card_expense" | "cash_expense" | "atm_withdrawal" | "savings_transfer"
  >("card_expense");
  const [txInitialAmount, setTxInitialAmount] = useState<number | undefined>(undefined);
  const [calcOpen, setCalcOpen] = useState(false);
  const [prediction, setPrediction] = useState<AiPredictionResult | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const metrics = useMemo(() => computeFinanceMetrics(state), [state]);

  const openTransactionSheet = (
    mode: "card_expense" | "cash_expense" | "atm_withdrawal" | "savings_transfer" = "card_expense",
    prefillAmount?: number
  ) => {
    setTxInitialMode(mode);
    setTxInitialAmount(prefillAmount);
    setTxSheetOpen(true);
  };

  const applyTransaction = (
    txPayload: {
      kind: TransactionKind;
      title: string;
      amount: number;
      date: string;
      paymentMethod: "card" | "cash" | "bank_transfer";
      bankId?: string;
      toBankId?: string;
      category: ExpenseCategory;
      sourceType?: Transaction["sourceType"];
      note?: string;
    },
    extraUpdater?: (prev: FinanceState) => Partial<FinanceState>
  ) => {
    const newTx: Transaction = {
      id: makeId("tx"),
      title: txPayload.title,
      amount: txPayload.amount,
      date: txPayload.date,
      createdAt: new Date().toISOString(),
      kind: txPayload.kind,
      paymentMethod: txPayload.paymentMethod,
      bankId: txPayload.bankId,
      toBankId: txPayload.toBankId,
      category: txPayload.category,
      sourceType: txPayload.sourceType ?? "manual",
      note: txPayload.note,
    };

    setState((prev) => {
      let cashBalance = prev.cashBalance;
      let banks = prev.banks.map((b) => ({ ...b }));

      if (newTx.kind === "expense") {
        if (newTx.paymentMethod === "cash") {
          cashBalance = Math.max(0, Number((cashBalance - newTx.amount).toFixed(2)));
        } else if (newTx.bankId) {
          banks = banks.map((b) =>
            b.id === newTx.bankId
              ? { ...b, balance: Number((b.balance - newTx.amount).toFixed(2)) }
              : b
          );
        }
      } else if (newTx.kind === "atm_withdrawal") {
        cashBalance = Number((cashBalance + newTx.amount).toFixed(2));
        if (newTx.bankId) {
          banks = banks.map((b) =>
            b.id === newTx.bankId
              ? { ...b, balance: Number((b.balance - newTx.amount).toFixed(2)) }
              : b
          );
        }
      } else if (newTx.kind === "savings_transfer") {
        const currentMonth = getMonthPrefix();
        const isCurrentMonth = newTx.date.startsWith(currentMonth);
        banks = banks.map((b) => {
          if (b.id === newTx.bankId) {
            return { ...b, balance: Number((b.balance - newTx.amount).toFixed(2)) };
          }
          if (b.id === newTx.toBankId) {
            return {
              ...b,
              balance: Number((b.balance + newTx.amount).toFixed(2)),
              savedThisMonth: isCurrentMonth
                ? Number((b.savedThisMonth + newTx.amount).toFixed(2))
                : b.savedThisMonth,
            };
          }
          return b;
        });
      } else if (newTx.kind === "income") {
        if (newTx.paymentMethod === "cash") {
          cashBalance = Number((cashBalance + newTx.amount).toFixed(2));
        } else if (newTx.bankId) {
          banks = banks.map((b) =>
            b.id === newTx.bankId
              ? { ...b, balance: Number((b.balance + newTx.amount).toFixed(2)) }
              : b
          );
        }
      }

      const extra = extraUpdater ? extraUpdater(prev) : {};
      return {
        ...prev,
        ...extra,
        cashBalance,
        banks,
        transactions: [newTx, ...prev.transactions],
      };
    });
  };

  const handleDeleteTransaction = (txId: string) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === txId);
      if (!target) return prev;

      let cashBalance = prev.cashBalance;
      let banks = prev.banks.map((b) => ({ ...b }));
      const currentMonth = getMonthPrefix();

      if (target.kind === "expense") {
        if (target.paymentMethod === "cash") {
          cashBalance = Number((cashBalance + target.amount).toFixed(2));
        } else if (target.bankId) {
          banks = banks.map((b) =>
            b.id === target.bankId
              ? { ...b, balance: Number((b.balance + target.amount).toFixed(2)) }
              : b
          );
        }
      } else if (target.kind === "atm_withdrawal") {
        cashBalance = Math.max(0, Number((cashBalance - target.amount).toFixed(2)));
        if (target.bankId) {
          banks = banks.map((b) =>
            b.id === target.bankId
              ? { ...b, balance: Number((b.balance + target.amount).toFixed(2)) }
              : b
          );
        }
      } else if (target.kind === "savings_transfer") {
        const isCurrentMonth = target.date.startsWith(currentMonth);
        banks = banks.map((b) => {
          if (b.id === target.bankId) {
            return { ...b, balance: Number((b.balance + target.amount).toFixed(2)) };
          }
          if (b.id === target.toBankId) {
            return {
              ...b,
              balance: Number((b.balance - target.amount).toFixed(2)),
              savedThisMonth: isCurrentMonth
                ? Math.max(0, Number((b.savedThisMonth - target.amount).toFixed(2)))
                : b.savedThisMonth,
            };
          }
          return b;
        });
      } else if (target.kind === "income") {
        if (target.paymentMethod === "cash") {
          cashBalance = Math.max(0, Number((cashBalance - target.amount).toFixed(2)));
        } else if (target.bankId) {
          banks = banks.map((b) =>
            b.id === target.bankId
              ? { ...b, balance: Number((b.balance - target.amount).toFixed(2)) }
              : b
          );
        }
      }

      return {
        ...prev,
        cashBalance,
        banks,
        transactions: prev.transactions.filter((t) => t.id !== txId),
      };
    });
  };

  const handleLogDailyRecurring = (item: DailyRecurringItem) => {
    const today = getTodayIso();
    const fallbackBank =
      state.banks.find((b) => b.accountType === "checking")?.id ?? state.banks[0]?.id;

    applyTransaction(
      {
        kind: "expense",
        title: item.name,
        amount: item.amount,
        date: today,
        paymentMethod: item.paymentMethod,
        bankId: item.paymentMethod === "card" ? item.bankId ?? fallbackBank : undefined,
        category: item.category,
        sourceType: "daily_recurring",
      },
      (prev) => ({
        dailyRecurring: prev.dailyRecurring.map((d) =>
          d.id === item.id ? { ...d, lastLoggedDate: today } : d
        ),
      })
    );
  };

  const handleMarkFixedPaid = (item: FixedExpense) => {
    const today = getTodayIso();
    const monthPrefix = getMonthPrefix(today);
    if (item.paidForMonth === monthPrefix) return;

    const fallbackBank =
      state.banks.find((b) => b.accountType === "checking")?.id ?? state.banks[0]?.id;

    applyTransaction(
      {
        kind: "expense",
        title: item.name,
        amount: item.amount,
        date: today,
        paymentMethod: item.paymentMethod,
        bankId: item.paymentMethod === "card" ? item.bankId ?? fallbackBank : undefined,
        category: item.category,
        sourceType: "fixed_expense",
      },
      (prev) => ({
        fixedExpenses: prev.fixedExpenses.map((f) =>
          f.id === item.id ? { ...f, paidForMonth: monthPrefix } : f
        ),
      })
    );
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }> = [
    { id: "home", label: "Dashboard", mobileLabel: "Home", icon: Home },
    { id: "banks", label: "Banks", mobileLabel: "Banks", icon: Landmark },
    { id: "plans", label: "Recurring", mobileLabel: "Plans", icon: CalendarClock },
    { id: "analytics", label: "Insights", mobileLabel: "Insights", icon: BarChart3 },
    {
      id: "alerts",
      label: "Alerts",
      mobileLabel: "Alerts",
      icon: Bell,
      badgeCount: metrics.unreadAlertsCount,
    },
  ];

  const activeNavTitle = navItems.find((n) => n.id === activeTab)?.label ?? "PocketLedger";

  return (
    <div className="min-h-screen bg-[#FAF5F0] dark:bg-[#131020] text-[#2D234A] dark:text-[#F4F0FF] flex flex-col lg:flex-row">
      {/* Desktop Lavender Claymorphic Left Sidebar (mirrors attached theme) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-gradient-to-b from-[#9A85EA] to-[#7D66D9] dark:from-[#261E46] dark:to-[#191331] text-white p-5 justify-between shadow-xl">
        <div className="space-y-5">
          {/* Mascot + Wordmark */}
          <div className="flex flex-col items-center text-center pt-1 pb-2 gap-2">
            <CuteMascotAvatar size={64} />
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white block">
                PocketLedger
              </span>
              <span className="text-xs text-white/80">LKR Rs. Smart Budget</span>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-between gap-3 transition-all ${
                    isActive
                      ? "bg-white text-[#674CC7] dark:bg-[#9379F2] dark:text-white clay-tile"
                      : "text-white/90 hover:bg-white/15"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span
                      className={`font-mono-num text-xs font-bold px-1.5 py-0.5 rounded-lg ${
                        isActive
                          ? "bg-[#FFE4E6] text-[#C62B49]"
                          : "bg-white/25 text-white"
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          {/* Pastel Peach Quick Calculator Card (matches bottom sidebar card in reference) */}
          <div className="rounded-3xl bg-[#FFD8D6] dark:bg-[#3A232D] p-4 text-[#4B232B] dark:text-[#FFE3E6] clay-tile space-y-2.5 text-center">
            <div className="w-10 h-10 mx-auto rounded-2xl bg-[#FFF0EF] dark:bg-[#52303D] flex items-center justify-center text-[#E16674] dark:text-[#FF9AA6] clay-tile">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold">Quick Calculator</p>
              <p className="text-[11px] opacity-85 mt-0.5">
                Split bills &amp; send LKR totals straight to ledger
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCalcOpen(true)}
              className="w-full min-h-[40px] rounded-2xl bg-[#F27D82] hover:bg-[#E46B71] text-white text-xs font-bold clay-tile transition-transform active:scale-95"
            >
              Open Calculator
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white flex items-center justify-between transition-colors"
          >
            <span>{theme === "dark" ? "Dark Theme" : "Light Theme"}</span>
            {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top App Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-3 sm:px-4 bg-[#FAF5F0]/90 dark:bg-[#131020]/90 backdrop-blur-md border-b border-[#EDE4F9] dark:border-[#2A2344] flex items-center justify-between gap-2 pt-safe">
        <div className="flex items-center gap-2 min-w-0">
          <CuteMascotAvatar size={34} />
          <span className="font-display text-base font-bold tracking-tight text-[#2D234A] dark:text-white truncate">
            {activeTab === "home" ? "PocketLedger" : activeNavTitle}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            aria-label="Open Calculator"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl text-[#6A52C9] dark:text-[#C5B5FF] hover:bg-[#EFE8FE] dark:hover:bg-[#261F42]"
          >
            <Calculator className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl text-[#6E6095] dark:text-[#D5C9FA] hover:bg-[#EFE8FE] dark:hover:bg-[#261F42]"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => openTransactionSheet("card_expense")}
            className="min-h-[40px] px-3 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-xs font-bold flex items-center gap-1 clay-button shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Log</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto">
          {activeTab === "home" && (
            <OverviewView
              state={state}
              metrics={metrics}
              onOpenTransactionSheet={(mode) => openTransactionSheet(mode)}
              onOpenCalculator={() => setCalcOpen(true)}
              onLogDailyRecurring={handleLogDailyRecurring}
              onDeleteTransaction={handleDeleteTransaction}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === "banks" && (
            <BanksView
              state={state}
              metrics={metrics}
              onAddBank={(bank) =>
                setState((prev) => ({
                  ...prev,
                  banks: [...prev.banks, { ...bank, id: makeId("bank"), savedThisMonth: 0 }],
                }))
              }
              onUpdateBank={(updated) =>
                setState((prev) => ({
                  ...prev,
                  banks: prev.banks.map((b) => (b.id === updated.id ? updated : b)),
                }))
              }
              onDeleteBank={(bankId) =>
                setState((prev) => ({
                  ...prev,
                  banks: prev.banks.filter((b) => b.id !== bankId),
                }))
              }
              onAdjustCash={(newCash) =>
                setState((prev) => ({
                  ...prev,
                  cashBalance: Number(newCash.toFixed(2)),
                }))
              }
              onOpenAtmTransfer={() => openTransactionSheet("atm_withdrawal")}
              onOpenSavingsTransfer={() => openTransactionSheet("savings_transfer")}
            />
          )}

          {activeTab === "plans" && (
            <PlansView
              state={state}
              metrics={metrics}
              onAddFixedExpense={(item) =>
                setState((prev) => ({
                  ...prev,
                  fixedExpenses: [
                    ...prev.fixedExpenses,
                    { ...item, id: makeId("fx"), paidForMonth: null },
                  ],
                }))
              }
              onToggleFixedActive={(id) =>
                setState((prev) => ({
                  ...prev,
                  fixedExpenses: prev.fixedExpenses.map((f) =>
                    f.id === id ? { ...f, isActive: !f.isActive } : f
                  ),
                }))
              }
              onMarkFixedPaid={handleMarkFixedPaid}
              onDeleteFixed={(id) =>
                setState((prev) => ({
                  ...prev,
                  fixedExpenses: prev.fixedExpenses.filter((f) => f.id !== id),
                }))
              }
              onAddDailyRecurring={(item) =>
                setState((prev) => ({
                  ...prev,
                  dailyRecurring: [
                    ...prev.dailyRecurring,
                    { ...item, id: makeId("dr"), lastLoggedDate: null },
                  ],
                }))
              }
              onToggleDailyActive={(id) =>
                setState((prev) => ({
                  ...prev,
                  dailyRecurring: prev.dailyRecurring.map((d) =>
                    d.id === id ? { ...d, isActive: !d.isActive } : d
                  ),
                }))
              }
              onLogDailyRecurring={handleLogDailyRecurring}
              onDeleteDaily={(id) =>
                setState((prev) => ({
                  ...prev,
                  dailyRecurring: prev.dailyRecurring.filter((d) => d.id !== id),
                }))
              }
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsView
              state={state}
              metrics={metrics}
              prediction={prediction}
              onPredictionUpdate={setPrediction}
            />
          )}

          {activeTab === "alerts" && (
            <AlertsView
              state={state}
              metrics={metrics}
              onMarkAlertRead={(alertId) =>
                setState((prev) => ({
                  ...prev,
                  readAlertIds: prev.readAlertIds.includes(alertId)
                    ? prev.readAlertIds
                    : [...prev.readAlertIds, alertId],
                }))
              }
              onDismissAlert={(alertId) =>
                setState((prev) => ({
                  ...prev,
                  dismissedAlertIds: prev.dismissedAlertIds.includes(alertId)
                    ? prev.dismissedAlertIds
                    : [...prev.dismissedAlertIds, alertId],
                }))
              }
              onRestoreDismissedAlerts={() =>
                setState((prev) => ({ ...prev, dismissedAlertIds: [] }))
              }
              onAddThreshold={(rule: Omit<AlertThreshold, "id">) =>
                setState((prev) => ({
                  ...prev,
                  thresholds: [...prev.thresholds, { ...rule, id: makeId("th") }],
                }))
              }
              onToggleThreshold={(id) =>
                setState((prev) => ({
                  ...prev,
                  thresholds: prev.thresholds.map((t) =>
                    t.id === id ? { ...t, enabled: !t.enabled } : t
                  ),
                }))
              }
              onDeleteThreshold={(id) =>
                setState((prev) => ({
                  ...prev,
                  thresholds: prev.thresholds.filter((t) => t.id !== id),
                }))
              }
              onUpdateIncomeEstimate={(amount) =>
                setState((prev) => ({ ...prev, monthlyIncomeEstimate: amount }))
              }
              onUpdateCurrency={(currency) =>
                setState((prev) => ({ ...prev, currency }))
              }
              onStartBlank={() => {
                setPrediction(null);
                setState(createDefaultFinanceState());
              }}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDFB]/95 dark:bg-[#1B162C]/95 backdrop-blur-md border-t border-[#EDE4F9] dark:border-[#2F2849] pb-safe"
        aria-label="Mobile Bottom Navigation"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative h-full min-w-[44px] flex flex-col items-center justify-center gap-1 transition-colors px-1 ${
                  isActive
                    ? "text-[#7A61DA] dark:text-[#C5B5FF]"
                    : "text-[#8072A6] dark:text-[#9689C2]"
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F2647D] text-white font-mono-num text-[10px] font-bold flex items-center justify-center">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </div>
                <span className="text-[10px] font-semibold tracking-tight leading-none">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Log Activity Bottom Sheet */}
      <TransactionSheet
        open={txSheetOpen}
        initialMode={txInitialMode}
        initialAmount={txInitialAmount}
        onClose={() => setTxSheetOpen(false)}
        banks={state.banks}
        cashBalance={state.cashBalance}
        currency={state.currency}
        onSubmit={(payload) => applyTransaction(payload)}
      />

      {/* Built-in LKR Budget Calculator */}
      <CalculatorSheet
        open={calcOpen}
        onClose={() => setCalcOpen(false)}
        currency={state.currency}
        onApplyAmountToLog={(amount, mode) => openTransactionSheet(mode, amount)}
      />
    </div>
  );
}
