"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Crown,
  FileText,
  Lock,
  Printer,
  UserCheck,
  Zap,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SelectMenu } from "@/components/ui/Primitives";
import { t, tf, UI_TEXT } from "@/lib/i18n";

export default function ProStudioPage() {
  const { isPro, setPlan, profile, lang, showToast } = useApp();

  // SOP Studio state
  const [schemeName, setSchemeName] = useState("SVMCM / Merit-cum-Means Scholarship");
  const [achievement, setAchievement] = useState(
    "maintained consistent academic performance and actively participated in technical/community projects"
  );
  const [financialContext, setFinancialContext] = useState(
    "my family has limited annual income, and tuition plus study material costs are a major challenge"
  );
  const [careerGoal, setCareerGoal] = useState(
    "complete my degree without financial disruption and contribute to India's engineering and social sector"
  );
  const [sopLang, setSopLang] = useState<"en" | "hi" | "bn">(lang);

  const generatedSop = useMemo(() => {
    const studentName = profile.name || "a dedicated student";
    const course = profile.course || "undergraduate";
    const branch = profile.branch ? ` in ${profile.branch}` : "";
    const inst = profile.collegeName || `a ${profile.institutionType || "recognised"} institution`;
    const state = profile.state || "India";

    if (sopLang === "hi") {
      return `महोदय/महोदया,\n\nमैं ${studentName}, ${state} से ${course}${branch} (${profile.year || "वर्तमान वर्ष"}) का/की छात्र/छात्रा हूँ और वर्तमान में ${inst} में अध्ययनरत हूँ। मैं ${schemeName} के लिए अपना आवेदन प्रस्तुत कर रहा/रही हूँ।\n\nअपनी शैक्षणिक यात्रा के दौरान मैंने ${achievement}। हालाँकि, ${financialContext}।\n\nयह छात्रवृत्ति मुझे बिना किसी आर्थिक बाधा के अपनी पढ़ाई जारी रखने में मदद करेगी। मेरा लक्ष्य है कि मैं ${careerGoal}।\n\nभवदीय,\n${profile.name || "आवेदक"}`;
    }
    if (sopLang === "bn") {
      return `মহাশয়/মহাশয়া,\n\nআমি ${studentName}, ${state}-এর ${inst}-এ ${course}${branch} (${profile.year || "চলতি বর্ষ"})-এর একজন শিক্ষার্থী। আমি ${schemeName}-এর জন্য বিনীতভাবে আবেদন করছি।\n\nআমার শিক্ষাজীবনে আমি ${achievement}। তবে, ${financialContext}।\n\nএই বৃত্তি আমাকে আর্থিক দুশ্চিন্তা ছাড়াই পড়াশোনা চালিয়ে যেতে সাহায্য করবে। আমার লক্ষ্য হলো ${careerGoal}।\n\nবিনীত,\n${profile.name || "আবেদনকারী"}`;
    }

    return `Dear Selection Committee,\n\nI am ${studentName}, a ${profile.year || "current"} ${course}${branch} student at ${inst} in ${state}. I am writing to apply for the ${schemeName}.\n\nThroughout my academic journey, I have ${achievement}. However, ${financialContext}.\n\nReceiving this scholarship will significantly ease my financial burden and allow me to focus fully on my studies and skill development. My goal is to ${careerGoal}.\n\nThank you for considering my application.\n\nSincerely,\n${profile.name || "Applicant"}`;
  }, [schemeName, achievement, financialContext, careerGoal, sopLang, profile]);

  const wordCount = generatedSop.trim().split(/\s+/).filter(Boolean).length;

  const suggestedSkills = useMemo(() => {
    const branch = (profile.branch || "").toLowerCase();
    const existing = (profile.skills || "").toLowerCase();
    const pool =
      branch.includes("ece") || branch.includes("eee") || branch.includes("vlsi")
        ? ["Verilog / SystemVerilog", "Embedded C", "FPGA Prototyping", "Digital Electronics", "PCB Design"]
        : branch.includes("cs") || branch.includes("it") || branch.includes("software")
        ? ["TypeScript / JavaScript", "React / Next.js", "SQL & Databases", "Git & GitHub", "Data Structures"]
        : ["MS Excel / Data Analysis", "Technical Writing", "Communication", "Domain Mini-Projects", "Git / Portfolio"];

    return pool.map((skill) => ({
      skill,
      hasIt: existing.includes(skill.toLowerCase().split(" ")[0]),
    }));
  }, [profile.branch, profile.skills]);

  const handleCopySop = async () => {
    try {
      await navigator.clipboard.writeText(generatedSop);
      showToast("Statement copied", `${wordCount} words ready to paste.`, "success");
    } catch {
      showToast("Copy failed", "Please select and copy manually.", "warning");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <section className="rounded-2xl bg-[#141413] border border-zinc-800 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-xs font-bold text-amber-200">
              <Crown className="w-3.5 h-3.5" />
              {t(UI_TEXT.pro.badge, lang)}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {isPro
                ? t(UI_TEXT.pro.unlockedTitle, lang)
                : t(UI_TEXT.pro.upgradeTitle, lang)}
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {t(UI_TEXT.pro.subtitle, lang)}
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                isPro
                  ? "bg-emerald-400/20 text-emerald-200 border border-emerald-300/30"
                  : "bg-white/10 text-zinc-200 border border-white/20"
              }`}
            >
              {t(UI_TEXT.pro.currentPlanLabel, lang)} {isPro ? t(UI_TEXT.pro.proActive, lang) : t(UI_TEXT.pro.freePlan, lang)}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = isPro ? "free" : "pro";
                setPlan(next);
                showToast(
                  next === "pro" ? "Pro Preview Activated" : "Switched to Free Plan",
                  next === "pro"
                    ? "All Pro tools are now unlocked on this device."
                    : "Pro-only tools are now locked.",
                  "info"
                );
              }}
              className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold shadow-md cursor-pointer transition ${
                isPro
                  ? "bg-white/15 hover:bg-white/25 text-white border border-white/25"
                  : "bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950"
              }`}
            >
              <Zap className="w-4 h-4" />
              {isPro ? t(UI_TEXT.pro.switchToFree, lang) : t(UI_TEXT.pro.activatePreview, lang)}
            </button>
          </div>
        </div>
      </section>

      {/* Free vs Pro Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#131316] border border-slate-200 dark:border-zinc-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-zinc-50">{t(UI_TEXT.pro.freeForever, lang)}</h2>
            <span className="text-sm font-bold text-slate-600 dark:text-zinc-400">₹0</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              All official &amp; live scholarships, internships, jobs &amp; hackathons
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              60-second eligibility quiz, 3-bullet summaries &amp; rejection shield
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              1-click .ics &amp; Google Calendar reminders + renewal tracker
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-[#faf9f6] dark:bg-zinc-900/70 border border-stone-200 dark:border-zinc-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-zinc-950 dark:text-zinc-50 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-600" />
              FormSaathi Pro
            </h2>
            <span className="text-sm font-extrabold text-teal-700 dark:text-teal-400">₹199 / year</span>
          </div>
          <ul className="space-y-2 text-xs text-zinc-900 dark:text-zinc-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              SOP &amp; Financial-Need Statement Studio (EN / HI / BN)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              1-Click Browser Photo &amp; Scan Auto-Compressor (on /documents)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              Helpdesk Pro: Café/College Branding, Shift History &amp; Batch CSV
            </li>
          </ul>
        </div>
      </section>

      {/* Pro Tool 1: SOP & Financial-Need Statement Studio */}
      <section className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              {t(UI_TEXT.pro.sopTitle, lang)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {t(UI_TEXT.pro.sopSubtitle, lang)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 self-start">
            {t(UI_TEXT.pro.proOnly, lang)}
          </span>
        </div>

        {!isPro ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-dashed border-slate-300 p-8 text-center space-y-3">
            <Lock className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
              {t(UI_TEXT.pro.sopLockedTitle, lang)}
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
              {t(UI_TEXT.pro.sopLockedDesc, lang)}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-3">
              <div>
                <label
                  htmlFor="pro-target-scheme"
                  className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                >
                  {t(UI_TEXT.pro.targetScheme, lang)}
                </label>
                <input
                  id="pro-target-scheme"
                  type="text"
                  value={schemeName}
                  onChange={(e) => setSchemeName(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label
                  htmlFor="pro-achievement"
                  className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                >
                  {t(UI_TEXT.pro.achievement, lang)}
                </label>
                <textarea
                  id="pro-achievement"
                  rows={2}
                  value={achievement}
                  onChange={(e) => setAchievement(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <label
                  htmlFor="pro-financial"
                  className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                >
                  {t(UI_TEXT.pro.financialContext, lang)}
                </label>
                <textarea
                  id="pro-financial"
                  rows={2}
                  value={financialContext}
                  onChange={(e) => setFinancialContext(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="pro-career-goal"
                    className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                  >
                    {t(UI_TEXT.pro.careerGoal, lang)}
                  </label>
                  <input
                    id="pro-career-goal"
                    type="text"
                    value={careerGoal}
                    onChange={(e) => setCareerGoal(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pro-output-lang"
                    className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
                  >
                    {t(UI_TEXT.pro.outputLanguage, lang)}
                  </label>
                  <SelectMenu
                    id="pro-output-lang"
                    fullWidth
                    size="sm"
                    ariaLabel={t(UI_TEXT.pro.outputLanguage, lang)}
                    value={sopLang}
                    onChange={(next) => setSopLang(next as "en" | "hi" | "bn")}
                    options={[
                      { value: "en", label: "English" },
                      { value: "hi", label: "हिन्दी (Hindi)" },
                      { value: "bn", label: "বাংলা (Bengali)" },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-950 dark:text-zinc-50">{t(UI_TEXT.pro.generatedDraft, lang)}</span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">{tf(UI_TEXT.pro.wordsCount, lang, { count: wordCount })}</span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 dark:text-zinc-200 leading-relaxed flex-1">
                {generatedSop}
              </pre>
              <button
                type="button"
                onClick={() => void handleCopySop()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {t(UI_TEXT.pro.copyStatement, lang)}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Pro Tool 2: Fresher Resume & Skill-Gap Snapshot */}
      <section className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              {t(UI_TEXT.pro.resumeTitle, lang)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {t(UI_TEXT.pro.resumeSubtitle, lang)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 self-start">
            {t(UI_TEXT.pro.proOnly, lang)}
          </span>
        </div>

        {!isPro ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-dashed border-slate-300 p-8 text-center space-y-2">
            <Lock className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
              {t(UI_TEXT.pro.resumeLocked, lang)}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 space-y-2 bg-white dark:bg-[#131316]">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-zinc-800/80 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-zinc-50">
                    {profile.name || "Student Name (Update in My Profile)"}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400">
                    {profile.course || "Degree"} {profile.branch ? `• ${profile.branch}` : ""} •{" "}
                    {profile.year || "Year"} • {profile.state || "India"}
                  </p>
                  {profile.collegeName && (
                    <p className="text-xs text-slate-500 dark:text-zinc-400">{profile.collegeName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-zinc-300 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {t(UI_TEXT.pro.print, lang)}
                </button>
              </div>
              <div className="text-xs space-y-1.5 pt-1">
                <p>
                  <strong className="text-zinc-950 dark:text-zinc-50">{t(UI_TEXT.pro.skills, lang)}</strong>{" "}
                  {profile.skills || "Add your skills in My Profile to populate this resume."}
                </p>
                <p>
                  <strong className="text-zinc-950 dark:text-zinc-50">{t(UI_TEXT.pro.targetRoles, lang)}</strong>{" "}
                  {profile.preferredCategories?.join(", ") || "Internships, Entry-Level Roles, Research"}
                </p>
                <Link
                  href="/profile"
                  className="inline-block text-teal-700 dark:text-teal-400 font-bold hover:underline pt-1"
                >
                  {t(UI_TEXT.pro.editProfile, lang)}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-teal-50/60 border border-stone-200 dark:border-zinc-800 p-4 space-y-2.5">
              <p className="text-xs font-bold text-zinc-950 dark:text-zinc-50">
                {tf(UI_TEXT.pro.recommendedSkills, lang, { branch: profile.branch || "Your Branch" })}
              </p>
              <ul className="space-y-1.5 text-xs">
                {suggestedSkills.map((item) => (
                  <li key={item.skill} className="flex items-center justify-between">
                    <span className="text-slate-700 dark:text-zinc-300">{item.skill}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.hasIt
                          ? "bg-emerald-100 text-emerald-800 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.hasIt ? t(UI_TEXT.pro.onProfile, lang) : t(UI_TEXT.pro.addLearn, lang)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
