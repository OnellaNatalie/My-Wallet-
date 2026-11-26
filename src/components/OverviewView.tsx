import React from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  Banknote,
  Calculator,
  CheckCircle2,
  CreditCard,
  PiggyBank,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  AppTab,
  BankAccount,
  DailyRecurringItem,
  FinanceState,
  Transaction,
} from "../types/finance";
import { formatMoney, sortTransactionsNewest, type FinanceMetrics } from "../utils/financeMath";
import { getTodayIso } from "../data/defaultState";
import {
  CuteBankIcon,
  CuteCashCoinIcon,
  CuteCategoryIcon,
  CuteFlameGoalIcon,
  CuteMascotAvatar,
  CutePlantIllustration,
  CuteSpendHeartIcon,
  CuteStarMascot,
} from "./CuteIcons";
import { ColorfulDonutChart, ColorfulWeeklyBarChart } from "./Charts";

interface OverviewViewProps {
  state: FinanceState;
  metrics: FinanceMetrics;
  onOpenTransactionSheet: (
    mode: "card_expense" | "cash_expense" | "atm_withdrawal" | "savings_transfer"
  ) => void;
  onOpenCalculator: () => void;
  onLogDailyRecurring: (item: DailyRecurringItem) => void;
  onDeleteTransaction: (txId: string) => void;
  onNavigateTab: (tab: AppTab) => void;
}

export function OverviewView({
  state,
  metrics,
  onOpenTransactionSheet,
  onOpenCalculator,
  onLogDailyRecurring,
  onDeleteTransaction,
  onNavigateTab,
}: OverviewViewProps) {
  const today = getTodayIso();
  const activeAlerts = metrics.alerts.filter((a) => !a.isDismissed);
  const recentTransactions = sortTransactionsNewest(state.transactions).slice(0, 8);

  const bankNameForId = (bankId?: string): string => {
    const bank: BankAccount | undefined = state.banks.find((b) => b.id === bankId);
    return bank ? `${bank.institution} · ${bank.name}` : "Bank";
  };

  const budgetUsedPct =
    metrics.monthlyBudgetCap > 0
      ? Math.round((metrics.monthlySpentTotal / metrics.monthlyBudgetCap) * 100)
      : 0;

  const savingsPct =
    metrics.fixedSavingsTargetMonthly > 0
      ? Math.round((metrics.actualSavedThisMonth / metrics.fixedSavingsTargetMonthly) * 100)
      : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Active Threshold Alert Banner */}
      {activeAlerts.length > 0 && (
        <button
          type="button"
          onClick={() => onNavigateTab("alerts")}
          className={`w-full text-left rounded-3xl border p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 clay-tile transition-transform active:scale-[0.99] ${
            activeAlerts.some((a) => a.severity === "critical")
              ? "bg-[#FFE5EA] dark:bg-[#3A1E29] border-[#F9BECB] dark:border-[#6F3349] text-[#8B213A] dark:text-[#FFB3C4]"
              : "bg-[#FFF2D9] dark:bg-[#382D1A] border-[#F8DB9E] dark:border-[#6B542C] text-[#7D4F09] dark:text-[#FFE099]"
          }`}
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-bold leading-snug">{activeAlerts[0].title}</p>
              <p className="text-xs opacity-90 mt-0.5 leading-relaxed">{activeAlerts[0].detail}</p>
            </div>
          </div>
          <span className="text-xs font-bold underline underline-offset-2 whitespace-nowrap shrink-0">
            Review ({activeAlerts.length})
          </span>
        </button>
      )}

      {/* Soft Pastel Lavender Hero Banner (matches attached theme) */}
      <section className="rounded-3xl bg-gradient-to-br from-[#D2C4FA] via-[#C3B1F7] to-[#B19BF3] dark:from-[#34295D] dark:via-[#2A204D] dark:to-[#221A40] p-5 sm:p-6 clay-card text-[#2C214D] dark:text-[#F6F2FF] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <CuteMascotAvatar size={64} />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-[#4B3A82] dark:text-[#CBBFFF]">
                Total Net Liquidity · LKR
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight font-mono-num mt-0.5 break-words">
                {formatMoney(metrics.totalLiquidity, state.currency)}
              </h1>
              <p className="text-xs text-[#453576] dark:text-[#D5C9FA] mt-1 leading-relaxed">
                {state.banks.length} bank accounts + Cash Wallet · ATM transfers excluded from spend
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
            <div className="hidden xl:block">
              <CutePlantIllustration className="w-16 h-16" />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenTransactionSheet("card_expense")}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#7D62DF] hover:bg-[#6D52D1] dark:bg-[#9379F2] dark:hover:bg-[#8266E8] text-white text-xs sm:text-sm font-bold flex items-center gap-2 clay-button transition-transform active:scale-95"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Log Expense</span>
              </button>
              <button
                type="button"
                onClick={onOpenCalculator}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white/90 hover:bg-white dark:bg-[#19142B]/80 dark:hover:bg-[#19142B] text-[#4C3996] dark:text-[#EAE2FF] text-xs sm:text-sm font-bold flex items-center gap-2 clay-tile transition-transform active:scale-95"
              >
                <Calculator className="w-4 h-4 shrink-0" />
                <span>Calculator</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Thumb Action Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
          <button
            type="button"
            onClick={() => onOpenTransactionSheet("card_expense")}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-white/85 hover:bg-white dark:bg-[#1A152C]/75 dark:hover:bg-[#1A152C] text-[#3F3170] dark:text-[#EFEAFF] text-xs font-semibold flex items-center justify-center gap-1.5 clay-tile transition-transform active:scale-95"
          >
            <CreditCard className="w-4 h-4 text-[#7E64E0] dark:text-[#B49EFF] shrink-0" />
            <span>Card Pay</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTransactionSheet("cash_expense")}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-white/85 hover:bg-white dark:bg-[#1A152C]/75 dark:hover:bg-[#1A152C] text-[#3F3170] dark:text-[#EFEAFF] text-xs font-semibold flex items-center justify-center gap-1.5 clay-tile transition-transform active:scale-95"
          >
            <Banknote className="w-4 h-4 text-[#E66A7A] dark:text-[#FF9AA6] shrink-0" />
            <span>Cash Pay</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTransactionSheet("atm_withdrawal")}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-white/85 hover:bg-white dark:bg-[#1A152C]/75 dark:hover:bg-[#1A152C] text-[#3F3170] dark:text-[#EFEAFF] text-xs font-semibold flex items-center justify-center gap-1.5 clay-tile transition-transform active:scale-95"
          >
            <ArrowRightLeft className="w-4 h-4 text-[#508AE8] dark:text-[#8FB8FF] shrink-0" />
            <span>ATM Cash</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTransactionSheet("savings_transfer")}
            className="min-h-[44px] px-3 py-2 rounded-2xl bg-white/85 hover:bg-white dark:bg-[#1A152C]/75 dark:hover:bg-[#1A152C] text-[#3F3170] dark:text-[#EFEAFF] text-xs font-semibold flex items-center justify-center gap-1.5 clay-tile transition-transform active:scale-95"
          >
            <PiggyBank className="w-4 h-4 text-[#3FA578] dark:text-[#7DE5B3] shrink-0" />
            <span>Save Now</span>
          </button>
        </div>
      </section>

      {/* 4 Colorful Pastel KPI Stat Cards (matching attached theme) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Lavender — Bank Balances */}
        <div className="rounded-3xl bg-[#F0E9FE] dark:bg-[#261F42] border border-white/70 dark:border-[#392F61] p-4 sm:p-5 clay-tile flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <CuteBankIcon className="w-9 h-9" />
            <span className="text-xs font-semibold text-[#6852BC] dark:text-[#C5B5FF]">
              {state.banks.length} Banks
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5E508D] dark:text-[#B8ACE3]">
              Total Bank Balance
            </p>
            <p className="font-display text-xl sm:text-2xl font-bold font-mono-num text-[#2B204A] dark:text-white mt-0.5 break-words">
              {formatMoney(metrics.totalBankBalance, state.currency)}
            </p>
          </div>
        </div>

        {/* Card 2: Peach/Coral — Monthly Spend */}
        <div className="rounded-3xl bg-[#FFE4E4] dark:bg-[#3A222B] border border-white/70 dark:border-[#593341] p-4 sm:p-5 clay-tile flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <CuteSpendHeartIcon className="w-9 h-9" />
            <span className="text-xs font-semibold font-mono-num text-[#B84758] dark:text-[#FFA3B1]">
              {budgetUsedPct}% of cap
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-[#7A444E] dark:text-[#E5B2BC]">
              Spent This Month
            </p>
            <p className="font-display text-xl sm:text-2xl font-bold font-mono-num text-[#3C1C23] dark:text-white mt-0.5 break-words">
              {formatMoney(metrics.monthlySpentTotal, state.currency)}
            </p>
            <p className="text-[11px] text-[#7A444E] dark:text-[#D9A7B2] mt-1">
              Card {formatMoney(metrics.cardSpentTotal, state.currency)} · Cash{" "}
              {formatMoney(metrics.cashSpentTotal, state.currency)}
            </p>
          </div>
        </div>

        {/* Card 3: Butter Yellow — Cash Wallet */}
        <div className="rounded-3xl bg-[#FFF2D3] dark:bg-[#382E1C] border border-white/70 dark:border-[#57482B] p-4 sm:p-5 clay-tile flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <CuteCashCoinIcon className="w-9 h-9" />
            <span className="text-xs font-semibold text-[#9B6910] dark:text-[#FFD680]">
              Cash on Hand
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-[#7A5B1F] dark:text-[#E2C891]">
              Cash Wallet
            </p>
            <p className="font-display text-xl sm:text-2xl font-bold font-mono-num text-[#3D2C09] dark:text-white mt-0.5 break-words">
              {formatMoney(state.cashBalance, state.currency)}
            </p>
            <p className="text-[11px] text-[#7A5B1F] dark:text-[#D5BC84] mt-1">
              ATM moved {formatMoney(metrics.atmWithdrawnTotal, state.currency)}
            </p>
          </div>
        </div>

        {/* Card 4: Sky Blue — Fixed Monthly Savings */}
        <div className="rounded-3xl bg-[#E1EEFD] dark:bg-[#1E2C45] border border-white/70 dark:border-[#30456B] p-4 sm:p-5 clay-tile flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <CuteFlameGoalIcon className="w-9 h-9" />
            <span className="text-xs font-semibold font-mono-num text-[#3569B8] dark:text-[#96C2FF]">
              {savingsPct}% saved
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-[#3D5B8A] dark:text-[#AEC8F0]">
              Monthly Fixed Savings
            </p>
            <p className="font-display text-xl sm:text-2xl font-bold font-mono-num text-[#162B4D] dark:text-white mt-0.5 break-words">
              {formatMoney(metrics.actualSavedThisMonth, state.currency)}
            </p>
            <p className="text-[11px] text-[#3D5B8A] dark:text-[#9EB9E3] mt-1">
              Target {formatMoney(metrics.fixedSavingsTargetMonthly, state.currency)}/mo
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row: Weekly Spending Bars + Top Categories Donut (matches attached theme) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                Spending Overview
              </h2>
              <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9]">
                Last 7 days · Cash &amp; Card expenses
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("analytics")}
              className="min-h-[38px] px-3 rounded-xl bg-[#F3EDFC] dark:bg-[#2A2245] text-xs font-semibold text-[#664EC9] dark:text-[#CBBFFF] hover:opacity-90"
            >
              Full Forecast
            </button>
          </div>
          <ColorfulWeeklyBarChart bars={metrics.weeklySpendBars} currency={state.currency} />
        </section>

        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                Top Categories
              </h2>
              <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9]">
                This month&apos;s share
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("analytics")}
              className="text-xs font-semibold text-[#664EC9] dark:text-[#CBBFFF] hover:underline"
            >
              Details
            </button>
          </div>
          <ColorfulDonutChart items={metrics.categoryBreakdown} currency={state.currency} />
        </section>
      </div>

      {/* Daily Recurring Check-in + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                Daily Recurring Costs
              </h2>
              <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
                Projected {formatMoney(metrics.dailyRecurringProjectedMonthly, state.currency)}/mo
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("plans")}
              className="min-h-[38px] px-3 rounded-xl bg-[#F3EDFC] dark:bg-[#2A2245] text-xs font-semibold text-[#664EC9] dark:text-[#CBBFFF]"
            >
              Manage
            </button>
          </div>

          {state.dailyRecurring.filter((d) => d.isActive).length === 0 ? (
            <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-4">
              No daily recurring items yet. Add coffee, transit, or lunch in Plans.
            </p>
          ) : (
            <div className="divide-y divide-[#F3ECFB] dark:divide-[#2D2647]">
              {state.dailyRecurring
                .filter((d) => d.isActive)
                .map((item) => {
                  const loggedToday = item.lastLoggedDate === today;
                  return (
                    <div
                      key={item.id}
                      className="py-3 first:pt-1 last:pb-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <CuteCategoryIcon category={item.category} />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#2D234A] dark:text-[#F6F2FF] leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
                            <span className="font-mono-num">
                              {formatMoney(item.amount, state.currency)}
                            </span>{" "}
                            · {item.paymentMethod === "cash" ? "Cash" : "Card"} · {item.daysPerWeek}d/wk
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onLogDailyRecurring(item)}
                        className={`min-h-[40px] px-3.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-transform active:scale-95 shrink-0 ${
                          loggedToday
                            ? "bg-[#E2F7EC] dark:bg-[#1E3B2E] text-[#287D56] dark:text-[#86E6B5]"
                            : "bg-[#8C74E8] hover:bg-[#7A61DA] text-white clay-button"
                        }`}
                      >
                        {loggedToday ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Logged</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Log</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        {/* Recent Activity Ledger */}
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                Recent Activity
              </h2>
              <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
                ATM withdrawals move cash without duplicating spending
              </p>
            </div>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-8 text-center">
              No transactions logged yet. Tap Card Pay or Cash Pay above to start.
            </p>
          ) : (
            <div className="divide-y divide-[#F3ECFB] dark:divide-[#2D2647]">
              {recentTransactions.map((tx: Transaction) => {
                const isAtm = tx.kind === "atm_withdrawal";
                const isSavings = tx.kind === "savings_transfer";
                const isIncome = tx.kind === "income";

                const methodText = isAtm
                  ? `${bankNameForId(tx.bankId)} → Cash Wallet`
                  : isSavings
                  ? `${bankNameForId(tx.bankId)} → ${bankNameForId(tx.toBankId)}`
                  : tx.paymentMethod === "cash"
                  ? "Cash Wallet"
                  : bankNameForId(tx.bankId);

                return (
                  <div
                    key={tx.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <CuteCategoryIcon category={tx.category} kind={tx.kind} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#2D234A] dark:text-[#F6F2FF] leading-snug break-words">
                          {tx.title}
                        </p>
                        <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed break-words">
                          {tx.category} · {methodText} · {tx.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 pl-13 sm:pl-0 shrink-0">
                      <div className="sm:text-right">
                        <p
                          className={`font-mono-num text-sm font-bold ${
                            isIncome
                              ? "text-[#2B8A61] dark:text-[#7CE8AD]"
                              : isAtm || isSavings
                              ? "text-[#5C4E8A] dark:text-[#C5B8F2]"
                              : "text-[#2D234A] dark:text-[#F6F2FF]"
                          }`}
                        >
                          {isIncome
                            ? formatMoney(tx.amount, state.currency, true)
                            : isAtm || isSavings
                            ? formatMoney(tx.amount, state.currency)
                            : `-${formatMoney(tx.amount, state.currency)}`}
                        </p>
                        {(isAtm || isSavings) && (
                          <p className="text-[11px] text-[#8375AB] dark:text-[#9E91C7]">
                            {isAtm ? "Non-spend transfer" : "Savings transfer"}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`Remove ${tx.title}`}
                        className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-2xl text-[#9C8EC4] hover:text-[#D94E67] dark:hover:text-[#FF8DA1] hover:bg-[#FFF0F3] dark:hover:bg-[#3A2029] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Cute Bottom Predictive AI Promo Strip (mirrors the star banner in reference) */}
      <section className="rounded-3xl bg-gradient-to-r from-[#B8A4F5] via-[#AA94F0] to-[#9880EA] dark:from-[#302559] dark:to-[#241B46] p-4 sm:p-5 clay-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <CuteStarMascot className="w-11 h-11" />
          <div className="min-w-0">
            <p className="font-display text-sm sm:text-base font-bold leading-snug">
              AI Financial Forecast &amp; Smart Savings Coach
            </p>
            <p className="text-xs text-white/90 mt-0.5 leading-relaxed">
              Predict month-end LKR spending and spot ways to boost your bank vaults
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("analytics")}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-white/95 hover:bg-white text-[#5B44B8] text-xs font-bold clay-tile whitespace-nowrap shrink-0 self-end sm:self-center"
        >
          Open AI Insights
        </button>
      </section>
    </div>
  );
}
