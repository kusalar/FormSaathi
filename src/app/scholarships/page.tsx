"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  ExternalLink,
  RefreshCw,
  FileEdit,
  Trash2,
  Landmark,
  GraduationCap,
  Building2,
  CalendarPlus,
} from "lucide-react";
import { motion } from "motion/react";
import { SelectMenu, SPRING_SNAPPY } from "@/components/ui/Primitives";
import { useApp } from "@/context/AppContext";
import {
  COURSE_OPTIONS,
  INCOME_OPTIONS,
  INSTITUTION_OPTIONS,
  SCHOLARSHIPS,
  STATE_OPTIONS,
  YEAR_OPTIONS,
} from "@/lib/scholarships";
import {
  isScholarshipClosed,
  matchNormalizedScholarship,
} from "@/lib/scholarships/matcher";
import {
  evaluateDocumentReadiness,
  getPlainLanguageSummary,
  PRE_APPLICATION_MISTAKES,
} from "@/lib/scholarships/guidance";
import { downloadIcsFile, isValidIsoDate } from "@/lib/calendar";
import type { ScholarshipProviderStatus } from "@/lib/scholarships/providers/aggregator";
import {
  ApplicationTrackingStatus,
  NormalizedScholarship,
  ScholarshipApplicationStatus,
} from "@/types";
import { t, UI_TEXT } from "@/lib/i18n";

type ScholarshipTab =
  | "all"
  | "recommended"
  | "Government"
  | "West Bengal"
  | "Corporate"
  | "Engineering"
  | "Merit"
  | "Research"
  | "demo"
  | "saved";

const TRACKING_OPTIONS: Array<{ value: ApplicationTrackingStatus; label: string }> = [
  { value: "interested", label: "Interested" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "selected", label: "Selected" },
  { value: "rejected", label: "Rejected" },
];

export default function ScholarshipsPage() {
  const {
    lang,
    user,
    profile,
    profileCompleteness,
    checkedDocs,
    savedScholarships,
    toggleSaveScholarship,
    applicationTracking,
    updateOpportunityTracking,
    removeOpportunityTracking,
    setSelectedScholarship,
  } = useApp();

  const [items, setItems] = useState<NormalizedScholarship[]>([]);
  const [providers, setProviders] = useState<ScholarshipProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [todayIso, setTodayIso] = useState<string | undefined>(undefined);

  const [tab, setTab] = useState<ScholarshipTab>("all");
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [degreeFilter, setDegreeFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [incomeFilter, setIncomeFilter] = useState("all");
  const [instFilter, setInstFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ScholarshipApplicationStatus>("all");
  const [sponsorFilter, setSponsorFilter] = useState("all");
  const [hideNotEligible, setHideNotEligible] = useState(false);

  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const loadScholarships = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/scholarships");
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoadError("Could not load scholarship sources. Please retry.");
        setLoading(false);
        return;
      }
      setTodayIso(new Date().toISOString().slice(0, 10));
      setItems(Array.isArray(data.scholarships) ? data.scholarships : []);
      setProviders(Array.isArray(data.providers) ? data.providers : []);
      setLoading(false);
    } catch {
      setLoadError("Network error while loading scholarship providers.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadScholarships();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadScholarships]);

  const enriched = useMemo(() => {
    return items
      .filter((sch) => (user ? !sch.isDemo : sch.isDemo))
      .map((sch) => ({
        sch,
        match: matchNormalizedScholarship(profile, sch, todayIso),
        closed: isScholarshipClosed(sch, todayIso),
      }))
      .sort((a, b) => {
        if (a.sch.isDemo !== b.sch.isDemo) return a.sch.isDemo ? 1 : -1;
        return b.match.percentage - a.match.percentage;
      });
  }, [items, user, profile, todayIso]);

  const sponsors = useMemo(
    () => Array.from(new Set(items.map((s) => s.provider))).sort(),
    [items]
  );

  const filtered = useMemo(() => {
    return enriched.filter(({ sch, match, closed }) => {
      if (tab === "saved" && !savedScholarships.includes(sch.id)) return false;
      if (tab === "demo" && !sch.isDemo) return false;
      if (
        tab === "recommended" &&
        (closed || match.status === "NOT_ELIGIBLE" || sch.isDemo)
      ) {
        return false;
      }
      if (
        tab === "Government" ||
        tab === "West Bengal" ||
        tab === "Corporate" ||
        tab === "Engineering" ||
        tab === "Merit" ||
        tab === "Research"
      ) {
        if (sch.category !== tab) return false;
      }

      if (hideNotEligible && (closed || match.status === "NOT_ELIGIBLE")) {
        return false;
      }

      if (
        stateFilter !== "all" &&
        sch.eligibleStates.length > 0 &&
        !sch.eligibleStates.includes(stateFilter)
      ) {
        return false;
      }
      if (
        degreeFilter !== "all" &&
        sch.eligibleDegrees.length > 0 &&
        !sch.eligibleDegrees.includes(degreeFilter)
      ) {
        return false;
      }
      if (
        yearFilter !== "all" &&
        sch.eligibleAcademicYears.length > 0 &&
        !sch.eligibleAcademicYears.includes(yearFilter)
      ) {
        return false;
      }
      if (incomeFilter !== "all") {
        const selectedOpt = INCOME_OPTIONS.find((i) => i.value === incomeFilter);
        if (
          selectedOpt &&
          sch.maxIncomeLakh !== null &&
          selectedOpt.lakh > sch.maxIncomeLakh
        ) {
          return false;
        }
      }
      if (
        instFilter !== "all" &&
        sch.eligibleInstitutionTypes.length > 0 &&
        !sch.eligibleInstitutionTypes.includes(instFilter)
      ) {
        return false;
      }
      if (statusFilter !== "all" && sch.applicationStatus !== statusFilter) {
        return false;
      }
      if (sponsorFilter !== "all" && sch.provider !== sponsorFilter) {
        return false;
      }

      const q = query.trim().toLowerCase();
      if (q) {
        const hay = `${sch.title} ${sch.provider} ${sch.description} ${sch.category} ${sch.sourceName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    enriched,
    tab,
    savedScholarships,
    hideNotEligible,
    stateFilter,
    degreeFilter,
    yearFilter,
    incomeFilter,
    instFilter,
    statusFilter,
    sponsorFilter,
    query,
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-[#141413] border border-zinc-800 text-white p-6 sm:p-8 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold text-zinc-300">
            <Landmark className="w-3.5 h-3.5 text-amber-300" />
            National, West Bengal &amp; Corporate Scholarship Discovery
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {t(UI_TEXT.nav.scholarships, lang)}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
            Official portal directories (NSP, AICTE, UGC, SVMCM, Aikyashree, OASIS,
            HDFC Parivartan) plus demonstration practice schemes. Eligibility is
            preliminary — final verification happens on the official portal.
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3.5 shrink-0 flex items-center gap-4">
          <div>
            <p className="text-xs text-zinc-300">Profile Completeness</p>
            <p className="text-2xl font-extrabold text-emerald-300">
              {profileCompleteness}%
            </p>
          </div>
          <Link
            href="/profile"
            className="px-3.5 py-2 rounded-xl bg-white text-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 text-xs font-bold hover:bg-stone-100 transition"
          >
            Update Profile
          </Link>
        </div>
      </div>

      {/* Provider Status & Refresh */}
      <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {providers.map((p) => (
            <span
              key={p.id}
              className={`px-2.5 py-1 rounded-full font-bold ${
                p.ok
                  ? p.dataSourceType === "DEMO"
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 border border-amber-200 dark:border-amber-800/60"
                    : "bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border border-stone-200 dark:border-zinc-800"
                  : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 border border-rose-200 dark:border-rose-800/60"
              }`}
            >
              {p.name.split("(")[0].trim()}: {p.ok ? `${p.count}` : "Unavailable"}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void loadScholarships()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold transition self-start lg:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Sources
        </button>
      </div>

      {/* Safety & Fee Warning */}
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          <strong>Safety &amp; Verification Notice:</strong> Legitimate government and
          CSR scholarships never charge a registration fee. FormSaathi never collects
          Aadhaar/bank details or submits forms automatically — always verify current
          dates and apply on the official portal.
        </p>
      </div>

      {!user && (
        <div className="rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-stone-200 dark:border-zinc-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-950 dark:text-zinc-50">
          <p>
            <strong>Guest Demo Mode:</strong> You are viewing demonstration scholarships only. Sign in to unlock all official &amp; live scholarships (NSP, SVMCM, AICTE, Corporate CSR) with zero demo items.
          </p>
          <Link
            href="/login?next=/scholarships"
            className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 text-white font-bold shrink-0 self-start sm:self-auto"
          >
            Sign In for Real Schemes
          </Link>
        </div>
      )}

      {/* Tabs + Search + Filters */}
      <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "All Sources" },
              { id: "recommended", label: "Recommended For You" },
              { id: "Government", label: "Government" },
              { id: "West Bengal", label: "West Bengal" },
              { id: "Corporate", label: "Corporate / CSR" },
              { id: "Engineering", label: "Engineering" },
              { id: "Merit", label: "Merit" },
              { id: "Research", label: "Research & PG" },
              { id: "demo", label: "Demo Practice" },
              { id: "saved", label: `Saved (${savedScholarships.length})` },
            ] as Array<{ id: ScholarshipTab; label: string }>
          ).map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTab(tItem.id)}
              className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                tab === tItem.id
                  ? "text-white"
                  : "bg-stone-100 dark:bg-zinc-800 text-zinc-700 hover:bg-stone-200/80"
              }`}
            >
              {tab === tItem.id && (
                <motion.span
                  layoutId="sch-tab-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-teal-600 shadow-2xs"
                />
              )}
              <span className="relative z-10">{tItem.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SVMCM, NSP, HDFC..."
              aria-label="Search scholarships"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#faf9f6] dark:bg-zinc-900/70 text-xs sm:text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by state"
            value={stateFilter}
            onChange={setStateFilter}
            options={[
              { value: "all", label: "All States" },
              ...STATE_OPTIONS.map((st) => ({ value: st, label: st })),
            ]}
          />

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by degree"
            value={degreeFilter}
            onChange={setDegreeFilter}
            options={[
              { value: "all", label: "All Degrees" },
              ...COURSE_OPTIONS.map((c) => ({ value: c, label: c })),
            ]}
          />

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by academic year"
            value={yearFilter}
            onChange={setYearFilter}
            options={[
              { value: "all", label: "All Academic Years" },
              ...YEAR_OPTIONS.map((y) => ({ value: y, label: y })),
            ]}
          />

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by income"
            value={incomeFilter}
            onChange={setIncomeFilter}
            options={[
              { value: "all", label: "All Income Brackets" },
              ...INCOME_OPTIONS.map((inc) => ({ value: inc.value, label: inc.value })),
            ]}
          />

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by institution type"
            value={instFilter}
            onChange={setInstFilter}
            options={[
              { value: "all", label: "All Institution Types" },
              ...INSTITUTION_OPTIONS.map((inst) => ({ value: inst, label: inst })),
            ]}
          />

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by application status"
            value={statusFilter}
            onChange={(val) =>
              setStatusFilter(val as "all" | ScholarshipApplicationStatus)
            }
            options={[
              { value: "all", label: "All Statuses" },
              { value: "OPEN", label: "OPEN" },
              { value: "UPCOMING", label: "UPCOMING" },
              { value: "UNVERIFIED", label: "UNVERIFIED (Check Portal)" },
              { value: "INFORMATION_ONLY", label: "INFORMATION ONLY" },
              { value: "CLOSED", label: "CLOSED" },
            ]}
          />

          <SelectMenu
            fullWidth
            size="sm"
            ariaLabel="Filter by sponsor"
            value={sponsorFilter}
            onChange={setSponsorFilter}
            options={[
              { value: "all", label: "All Sponsors" },
              ...sponsors.map((sp) => ({ value: sp, label: sp })),
            ]}
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 cursor-pointer">
          <input
            type="checkbox"
            checked={hideNotEligible}
            onChange={(e) => setHideNotEligible(e.target.checked)}
            className="rounded text-teal-700 dark:text-teal-400"
          />
          Hide schemes where my profile does not meet mandatory criteria
        </label>
      </div>

      {/* Loading / Error / Empty / List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 animate-pulse space-y-3"
            >
              <div className="h-4 w-28 bg-stone-100 dark:bg-zinc-800 rounded" />
              <div className="h-5 w-3/4 bg-stone-100 dark:bg-zinc-800 rounded" />
              <div className="h-3 w-full bg-slate-100 dark:bg-zinc-800 rounded" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-6 text-sm text-rose-800 dark:text-rose-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadScholarships()}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-10 text-center space-y-3">
          <p className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            No scholarships match your current filters
          </p>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Try resetting filters or switching to &ldquo;All Sources&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setTab("all");
              setQuery("");
              setStateFilter("all");
              setDegreeFilter("all");
              setYearFilter("all");
              setIncomeFilter("all");
              setInstFilter("all");
              setStatusFilter("all");
              setSponsorFilter("all");
              setHideNotEligible(false);
            }}
            className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <details className="rounded-2xl bg-rose-50/70 border border-rose-200 dark:border-rose-800/60 px-4 py-3 text-xs text-rose-950">
            <summary className="font-bold cursor-pointer flex items-center gap-2 list-none">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                Before You Apply: Top 4 Reasons Scholarship Applications Get Rejected (Click to expand)
              </span>
            </summary>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {PRE_APPLICATION_MISTAKES.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-white/80 border border-rose-100 p-2.5"
                >
                  <p className="font-bold text-rose-900 dark:text-rose-200">{m.title[lang]}</p>
                  <p className="text-rose-800/90 mt-0.5">{m.detail[lang]}</p>
                </div>
              ))}
            </div>
          </details>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map(({ sch, match }) => {
            const isSaved = savedScholarships.includes(sch.id);
            const tracking = applicationTracking[sch.id];
            const isEditingNotes = editingNotesId === sch.id;
            const legacyDemo = sch.isDemo
              ? SCHOLARSHIPS.find((d) => d.id === sch.id)
              : undefined;
            const summary3 = getPlainLanguageSummary(sch, lang);
            const docReadiness = evaluateDocumentReadiness(
              summary3.exactDocs,
              checkedDocs
            );

            return (
              <article
                key={sch.id}
                className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition p-5 sm:p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          sch.dataSourceType === "DEMO"
                            ? "bg-amber-100 text-amber-800"
                            : sch.dataSourceType === "VERIFIED INFORMATION"
                            ? "bg-emerald-100 text-emerald-800 dark:text-emerald-300"
                            : "bg-stone-100 dark:bg-zinc-800 text-teal-800 dark:text-teal-300"
                        }`}
                      >
                        {sch.dataSourceType}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                        {sch.category}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          match.status === "INDICATIVE_MATCH"
                            ? "bg-emerald-100 text-emerald-800 dark:text-emerald-300"
                            : match.status === "NEEDS_INFORMATION" ||
                              match.status === "NEEDS_VERIFICATION"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-rose-100 text-rose-800 dark:text-rose-300"
                        }`}
                      >
                        {match.percentage}% •{" "}
                        {match.status === "INDICATIVE_MATCH"
                          ? "Indicative Match"
                          : match.status === "NEEDS_INFORMATION"
                          ? "NEEDS INFORMATION"
                          : match.status === "NEEDS_VERIFICATION"
                          ? "NEEDS VERIFICATION"
                          : match.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaveScholarship(sch.id)}
                      aria-label={isSaved ? "Remove saved scholarship" : "Save scholarship"}
                      className={`p-2 rounded-xl transition ${
                        isSaved
                          ? "bg-stone-100 dark:bg-zinc-800 text-teal-700 dark:text-teal-400"
                          : "hover:bg-stone-100 text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? "fill-teal-700 text-teal-700 dark:text-teal-400" : ""}`} />
                    </button>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-stone-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
                      {sch.category === "Corporate" ? (
                        <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                      ) : (
                        <GraduationCap className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                        {sch.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">{sch.provider}</p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {sch.description}
                  </p>

                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-zinc-900 dark:text-zinc-100">
                      Support: {sch.amountLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                      Window: {sch.deadline ? `Deadline ${sch.deadline}` : sch.applicationStatus}
                    </span>
                    {isValidIsoDate(sch.deadline) && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadIcsFile({
                            title: `Deadline: ${sch.title}`,
                            dateIso: sch.deadline!,
                            description: `${sch.provider} • ${sch.amountLabel}`,
                            url: sch.applicationUrl || sch.officialSourceUrl,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 hover:bg-stone-100 text-teal-800 dark:text-teal-300 border border-stone-200 dark:border-zinc-800 cursor-pointer transition"
                        title="Download calendar reminder (.ics)"
                      >
                        <CalendarPlus className="w-3 h-3" />
                        Remind Me
                      </button>
                    )}
                    {docReadiness.totalCount > 0 && (
                      <Link
                        href="/documents"
                        className={`px-2.5 py-1 rounded-lg transition ${
                          docReadiness.isReady
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                            : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100"
                        }`}
                      >
                        {docReadiness.isReady
                          ? `Ready to Apply (${docReadiness.readyCount}/${docReadiness.totalCount} docs)`
                          : `Docs: ${docReadiness.readyCount}/${docReadiness.totalCount} ready`}
                      </Link>
                    )}
                  </div>

                  {/* 3-Bullet Plain-Language Rule Summary */}
                  <ul className="rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-200/80 p-3 space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                    <li>
                      <strong className="text-zinc-950 dark:text-zinc-50">How much you get:</strong>{" "}
                      {summary3.howMuch}
                    </li>
                    <li>
                      <strong className="text-zinc-950 dark:text-zinc-50">Who qualifies:</strong>{" "}
                      {summary3.whoQualifies}
                    </li>
                    <li>
                      <strong className="text-zinc-950 dark:text-zinc-50">Exact documents needed:</strong>{" "}
                      {summary3.exactDocs.join(", ")}
                      {docReadiness.missingLabels.length > 0 && (
                        <span className="text-amber-700 font-medium">
                          {" "}
                          (Missing: {docReadiness.missingLabels.slice(0, 2).join(", ")})
                        </span>
                      )}
                    </li>
                  </ul>

                  {/* Match Explanation */}
                  <div className="rounded-2xl bg-[#faf9f6] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 p-3 space-y-1 text-xs">
                    {match.satisfied.map((s, i) => (
                      <p key={`s-${i}`} className="text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {s}
                      </p>
                    ))}
                    {match.unknown.length > 0 && (
                      <p className="text-sky-800">
                        Missing in My Profile: <strong>{match.unknown.join(", ")}</strong>
                      </p>
                    )}
                    {match.notSatisfied.map((ns, i) => (
                      <p key={`ns-${i}`} className="text-rose-700">
                        • {ns}
                      </p>
                    ))}
                    {match.verifyOnPortal.length > 0 && (
                      <p className="text-slate-600 dark:text-zinc-400 pt-1 border-t border-stone-200/70">
                        Verify on portal: {match.verifyOnPortal.slice(0, 2).join(" • ")}
                      </p>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">{sch.freshVsRenewalNote}</p>

                  <p className="text-[11px] text-slate-400">
                    Source:{" "}
                    <a
                      href={sch.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-teal-700"
                    >
                      {sch.sourceName}
                    </a>{" "}
                    • Verified: {sch.lastVerifiedAt}
                  </p>
                </div>

                {/* Tracking & Official Portal Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Application status for ${sch.title}`}
                        value={tracking?.status || ""}
                        onChange={(e) => {
                          const val = e.target.value as ApplicationTrackingStatus | "";
                          if (!val) {
                            removeOpportunityTracking(sch.id);
                          } else {
                            updateOpportunityTracking(sch.id, sch.title, val);
                          }
                        }}
                        className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-950 dark:text-zinc-50"
                      >
                        <option value="">Track Status...</option>
                        {TRACKING_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          if (isEditingNotes) {
                            setEditingNotesId(null);
                          } else {
                            setEditingNotesId(sch.id);
                            setNotesDraft(tracking?.notes || "");
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 text-xs font-semibold text-slate-700 dark:text-zinc-300"
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        Notes
                      </button>

                      {tracking && (
                        <button
                          type="button"
                          onClick={() => removeOpportunityTracking(sch.id)}
                          aria-label="Remove tracking"
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {legacyDemo ? (
                      <button
                        type="button"
                        onClick={() => setSelectedScholarship(legacyDemo)}
                        className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 text-white text-xs font-bold"
                      >
                        {t(UI_TEXT.common.viewDetails, lang)}
                      </button>
                    ) : (
                      sch.applicationUrl && (
                        <a
                          href={sch.applicationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 text-white text-xs font-bold shadow-xs"
                        >
                          Visit Official Portal
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )
                    )}
                  </div>

                  {isEditingNotes && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={notesDraft}
                        aria-label={`Personal note for ${sch.title}`}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add personal scholarship notes..."
                        className="flex-1 rounded-xl border border-stone-200 dark:border-zinc-800 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateOpportunityTracking(
                            sch.id,
                            sch.title,
                            tracking?.status || "interested",
                            notesDraft
                          );
                          setEditingNotesId(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-bold"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
}
