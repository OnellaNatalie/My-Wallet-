import React, { useState } from "react";
import { ArrowRightLeft, Pencil, PiggyBank, Plus, Trash2 } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { CuteBankIcon, CuteCashCoinIcon } from "./CuteIcons";
import type { BankAccent, BankAccount, FinanceState } from "../types/finance";
import { formatMoney, type FinanceMetrics } from "../utils/financeMath";

interface BanksViewProps {
  state: FinanceState;
  metrics: FinanceMetrics;
  onAddBank: (bank: Omit<BankAccount, "id" | "savedThisMonth">) => void;
  onUpdateBank: (bank: BankAccount) => void;
  onDeleteBank: (bankId: string) => void;
  onAdjustCash: (newCashBalance: number) => void;
  onOpenAtmTransfer: () => void;
  onOpenSavingsTransfer: () => void;
}

const ACCENT_OPTIONS: Array<{ value: BankAccent; label: string; dotClass: string; cardClass: string }> = [
  {
    value: "teal",
    label: "Mint",
    dotClass: "bg-[#5BB98C]",
    cardClass: "bg-[#E6F8EE] dark:bg-[#1C3329] border-white/70 dark:border-[#2C4E3F]",
  },
  {
    value: "indigo",
    label: "Lavender",
    dotClass: "bg-[#8C74E8]",
    cardClass: "bg-[#EFE8FE] dark:bg-[#272044] border-white/70 dark:border-[#3D326B]",
  },
  {
    value: "sky",
    label: "Sky",
    dotClass: "bg-[#659EEB]",
    cardClass: "bg-[#E2EEFE] dark:bg-[#1D2B44] border-white/70 dark:border-[#2E446C]",
  },
  {
    value: "emerald",
    label: "Coral",
    dotClass: "bg-[#F0828D]",
    cardClass: "bg-[#FFE6E9] dark:bg-[#3A222B] border-white/70 dark:border-[#583442]",
  },
  {
    value: "amber",
    label: "Butter",
    dotClass: "bg-[#F5BC42]",
    cardClass: "bg-[#FFF3D6] dark:bg-[#382E1C] border-white/70 dark:border-[#57482B]",
  },
];

export function BanksView({
  state,
  metrics,
  onAddBank,
  onUpdateBank,
  onDeleteBank,
  onAdjustCash,
  onOpenAtmTransfer,
  onOpenSavingsTransfer,
}: BanksViewProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const [cashSheetOpen, setCashSheetOpen] = useState(false);
  const [cashInput, setCashInput] = useState(String(state.cashBalance));

  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");
  const [accountType, setAccountType] = useState<"checking" | "savings">("savings");
  const [balance, setBalance] = useState("");
  const [hasFixedSavings, setHasFixedSavings] = useState(true);
  const [fixedAmount, setFixedAmount] = useState("");
  const [lastFour, setLastFour] = useState("");
  const [accent, setAccent] = useState<BankAccent>("indigo");

  const openAddBank = () => {
    setEditingBank(null);
    setName("");
    setInstitution("");
    setAccountType("savings");
    setBalance("");
    setHasFixedSavings(true);
    setFixedAmount("");
    setLastFour("");
    setAccent("indigo");
    setSheetOpen(true);
  };

  const openEditBank = (bank: BankAccount) => {
    setEditingBank(bank);
    setName(bank.name);
    setInstitution(bank.institution);
    setAccountType(bank.accountType);
    setBalance(String(bank.balance));
    setHasFixedSavings(bank.hasFixedMonthlySavings);
    setFixedAmount(String(bank.fixedMonthlySavingsAmount || 0));
    setLastFour(bank.lastFour);
    setAccent(bank.accent);
    setSheetOpen(true);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    const numericBalance = parseFloat(balance) || 0;
    const numericFixed = hasFixedSavings ? Math.max(0, parseFloat(fixedAmount) || 0) : 0;

    if (editingBank) {
      onUpdateBank({
        ...editingBank,
        name: name.trim() || "Account",
        institution: institution.trim() || "Bank",
        accountType,
        balance: numericBalance,
        hasFixedMonthlySavings: hasFixedSavings,
        fixedMonthlySavingsAmount: numericFixed,
        lastFour: lastFour.slice(0, 4) || "0000",
        accent,
      });
    } else {
      onAddBank({
        name: name.trim() || "New Account",
        institution: institution.trim() || "My Bank",
        accountType,
        balance: numericBalance,
        hasFixedMonthlySavings: hasFixedSavings,
        fixedMonthlySavingsAmount: numericFixed,
        lastFour: lastFour.slice(0, 4) || "0000",
        accent,
      });
    }
    setSheetOpen(false);
  };

  const handleSaveCash = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(cashInput);
    if (Number.isFinite(val) && val >= 0) {
      onAdjustCash(val);
    }
    setCashSheetOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#2D234A] dark:text-[#F6F2FF]">
            Banks &amp; Monthly Savings
          </h2>
          <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
            Manage multiple banks, fixed monthly savings targets (or flexible), and Cash Wallet
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenSavingsTransfer}
            className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FFFDFB] dark:bg-[#231D38] border border-[#E6DCF8] dark:border-[#372F54] text-xs font-semibold text-[#4B3A82] dark:text-[#DFD5FF] flex items-center gap-1.5 clay-tile"
          >
            <PiggyBank className="w-4 h-4 shrink-0" />
            <span>Deposit Savings</span>
          </button>
          <button
            type="button"
            onClick={openAddBank}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-xs font-bold flex items-center gap-1.5 clay-button"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Bank</span>
          </button>
        </div>
      </div>

      {/* Summary + Cash Wallet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-3xl bg-[#FFFDFB] dark:bg-[#1B162C] border border-[#EFE7FA] dark:border-[#2F2849] p-5 clay-card flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#6E6095] dark:text-[#AFA2D9]">
                Total Bank Balances
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold font-mono-num text-[#2D234A] dark:text-white mt-1 break-words">
                {formatMoney(metrics.totalBankBalance, state.currency)}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium text-[#6E6095] dark:text-[#AFA2D9]">
                Fixed Monthly Commitment
              </p>
              <p className="font-mono-num text-lg font-bold text-[#674CC7] dark:text-[#C5B5FF] mt-1">
                {formatMoney(metrics.fixedSavingsTargetMonthly, state.currency)}/mo
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#6E6095] dark:text-[#AFA2D9]">
                Saved this month across banks
              </span>
              <span className="font-mono-num font-bold text-[#2D234A] dark:text-white">
                {formatMoney(metrics.actualSavedThisMonth, state.currency)} /{" "}
                {formatMoney(metrics.fixedSavingsTargetMonthly, state.currency)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EFE9FA] dark:bg-[#2B2445] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8E75EA] to-[#5EC28E] transition-all duration-300"
                style={{
                  width: `${
                    metrics.fixedSavingsTargetMonthly > 0
                      ? Math.min(
                          100,
                          (metrics.actualSavedThisMonth / metrics.fixedSavingsTargetMonthly) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-3xl bg-[#FFF3D6] dark:bg-[#382E1C] border border-white/70 dark:border-[#57482B] p-5 clay-tile flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#7A5B1F] dark:text-[#E2C891]">
                Physical Cash Wallet
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold font-mono-num text-[#3D2C09] dark:text-white mt-1 break-words">
                {formatMoney(state.cashBalance, state.currency)}
              </p>
              <p className="text-xs text-[#7A5B1F] dark:text-[#D5BC84] mt-1 leading-relaxed">
                Funded by ATM transfers ({formatMoney(metrics.atmWithdrawnTotal, state.currency)} this month)
              </p>
            </div>
            <CuteCashCoinIcon className="w-10 h-10" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAtmTransfer}
              className="min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-[#3D2C09] dark:bg-[#F5BC42] text-white dark:text-[#2D1F04] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
              <span>ATM Withdrawal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCashInput(String(state.cashBalance));
                setCashSheetOpen(true);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white/85 dark:bg-[#2A2214] text-xs font-semibold text-[#5C4312] dark:text-[#FFE09E]"
            >
              Adjust Cash
            </button>
          </div>
        </section>
      </div>

      {/* Bank Accounts Grid */}
      {state.banks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D3C6F2] dark:border-[#403668] p-8 text-center">
          <p className="text-sm font-semibold text-[#3C2F66] dark:text-[#EAE2FF]">
            No bank accounts added yet.
          </p>
          <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-1 mb-4">
            Add your banks and choose whether each has a fixed monthly savings amount.
          </p>
          <button
            type="button"
            onClick={openAddBank}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#8C74E8] text-white text-xs font-bold inline-flex items-center gap-1.5 clay-button"
          >
            <Plus className="w-4 h-4" />
            Add First Bank
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.banks.map((bank) => {
            const pct =
              bank.hasFixedMonthlySavings && bank.fixedMonthlySavingsAmount > 0
                ? Math.min(100, Math.round((bank.savedThisMonth / bank.fixedMonthlySavingsAmount) * 100))
                : 0;
            const style =
              ACCENT_OPTIONS.find((a) => a.value === bank.accent) ?? ACCENT_OPTIONS[1];

            return (
              <div
                key={bank.id}
                className={`rounded-3xl border p-5 clay-tile flex flex-col justify-between gap-4 ${style.cardClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <CuteBankIcon className="w-10 h-10 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-bold text-[#2D234A] dark:text-white leading-snug break-words">
                        {bank.name}
                      </p>
                      <p className="text-xs text-[#5E508D] dark:text-[#C5B9EB] mt-0.5 leading-relaxed break-words">
                        {bank.institution} · {bank.accountType === "savings" ? "Savings" : "Checking"} · ••{bank.lastFour}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditBank(bank)}
                      aria-label={`Edit ${bank.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6A5A9E] hover:bg-white/60 dark:text-[#CFC3F7] dark:hover:bg-white/10"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBank(bank.id)}
                      aria-label={`Delete ${bank.name}`}
                      className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#6A5A9E] hover:text-[#D94E67] hover:bg-white/60 dark:text-[#CFC3F7] dark:hover:text-[#FF8DA1] dark:hover:bg-white/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-[#5E508D] dark:text-[#B8ACE3]">Available Balance</p>
                  <p className="font-mono-num text-2xl font-bold text-[#2D234A] dark:text-white mt-0.5 break-words">
                    {formatMoney(bank.balance, state.currency)}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/5 dark:border-white/10 space-y-2">
                  {bank.hasFixedMonthlySavings ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                        <span className="text-[#5E508D] dark:text-[#C5B9EB]">
                          Fixed Monthly Savings
                        </span>
                        <span className="font-mono-num font-bold text-[#2D234A] dark:text-white">
                          {formatMoney(bank.savedThisMonth, state.currency)} /{" "}
                          {formatMoney(bank.fixedMonthlySavingsAmount, state.currency)}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/75 dark:bg-black/25 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#7E64E0] dark:bg-[#A690FF] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-[#5E508D] dark:text-[#C5B9EB]">
                      <span>Flexible savings plan</span>
                      <span>No fixed monthly deposit</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Bank Sheet */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingBank ? "Edit Bank Account" : "Add Bank Account"}
        subtitle="Set balance and whether this bank receives a fixed monthly savings amount"
      >
        <form onSubmit={handleSaveBank} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Bank Institution
              </label>
              <input
                type="text"
                placeholder="e.g., Commercial Bank, Sampath, HNB"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Account Label
              </label>
              <input
                type="text"
                placeholder="e.g., Goal Vault"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Account Type
              </label>
              <select
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as "checking" | "savings")}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              >
                <option value="savings">Savings</option>
                <option value="checking">Checking</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Current Balance ({state.currency.trim()})
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g., 50000"
                inputMode="decimal"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                required
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE0FA] dark:border-[#342C52] p-3.5 space-y-3 bg-[#F7F3FE] dark:bg-[#231D38]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#2D234A] dark:text-[#F6F2FF]">
                  Fixed Monthly Savings Amount
                </p>
                <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9]">
                  Enable if you set aside a fixed amount every month
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hasFixedSavings}
                onClick={() => setHasFixedSavings((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  hasFixedSavings ? "bg-[#8C74E8]" : "bg-[#D2C7EC] dark:bg-[#423866]"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                    hasFixedSavings ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {hasFixedSavings && (
              <div>
                <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                  Monthly Fixed Deposit Target ({state.currency.trim()})
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  placeholder="e.g., 15000"
                  inputMode="decimal"
                  value={fixedAmount}
                  onChange={(e) => setFixedAmount(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Last 4 Digits
              </label>
              <input
                type="text"
                maxLength={4}
                placeholder="e.g., 4821"
                value={lastFour}
                onChange={(e) => setLastFour(e.target.value.replace(/\D/g, ""))}
                className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-sm text-[#2D234A] dark:text-[#F6F2FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
                Card Pastel Color
              </label>
              <div className="flex items-center gap-2 min-h-[44px]">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-label={opt.label}
                    onClick={() => setAccent(opt.value)}
                    className={`w-8 h-8 rounded-full ${opt.dotClass} ${
                      accent === opt.value
                        ? "ring-2 ring-offset-2 ring-[#6D52D1] dark:ring-white dark:ring-offset-[#1B162C]"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-sm font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-sm font-bold clay-button"
            >
              {editingBank ? "Save Changes" : "Add Bank"}
            </button>
          </div>
        </form>
      </BottomSheet>

      {/* Adjust Cash Sheet */}
      <BottomSheet
        open={cashSheetOpen}
        onClose={() => setCashSheetOpen(false)}
        title="Adjust Cash Wallet"
        subtitle="Update physical cash on hand without creating a bank transaction"
      >
        <form onSubmit={handleSaveCash} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#6B5D91] dark:text-[#B6A9DF] mb-1.5">
              Cash on Hand ({state.currency.trim()})
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              value={cashInput}
              onChange={(e) => setCashInput(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] bg-white dark:bg-[#131020] font-mono-num text-base text-[#2D234A] dark:text-[#F6F2FF]"
              required
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCashSheetOpen(false)}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl border border-[#E6DCF8] dark:border-[#342C52] text-sm font-medium text-[#5A4C82] dark:text-[#D1C4F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-2xl bg-[#8C74E8] hover:bg-[#7A61DA] text-white text-sm font-bold clay-button"
            >
              Update Cash
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
