import React, { useState } from "react";
import { ArrowRightLeft, Banknote, CreditCard, Landmark, PiggyBank } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import type { BankAccount, ExpenseCategory, TransactionKind } from "../types/finance";
import { getTodayIso } from "../data/defaultState";
import { formatMoney } from "../utils/financeMath";

type EntryMode = "card_expense" | "cash_expense" | "atm_withdrawal" | "savings_transfer";

interface TransactionSheetProps {
  open: boolean;
  initialMode?: EntryMode;
  initialAmount?: number;
  onClose: () => void;
  banks: BankAccount[];
  cashBalance: number;
  currency: string;
  onSubmit: (payload: {
    kind: TransactionKind;
    title: string;
    amount: number;
    date: string;
    paymentMethod: "card" | "cash" | "bank_transfer";
    bankId?: string;
    toBankId?: string;
    category: ExpenseCategory;
    note?: string;
  }) => void;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Subscriptions",
  "Daily Habit",
  "Housing & Bills",
  "Shopping",
  "Health",
];

export function TransactionSheet({
  open,
  initialMode = "card_expense",
  initialAmount,
  onClose,
  banks,
  cashBalance,
  currency,
  onSubmit,
}: TransactionSheetProps) {
  const checkingBanks = banks.filter((b) => b.accountType === "checking");
  const savingsBanks = banks.filter((b) => b.accountType === "savings");
  const defaultSourceBank = checkingBanks[0]?.id ?? banks[0]?.id ?? "";
  const defaultSavingsBank = savingsBanks[0]?.id ?? banks[1]?.id ?? banks[0]?.id ?? "";

  const [mode, setMode] = useState<EntryMode>(initialMode);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayIso());
  const [category, setCategory] = useState<ExpenseCategory>("Food & Dining");
  const [bankId, setBankId] = useState(defaultSourceBank);
  const [toBankId, setToBankId] = useState(defaultSavingsBank);
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (open) {
      setMode(initialMode);
      setTitle("");
      setAmount(initialAmount && initialAmount > 0 ? String(initialAmount) : "");
      setDate(getTodayIso());
      setError("");
      setBankId(checkingBanks[0]?.id ?? banks[0]?.id ?? "");
      setToBankId(savingsBanks[0]?.id ?? banks[1]?.id ?? banks[0]?.id ?? "");
    }
  }, [open, initialMode, initialAmount, banks.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError("Enter a valid amount greater than 0.");
      return;
    }

    if (mode === "card_expense") {
      if (!bankId) {
        setError("Add or select a bank account for card payments.");
        return;
      }
      onSubmit({
        kind: "expense",
        title: title.trim() || `${category} Card Payment`,
        amount: numeric,
        date,
        paymentMethod: "card",
        bankId,
        category,
      });
      onClose();
      return;
    }

    if (mode === "cash_expense") {
      onSubmit({
        kind: "expense",
        title: title.trim() || `${category} Cash Payment`,
        amount: numeric,
        date,
        paymentMethod: "cash",
        category,
      });
      onClose();
      return;
    }

    if (mode === "atm_withdrawal") {
      if (!bankId) {
        setError("Select the source bank for this ATM withdrawal.");
        return;
      }
      onSubmit({
        kind: "atm_withdrawal",
        title: title.trim() || "ATM Cash Withdrawal",
        amount: numeric,
        date,
        paymentMethod: "bank_transfer",
        bankId,
        category: "Cash Transfer",
        note: "Bank to Cash Wallet transfer (excluded from spend total to prevent duplication)",
      });
      onClose();
      return;
    }

    if (mode === "savings_transfer") {
      if (!bankId || !toBankId) {
        setError("Select both source and destination accounts.");
        return;
      }
      if (bankId === toBankId) {
        setError("Source and destination bank accounts must be different.");
        return;
      }
      onSubmit({
        kind: "savings_transfer",
        title: title.trim() || "Monthly Savings Transfer",
        amount: numeric,
        date,
        paymentMethod: "bank_transfer",
        bankId,
        toBankId,
        category: "Savings",
      });
      onClose();
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Log Activity"
      subtitle="Card spend, cash payment, ATM transfer, or savings deposit"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#F3EDFC] dark:bg-[#251F3E]">
          <button
            type="button"
            onClick={() => setMode("card_expense")}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === "card_expense"
                ? "bg-white dark:bg-[#3A3060] text-[#5C46B8] dark:text-white shadow-sm"
                : "text-[#6D5F94] dark:text-[#B5A8DE]"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" />
            <span>Card</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("cash_expense")}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === "cash_expense"
                ? "bg-white dark:bg-[#3A3060] text-[#D85A6C] dark:text-white shadow-sm"
                : "text-[#6D5F94] dark:text-[#B5A8DE]"
            }`}
          >
            <Banknote className="w-3.5 h-3.5 shrink-0" />
            <span>Cash</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("atm_withdrawal")}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === "atm_withdrawal"
                ? "bg-white dark:bg-[#3A3060] text-[#4A7CD8] dark:text-white shadow-sm"
                : "text-[#6D5F94] dark:text-[#B5A8DE]"
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
            <span>ATM Cash</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("savings_transfer")}
            className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === "savings_transfer"
                ? "bg-white dark:bg-[#3A3060] text-[#359469] dark:text-white shadow-sm"
                : "text-[#6D5F94] dark:text-[#B5A8DE]"
            }`}
          >
            <PiggyBank className="w-3.5 h-3.5 shrink-0" />
            <span>Save</span>
          </button>
        </div>

        {mode === "atm_withdrawal" && (
          <div className="rounded-2xl border border-[#C9DDFB] dark:border-[#344A75] bg-[#EBF3FF] dark:bg-[#1E2A44] p-3 text-xs text-[#2B4E8C] dark:text-[#BAD5FF] leading-relaxed">
            ATM withdrawal transfers money from your bank to your Cash Wallet ({formatMoney(cashBalance, currency)} on hand). It is <strong>not</strong> counted as spending so cash purchases won&apos;t duplicate.
          </div>
        )}

        {mode === "cash_expense" && (
          <div className="rounded-2xl border border-[#EFE5FA] dark:border-[#322B4D] bg-[#F9F5FF] dark:bg-[#231D38] p-3 text-xs text-[#5B4D84] dark:text-[#D5C9FA] flex items-center justify-between gap-2">
            <span>Cash Wallet available</span>
            <span className="font-mono-num font-bold text-[#2D234A] dark:text-white">
              {formatMoney(cashBalance, currency)}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Amount ({currency.trim()})
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-[#2D234A] dark:text-[#F6F2FF] font-mono-num text-base focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-[#2D234A] dark:text-[#F6F2FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
            Description
          </label>
          <input
            type="text"
            placeholder={
              mode === "atm_withdrawal"
                ? "e.g., Commercial Bank ATM Withdrawal"
                : mode === "savings_transfer"
                ? "e.g., November Sampath Savings"
                : "e.g., Keells Groceries or PickMe Ride"
            }
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-[#2D234A] dark:text-[#F6F2FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
          />
        </div>

        {(mode === "card_expense" || mode === "cash_expense") && (
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-[#2D234A] dark:text-[#F6F2FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        )}

        {mode !== "cash_expense" && (
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              {mode === "savings_transfer" ? "From Bank Account" : "Bank / Card Account"}
            </label>
            {banks.length === 0 ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                No bank accounts yet. Add a bank in the Banks tab first.
              </p>
            ) : (
              <div className="relative">
                <Landmark className="w-4 h-4 text-[#8B7CB2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={bankId}
                  onChange={(e) => setBankId(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-[#2D234A] dark:text-[#F6F2FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
                >
                  {banks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.institution} · {b.name} ({formatMoney(b.balance, currency)})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {mode === "savings_transfer" && (
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              To Savings Bank
            </label>
            <select
              value={toBankId}
              onChange={(e) => setToBankId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-[#2D234A] dark:text-[#F6F2FF] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C74E8]"
            >
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.institution} · {b.name}
                  {b.hasFixedMonthlySavings
                    ? ` (Fixed ${formatMoney(b.fixedMonthlySavingsAmount, currency)}/mo)`
                    : " (Flexible)"}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-sm font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-sm font-semibold clay-button"
          >
            Save Entry
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
