"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Home,
  User,
  GraduationCap,
  Briefcase,
  BriefcaseBusiness,
  FlaskConical,
  CheckSquare,
  FileText,
  Mic,
  BarChart3,
  HelpCircle,
  Globe,
  Bell,
  Menu,
  X,
  ShieldCheck,
  LogIn,
  LogOut,
  CloudUpload,
  Compass,
  Building2,
  Crown,
  Monitor,
  Sun,
  Moon,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useTheme, ThemePreference } from "@/components/ThemeProvider";
import { LANGUAGE_META, t, tf, UI_TEXT } from "@/lib/i18n";
import { Language } from "@/types";
import { SelectMenu, SPRING_SNAPPY } from "./ui/Primitives";
import { FloatingAssistant } from "./FloatingAssistant";
import { useDialogFocusTrap } from "@/lib/a11y";

interface NavItemConfig {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  matchCategory?: string;
  group: "discover" | "prep" | "workspace";
}

function SidebarNavLinks({
  navItems,
  pathname,
  onNavigate,
  layoutPrefix,
}: {
  navItems: NavItemConfig[];
  pathname: string;
  onNavigate: () => void;
  layoutPrefix: string;
}) {
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");

  const groups: Array<{ id: NavItemConfig["group"]; title: string }> = [
    { id: "discover", title: "Discover" },
    { id: "prep", title: "Preparation" },
    { id: "workspace", title: "Desk & Support" },
  ];

  return (
    <div className="space-y-4">
      {groups.map((grp) => {
        const items = navItems.filter((i) => i.group === grp.id);
        return (
          <div key={grp.id} className="space-y-0.5">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              {grp.title}
            </p>
            {items.map((item) => {
              const Icon = item.icon;
              const active = item.matchCategory
                ? pathname === "/opportunities" && currentCategory === item.matchCategory
                : pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`relative flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                    active ? "text-white" : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`${layoutPrefix}-nav-pill`}
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-white/[0.08] border border-white/[0.10] shadow-xs"
                    />
                  )}
                  {active && (
                    <motion.span
                      layoutId={`${layoutPrefix}-nav-bar`}
                      transition={SPRING_SNAPPY}
                      className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-teal-400"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 shrink-0 ${
                      active ? "text-teal-400" : "text-zinc-500"
                    }`}
                  />
                  <span className="relative z-10 truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const {
    lang,
    setLang,
    profile,
    overallProgress,
    activities,
    applicationTracking,
    user,
    pendingLocalMigration,
    migrateLocalToSupabase,
    dismissLocalMigration,
    signOut,
  } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);

  useDialogFocusTrap(mobileNavOpen, mobileDrawerRef, () =>
    setMobileNavOpen(false)
  );

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [notifOpen]);

  const urgentRenewals = Object.values(applicationTracking)
    .map((item) => {
      if (!item.renewalDate) return null;
      const target = new Date(`${item.renewalDate}T00:00:00`);
      if (Number.isNaN(target.getTime())) return null;
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const daysLeft = Math.ceil(
        (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysLeft > 30) return null;
      return { ...item, daysLeft };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const navItems: NavItemConfig[] = [
    { href: "/", icon: Home, label: t(UI_TEXT.nav.home, lang), group: "discover" },
    { href: "/recommendations", icon: Compass, label: t(UI_TEXT.nav.recommendations, lang), group: "discover" },
    {
      href: "/opportunities?category=internship",
      icon: BriefcaseBusiness,
      label: t(UI_TEXT.nav.findInternships, lang),
      matchCategory: "internship",
      group: "discover",
    },
    {
      href: "/opportunities?category=research",
      icon: FlaskConical,
      label: t(UI_TEXT.nav.findResearch, lang),
      matchCategory: "research",
      group: "discover",
    },
    {
      href: "/opportunities?category=job",
      icon: Briefcase,
      label: t(UI_TEXT.nav.findJobs, lang),
      matchCategory: "job",
      group: "discover",
    },
    { href: "/scholarships", icon: GraduationCap, label: t(UI_TEXT.nav.scholarships, lang), group: "discover" },
    { href: "/assistant", icon: Mic, label: t(UI_TEXT.nav.assistant, lang), group: "prep" },
    { href: "/eligibility", icon: CheckSquare, label: t(UI_TEXT.nav.eligibility, lang), group: "prep" },
    { href: "/documents", icon: FileText, label: t(UI_TEXT.nav.documents, lang), group: "prep" },
    { href: "/progress", icon: BarChart3, label: t(UI_TEXT.nav.progress, lang), group: "prep" },
    { href: "/profile", icon: User, label: t(UI_TEXT.nav.profile, lang), group: "workspace" },
    { href: "/helpdesk", icon: Building2, label: t(UI_TEXT.nav.helpdesk, lang), group: "workspace" },
    { href: "/pro", icon: Crown, label: t(UI_TEXT.nav.pro, lang), group: "workspace" },
    { href: "/help", icon: HelpCircle, label: t(UI_TEXT.nav.help, lang), group: "workspace" },
  ];

  const langOptions = useMemo(
    () =>
      (Object.keys(LANGUAGE_META) as Language[]).map((code) => ({
        value: code,
        label: LANGUAGE_META[code].nativeName,
      })),
    []
  );

  const themeOptions = useMemo(
    () => [
      {
        value: "system" as ThemePreference,
        label: t(UI_TEXT.shell.themeSystem, lang),
        icon: <Monitor className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />,
      },
      {
        value: "light" as ThemePreference,
        label: t(UI_TEXT.shell.themeLight, lang),
        icon: <Sun className="w-3.5 h-3.5 text-amber-600" />,
      },
      {
        value: "dark" as ThemePreference,
        label: t(UI_TEXT.shell.themeDark, lang),
        icon: <Moon className="w-3.5 h-3.5 text-teal-400" />,
      },
    ],
    [lang]
  );

  const renderSidebar = (layoutPrefix: string) => (
    <div className="flex flex-col h-full bg-[#141413] text-zinc-100 border-r border-zinc-800/80 select-none">
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-3 border-b border-zinc-800/80">
        <div className="w-9 h-9 rounded-xl bg-teal-600/20 border border-teal-500/30 flex items-center justify-center shrink-0">
          <GraduationCap className="w-5 h-5 text-teal-400" />
        </div>
        <div className="min-w-0">
          <span className="font-bold text-base tracking-tight text-white block leading-none">
            FormSaathi
          </span>
          <span className="text-[11px] text-zinc-400 block mt-1 truncate">
            {t(UI_TEXT.brandTagline, lang)}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary Navigation" className="flex-1 px-3 py-4 overflow-y-auto">
        <Suspense fallback={null}>
          <SidebarNavLinks
            navItems={navItems}
            pathname={pathname}
            onNavigate={() => setMobileNavOpen(false)}
            layoutPrefix={layoutPrefix}
          />
        </Suspense>
      </nav>

      {/* Bottom Civic Strip */}
      <div className="px-4 py-3.5 border-t border-zinc-800/80 bg-zinc-950/60">
        <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-zinc-300 tracking-wide">
          <span>Padhega India</span>
          <span className="text-zinc-600">•</span>
          <span>Badhega India</span>
        </div>
        <div className="mt-2 h-1 w-full rounded-full overflow-hidden flex opacity-85">
          <span className="flex-1 bg-amber-500" />
          <span className="flex-1 bg-zinc-100" />
          <span className="flex-1 bg-teal-500" />
        </div>
        <p className="mt-2 text-[11px] text-center text-zinc-400 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3 h-3 text-teal-500" />
          {t(UI_TEXT.shell.privacyDemo, lang)}
        </p>
        <div className="mt-2 flex items-center justify-center gap-3 text-[11px] text-zinc-400">
          <Link href="/privacy" onClick={() => setMobileNavOpen(false)} className="hover:text-teal-400 transition-colors">
            Privacy
          </Link>
          <span aria-hidden="true">•</span>
          <Link href="/terms" onClick={() => setMobileNavOpen(false)} className="hover:text-teal-400 transition-colors">
            Terms
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-zinc-900 focus:text-white focus:text-xs focus:font-bold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
      >
        Skip to main content
      </a>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {renderSidebar("desktop")}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.div
              ref={mobileDrawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Primary Navigation"
              tabIndex={-1}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={SPRING_SNAPPY}
              className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl focus:outline-none"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label={t(UI_TEXT.shell.closeMenu, lang)}
                className="absolute top-4 right-3 p-1.5 rounded-lg bg-white/10 text-zinc-200 hover:bg-white/20 z-20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {renderSidebar("mobile")}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#faf9f6]/90 dark:bg-[#0a0a0c]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-zinc-800/80 px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t(UI_TEXT.shell.openMenu, lang)}
              className="lg:hidden p-2 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-stone-200/90 dark:border-zinc-800 px-3 py-1.5 rounded-xl shadow-2xs tabular-nums">
              <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400" />
              <span>
                {t(UI_TEXT.shell.progress, lang)}:{" "}
                <strong className="text-zinc-950 dark:text-white">{overallProgress}%</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {/* Theme Dropdown (Default: System) */}
            <SelectMenu
              size="sm"
              align="right"
              ariaLabel={t(UI_TEXT.shell.selectTheme, lang)}
              value={theme}
              onChange={(val) => setTheme(val)}
              options={themeOptions}
              buttonClassName="rounded-xl px-2 sm:px-3"
            />

            {/* Language Dropdown */}
            <SelectMenu
              size="sm"
              align="right"
              ariaLabel={t(UI_TEXT.shell.selectLanguage, lang)}
              value={lang}
              onChange={(val) => setLang(val as Language)}
              options={langOptions}
              icon={<Globe className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />}
              buttonClassName="rounded-xl px-2 sm:px-3"
            />

            {/* Notifications */}
            <div ref={notifContainerRef} className="relative">
              <motion.button
                whileTap={{ scale: 0.94 }}
                whileHover={{ y: -1 }}
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-expanded={notifOpen}
                aria-label={t(UI_TEXT.shell.recentNotifications, lang)}
                className="relative p-2 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-stone-50 dark:hover:bg-zinc-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer transition"
              >
                <Bell className="w-4 h-4" />
                {urgentRenewals.length > 0 ? (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-600 text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                    {urgentRenewals.length}
                  </span>
                ) : (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                )}
              </motion.button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 shadow-xl dark:shadow-black/50 p-3 z-40 space-y-3"
                  >
                    {urgentRenewals.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-amber-100 dark:border-amber-900/50">
                          <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                            {tf(UI_TEXT.shell.renewalReminders, lang, { count: urgentRenewals.length })}
                          </span>
                          <Link
                            href="/progress"
                            onClick={() => setNotifOpen(false)}
                            className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                          >
                            {t(UI_TEXT.shell.manage, lang)}
                          </Link>
                        </div>
                        <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                          {urgentRenewals.map((r) => (
                            <li key={r.opportunityId} className="text-xs">
                              <Link
                                href="/progress"
                                onClick={() => setNotifOpen(false)}
                                className="block p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100/70 dark:hover:bg-amber-950/70 border border-amber-200/70 dark:border-amber-800/60"
                              >
                                <p className="font-semibold text-amber-950 dark:text-amber-100 truncate">
                                  {r.opportunityTitle}
                                </p>
                                <p className="text-[10px] font-bold text-amber-700 dark:text-amber-400 mt-0.5 tabular-nums">
                                  {r.daysLeft < 0
                                    ? tf(UI_TEXT.shell.overdueBy, lang, { days: Math.abs(r.daysLeft), date: r.renewalDate || "" })
                                    : r.daysLeft === 0
                                    ? tf(UI_TEXT.shell.dueToday, lang, { date: r.renewalDate || "" })
                                    : tf(UI_TEXT.shell.dueIn, lang, { days: r.daysLeft, date: r.renewalDate || "" })}
                                </p>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100 dark:border-zinc-800">
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {t(UI_TEXT.shell.recentActivity, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="text-xs text-teal-700 dark:text-teal-400 font-medium hover:underline cursor-pointer"
                        >
                          {t(UI_TEXT.shell.close, lang)}
                        </button>
                      </div>
                      <ul className="space-y-1.5 max-h-52 overflow-y-auto">
                        {activities.slice(0, 5).map((act) => (
                          <li key={act.id} className="text-xs">
                            <Link
                              href={act.href}
                              onClick={() => setNotifOpen(false)}
                              className="block p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors"
                            >
                              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                                {t(act.label, lang)}
                              </p>
                              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                                {act.timestamp}
                              </p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile & Auth Controls */}
            <Link
              href="/profile"
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-white dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 border border-stone-200 dark:border-zinc-800 transition focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <span className="w-6 h-6 rounded-lg bg-zinc-900 dark:bg-teal-600 text-white text-[11px] font-bold flex items-center justify-center">
                {(profile.name?.[0] || "G").toUpperCase()}
              </span>
              <span className="hidden sm:inline text-xs font-semibold text-zinc-900 dark:text-zinc-100 max-w-[90px] truncate">
                {profile.name === "GUEST" || !profile.name ? t(UI_TEXT.shell.guest, lang) : profile.name}
              </span>
            </Link>

            {user ? (
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={async () => {
                  await signOut();
                  router.push("/");
                  router.refresh();
                }}
                title={`Signed in as ${user.email || "student"}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:border-rose-200 dark:hover:border-rose-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:text-rose-700 dark:hover:text-rose-300 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{t(UI_TEXT.shell.signOut, lang)}</span>
              </motion.button>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-teal-800 dark:hover:bg-teal-400 text-white dark:text-zinc-950 text-xs font-semibold shadow-2xs transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t(UI_TEXT.shell.signIn, lang)}</span>
              </Link>
            )}
          </div>
        </header>

        {/* Explicit One-Time LocalStorage -> Supabase Migration Banner */}
        <AnimatePresence>
          {pendingLocalMigration && user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-teal-50/90 dark:bg-teal-950/60 border-b border-teal-200 dark:border-teal-800 px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-xs text-teal-950 dark:text-teal-100">
                <CloudUpload className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                <p>
                  {t(UI_TEXT.shell.importBanner, lang)} (<strong>{user.email}</strong>)?
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void migrateLocalToSupabase()}
                  className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer transition"
                >
                  {t(UI_TEXT.shell.importToAccount, lang)}
                </button>
                <button
                  type="button"
                  onClick={dismissLocalMigration}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-stone-50 text-xs font-semibold cursor-pointer transition"
                >
                  {t(UI_TEXT.shell.dismiss, lang)}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Body (extra bottom padding so minimized launcher never covers bottom actions) */}
        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 max-w-7xl w-full mx-auto focus:outline-none">
          {children}
        </main>
      </div>

      {/* IRCTC-Style Floating Assistant (minimized by default, maximizes on click) */}
      <FloatingAssistant />
    </div>
  );
}
