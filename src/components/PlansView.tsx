import React, { useState } from "react";
import { CalendarClock, CheckCircle2, Plus, Repeat, Trash2 } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { CuteCategoryIcon } from "./CuteIcons";
import type {
  DailyRecurringItem,
  FinanceState,
  FixedExpense,
} from "../types/finance";
import { formatMoney, type FinanceMetrics } from "../utils/financeMath";
import { getMonthPrefix, getTodayIso } from "../data/defaultState";

interface PlansViewProps {
  state: FinanceState;
  metrics: FinanceMetrics;
  onAddFixedExpense: (item: Omit<FixedExpense, "id" | "paidForMonth">) => void;
  onToggleFixedActive: (id: string) => void;
  onMarkFixedPaid: (item: FixedExpense) => void;
  onDeleteFixed: (id: string) => void;
  onAddDailyRecurring: (item: Omit<DailyRecurringItem, "id" | "lastLoggedDate">) => void;
  onToggleDailyActive: (id: string) => void;
  onLogDailyRecurring: (item: DailyRecurringItem) => void;
  onDeleteDaily: (id: string) => void;
}

export function PlansView({
  state,
  metrics,
  onAddFixedExpense,
  onToggleFixedActive,
  onMarkFixedPaid,
  onDeleteFixed,
  onAddDailyRecurring,
  onToggleDailyActive,
  onLogDailyRecurring,
  onDeleteDaily,
}: PlansViewProps) {
  const monthPrefix = getMonthPrefix();
  const today = getTodayIso();

  const [fixedModalOpen, setFixedModalOpen] = useState(false);
  const [dailyModalOpen, setDailyModalOpen] = useState(false);

  const [fxName, setFxName] = useState("");
  const [fxAmount, setFxAmount] = useState("");
  const [fxCategory, setFxCategory] =
    useState<FixedExpense["category"]>("Subscriptions");
  const [fxDueDay, setFxDueDay] = useState("");
  const [fxMethod, setFxMethod] = useState<"card" | "cash">("card");
  const [fxBankId, setFxBankId] = useState(state.banks[0]?.id ?? "");

  const [drName, setDrName] = useState("");
  const [drAmount, setDrAmount] = useState("");
  const [drCategory, setDrCategory] =
    useState<DailyRecurringItem["category"]>("Daily Habit");
  const [drDays, setDrDays] = useState("");
  const [drMethod, setDrMethod] = useState<"card" | "cash">("cash");
  const [drBankId, setDrBankId] = useState(state.banks[0]?.id ?? "");

  const handleAddFixed = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(fxAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;

    onAddFixedExpense({
      name: fxName.trim() || "Fixed Bill",
      amount: numeric,
      category: fxCategory,
      dueDay: Math.min(31, Math.max(1, parseInt(fxDueDay, 10) || 15)),
      paymentMethod: fxMethod,
      bankId: fxMethod === "card" ? fxBankId || state.banks[0]?.id : undefined,
      isActive: true,
    });
    setFxName("");
    setFxAmount("");
    setFxDueDay("");
    setFixedModalOpen(false);
  };

  const handleAddDaily = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(drAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;

    onAddDailyRecurring({
      name: drName.trim() || "Daily Habit",
      amount: numeric,
      category: drCategory,
      daysPerWeek: Math.min(7, Math.max(1, parseInt(drDays, 10) || 5)),
      paymentMethod: drMethod,
      bankId: drMethod === "card" ? drBankId || state.banks[0]?.id : undefined,
      isActive: true,
    });
    setDrName("");
    setDrAmount("");
    setDrDays("");
    setDailyModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#2D234A] dark:text-[#F6F2FF]">
          Fixed Bills &amp; Daily Recurring Costs
        </h2>
        <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
          Track monthly subscriptions, transport passes, rent, and everyday recurring expenses
        </p>
      </div>

      {/* Top Two-Column Pastel Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-[#EFE8FE] dark:bg-[#272044] border border-white/70 dark:border-[#3D326B] p-5 clay-tile">
          <p className="text-xs font-medium text-[#5E508D] dark:text-[#C5B9EB]">
            Active Fixed Monthly Bills
          </p>
          <p className="font-mono-num text-2xl font-bold text-[#2D234A] dark:text-white mt-1 break-words">
            {formatMoney(metrics.fixedExpensesMonthlyTotal, state.currency)}
          </p>
          <p className="text-xs text-[#5E508D] dark:text-[#C5B9EB] mt-1 leading-relaxed">
            Paid: {formatMoney(metrics.fixedExpensesPaidTotal, state.currency)} · Remaining:{" "}
            {formatMoney(metrics.fixedExpensesUnpaidTotal, state.currency)}
          </p>
        </div>

        <div className="rounded-3xl bg-[#FFF3D6] dark:bg-[#382E1C] border border-white/70 dark:border-[#57482B] p-5 clay-tile">
          <p className="text-xs font-medium text-[#7A5B1F] dark:text-[#E2C891]">
            Projected Daily Recurring Burn
          </p>
          <p className="font-mono-num text-2xl font-bold text-[#3D2C09] dark:text-white mt-1 break-words">
            {formatMoney(metrics.dailyRecurringProjectedMonthly, state.currency)}/mo
          </p>
          <p className="text-xs text-[#7A5B1F] dark:text-[#D5BC84] mt-1">
            Based on {state.dailyRecurring.filter((d) => d.isActive).length} active daily habits
          </p>
        </div>
      </div>

      {/* Main Split: Fixed Expenses & Daily Recurring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Fixed Monthly Expenses */}
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-[#EFE8FE] dark:bg-[#2D2450] text-[#7D62DF] dark:text-[#C5B5FF] flex items-center justify-center shrink-0">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                  Fixed Monthly Expenses
                </h3>
                <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9]">
                  Netflix, transport passes, rent, and utilities
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFixedModalOpen(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-xs font-bold flex items-center gap-1.5 clay-button shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Fixed</span>
            </button>
          </div>

          {state.fixedExpenses.length === 0 ? (
            <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-6 text-center">
              No fixed expenses added yet. Add Netflix, transport, or rent.
            </p>
          ) : (
            <div className="divide-y divide-[#F3ECFB] dark:divide-[#2D2647]">
              {state.fixedExpenses.map((item) => {
                const isPaid = item.paidForMonth === monthPrefix;
                return (
                  <div
                    key={item.id}
                    className={`py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !item.isActive ? "opacity-55" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <CuteCategoryIcon category={item.category} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#2D234A] dark:text-[#F6F2FF] leading-snug break-words">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
                          {item.category} · Due day {item.dueDay} ·{" "}
                          {item.paymentMethod === "cash" ? "Cash" : "Card"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 pl-13 sm:pl-0 shrink-0">
                      <span className="font-mono-num text-sm font-bold text-[#2D234A] dark:text-white mr-1">
                        {formatMoney(item.amount, state.currency)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onMarkFixedPaid(item)}
                          disabled={isPaid || !item.isActive}
                          className={`min-h-[40px] px-3 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                            isPaid
                              ? "bg-[#E2F7EC] dark:bg-[#1E3B2E] text-[#287D56] dark:text-[#86E6B5] cursor-default"
                              : "bg-[#8C74E8] hover:bg-[#7A61DA] text-white clay-button disabled:opacity-40"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isPaid ? "Paid" : "Pay"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleFixedActive(item.id)}
                          className="min-h-[40px] px-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-xs font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
                        >
                          {item.isActive ? "Pause" : "Resume"}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteFixed(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#9C8EC4] hover:text-[#D94E67] dark:hover:text-[#FF8DA1]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Daily Recurring Costs */}
        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-[#FFF2D3] dark:bg-[#3B301C] text-[#D98A1A] dark:text-[#FFD27D] flex items-center justify-center shrink-0">
                <Repeat className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-[#2D234A] dark:text-[#F6F2FF]">
                  Daily Recurring Costs
                </h3>
                <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9]">
                  Tea, coffee, tuk/bus fares, meals
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDailyModalOpen(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#F27D82] hover:bg-[#E46B71] text-white text-xs font-bold flex items-center gap-1.5 clay-tile shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Daily</span>
            </button>
          </div>

          {state.dailyRecurring.length === 0 ? (
            <p className="text-sm text-[#7A6C9E] dark:text-[#A699CF] py-6 text-center">
              Add a daily habit like Morning Tea or Bus Fare for 1-tap logging.
            </p>
          ) : (
            <div className="divide-y divide-[#F3ECFB] dark:divide-[#2D2647]">
              {state.dailyRecurring.map((item) => {
                const loggedToday = item.lastLoggedDate === today;
                return (
                  <div
                    key={item.id}
                    className={`py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !item.isActive ? "opacity-55" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <CuteCategoryIcon category={item.category} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#2D234A] dark:text-[#F6F2FF] leading-snug break-words">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
                          <span className="font-mono-num">
                            {formatMoney(item.amount, state.currency)}
                          </span>{" "}
                          · {item.daysPerWeek}d/wk ·{" "}
                          {item.paymentMethod === "cash" ? "Cash" : "Card"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLogDailyRecurring(item)}
                        disabled={!item.isActive}
                        className={`min-h-[40px] px-3 rounded-2xl text-xs font-bold flex items-center gap-1 ${
                          loggedToday
                            ? "bg-[#E2F7EC] dark:bg-[#1E3B2E] text-[#287D56] dark:text-[#86E6B5]"
                            : "bg-[#8C74E8] text-white clay-button"
                        }`}
                      >
                        {loggedToday ? "Logged" : "Log"}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleDailyActive(item.id)}
                        className="min-h-[40px] px-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-xs font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
                      >
                        {item.isActive ? "Pause" : "On"}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteDaily(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#9C8EC4] hover:text-[#D94E67] dark:hover:text-[#FF8DA1]"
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

      {/* Add Fixed Expense Bottom Sheet */}
      <BottomSheet
        open={fixedModalOpen}
        onClose={() => setFixedModalOpen(false)}
        title="Add Fixed Monthly Expense"
        subtitle="Subscriptions, transport passes, rent, or utilities"
      >
        <form onSubmit={handleAddFixed} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Expense Name
            </label>
            <input
              type="text"
              placeholder="e.g., Netflix, Bus Pass, Fiber Internet"
              value={fxName}
              onChange={(e) => setFxName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Monthly Amount ({state.currency.trim()})
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                placeholder="2950"
                value={fxAmount}
                onChange={(e) => setFxAmount(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Due Day (1–31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                placeholder="e.g., 15"
                value={fxDueDay}
                onChange={(e) => setFxDueDay(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Category
              </label>
              <select
                value={fxCategory}
                onChange={(e) => setFxCategory(e.target.value as FixedExpense["category"])}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                <option value="Subscriptions">Subscriptions</option>
                <option value="Transport">Transport</option>
                <option value="Housing & Bills">Housing &amp; Bills</option>
                <option value="Health">Health</option>
                <option value="Shopping">Shopping</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Payment Method
              </label>
              <select
                value={fxMethod}
                onChange={(e) => setFxMethod(e.target.value as "card" | "cash")}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                <option value="card">Card</option>
                <option value="cash">Cash</option>
              </select>
            </div>
          </div>

          {fxMethod === "card" && state.banks.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Linked Bank Account
              </label>
              <select
                value={fxBankId}
                onChange={(e) => setFxBankId(e.target.value)}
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

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFixedModalOpen(false)}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-sm font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-sm font-bold clay-button"
            >
              Save Fixed Bill
            </button>
          </div>
        </form>
      </BottomSheet>

      {/* Add Daily Recurring Bottom Sheet */}
      <BottomSheet
        open={dailyModalOpen}
        onClose={() => setDailyModalOpen(false)}
        title="Add Daily Recurring Cost"
        subtitle="Quick one-tap everyday expense like tea, tuk fare, or lunch"
      >
        <form onSubmit={handleAddDaily} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Daily Cost Name
            </label>
            <input
              type="text"
              placeholder="e.g., Morning Tea, Tuk Fare"
              value={drName}
              onChange={(e) => setDrName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Cost Per Occurrence ({state.currency.trim()})
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                inputMode="decimal"
                placeholder="450"
                value={drAmount}
                onChange={(e) => setDrAmount(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Days Per Week (1–7)
              </label>
              <input
                type="number"
                min="1"
                max="7"
                placeholder="e.g., 5"
                value={drDays}
                onChange={(e) => setDrDays(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Category
              </label>
              <select
                value={drCategory}
                onChange={(e) => setDrCategory(e.target.value as DailyRecurringItem["category"])}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                <option value="Daily Habit">Daily Habit</option>
                <option value="Food & Dining">Food &amp; Dining</option>
                <option value="Transport">Transport</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Payment Method
              </label>
              <select
                value={drMethod}
                onChange={(e) => setDrMethod(e.target.value as "card" | "cash")}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
              </select>
            </div>
          </div>

          {drMethod === "card" && state.banks.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Linked Bank Account
              </label>
              <select
                value={drBankId}
                onChange={(e) => setDrBankId(e.target.value)}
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

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDailyModalOpen(false)}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-sm font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-sm font-bold clay-button"
            >
              Save Daily Cost
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
