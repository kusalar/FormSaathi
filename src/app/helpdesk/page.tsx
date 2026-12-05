"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  ExternalLink,
  History,
  Lock,
  Printer,
  RotateCcw,
  ShieldAlert,
  Upload,
} from "lucide-react";
import {
  COURSE_OPTIONS,
  INCOME_OPTIONS,
  INSTITUTION_OPTIONS,
  STATE_OPTIONS,
  YEAR_OPTIONS,
} from "@/lib/scholarships";
import { matchNormalizedScholarship } from "@/lib/scholarships/matcher";
import {
  getPlainLanguageSummary,
  PRE_APPLICATION_MISTAKES,
} from "@/lib/scholarships/guidance";
import { useApp } from "@/context/AppContext";
import { SelectMenu } from "@/components/ui/Primitives";
import { t, tf, UI_TEXT } from "@/lib/i18n";
import { NormalizedScholarship, StudentProfile } from "@/types";

const INITIAL_DESK_PROFILE: StudentProfile = {
  name: "",
  course: "B.Tech",
  year: "1st Year",
  institutionType: "Government",
  annualIncome: "Below ₹2.5 Lakh",
  state: "West Bengal",
  category: "General",
  firstGen: false,
  skills: "",
};

interface BatchRowResult {
  name: string;
  state: string;
  course: string;
  matchCount: number;
  topSchemes: string;
}

export default function HelpdeskPage() {
  const { lang, isPro, showToast } = useApp();
  const [deskProfile, setDeskProfile] =
    useState<StudentProfile>(INITIAL_DESK_PROFILE);
  const [includeVerify, setIncludeVerify] = useState(false);
  const [scholarships, setScholarships] = useState<NormalizedScholarship[]>([]);
  const [loading, setLoading] = useState(true);

  // Helpdesk Pro states
  const [deskBrand, setDeskBrand] = useState("");
  const [shiftHistory, setShiftHistory] = useState<
    Array<{ id: string; label: string; profile: StudentProfile; count: number }>
  >([]);
  const [batchResults, setBatchResults] = useState<BatchRowResult[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/scholarships")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.scholarships)) {
          setScholarships(
            data.scholarships.filter((s: NormalizedScholarship) => !s.isDemo)
          );
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    return scholarships
      .map((sch) => ({
        sch,
        match: matchNormalizedScholarship(deskProfile, sch),
      }))
      .filter(({ match }) =>
        includeVerify
          ? match.status === "INDICATIVE_MATCH" ||
            match.status === "NEEDS_VERIFICATION"
          : match.status === "INDICATIVE_MATCH"
      )
      .sort((a, b) => b.match.percentage - a.match.percentage);
  }, [scholarships, deskProfile, includeVerify]);

  const handleCopySlip = async () => {
    const header = deskBrand.trim()
      ? `${deskBrand.trim()} — FormSaathi Helpdesk Slip`
      : "FormSaathi Helpdesk Slip";
    const lines = [
      `${header} (${deskProfile.name ? `${deskProfile.name} | ` : ""}${deskProfile.state} | ${deskProfile.course} ${deskProfile.year} | ${deskProfile.category} | ${deskProfile.annualIncome})`,
      "",
      ...results.slice(0, 8).map(({ sch }, idx) => {
        const s3 = getPlainLanguageSummary(sch, lang);
        return `${idx + 1}. ${sch.title} (${s3.howMuch})\n   Docs: ${s3.exactDocs.join(", ")}\n   Portal: ${sch.applicationUrl || sch.officialSourceUrl}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showToast("Student slip copied", "Ready to paste on WhatsApp or print.", "success");
    } catch {
      showToast("Copy failed", "Use Print Slip instead.", "warning");
    }
  };

  const handleSaveToShift = () => {
    if (!isPro) return;
    const label = `${deskProfile.name || "Walk-in Student"} (${deskProfile.course}, ${deskProfile.state})`;
    setShiftHistory((prev) => [
      {
        id: `shift-${Date.now()}`,
        label,
        profile: { ...deskProfile },
        count: results.length,
      },
      ...prev.slice(0, 9),
    ]);
    showToast("Saved to shift history", label, "success");
  };

  const handleBatchCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isPro) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        showToast("Empty CSV", "Include header + at least 1 student row.", "warning");
        return;
      }

      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      const rows: BatchRowResult[] = lines.slice(1, 101).map((line, idx) => {
        const cols = line.split(",").map((c) => c.trim());
        const getCol = (k: string, fallback: string) => {
          const pos = headers.indexOf(k);
          return pos >= 0 && cols[pos] ? cols[pos] : fallback;
        };

        const rowProfile: StudentProfile = {
          ...INITIAL_DESK_PROFILE,
          name: getCol("name", `Student ${idx + 1}`),
          state: getCol("state", "West Bengal"),
          course: getCol("course", "B.Tech"),
          year: getCol("year", "1st Year"),
          annualIncome: getCol("income", "Below ₹2.5 Lakh"),
          category: getCol("category", "General") as StudentProfile["category"],
          institutionType: getCol("institution", "Government") as StudentProfile["institutionType"],
        };

        const matched = scholarships.filter(
          (sch) =>
            matchNormalizedScholarship(rowProfile, sch).status === "INDICATIVE_MATCH"
        );

        return {
          name: rowProfile.name,
          state: rowProfile.state,
          course: rowProfile.course,
          matchCount: matched.length,
          topSchemes: matched
            .slice(0, 3)
            .map((m) => m.title)
            .join(" | "),
        };
      });

      setBatchResults(rows);
      showToast("Batch CSV processed", `Checked ${rows.length} students.`, "success");
    };
    reader.readAsText(file);
  };

  const handleExportBatchCsv = () => {
    if (batchResults.length === 0) return;
    const csvLines = [
      "Name,State,Course,Matched Count,Top Matched Schemes",
      ...batchResults.map(
        (r) =>
          `"${r.name.replace(/"/g, '""')}","${r.state}","${r.course}",${r.matchCount},"${r.topSchemes.replace(/"/g, '""')}"`
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "formsaathi-batch-eligibility.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-[#141413] border border-zinc-800 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
            <Building2 className="w-3.5 h-3.5" />
            {isPro && deskBrand.trim()
              ? deskBrand.trim()
              : t(UI_TEXT.helpdesk.badge, lang)}
          </div>
          <h1 className="text-2xl font-extrabold">
            {t(UI_TEXT.helpdesk.title, lang)}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300">
            {t(UI_TEXT.helpdesk.subtitle, lang)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDeskProfile(INITIAL_DESK_PROFILE)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t(UI_TEXT.helpdesk.newStudent, lang)}
          </button>
          <button
            type="button"
            onClick={() => void handleCopySlip()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            {t(UI_TEXT.helpdesk.copySlip, lang)}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 hover:bg-stone-100 px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t(UI_TEXT.helpdesk.printSlip, lang)}
          </button>
        </div>
      </div>

      {/* Fast 6-Field Intake Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label
              htmlFor="desk-state-select"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
            >
              {t(UI_TEXT.helpdesk.stateLabel, lang)}
            </label>
            <SelectMenu
              id="desk-state-select"
              fullWidth
              size="md"
              ariaLabel={t(UI_TEXT.helpdesk.stateLabel, lang)}
              value={deskProfile.state}
              onChange={(next) => setDeskProfile((p) => ({ ...p, state: next }))}
              options={STATE_OPTIONS.map((st) => ({ value: st, label: st }))}
            />
          </div>

          <div>
            <label
              htmlFor="desk-course-select"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
            >
              {t(UI_TEXT.helpdesk.courseLabel, lang)}
            </label>
            <SelectMenu
              id="desk-course-select"
              fullWidth
              size="md"
              ariaLabel={t(UI_TEXT.helpdesk.courseLabel, lang)}
              value={deskProfile.course}
              onChange={(next) => setDeskProfile((p) => ({ ...p, course: next }))}
              options={COURSE_OPTIONS.map((c) => ({ value: c, label: c }))}
            />
          </div>

          <div>
            <label
              htmlFor="desk-year-select"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
            >
              {t(UI_TEXT.helpdesk.yearLabel, lang)}
            </label>
            <SelectMenu
              id="desk-year-select"
              fullWidth
              size="md"
              ariaLabel={t(UI_TEXT.helpdesk.yearLabel, lang)}
              value={deskProfile.year}
              onChange={(next) => setDeskProfile((p) => ({ ...p, year: next }))}
              options={YEAR_OPTIONS.map((y) => ({ value: y, label: y }))}
            />
          </div>

          <div>
            <label
              htmlFor="desk-income-select"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
            >
              {t(UI_TEXT.helpdesk.incomeLabel, lang)}
            </label>
            <SelectMenu
              id="desk-income-select"
              fullWidth
              size="md"
              ariaLabel={t(UI_TEXT.helpdesk.incomeLabel, lang)}
              value={deskProfile.annualIncome}
              onChange={(next) =>
                setDeskProfile((p) => ({ ...p, annualIncome: next }))
              }
              options={INCOME_OPTIONS.map((inc) => ({
                value: inc.value,
                label: inc.value,
              }))}
            />
          </div>

          <div>
            <label
              htmlFor="desk-category-select"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
            >
              {t(UI_TEXT.helpdesk.categoryLabel, lang)}
            </label>
            <SelectMenu
              id="desk-category-select"
              fullWidth
              size="md"
              ariaLabel={t(UI_TEXT.helpdesk.categoryLabel, lang)}
              value={deskProfile.category}
              onChange={(next) =>
                setDeskProfile((p) => ({
                  ...p,
                  category: next as StudentProfile["category"],
                }))
              }
              options={["General", "OBC", "SC", "ST", "EWS"].map((cat) => ({
                value: cat,
                label: cat,
              }))}
            />
          </div>

          <div>
            <label
              htmlFor="desk-institution-select"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
            >
              {t(UI_TEXT.helpdesk.institutionLabel, lang)}
            </label>
            <SelectMenu
              id="desk-institution-select"
              fullWidth
              size="md"
              ariaLabel={t(UI_TEXT.helpdesk.institutionLabel, lang)}
              value={deskProfile.institutionType}
              onChange={(next) =>
                setDeskProfile((p) => ({
                  ...p,
                  institutionType: next as StudentProfile["institutionType"],
                }))
              }
              options={INSTITUTION_OPTIONS.map((inst) => ({
                value: inst,
                label: inst,
              }))}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
          <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
            {loading
              ? t(UI_TEXT.helpdesk.loadingSchemes, lang)
              : tf(UI_TEXT.helpdesk.foundSchemes, lang, { count: results.length })}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {isPro && (
              <button
                type="button"
                onClick={handleSaveToShift}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-50 dark:bg-teal-950/50 hover:bg-stone-100 border border-stone-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-bold text-teal-800 dark:text-teal-300 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                {t(UI_TEXT.helpdesk.saveToShift, lang)}
              </button>
            )}
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-950 dark:text-zinc-50 cursor-pointer">
              <input
                type="checkbox"
                checked={includeVerify}
                onChange={(e) => setIncludeVerify(e.target.checked)}
                className="rounded border-stone-300 text-teal-700 dark:text-teal-400"
              />
              {t(UI_TEXT.helpdesk.includeVerify, lang)}
            </label>
          </div>
        </div>
      </section>

      {/* Helpdesk Pro Tools (Pro-Only) */}
      <section className="rounded-2xl bg-amber-50/60 border border-amber-200/80 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-extrabold text-zinc-950 dark:text-zinc-50">
              {t(UI_TEXT.helpdesk.proTitle, lang)}
            </h2>
          </div>
          {!isPro && (
            <Link
              href="/pro"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white self-start"
            >
              <Lock className="w-3.5 h-3.5" />
              {t(UI_TEXT.helpdesk.unlockPro, lang)}
            </Link>
          )}
        </div>

        {isPro && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="desk-brand-name"
                  className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                >
                  {t(UI_TEXT.helpdesk.brandLabel, lang)}
                </label>
                <input
                  id="desk-brand-name"
                  type="text"
                  value={deskBrand}
                  onChange={(e) => setDeskBrand(e.target.value)}
                  placeholder="e.g., Vidyasagar College Scholarship Cell"
                  className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#131316] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-batch-csv"
                  className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                >
                  {t(UI_TEXT.helpdesk.batchCsvLabel, lang)}
                </label>
                <label
                  htmlFor="desk-batch-csv"
                  className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-white dark:bg-[#131316] hover:bg-stone-50 dark:hover:bg-zinc-900 px-3 py-2 text-xs font-bold text-teal-800 dark:text-teal-300 cursor-pointer focus-within:ring-2 focus-within:ring-teal-600"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {t(UI_TEXT.helpdesk.uploadCsv, lang)}
                  <input
                    id="desk-batch-csv"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleBatchCsv}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {shiftHistory.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-zinc-950 dark:text-zinc-50">
                  {tf(UI_TEXT.helpdesk.shiftHistory, lang, { count: shiftHistory.length })}
                </p>
                <div className="flex flex-wrap gap-2">
                  {shiftHistory.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDeskProfile(item.profile)}
                      className="rounded-xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-stone-100 cursor-pointer"
                    >
                      {item.label} • {item.count} matches
                    </button>
                  ))}
                </div>
              </div>
            )}

            {batchResults.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-zinc-950 dark:text-zinc-50">
                    {tf(UI_TEXT.helpdesk.batchResults, lang, { count: batchResults.length })}
                  </p>
                  <button
                    type="button"
                    onClick={handleExportBatchCsv}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t(UI_TEXT.helpdesk.exportCsv, lang)}
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto text-xs divide-y divide-slate-100">
                  {batchResults.map((row, i) => (
                    <div key={i} className="py-1.5 flex items-center justify-between gap-3">
                      <span className="font-semibold text-slate-800 dark:text-zinc-200">
                        {row.name} ({row.course}, {row.state})
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
                        {row.matchCount} schemes
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Printable Results */}
      {results.length === 0 && !loading ? (
        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-slate-200 dark:border-zinc-800 p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
          {t(UI_TEXT.helpdesk.noMatches, lang)}
        </div>
      ) : (
        <div className="space-y-3">
          {results.map(({ sch, match }) => {
            const s3 = getPlainLanguageSummary(sch, lang);
            return (
              <div
                key={sch.id}
                className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 shadow-xs space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        {tf(UI_TEXT.eligibility.matchLabel, lang, { pct: match.percentage })}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                        {sch.provider}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                      {sch.title}
                    </h2>
                  </div>

                  {sch.applicationUrl && (
                    <a
                      href={sch.applicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 px-3.5 py-2 text-xs font-bold text-white shrink-0 self-start"
                    >
                      {t(UI_TEXT.helpdesk.openPortal, lang)}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-700 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-900 rounded-xl p-3 border border-slate-100 dark:border-zinc-800/80">
                  <li>
                    <strong className="text-zinc-950 dark:text-zinc-50 block">{t(UI_TEXT.helpdesk.benefit, lang)}</strong>
                    {s3.howMuch}
                  </li>
                  <li>
                    <strong className="text-zinc-950 dark:text-zinc-50 block">{t(UI_TEXT.helpdesk.eligibility, lang)}</strong>
                    {s3.whoQualifies}
                  </li>
                  <li>
                    <strong className="text-zinc-950 dark:text-zinc-50 block">
                      {t(UI_TEXT.helpdesk.docsToCollect, lang)}
                    </strong>
                    {s3.exactDocs.join(", ")}
                  </li>
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* Desk Quick Rejection Checklist */}
      <div className="rounded-2xl bg-rose-50/70 border border-rose-200 dark:border-rose-800/60 p-4 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">{t(UI_TEXT.helpdesk.operatorChecklist, lang)}</p>
          <p className="mt-0.5">
            {PRE_APPLICATION_MISTAKES.map((m) => m.title[lang]).join(" • ")}
          </p>
        </div>
      </div>
    </div>
  );
}
