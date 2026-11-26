import React, { useEffect } from "react";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, subtitle, children }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#18112E]/55 backdrop-blur-sm p-0 md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full md:max-w-lg bg-[#FFFDFB] dark:bg-[#1B162C] text-[#2D234A] dark:text-[#F4F0FF] rounded-t-3xl md:rounded-3xl border border-[#EAE1F8] dark:border-[#322B4E] clay-card max-h-[90vh] flex flex-col overflow-hidden">
        {/* Mobile grab handle */}
        <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-[#D9CFF0] dark:bg-[#433968]" />
        </div>

        <div className="flex items-start justify-between gap-3 px-5 py-3.5 md:py-4 border-b border-[#EFE8FA] dark:border-[#2F2849] shrink-0">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold tracking-tight text-[#2D234A] dark:text-[#F6F2FF]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#6E6095] dark:text-[#AFA2D9] mt-0.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-2xl text-[#6E6095] hover:text-[#2D234A] dark:text-[#B4A7DF] dark:hover:text-white hover:bg-[#F3EDFC] dark:hover:bg-[#292243] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto pb-8 md:pb-5">{children}</div>
      </div>
    </div>
  );
}
