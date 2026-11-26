import React, { useState } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import type {
  AlertThreshold,
  ExpenseCategory,
  FinanceState,
  ThresholdMetric,
} from "../types/finance";
import {
  evaluateThresholdMetric,
  formatMoney,
  type FinanceMetrics,
} from "../utils/financeMath";

interface AlertsViewProps {
  state: FinanceState;
  metrics: FinanceMetrics;
  onMarkAlertRead: (alertId: string) => void;
  onDismissAlert: (alertId: string) => void;
  onRestoreDismissedAlerts: () => void;
  onAddThreshold: (rule: Omit<AlertThreshold, "id">) => void;
  onToggleThreshold: (id: string) => void;
  onDeleteThreshold: (id: string) => void;
  onUpdateIncomeEstimate: (amount: number) => void;
  onUpdateCurrency: (currency: string) => void;
  onStartBlank: () => void;
}

const CATEGORY_OPTIONS: ExpenseCategory[] = [
  "Food & Dining",
  "Daily Habit",
  "Transport",
  "Subscriptions",
  "Groceries",
  "Shopping",
  "Housing & Bills",
  "Health",
];

export function AlertsView({
  state,
  metrics,
  onMarkAlertRead,
  onDismissAlert,
  onRestoreDismissedAlerts,
  onAddThreshold,
  onToggleThreshold,
  onDeleteThreshold,
  onUpdateIncomeEstimate,
  onUpdateCurrency,
  onStartBlank,
}: AlertsViewProps) {
  const [ruleOpen, setRuleOpen] = useState(false);
  const [showDismissed, setShowDismissed] = useState(false);
  const [incomeDraft, setIncomeDraft] = useState(
    state.monthlyIncomeEstimate > 0 ? String(state.monthlyIncomeEstimate) : ""
  );

  const [ruleName, setRuleName] = useState("");
  const [metric, setMetric] = useState<ThresholdMetric>("category_spend");
  const [category, setCategory] = useState<ExpenseCategory>("Food & Dining");
  const [bankId, setBankId] = useState(state.banks[0]?.id ?? "");
  const [limitAmount, setLimitAmount] = useState("");
  const [warnPct, setWarnPct] = useState("");

  const visibleAlerts = metrics.alerts.filter((a) =>
    showDismissed ? true : !a.isDismissed
  );
  const dismissedCount = metrics.alerts.filter((a) => a.isDismissed).length;
  const catMap = new Map(metrics.categoryBreakdown.map((c) => [c.category, c.amount]));

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(limitAmount);
    if (!Number.isFinite(limitNum) || limitNum <= 0) return;

    onAddThreshold({
      name:
        ruleName.trim() ||
        (metric === "category_spend"
          ? `${category} Cap`
          : metric === "daily_spend"
          ? "Daily Spend Cap"
          : metric === "cash_low"
          ? "Cash Wallet Low"
          : metric === "bank_low"
          ? "Bank Low Balance"
          : "Monthly Spend Cap"),
      metric,
      category: metric === "category_spend" ? category : undefined,
      bankId: metric === "bank_low" ? bankId || state.banks[0]?.id : undefined,
      limitAmount: limitNum,
      warnAtPercent: Math.min(100, Math.max(50, parseInt(warnPct, 10) || 80)),
      enabled: true,
    });
    setRuleName("");
    setLimitAmount("");
    setWarnPct("");
    setRuleOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#2D234A] dark:text-[#F6F2FF]">
            Notifications &amp; Threshold Alerts
          </h2>
          <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
            Track live overspending warnings and configure custom budget alert thresholds
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRuleOpen(true)}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-xs font-bold flex items-center justify-center gap-1.5 clay-button shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Alert Rule</span>
        </button>
      </div>

      {/* Main Grid: Active Notifications + Custom Threshold Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFE5EA] dark:bg-[#3A222B] text-[#D84E68] dark:text-[#FF9AA6] flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                Active Notifications
              </h3>
            </div>
            {dismissedCount > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowDismissed((v) => !v)}
                  className="text-xs font-medium text-[#6E6095] hover:text-[#2D234A] dark:text-[#AFA2D9] dark:hover:text-white"
                >
                  {showDismissed ? "Hide dismissed" : `Show dismissed (${dismissedCount})`}
                </button>
                <button
                  type="button"
                  onClick={onRestoreDismissedAlerts}
                  className="text-xs font-bold text-[#7459D9] dark:text-[#C5B5FF] hover:underline"
                >
                  Restore
                </button>
              </div>
            )}
          </div>

          {visibleAlerts.length === 0 ? (
            <div className="rounded-2xl bg-[#E6F8EE] dark:bg-[#1C3329] p-6 text-center">
              <p className="text-sm font-semibold text-[#236B48] dark:text-[#86E6B5]">
                All budgets are within safe thresholds
              </p>
              <p className="text-xs text-[#387A59] dark:text-[#A9DEC0] mt-1 leading-relaxed">
                You will be notified immediately when spending crosses your warning % or limit.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleAlerts.map((alert) => {
                const isCritical = alert.severity === "critical";
                return (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border p-4 space-y-2 clay-tile ${
                      isCritical
                        ? "border-[#F9BECB] dark:border-[#6F3349] bg-[#FFE5EA] dark:bg-[#3A1E29]"
                        : "border-[#F8DB9E] dark:border-[#6B542C] bg-[#FFF2D9] dark:bg-[#382D1A]"
                    } ${alert.isDismissed ? "opacity-55" : ""}`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {isCritical ? (
                        <ShieldAlert className="w-4 h-4 text-[#C62B49] dark:text-[#FF95A8] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-[#B46E0B] dark:text-[#FFD27D] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#2D234A] dark:text-white leading-snug">
                          {alert.title}
                        </p>
                        <p className="text-xs text-[#4F4075] dark:text-[#E2D9FF] mt-0.5 leading-relaxed">
                          {alert.detail}
                        </p>
                        <p className="text-[11px] text-[#6E6095] dark:text-[#BFB3E8] mt-1">
                          Severity: {isCritical ? "Critical (Over 100%)" : "Warning"} ·{" "}
                          {alert.isRead ? "Read" : "Unread"}
                        </p>
                      </div>
                    </div>

                    {!alert.isDismissed && (
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        {!alert.isRead && (
                          <button
                            type="button"
                            onClick={() => onMarkAlertRead(alert.id)}
                            className="min-h-[36px] px-2.5 rounded-xl bg-white/80 dark:bg-black/25 text-xs font-semibold text-[#3B2E66] dark:text-white flex items-center gap-1"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            Mark read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDismissAlert(alert.id)}
                          className="min-h-[36px] px-2.5 rounded-xl bg-white/80 dark:bg-black/25 text-xs font-semibold text-[#3B2E66] dark:text-white flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Custom Threshold Rules */}
        <section className="lg:col-span-6 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
              Custom Overspending Rules
            </h3>
            <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
              Set caps on monthly spend, categories, daily burn, or low balance floors
            </p>
          </div>

          {state.thresholds.length === 0 ? (
            <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-6 text-center">
              No threshold rules yet. Tap Add Alert Rule above to set spending or low-balance alerts.
            </p>
          ) : (
          <div className="divide-y divide-[#F3ECFB] dark:divide-[#2D2647]">
            {state.thresholds.map((rule) => {
              const ev = evaluateThresholdMetric(
                rule,
                state,
                metrics.monthlySpentTotal,
                metrics.todaySpentTotal,
                catMap
              );
              const isLowFloor = rule.metric === "cash_low" || rule.metric === "bank_low";
              const barPct = isLowFloor ? ev.percent : Math.min(100, Math.round(ev.percent));

              return (
                <div key={rule.id} className="py-3.5 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#2D234A] dark:text-[#F6F2FF] leading-snug">
                        {rule.name}
                      </p>
                      <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
                        <span className="font-mono-num">
                          {formatMoney(ev.current, state.currency)} /{" "}
                          {formatMoney(rule.limitAmount, state.currency)}
                        </span>{" "}
                        · {isLowFloor ? "Low floor" : `Warn at ${rule.warnAtPercent}%`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={rule.enabled}
                        onClick={() => onToggleThreshold(rule.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          rule.enabled ? "bg-[#8C74E8]" : "bg-[#D2C7EC] dark:bg-[#423866]"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                            rule.enabled ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteThreshold(rule.id)}
                        aria-label={`Delete ${rule.name}`}
                        className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#9C8EC4] hover:text-[#D94E67] dark:hover:text-[#FF8DA1]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {rule.enabled && !isLowFloor && (
                    <div className="h-2 w-full rounded-full bg-[#EFE9FA] dark:bg-[#2B2445] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          ev.percent >= 100
                            ? "bg-[#E85B75]"
                            : ev.percent >= rule.warnAtPercent
                            ? "bg-[#F5B841]"
                            : "bg-[#8C74E8]"
                        }`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}
        </section>
      </div>

      {/* Preferences & Data Management */}
      <section className="rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card space-y-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
            Budget Preferences &amp; Data
          </h3>
          <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5">
            Default currency is Sri Lankan Rupee (LKR Rs.) and can be adjusted anytime
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Expected Monthly Income ({state.currency.trim()})
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="100"
                min="0"
                placeholder="e.g., 245000"
                value={incomeDraft}
                onChange={(e) => setIncomeDraft(e.target.value)}
                className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              />
              <button
                type="button"
                onClick={() => onUpdateIncomeEstimate(Math.max(0, parseFloat(incomeDraft) || 0))}
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#8C74E8] text-white text-xs font-bold shrink-0"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Currency Symbol
            </label>
            <select
              value={state.currency}
              onChange={(e) => onUpdateCurrency(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
            >
              <option value="Rs. ">LKR (Rs.)</option>
              <option value="$">$ USD / CAD / AUD</option>
              <option value="€">€ EUR</option>
              <option value="£">£ GBP</option>
              <option value="₹">₹ INR</option>
            </select>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                setIncomeDraft("");
                onStartBlank();
              }}
              className="min-h-[44px] w-full px-3 py-2 rounded-2xl border border-[#F9BECB] dark:border-[#6F3349] text-xs font-semibold text-[#B8344E] dark:text-[#FF95A8]"
            >
              Reset All Data
            </button>
          </div>
        </div>
      </section>

      {/* Add Alert Rule Bottom Sheet */}
      <BottomSheet
        open={ruleOpen}
        onClose={() => setRuleOpen(false)}
        title="Add Overspending Threshold"
        subtitle="Get notified automatically when spending or balances cross your limit"
      >
        <form onSubmit={handleAddRule} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Alert Type
            </label>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as ThresholdMetric)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
            >
              <option value="category_spend">Category Monthly Spend Cap</option>
              <option value="monthly_total_spend">Monthly Total Spend Cap</option>
              <option value="daily_spend">Daily Spend Cap</option>
              <option value="cash_low">Cash Wallet Low Balance Floor</option>
              <option value="bank_low">Bank Account Low Balance Floor</option>
            </select>
          </div>

          {metric === "category_spend" && (
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}

          {metric === "bank_low" && state.banks.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Bank Account
              </label>
              <select
                value={bankId}
                onChange={(e) => setBankId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                {state.banks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.institution} · {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Alert Label
            </label>
            <input
              type="text"
              placeholder="e.g., Transport Cap or Dining Limit"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                {metric === "cash_low" || metric === "bank_low"
                  ? `Minimum Floor (${state.currency.trim()})`
                  : `Spend Limit (${state.currency.trim()})`}
              </label>
              <input
                type="number"
                step="100"
                min="1"
                placeholder="e.g., 15000"
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                required
              />
            </div>
            {metric !== "cash_low" && metric !== "bank_low" && (
              <div>
                <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                  Early Warning (%)
                </label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  placeholder="80"
                  value={warnPct}
                  onChange={(e) => setWarnPct(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setRuleOpen(false)}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-sm font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-sm font-bold clay-button"
            >
              Save Rule
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
