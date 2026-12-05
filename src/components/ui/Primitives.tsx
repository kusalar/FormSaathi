"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 32,
  mass: 0.75,
};

export const SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 280,
  damping: 26,
};

interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  delay?: number;
}

export function SurfaceCard({
  children,
  className = "",
  interactive = false,
  delay = 0,
}: SurfaceCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_GENTLE, delay }}
      whileHover={
        interactive
          ? { y: -2, transition: { type: "spring", stiffness: 420, damping: 28 } }
          : undefined
      }
      className={`rounded-2xl bg-white dark:bg-[#131316] border border-stone-200/90 dark:border-zinc-800 shadow-[0_1px_2px_rgba(20,20,19,0.04),0_6px_20px_-8px_rgba(20,20,19,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_10px_24px_-10px_rgba(0,0,0,0.5)] ${
        interactive
          ? "transition-[border-color,box-shadow] hover:border-teal-600/35 dark:hover:border-teal-500/40 hover:shadow-[0_4px_14px_rgba(20,20,19,0.07),0_12px_28px_-10px_rgba(15,118,110,0.14)]"
          : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}

export interface TabOption<T extends string> {
  key: T;
  label: string;
  count?: number;
}

interface SlidingTabsProps<T extends string> {
  items: Array<TabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  className?: string;
}

export function SlidingTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId,
  className = "",
}: SlidingTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl bg-stone-100/90 dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-1 ${className}`}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <button
            key={item.key}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.key)}
            className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? "text-white dark:text-zinc-950"
                : "text-stone-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-zinc-900 dark:bg-zinc-100 shadow-xs"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={`tabular-nums text-[11px] px-1.5 py-0.5 rounded-full ${
                    active
                      ? "bg-white/15 text-zinc-100 dark:bg-zinc-900/15 dark:text-zinc-900"
                      : "bg-stone-200/80 dark:bg-zinc-800 text-stone-700 dark:text-zinc-300"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function AnimatedProgressBar({
  percent,
  className = "",
  barClassName = "bg-teal-600 dark:bg-teal-500",
}: {
  percent: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      className={`w-full h-2 rounded-full bg-stone-100 dark:bg-zinc-800 overflow-hidden border border-stone-200/60 dark:border-zinc-700/60 ${className}`}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full rounded-full ${barClassName}`}
      />
    </div>
  );
}

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";

const BUTTON_VARIANT_CLS: Record<ButtonVariant, string> = {
  primary:
    "bg-zinc-900 hover:bg-teal-800 text-white dark:bg-zinc-100 dark:hover:bg-teal-400 dark:text-zinc-950 shadow-2xs border border-transparent",
  accent:
    "bg-teal-700 hover:bg-teal-800 text-white dark:bg-teal-600 dark:hover:bg-teal-500 shadow-2xs border border-transparent",
  secondary:
    "bg-white hover:bg-stone-100 text-zinc-900 border border-stone-200 hover:border-stone-300 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700/80 shadow-2xs",
  ghost:
    "bg-transparent hover:bg-stone-100 text-zinc-700 hover:text-zinc-950 dark:hover:bg-zinc-800/80 dark:text-zinc-300 dark:hover:text-white border border-transparent",
};

export function ActionButton({
  children,
  variant = "primary",
  className = "",
  onClick,
  type = "button",
  disabled = false,
  ariaLabel,
  title,
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      whileTap={disabled ? undefined : { scale: 0.96, y: 0 }}
      whileHover={disabled ? undefined : { y: -1 }}
      transition={SPRING_SNAPPY}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${BUTTON_VARIANT_CLS[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

export const TapButton = ActionButton;

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SelectMenuProps<T extends string = string> {
  id?: string;
  value: T;
  onChange: (next: T) => void;
  options: Array<SelectOption<T>>;
  ariaLabel: string;
  icon?: React.ReactNode;
  size?: "xs" | "sm" | "md";
  placement?: "bottom" | "top";
  align?: "left" | "right";
  className?: string;
  buttonClassName?: string;
  fullWidth?: boolean;
}

export function SelectMenu<T extends string = string>({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  icon,
  size = "sm",
  placement = "bottom",
  align = "left",
  className = "",
  buttonClassName = "",
  fullWidth = false,
}: SelectMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selected = options[selectedIndex] || options[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const btn = optionRefs.current[activeIndex];
    if (btn) {
      btn.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);

  const openMenuAt = (index: number) => {
    const safeIdx = Math.max(0, Math.min(options.length - 1, index));
    setActiveIndex(safeIdx);
    setOpen(true);
    window.requestAnimationFrame(() => {
      optionRefs.current[safeIdx]?.focus();
    });
  };

  const commitSelection = (nextVal: T) => {
    onChange(nextVal);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (options.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openMenuAt(selectedIndex);
      } else {
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const nextIdx = (activeIndex + delta + options.length) % options.length;
        setActiveIndex(nextIdx);
        optionRefs.current[nextIdx]?.focus();
      }
    } else if (e.key === "Home" && !open) {
      e.preventDefault();
      openMenuAt(0);
    } else if (e.key === "End" && !open) {
      e.preventDefault();
      openMenuAt(options.length - 1);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (options.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = (activeIndex + 1) % options.length;
      setActiveIndex(nextIdx);
      optionRefs.current[nextIdx]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx = (activeIndex - 1 + options.length) % options.length;
      setActiveIndex(nextIdx);
      optionRefs.current[nextIdx]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      optionRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = options.length - 1;
      setActiveIndex(last);
      optionRefs.current[last]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const sizeCls =
    size === "xs"
      ? "px-2.5 py-1 text-[11px] rounded-lg"
      : size === "md"
      ? "px-3 py-2 text-xs sm:text-sm rounded-xl"
      : "px-3 py-1.5 text-xs rounded-xl";

  return (
    <div
      ref={containerRef}
      className={`relative ${fullWidth ? "w-full" : "inline-block"} ${className}`}
    >
      <motion.button
        ref={triggerRef}
        id={id}
        whileTap={{ scale: 0.98 }}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            openMenuAt(selectedIndex);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 border ${
          open
            ? "border-teal-600 ring-2 ring-teal-600/15 dark:border-teal-500"
            : "border-stone-200 dark:border-zinc-700/80 hover:border-stone-300 dark:hover:border-zinc-600"
        } text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs transition-colors cursor-pointer ${
          fullWidth ? "w-full" : ""
        } ${sizeCls} ${buttonClassName}`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          {icon || selected?.icon}
          <span className="truncate">{selected?.label ?? value}</span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18 }}
          className="shrink-0 text-stone-400 dark:text-zinc-500"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            aria-activedescendant={`${listboxId}-opt-${activeIndex}`}
            onKeyDown={handleListKeyDown}
            initial={{
              opacity: 0,
              y: placement === "top" ? 6 : -6,
              scale: 0.97,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: placement === "top" ? 6 : -6,
              scale: 0.97,
            }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute ${
              placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
            } ${
              align === "right" ? "right-0" : "left-0"
            } min-w-[160px] max-w-[calc(100vw-2rem)] ${
              fullWidth ? "w-full" : ""
            } max-h-64 overflow-y-auto rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-stone-200 dark:border-zinc-700 shadow-xl shadow-zinc-950/15 dark:shadow-black/50 p-1 z-50 space-y-0.5`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => commitSelection(opt.value)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer ${
                      isSelected
                        ? "bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-300 font-semibold"
                        : isActive
                        ? "bg-stone-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                        : "text-zinc-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0 truncate">
                      {opt.icon}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
