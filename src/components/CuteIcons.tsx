import React from "react";
import { motion } from "motion/react";

export function CuteMascotAvatar({ size = 48 }: { size?: number }) {
  return (
    <motion.div
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      className="inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md" aria-hidden="true">
        <defs>
          <radialGradient id="coinFaceGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE999" />
            <stop offset="65%" stopColor="#FFC84D" />
            <stop offset="100%" stopColor="#F29F24" />
          </radialGradient>
          <radialGradient id="lavenderHood" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#D7CBFF" />
            <stop offset="100%" stopColor="#947CE8" />
          </radialGradient>
        </defs>
        {/* Outer soft lavender badge */}
        <circle cx="40" cy="40" r="38" fill="url(#lavenderHood)" stroke="#FFFFFF" strokeWidth="3" />
        {/* Cute Coin / Star Mascot */}
        <circle cx="40" cy="42" r="24" fill="url(#coinFaceGrad)" />
        {/* Cute ears / crown sprout */}
        <path d="M31 19 C33 12, 39 12, 40 18 C41 12, 47 12, 49 19 Z" fill="#FF9EB5" />
        {/* Rosy cheeks */}
        <ellipse cx="27" cy="45" rx="4.5" ry="2.8" fill="#FF8DA6" opacity="0.7" />
        <ellipse cx="53" cy="45" rx="4.5" ry="2.8" fill="#FF8DA6" opacity="0.7" />
        {/* Happy eyes */}
        <circle cx="32" cy="40" r="2.8" fill="#3B2E58" />
        <circle cx="31" cy="39" r="1" fill="#FFFFFF" />
        <circle cx="48" cy="40" r="2.8" fill="#3B2E58" />
        <circle cx="47" cy="39" r="1" fill="#FFFFFF" />
        {/* Smile */}
        <path
          d="M35 46 Q40 51 45 46"
          fill="none"
          stroke="#3B2E58"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Sparkle */}
        <path d="M62 18 L64 23 L69 25 L64 27 L62 32 L60 27 L55 25 L60 23 Z" fill="#FFF7D6" />
      </svg>
    </motion.div>
  );
}

export function CuteBankIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.08, rotate: -3 }}
      whileTap={{ scale: 0.94 }}
      className="inline-flex items-center justify-center"
    >
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <rect x="3" y="3" width="34" height="34" rx="11" fill="#8C73E6" />
        <path d="M20 9 L30 15 H10 Z" fill="#FFF8FF" />
        <rect x="12" y="17" width="3.5" height="10" rx="1.5" fill="#EDE6FF" />
        <rect x="18.25" y="17" width="3.5" height="10" rx="1.5" fill="#EDE6FF" />
        <rect x="24.5" y="17" width="3.5" height="10" rx="1.5" fill="#EDE6FF" />
        <rect x="9" y="28" width="22" height="3.5" rx="1.75" fill="#FFD166" />
      </svg>
    </motion.div>
  );
}

export function CuteSpendHeartIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.08, rotate: 3 }}
      whileTap={{ scale: 0.94 }}
      className="inline-flex items-center justify-center"
    >
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <rect x="3" y="3" width="34" height="34" rx="11" fill="#F27D82" />
        <rect x="9" y="13" width="22" height="15" rx="4" fill="#FFF4F4" />
        <rect x="9" y="16.5" width="22" height="3.5" fill="#FFB3BA" />
        <circle cx="26" cy="23.5" r="2.2" fill="#F27D82" />
        <rect x="12.5" y="22.5" width="7" height="2" rx="1" fill="#F27D82" opacity="0.65" />
      </svg>
    </motion.div>
  );
}

export function CuteCashCoinIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <motion.div
      animate={{ rotate: [0, 3, -3, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      whileHover={{ scale: 1.08 }}
      className="inline-flex items-center justify-center"
    >
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <rect x="3" y="3" width="34" height="34" rx="11" fill="#F5B841" />
        <circle cx="20" cy="20" r="10.5" fill="#FFF6D6" />
        <circle cx="20" cy="20" r="7.5" fill="#FFD166" />
        <text
          x="20"
          y="23.5"
          textAnchor="middle"
          fontSize="9"
          fontWeight="800"
          fill="#8A5A00"
          fontFamily="sans-serif"
        >
          Rs
        </text>
      </svg>
    </motion.div>
  );
}

export function CuteFlameGoalIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <motion.div
      animate={{ y: [0, -2, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      whileHover={{ scale: 1.08 }}
      className="inline-flex items-center justify-center"
    >
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <rect x="3" y="3" width="34" height="34" rx="11" fill="#5D9CEC" />
        <path
          d="M20 9 C24 14, 28 17, 28 22.5 C28 27, 24.5 30.5 20 30.5 C15.5 30.5 12 27 12 22.5 C12 18.5 14.5 15.5 17 13.5 C16.5 16, 18 17.5 19.5 17.5 C18.5 14.5 19 11.5 20 9 Z"
          fill="#FFFFFF"
        />
        <circle cx="20" cy="24" r="3" fill="#FFD166" />
      </svg>
    </motion.div>
  );
}

export function CuteStarMascot({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <motion.div
      animate={{ rotate: [-4, 4, -4], y: [0, -2, 0] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      className="inline-flex items-center justify-center shrink-0"
    >
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path
          d="M24 4 L29.8 16 L43 17.8 L33.4 27 L35.8 40 L24 33.8 L12.2 40 L14.6 27 L5 17.8 L18.2 16 Z"
          fill="#FFD76A"
          stroke="#FFF5CC"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="23" r="2" fill="#4B382A" />
        <circle cx="28.5" cy="23" r="2" fill="#4B382A" />
        <ellipse cx="16.5" cy="26" rx="2.5" ry="1.4" fill="#FF9AA2" opacity="0.8" />
        <ellipse cx="31.5" cy="26" rx="2.5" ry="1.4" fill="#FF9AA2" opacity="0.8" />
        <path
          d="M21 27.5 Q24 30.5 27 27.5"
          fill="none"
          stroke="#4B382A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}

export function CutePlantIllustration({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <motion.div
      animate={{ rotate: [-1.5, 1.5, -1.5] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      className="inline-flex items-center justify-center shrink-0"
    >
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M32 42 V20" stroke="#57A773" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="22" cy="28" rx="9" ry="5" transform="rotate(-25 22 28)" fill="#7AD48E" />
        <ellipse cx="42" cy="25" rx="9" ry="5" transform="rotate(25 42 25)" fill="#5EC278" />
        <ellipse cx="32" cy="14" rx="5.5" ry="8" fill="#8FE09F" />
        <path d="M20 40 H44 L40 56 H24 Z" fill="#F4C7A1" />
        <rect x="18" y="37" width="28" height="6" rx="3" fill="#FAD9BC" />
      </svg>
    </motion.div>
  );
}

export function CuteCategoryIcon({
  category,
  kind,
}: {
  category: string;
  kind?: string;
}) {
  const palette = (() => {
    if (kind === "atm_withdrawal") return { bg: "bg-[#E2ECFF] dark:bg-[#24304E]", fg: "text-[#4D7BE8] dark:text-[#8FB4FF]", glyph: "ATM" };
    if (kind === "savings_transfer") return { bg: "bg-[#E2F7EC] dark:bg-[#1E3B2E]", fg: "text-[#38A169] dark:text-[#7CE8AD]", glyph: "SAV" };
    if (kind === "income") return { bg: "bg-[#DCF7F3] dark:bg-[#193A39]", fg: "text-[#149A8E] dark:text-[#6EE7DF]", glyph: "IN" };
    if (category.includes("Food") || category.includes("Groceries")) {
      return { bg: "bg-[#FFE5E7] dark:bg-[#44232A]", fg: "text-[#E55B6C] dark:text-[#FF9AA6]", glyph: "FD" };
    }
    if (category.includes("Transport")) {
      return { bg: "bg-[#E1EFFF] dark:bg-[#21314B]", fg: "text-[#4D8AE8] dark:text-[#8EC0FF]", glyph: "TR" };
    }
    if (category.includes("Daily") || category.includes("Coffee")) {
      return { bg: "bg-[#FFF1D6] dark:bg-[#42341D]", fg: "text-[#D98A1A] dark:text-[#FFD27D]", glyph: "DY" };
    }
    if (category.includes("Subscriptions")) {
      return { bg: "bg-[#EFE6FF] dark:bg-[#31254D]", fg: "text-[#7B5CE0] dark:text-[#C4B0FF]", glyph: "SB" };
    }
    return { bg: "bg-[#F2ECFA] dark:bg-[#2B2440]", fg: "text-[#7D64D8] dark:text-[#B9A7FF]", glyph: "EX" };
  })();

  return (
    <motion.div
      whileHover={{ scale: 1.07 }}
      className={`w-10 h-10 rounded-2xl ${palette.bg} ${palette.fg} flex items-center justify-center shrink-0 clay-tile`}
    >
      {palette.glyph === "ATM" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      )}
      {palette.glyph === "SAV" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.9L12 3z" />
        </svg>
      )}
      {palette.glyph === "IN" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5m0 0l-5 5m5-5l5 5" />
        </svg>
      )}
      {palette.glyph === "FD" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <path d="M12 20.5s-7-4.4-7-10a4.2 4.2 0 017-3.1A4.2 4.2 0 0119 10.5c0 5.6-7 10-7 10z" />
        </svg>
      )}
      {palette.glyph === "TR" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="5" width="16" height="12" rx="3" />
          <path d="M4 11h16M8 19l-1 2m10-2l1 2" />
        </svg>
      )}
      {palette.glyph === "DY" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10h12v5a4 4 0 01-4 4H8a4 4 0 01-4-4v-5zM16 11h1.5a2.5 2.5 0 010 5H16M7 5c0 1.2 1 1.8 1 3M11 5c0 1.2 1 1.8 1 3" />
        </svg>
      )}
      {palette.glyph === "SB" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
          <rect x="3" y="5" width="18" height="14" rx="4" opacity="0.25" />
          <path d="M10 9.5v5l5-2.5-5-2.5z" />
        </svg>
      )}
      {palette.glyph === "EX" && (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="6" width="18" height="12" rx="3" />
          <path d="M3 10h18" />
        </svg>
      )}
    </motion.div>
  );
}
