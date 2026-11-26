import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  CategoryBreakdownChart,
  ColorfulDonutChart,
  ColorfulWeeklyBarChart,
  SpendingPaceChart,
} from "./Charts";
import { CuteStarMascot } from "./CuteIcons";
import type { AiPredictionResult, FinanceState } from "../types/finance";
import {
  evaluateThresholdMetric,
  formatMoney,
  getDaysInCurrentMonth,
  type FinanceMetrics,
} from "../utils/financeMath";
import { getMonthPrefix } from "../data/defaultState";

interface AnalyticsViewProps {
  state: FinanceState;
  metrics: FinanceMetrics;
  prediction: AiPredictionResult | null;
  onPredictionUpdate: (result: AiPredictionResult) => void;
}

const PRESET_QUESTIONS = [
  "Can I hit my fixed monthly savings target?",
  "Where can I trim daily recurring costs?",
  "How is my cash vs card balance trending?",
];

export function AnalyticsView({
  state,
  metrics,
  prediction,
  onPredictionUpdate,
}: AnalyticsViewProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runForecast = async (customQuestion?: string) => {
    setLoading(true);
    setError(null);
    try {
      const { dayOfMonth, daysInMonth, monthLabel } = getDaysInCurrentMonth();
      const monthPrefix = getMonthPrefix();
      const monthExpenses = state.transactions.filter(
        (t) => t.date.startsWith(monthPrefix) && t.kind === "expense"
      );
      const catMap = new Map(metrics.categoryBreakdown.map((c) => [c.category, c.amount]));

      const thresholdsSummary = state.thresholds
        .filter((th) => th.enabled)
        .map((th) => {
          const ev = evaluateThresholdMetric(
            th,
            state,
            metrics.monthlySpentTotal,
            metrics.todaySpentTotal,
            catMap
          );
          return {
            name: th.name,
            metric: th.metric,
            limitAmount: th.limitAmount,
            currentAmount: Number(ev.current.toFixed(2)),
            percentUsed: Math.round(ev.percent),
          };
        });

      const payload = {
        currency: state.currency,
        monthLabel,
        dayOfMonth,
        daysInMonth,
        totalBankBalance: metrics.totalBankBalance,
        cashBalance: state.cashBalance,
        monthlyIncome: metrics.monthlyIncome,
        monthlySpentTotal: Number(metrics.monthlySpentTotal.toFixed(2)),
        cardSpentTotal: Number(metrics.cardSpentTotal.toFixed(2)),
        cashSpentTotal: Number(metrics.cashSpentTotal.toFixed(2)),
        atmWithdrawnTotal: Number(metrics.atmWithdrawnTotal.toFixed(2)),
        fixedExpensesMonthlyTotal: Number(metrics.fixedExpensesMonthlyTotal.toFixed(2)),
        dailyRecurringProjectedMonthly: Number(
          metrics.dailyRecurringProjectedMonthly.toFixed(2)
        ),
        fixedSavingsTargetMonthly: Number(metrics.fixedSavingsTargetMonthly.toFixed(2)),
        actualSavedThisMonth: Number(metrics.actualSavedThisMonth.toFixed(2)),
        banks: state.banks.map((b) => ({
          name: `${b.institution} ${b.name}`,
          accountType: b.accountType,
          balance: b.balance,
          hasFixedMonthlySavings: b.hasFixedMonthlySavings,
          fixedMonthlySavingsAmount: b.fixedMonthlySavingsAmount,
          savedThisMonth: b.savedThisMonth,
        })),
        categoryBreakdown: metrics.categoryBreakdown.map((c) => ({
          category: c.category,
          amount: Number(c.amount.toFixed(2)),
        })),
        thresholds: thresholdsSummary,
        expenseCount: monthExpenses.length,
        userQuestion: (customQuestion ?? question).trim() || undefined,
      };

      const res = await fetch("/api/ai/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to generate predictive forecast.");
      }

      onPredictionUpdate({
        ...data,
        generatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to reach AI analytics service.");
    } finally {
      setLoading(false);
    }
  };

  const cardPct =
    metrics.monthlySpentTotal > 0
      ? Math.round((metrics.cardSpentTotal / metrics.monthlySpentTotal) * 100)
      : 0;
  const cashPct = metrics.monthlySpentTotal > 0 ? 100 - cardPct : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#2D234A] dark:text-[#F6F2FF]">
          Visual Progress &amp; Predictive AI
        </h2>
        <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
          Colorful spending charts, category donut breakdown, and personalized LKR financial guidance
        </p>
      </div>

      {/* Charts Grid Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
              Monthly Spending Pace
            </h3>
            <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
              Tap or hover any day to compare cumulative spend against your target pace
            </p>
          </div>
          <SpendingPaceChart
            series={metrics.dailyCumulativeSeries}
            currency={state.currency}
            monthlyBudgetCap={metrics.monthlyBudgetCap}
          />
        </section>

        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card flex flex-col justify-between gap-5">
          <div>
            <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
              Category Breakdown
            </h3>
            <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
              Excludes ATM-to-Cash transfers ({formatMoney(metrics.atmWithdrawnTotal, state.currency)})
            </p>
          </div>

          <CategoryBreakdownChart
            items={metrics.categoryBreakdown}
            currency={state.currency}
          />

          <div className="pt-4 border-t border-[#F3ECFB] dark:border-[#2D2647] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <span className="font-semibold text-[#4E3E7B] dark:text-[#D5C9FA]">
                Payment Mix · Card {cardPct}% / Cash {cashPct}%
              </span>
              <span className="font-mono-num text-[#6E6095] dark:text-[#AFA2D9]">
                {formatMoney(metrics.monthlySpentTotal, state.currency)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EFE9FA] dark:bg-[#2B2445] overflow-hidden flex">
              <div
                className="h-full bg-[#8C74E8] dark:bg-[#A690FF] transition-all duration-300"
                style={{ width: `${cardPct}%` }}
              />
              <div
                className="h-full bg-[#F598AA] dark:bg-[#FF9BAE] transition-all duration-300"
                style={{ width: `${cashPct}%` }}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Charts Grid Row 2: Weekly 7-Day Pastel Bars & Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card">
          <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
            7-Day Daily Spending Bars
          </h3>
          <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 mb-2">
            Tap any colorful bar to view that day&apos;s total spend
          </p>
          <ColorfulWeeklyBarChart bars={metrics.weeklySpendBars} currency={state.currency} />
        </section>

        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
              Top Categories Share
            </h3>
            <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
              Donut summary of your top 5 spend buckets
            </p>
          </div>
          <ColorfulDonutChart items={metrics.categoryBreakdown} currency={state.currency} />
        </section>
      </div>

      {/* Predictive AI Financial Advisor */}
      <section className="rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 sm:p-6 clay-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <CuteStarMascot className="w-11 h-11" />
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                Predictive AI Financial Advisor
              </h3>
              <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
                Analyzes your multi-bank savings, fixed bills, daily recurring pace, and cash vs card habits
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => runForecast()}
            disabled={loading}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 clay-button shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Forecasting...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>{prediction ? "Refresh Forecast" : "Generate AI Forecast"}</span>
              </>
            )}
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runForecast(question);
          }}
          className="space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Ask a what-if question (e.g., What if I cut coffee to 3 days/week?)"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-[#FAF7FF] dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF] focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#2D234A] dark:bg-[#F5BC42] text-white dark:text-[#2D1F04] text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask Advisor</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setQuestion(q);
                  runForecast(q);
                }}
                disabled={loading}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F4EFFC] dark:bg-[#272042] text-xs font-medium text-[#5A4C82] dark:text-[#CFC3F7] hover:opacity-90 text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-[#F9BECB] dark:border-[#6F3349] bg-[#FFE5EA] dark:bg-[#3A1E29] p-4 flex items-start gap-3 text-sm text-[#8B213A] dark:text-[#FFB3C4]"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-bold">AI Forecast Unavailable</p>
              <p className="text-xs mt-0.5 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {!prediction && !loading && !error && (
          <div className="rounded-2xl border border-dashed border-[#D3C6F2] dark:border-[#403668] p-6 text-center">
            <p className="text-sm font-semibold text-[#3C2F66] dark:text-[#EAE2FF]">
              Run your predictive financial checkup
            </p>
            <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-1 leading-relaxed">
              Tap &ldquo;Generate AI Forecast&rdquo; to project month-end LKR spending, net savings, and personalized cost optimizations.
            </p>
          </div>
        )}

        {prediction && (
          <div className="space-y-5 pt-3 border-t border-[#F3ECFB] dark:border-[#2D2647]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#EFE8FE] dark:bg-[#272044] p-4 clay-tile">
                <p className="text-xs text-[#5E508D] dark:text-[#C5B9EB]">
                  Projected Month-End Spend
                </p>
                <p className="font-mono-num text-xl font-bold text-[#2D234A] dark:text-white mt-1 break-words">
                  {formatMoney(prediction.projectedMonthEndSpend, state.currency)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#E6F8EE] dark:bg-[#1C3329] p-4 clay-tile">
                <p className="text-xs text-[#2D6E4E] dark:text-[#9BE8BE]">
                  Projected Net Savings
                </p>
                <p
                  className={`font-mono-num text-xl font-bold mt-1 break-words ${
                    prediction.projectedNetSavings >= 0
                      ? "text-[#1F6A46] dark:text-[#7CE8AD]"
                      : "text-[#C83D55] dark:text-[#FF95A8]"
                  }`}
                >
                  {formatMoney(prediction.projectedNetSavings, state.currency, true)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF3D6] dark:bg-[#382E1C] p-4 clay-tile">
                <p className="text-xs text-[#7A5B1F] dark:text-[#E2C891]">Outlook Status</p>
                <div className="flex items-center gap-2 mt-1.5">
                  {prediction.riskLevel === "on_track" ? (
                    <CheckCircle2 className="w-5 h-5 text-[#288B5D] dark:text-[#7CE8AD] shrink-0" />
                  ) : (
                    <ShieldAlert
                      className={`w-5 h-5 shrink-0 ${
                        prediction.riskLevel === "high_risk"
                          ? "text-[#D9435E] dark:text-[#FF8DA1]"
                          : "text-[#C88212] dark:text-[#FFD27D]"
                      }`}
                    />
                  )}
                  <span className="text-sm font-bold text-[#3D2C09] dark:text-white">
                    {prediction.riskLevel === "on_track"
                      ? "On Track"
                      : prediction.riskLevel === "high_risk"
                      ? "High Risk"
                      : "Watch Pace"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                {prediction.headline}
              </h4>
              <p className="text-sm text-[#54467D] dark:text-[#D5C9FA] leading-relaxed">
                {prediction.summary}
              </p>
              {prediction.questionAnswer && (
                <div className="mt-3 rounded-2xl bg-[#EFE8FE] dark:bg-[#292246] p-4">
                  <p className="text-xs font-bold text-[#6248C4] dark:text-[#C8B8FF]">
                    Advisor Note
                  </p>
                  <p className="text-sm text-[#2D234A] dark:text-[#F6F2FF] mt-0.5 leading-relaxed">
                    {prediction.questionAnswer}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#6E6095] dark:text-[#AFA2D9]">
                Personalized Action Plan
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {prediction.recommendations.map((rec, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#EFE7FA] dark:border-[#322B4E] bg-[#FAF7FF] dark:bg-[#211B36] p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#2D234A] dark:text-white">
                        {rec.title}
                      </p>
                      <span className="font-mono-num text-xs font-bold text-[#288B5D] dark:text-[#7CE8AD]">
                        +{formatMoney(rec.impactAmountMonthly, state.currency)}/mo
                      </span>
                    </div>
                    <p className="text-xs text-[#5E508D] dark:text-[#C5B9EB] leading-relaxed">
                      {rec.actionDetail}
                    </p>
                    <p className="text-[11px] text-[#8476AA] dark:text-[#9E91C7] pt-0.5">
                      Priority: {rec.priority === "high" ? "High" : rec.priority === "medium" ? "Medium" : "Low"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
