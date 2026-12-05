"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AudioLines, MessageSquare, Maximize2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AssistantWidget } from "./AssistantWidget";
import { t, UI_TEXT } from "@/lib/i18n";
import { SPRING_SNAPPY } from "./ui/Primitives";

export function FloatingAssistant() {
  const pathname = usePathname();
  const {
    isChatOpen,
    setIsChatOpen,
    selectedScholarship,
    isSpeaking,
    isAssistantTyping,
    messages,
    lang,
  } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!isChatOpen || selectedScholarship) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isChatOpen, selectedScholarship, setIsChatOpen]);

  // Dedicated full-height page already displays AssistantWidget inline
  if (pathname === "/assistant") return null;

  const userTurns = messages.filter((m) => m.role === "user").length;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 pointer-events-none">
      <AnimatePresence mode="wait">
        {!isChatOpen ? (
          <motion.button
            key="launcher"
            type="button"
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.9 }}
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={() => setIsChatOpen(true)}
            aria-label={t(UI_TEXT.voice.chatLauncherTitle, lang)}
            className="pointer-events-auto group flex items-center gap-3 rounded-2xl bg-[#141413] dark:bg-zinc-900 border border-zinc-800 dark:border-zinc-700 hover:border-teal-500/70 px-3.5 py-2.5 sm:px-4 sm:py-3 text-left text-white shadow-[0_12px_34px_rgba(0,0,0,0.28)] hover:shadow-[0_16px_42px_rgba(15,118,110,0.34)] transition-shadow cursor-pointer"
          >
            <div className="relative w-10 h-10 rounded-xl bg-teal-600/20 border border-teal-500/40 flex items-center justify-center shrink-0">
              {isSpeaking || isAssistantTyping ? (
                <motion.span
                  animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  className="absolute inset-0 rounded-xl bg-teal-400/30"
                />
              ) : null}
              <AudioLines className="w-5 h-5 text-teal-400 relative z-10" />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-teal-400 ring-2 ring-[#141413] dark:ring-zinc-900" />
            </div>

            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-[13px] font-semibold tracking-tight text-white">
                  {t(UI_TEXT.voice.chatLauncherTitle, lang)}
                </span>
                {userTurns > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-[11px] font-bold text-teal-300 tabular-nums">
                    {messages.length}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                <MessageSquare className="w-3 h-3 text-teal-400/80 shrink-0" />
                <span className="truncate max-w-[165px]">
                  {t(UI_TEXT.voice.chatLauncherSub, lang)}
                </span>
              </p>
            </div>

            <span className="hidden sm:flex w-7 h-7 rounded-lg bg-white/[0.06] group-hover:bg-teal-500/20 items-center justify-center text-zinc-400 group-hover:text-teal-300 transition-colors">
              <Maximize2 className="w-3.5 h-3.5" />
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="drawer"
            role="dialog"
            aria-label={t(UI_TEXT.voice.assistantTitle, lang)}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={SPRING_SNAPPY}
            style={{ transformOrigin: "bottom right" }}
            className={`pointer-events-auto transition-[width] duration-200 ${
              isExpanded
                ? "w-[min(600px,calc(100vw-2rem))]"
                : "w-[min(420px,calc(100vw-1.5rem))]"
            }`}
          >
            <AssistantWidget
              floating
              isExpanded={isExpanded}
              onToggleExpand={() => setIsExpanded((v) => !v)}
              onMinimize={() => setIsChatOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
