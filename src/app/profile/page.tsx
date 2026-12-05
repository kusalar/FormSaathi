"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  ShieldCheck,
  CheckCircle2,
  Save,
  RotateCcw,
  Cloud,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  COURSE_OPTIONS,
  INCOME_OPTIONS,
  INSTITUTION_OPTIONS,
  STATE_OPTIONS,
  YEAR_OPTIONS,
} from "@/lib/scholarships";
import { StudentProfile } from "@/types";
import { t, UI_TEXT } from "@/lib/i18n";

const OPPORTUNITY_CATEGORIES = [
  "Scholarships",
  "Internships",
  "Jobs",
  "STEM",
  "Merit",
  "State",
  "Means",
  "First-Gen",
];
const WORK_MODES: Array<NonNullable<StudentProfile["preferredWorkMode"]>> = [
  "Remote",
  "Hybrid",
  "On-site",
  "Any",
];

export default function ProfilePage() {
  const {
    profile,
    updateProfile,
    resetProfile,
    profileCompleteness,
    showToast,
    logActivity,
    lang,
    user,
    cloudSyncStatus,
    cloudSyncError,
  } = useApp();
  const [form, setForm] = useState<StudentProfile>(profile);
  const [nameError, setNameError] = useState<string | null>(null);

  const toggleCategory = (cat: string) => {
    const current = form.preferredCategories || [];
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    setForm({ ...form, preferredCategories: next });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setNameError("Please enter your full name or nickname.");
      showToast("Name required", "Please enter a name before saving.", "warning");
      return;
    }
    setNameError(null);
    updateProfile(form);
    logActivity(
      {
        en: "Updated student education profile",
        hi: "छात्र शिक्षा प्रोफ़ाइल अपडेट की",
        bn: "শিক্ষার্থীর শিক্ষা প্রোফাইল আপডেট করা হয়েছে",
      },
      "/profile"
    );
    showToast(
      "Profile Saved",
      user
        ? "Saved locally and syncing to your cloud account."
        : "Your scholarship eligibility matches are now updated.",
      "success"
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#141413] border border-zinc-800 text-white p-6 sm:p-8 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl font-extrabold">
            {(form.name?.[0] || "G").toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <User className="w-5 h-5 text-teal-400" />
              {t(UI_TEXT.nav.profile, lang)}
            </h1>
            <p className="text-sm text-zinc-300 mt-0.5 flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5" />
              {user
                ? `Synced with ${user.email} (${
                    cloudSyncStatus === "saving"
                      ? "Saving..."
                      : cloudSyncStatus === "error"
                      ? "Sync Error"
                      : "Cloud Synced"
                  })`
                : "Local Demo Mode • Sign in to sync across devices"}
            </p>
          </div>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 text-center shrink-0">
          <p className="text-xs text-zinc-300">Profile Completeness</p>
          <p className="text-2xl font-extrabold text-emerald-300">
            {profileCompleteness}%
          </p>
        </div>
      </div>

      {cloudSyncError && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-4 py-3 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <p>Cloud sync warning: {cloudSyncError}</p>
        </div>
      )}

      {/* Privacy Guarantee */}
      <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-4 py-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <p>{t(UI_TEXT.privacyBanner, lang)}</p>
      </div>

      {/* Matching Guidance */}
      {(() => {
        const missingTips: string[] = [];
        if (!form.course) missingTips.push("Degree / Course");
        if (!form.branch) missingTips.push("Branch (for Internships & Jobs)");
        if (!form.year) missingTips.push("Academic Year");
        if (!form.graduationYear) missingTips.push("Graduation Year");
        if (!form.annualIncome) missingTips.push("Family Income (for Scholarships)");
        if (!form.skills) missingTips.push("Skills (for Internships & Jobs)");
        if (!form.preferredWorkMode) missingTips.push("Preferred Work Mode");
        if (missingTips.length === 0) return null;
        return (
          <div className="rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-stone-200 dark:border-zinc-800 px-4 py-3 text-xs text-zinc-950 dark:text-zinc-50">
            <span className="font-bold">Boost your match accuracy: </span>
            Add {missingTips.join(", ")} below so{" "}
            <Link href="/opportunities" className="font-bold underline text-teal-700 dark:text-teal-400">
              Opportunities For You
            </Link>{" "}
            can rank scholarships, internships, and jobs accurately.
          </div>
        );
      })()}

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="student-name"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="student-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                if (nameError) setNameError(null);
              }}
              placeholder="Enter your name"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 ${
                nameError
                  ? "border-rose-400 focus:ring-rose-400"
                  : "border-stone-200 dark:border-zinc-800 focus:ring-teal-600"
              }`}
            />
            {nameError && (
              <p className="text-xs text-rose-600 font-medium mt-1">{nameError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="student-college"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              College / University Name
            </label>
            <input
              id="student-college"
              type="text"
              value={form.collegeName || ""}
              onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
              placeholder="e.g. Jadavpur University"
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="student-course"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Degree / Course
            </label>
            <select
              id="student-course"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 bg-white dark:bg-[#131316] focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Select course...</option>
              {COURSE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-branch"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Branch / Specialization
            </label>
            <input
              id="student-branch"
              type="text"
              list="engineering-branch-options"
              value={form.branch || ""}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              placeholder="e.g. Computer Science, Mechanical, Civil, ECE"
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <datalist id="engineering-branch-options">
              <option value="CSE" />
              <option value="ECE" />
              <option value="Mechanical" />
              <option value="Civil" />
              <option value="Electrical" />
              <option value="IT" />
              <option value="Chemical" />
              <option value="Aerospace" />
              <option value="Metallurgy" />
              <option value="Biotechnology" />
            </datalist>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {[
                "CSE",
                "ECE",
                "Mechanical",
                "Civil",
                "Electrical",
                "Chemical",
                "Aerospace",
                "Metallurgy",
                "Biotech",
                "IT",
              ].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setForm({ ...form, branch: b })}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border cursor-pointer transition ${
                    (form.branch || "").toLowerCase() === b.toLowerCase()
                      ? "bg-zinc-900 dark:bg-teal-600 text-white border-zinc-900"
                      : "bg-stone-50 dark:bg-zinc-900 text-teal-800 dark:text-teal-300 border-stone-200 dark:border-zinc-800 hover:bg-stone-100"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="student-year"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Current Academic Year
            </label>
            <select
              id="student-year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 bg-white dark:bg-[#131316] focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Select year...</option>
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-grad"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Expected Graduation Year
            </label>
            <input
              id="student-grad"
              type="text"
              value={form.graduationYear || ""}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              placeholder="e.g. 2027"
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label
              htmlFor="student-inst"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Institution Type
            </label>
            <select
              id="student-inst"
              value={form.institutionType}
              onChange={(e) =>
                setForm({
                  ...form,
                  institutionType: e.target.value as StudentProfile["institutionType"],
                })
              }
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 bg-white dark:bg-[#131316] focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Select institution type...</option>
              {INSTITUTION_OPTIONS.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-income"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Approximate Annual Family Income
            </label>
            <select
              id="student-income"
              value={form.annualIncome}
              onChange={(e) => setForm({ ...form, annualIncome: e.target.value })}
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 bg-white dark:bg-[#131316] focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Select income range...</option>
              {INCOME_OPTIONS.map((inc) => (
                <option key={inc.value} value={inc.value}>
                  {inc.value}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-state"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Home State / Location
            </label>
            <select
              id="student-state"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 bg-white dark:bg-[#131316] focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Select state...</option>
              {STATE_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="student-workmode"
              className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
            >
              Preferred Work / Learning Mode
            </label>
            <select
              id="student-workmode"
              value={form.preferredWorkMode || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  preferredWorkMode: e.target.value as StudentProfile["preferredWorkMode"],
                })
              }
              className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 bg-white dark:bg-[#131316] focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Select mode...</option>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="student-skills"
            className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1.5"
          >
            Skills &amp; Career Interests
          </label>
          <input
            id="student-skills"
            type="text"
            value={form.skills || ""}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            placeholder="e.g. Python, Web Development, Data Science, Teaching"
            className="w-full rounded-xl border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <span className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-2">
            Preferred Opportunity Categories
          </span>
          <div className="flex flex-wrap gap-2">
            {OPPORTUNITY_CATEGORIES.map((cat) => {
              const selected = (form.preferredCategories || []).includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    selected
                      ? "bg-teal-700 text-white shadow-xs"
                      : "bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 hover:bg-stone-100"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <label
          htmlFor="student-first-gen"
          className="flex items-center gap-3 p-4 rounded-2xl bg-stone-50 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 cursor-pointer"
        >
          <input
            id="student-first-gen"
            type="checkbox"
            checked={form.firstGen}
            onChange={(e) => setForm({ ...form, firstGen: e.target.checked })}
            className="w-4 h-4 rounded text-teal-700 dark:text-teal-400 focus:ring-teal-600"
          />
          <span className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
            I am a first-generation college learner in my family
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {user
              ? "Saved to your encrypted Supabase account"
              : "Stored locally in your browser only"}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetProfile();
                setForm({
                  name: "GUEST",
                  collegeName: "",
                  course: "",
                  branch: "",
                  year: "",
                  graduationYear: "",
                  institutionType: "",
                  annualIncome: "",
                  state: "",
                  category: "",
                  firstGen: true,
                  skills: "",
                  preferredCategories: [],
                  preferredWorkMode: "",
                });
                setNameError(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 text-slate-700 dark:text-zinc-300 font-semibold text-sm transition"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="submit"
              disabled={cloudSyncStatus === "saving"}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-zinc-950/10 transition focus:outline-none focus:ring-4 focus:ring-teal-500"
            >
              <Save className="w-4 h-4" />
              {cloudSyncStatus === "saving" ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
