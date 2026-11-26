import React, { useState } from "react";
import { Delete, Equal, Sparkles, Users } from "lucide-react";
import { BottomSheet } from "./BottomSheet";
import { formatMoney } from "../utils/financeMath";

interface CalculatorSheetProps {
  open: boolean;
  onClose: () => void;
  currency: string;
  onApplyAmountToLog: (amount: number, mode: "card_expense" | "cash_expense" | "savings_transfer") => void;
}

type Op = "+" | "-" | "×" | "÷" | null;

export function CalculatorSheet({
  open,
  onClose,
  currency,
  onApplyAmountToLog,
}: CalculatorSheetProps) {
  const [display, setDisplay] = useState("0");
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [waitingNext, setWaitingNext] = useState(false);
  const [splitPeople, setSplitPeople] = useState(1);

  const numericDisplay = parseFloat(display) || 0;
  const perPerson = splitPeople > 1 ? numericDisplay / splitPeople : numericDisplay;

  const inputDigit = (digit: string) => {
    if (waitingNext) {
      setDisplay(digit === "." ? "0." : digit);
      setWaitingNext(false);
      return;
    }
    if (digit === "." && display.includes(".")) return;
    if (display === "0" && digit !== ".") {
      setDisplay(digit);
    } else if (display.length < 12) {
      setDisplay(display + digit);
    }
  };

  const compute = (a: number, b: number, operator: Op): number => {
    switch (operator) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? 0 : a / b;
      default:
        return b;
    }
  };

  const handleOperator = (nextOp: Op) => {
    const current = parseFloat(display) || 0;
    if (prevVal === null) {
      setPrevVal(current);
    } else if (op && !waitingNext) {
      const result = compute(prevVal, current, op);
      const rounded = Number(result.toFixed(4));
      setPrevVal(rounded);
      setDisplay(String(rounded));
    }
    setOp(nextOp);
    setWaitingNext(true);
  };

  const handleEquals = () => {
    if (prevVal === null || !op) return;
    const current = parseFloat(display) || 0;
    const result = compute(prevVal, current, op);
    const rounded = Number(result.toFixed(2));
    setDisplay(String(rounded));
    setPrevVal(null);
    setOp(null);
    setWaitingNext(true);
  };

  const handleClear = () => {
    setDisplay("0");
    setPrevVal(null);
    setOp(null);
    setWaitingNext(false);
    setSplitPeople(1);
  };

  const handleBackspace = () => {
    if (waitingNext) return;
    if (display.length <= 1) {
      setDisplay("0");
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handlePercent = () => {
    const val = parseFloat(display) || 0;
    const next = prevVal !== null ? (prevVal * val) / 100 : val / 100;
    setDisplay(String(Number(next.toFixed(2))));
  };

  const applyWithServiceCharge = (pct: number) => {
    const next = numericDisplay * (1 + pct / 100);
    setDisplay(String(Number(next.toFixed(2))));
  };

  const buttons: Array<{ label: string; kind: "num" | "op" | "fn" | "eq"; action: () => void }> = [
    { label: "C", kind: "fn", action: handleClear },
    { label: "%", kind: "fn", action: handlePercent },
    { label: "⌫", kind: "fn", action: handleBackspace },
    { label: "÷", kind: "op", action: () => handleOperator("÷") },
    { label: "7", kind: "num", action: () => inputDigit("7") },
    { label: "8", kind: "num", action: () => inputDigit("8") },
    { label: "9", kind: "num", action: () => inputDigit("9") },
    { label: "×", kind: "op", action: () => handleOperator("×") },
    { label: "4", kind: "num", action: () => inputDigit("4") },
    { label: "5", kind: "num", action: () => inputDigit("5") },
    { label: "6", kind: "num", action: () => inputDigit("6") },
    { label: "−", kind: "op", action: () => handleOperator("-") },
    { label: "1", kind: "num", action: () => inputDigit("1") },
    { label: "2", kind: "num", action: () => inputDigit("2") },
    { label: "3", kind: "num", action: () => inputDigit("3") },
    { label: "+", kind: "op", action: () => handleOperator("+") },
    { label: "00", kind: "num", action: () => { if (display !== "0") setDisplay((display + "00").slice(0, 12)); } },
    { label: "0", kind: "num", action: () => inputDigit("0") },
    { label: ".", kind: "num", action: () => inputDigit(".") },
    { label: "=", kind: "eq", action: handleEquals },
  ];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Budget Calculator"
      subtitle="Calculate totals, split bills, or project daily costs into monthly budgets"
    >
      <div className="space-y-4">
        {/* Calculator Screen */}
        <div className="rounded-2xl bg-[#F4EFFC] dark:bg-[#231D3A] border border-purple-200/80 dark:border-purple-900/60 p-4 clay-tile">
          <div className="flex items-center justify-between text-xs text-[#6B5A9E] dark:text-[#B9AAEE] min-h-[18px]">
            <span>
              {prevVal !== null && op ? `${prevVal} ${op}` : "Ready"}
            </span>
            {splitPeople > 1 && (
              <span className="font-mono-num font-semibold">
                ÷ {splitPeople} people = {formatMoney(perPerson, currency)} each
              </span>
            )}
          </div>
          <p className="font-mono-num text-3xl sm:text-4xl font-bold text-[#2E234E] dark:text-[#F6F2FF] text-right mt-1 break-all">
            {currency}
            {display}
          </p>
        </div>

        {/* Helpful Finance Helpers (Bill Split + Service Tax + x30 Monthly) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSplitPeople((p) => (p >= 6 ? 1 : p + 1))}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFE7E7] dark:bg-[#3B222A] text-[#C84A5A] dark:text-[#FF9AA6] text-xs font-semibold flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5" />
            Split: {splitPeople}x
          </button>
          <button
            type="button"
            onClick={() => applyWithServiceCharge(10)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFF3D6] dark:bg-[#3A301C] text-[#B37412] dark:text-[#FFD27D] text-xs font-semibold"
          >
            +10% Service
          </button>
          <button
            type="button"
            onClick={() => setDisplay(String(Number((numericDisplay * 30).toFixed(2))))}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E1EEFF] dark:bg-[#202E4A] text-[#3F73C7] dark:text-[#96BFFF] text-xs font-semibold flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            ×30 Monthly
          </button>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2.5">
          {buttons.map((btn) => {
            const style =
              btn.kind === "eq"
                ? "bg-[#8C74E8] hover:bg-[#7A61DA] text-white clay-button"
                : btn.kind === "op"
                ? "bg-[#EFE8FF] dark:bg-[#2F2650] text-[#6B50CC] dark:text-[#CBBFFF] hover:opacity-90"
                : btn.kind === "fn"
                ? "bg-[#FFE6E8] dark:bg-[#3B232D] text-[#C84B5B] dark:text-[#FF9BA8] hover:opacity-90"
                : "bg-white dark:bg-[#1E1930] text-[#2D234A] dark:text-[#F4F0FF] border border-[#EAE2F8] dark:border-[#322B4D] hover:bg-[#FAF7FF] dark:hover:bg-[#26203D]";

            return (
              <button
                key={btn.label}
                type="button"
                onClick={btn.action}
                className={`min-h-[50px] rounded-2xl font-display text-lg font-bold transition-transform active:scale-95 flex items-center justify-center clay-tile ${style}`}
              >
                {btn.label === "⌫" ? <Delete className="w-5 h-5" /> : btn.label === "=" ? <Equal className="w-5 h-5" /> : btn.label}
              </button>
            );
          })}
        </div>

        {/* Direct Send to Log Activity */}
        {perPerson > 0 && (
          <div className="pt-2 border-t border-purple-100 dark:border-purple-900/40 space-y-2">
            <p className="text-xs font-medium text-[#6C5E92] dark:text-[#B5A9DF]">
              Send {formatMoney(perPerson, currency)} directly to ledger:
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onApplyAmountToLog(Number(perPerson.toFixed(2)), "card_expense");
                }}
                className="min-h-[42px] px-2 rounded-xl bg-[#8C74E8] text-white text-xs font-semibold clay-button"
              >
                Card Pay
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onApplyAmountToLog(Number(perPerson.toFixed(2)), "cash_expense");
                }}
                className="min-h-[42px] px-2 rounded-xl bg-[#F27D82] text-white text-xs font-semibold clay-tile"
              >
                Cash Pay
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onApplyAmountToLog(Number(perPerson.toFixed(2)), "savings_transfer");
                }}
                className="min-h-[42px] px-2 rounded-xl bg-[#5BB98C] text-white text-xs font-semibold clay-tile"
              >
                Save It
              </button>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
