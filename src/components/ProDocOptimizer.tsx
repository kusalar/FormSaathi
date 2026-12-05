"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Crown,
  Download,
  FileCheck,
  Lock,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { t, tf, UI_TEXT } from "@/lib/i18n";
import { SelectMenu } from "@/components/ui/Primitives";

interface PortalPreset {
  id: string;
  label: string;
  maxKb: number;
  maxWidth: number;
  accepts: "image" | "any";
}

const PORTAL_PRESETS: PortalPreset[] = [
  {
    id: "passport-photo",
    label: "Passport Photo (20–50 KB)",
    maxKb: 50,
    maxWidth: 420,
    accepts: "image",
  },
  {
    id: "signature",
    label: "Signature Scan (10–20 KB)",
    maxKb: 20,
    maxWidth: 320,
    accepts: "image",
  },
  {
    id: "nsp-doc",
    label: "NSP Portal Scan (≤ 200 KB)",
    maxKb: 200,
    maxWidth: 1200,
    accepts: "any",
  },
  {
    id: "svmcm-doc",
    label: "SVMCM Portal Scan (≤ 400 KB)",
    maxKb: 400,
    maxWidth: 1400,
    accepts: "any",
  },
];

export function ProDocOptimizer() {
  const { lang, isPro, showToast } = useApp();
  const [presetId, setPresetId] = useState<string>(PORTAL_PRESETS[0].id);
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    sizeKb: number;
    type: string;
    width?: number;
    height?: number;
    file: File;
  } | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedUrl, setOptimizedUrl] = useState<string | null>(null);
  const [optimizedKb, setOptimizedKb] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (optimizedUrl) {
        URL.revokeObjectURL(optimizedUrl);
      }
    };
  }, [optimizedUrl]);

  const preset =
    PORTAL_PRESETS.find((p) => p.id === presetId) || PORTAL_PRESETS[0];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOptimizedUrl(null);
    setOptimizedKb(null);

    const sizeKb = Math.round((file.size / 1024) * 10) / 10;

    if (file.type.startsWith("image/")) {
      const img = new window.Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        setFileInfo({
          name: file.name,
          sizeKb,
          type: file.type,
          width: img.naturalWidth,
          height: img.naturalHeight,
          file,
        });
        URL.revokeObjectURL(objUrl);
      };
      img.onerror = () => {
        setFileInfo({ name: file.name, sizeKb, type: file.type, file });
        URL.revokeObjectURL(objUrl);
      };
      img.src = objUrl;
    } else {
      setFileInfo({ name: file.name, sizeKb, type: file.type, file });
    }
  };

  const handleOptimizeImage = async () => {
    if (!isPro || !fileInfo || !fileInfo.file.type.startsWith("image/")) return;

    setOptimizing(true);
    try {
      const img = new window.Image();
      const objUrl = URL.createObjectURL(fileInfo.file);

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Could not read image"));
        img.src = objUrl;
      });

      const scale = Math.min(1, preset.maxWidth / img.naturalWidth);
      const targetW = Math.max(100, Math.round(img.naturalWidth * scale));
      const targetH = Math.max(100, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(objUrl);

      let quality = 0.88;
      let blob: Blob | null = null;
      while (quality >= 0.3) {
        blob = await new Promise<Blob | null>((res) =>
          canvas.toBlob((b) => res(b), "image/jpeg", quality)
        );
        if (blob && blob.size / 1024 <= preset.maxKb) break;
        quality -= 0.1;
      }

      if (!blob) throw new Error("Compression failed");

      const outUrl = URL.createObjectURL(blob);
      const outKb = Math.round((blob.size / 1024) * 10) / 10;
      setOptimizedUrl(outUrl);
      setOptimizedKb(outKb);
      showToast("Optimized locally", `Reduced to ${outKb} KB`, "success");
    } catch {
      showToast("Optimization failed", "Please try a JPG or PNG image.", "warning");
    } finally {
      setOptimizing(false);
    }
  };

  const isWithinLimit = fileInfo ? fileInfo.sizeKb <= preset.maxKb : null;

  return (
    <section className="rounded-2xl bg-white dark:bg-[#131316] border border-stone-200 dark:border-zinc-800 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 mb-1">
            <Crown className="w-3 h-3" />
            {t(UI_TEXT.documents.optimizer.badge, lang)}
          </div>
          <h2 className="text-lg font-extrabold text-zinc-950 dark:text-zinc-50 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            {t(UI_TEXT.documents.optimizer.title, lang)}
          </h2>
          <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
            {t(UI_TEXT.documents.optimizer.desc, lang)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="doc-optimizer-preset"
            className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
          >
            {t(UI_TEXT.documents.optimizer.selectPreset, lang)}
          </label>
          <SelectMenu
            id="doc-optimizer-preset"
            fullWidth
            size="md"
            ariaLabel={t(UI_TEXT.documents.optimizer.selectPreset, lang)}
            value={presetId}
            onChange={(next) => {
              setPresetId(next);
              setOptimizedUrl(null);
            }}
            options={PORTAL_PRESETS.map((p) => ({
              value: p.id,
              label: p.label,
            }))}
          />
        </div>

        <div>
          <label
            htmlFor="doc-optimizer-file"
            className="block text-xs font-bold text-zinc-950 dark:text-zinc-50 mb-1"
          >
            {t(UI_TEXT.documents.optimizer.checkLocalFile, lang)}
          </label>
          <label
            htmlFor="doc-optimizer-file"
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-stone-300 dark:border-zinc-700 bg-[#faf9f6] dark:bg-zinc-900/70 hover:bg-stone-100 dark:hover:bg-zinc-800 px-3 py-2 text-xs font-semibold text-teal-800 dark:text-teal-300 cursor-pointer focus-within:ring-2 focus-within:ring-teal-600"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="truncate">{fileInfo ? fileInfo.name : t(UI_TEXT.documents.optimizer.chooseFile, lang)}</span>
            <input
              id="doc-optimizer-file"
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileSelect}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {fileInfo && (
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            isWithinLimit
              ? "bg-emerald-50/70 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
              : "bg-amber-50/80 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-100"
          }`}
        >
          <div className="space-y-0.5">
            <p className="font-bold flex items-center gap-1.5">
              {isWithinLimit ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {tf(UI_TEXT.documents.optimizer.passesLimit, lang, { preset: preset.label, kb: fileInfo.sizeKb })}
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  {tf(UI_TEXT.documents.optimizer.tooLarge, lang, { kb: fileInfo.sizeKb, maxKb: preset.maxKb })}
                </>
              )}
            </p>
            {fileInfo.width && fileInfo.height && (
              <p className="text-[11px] opacity-80">
                {tf(UI_TEXT.documents.optimizer.dimensions, lang, { w: fileInfo.width, h: fileInfo.height })}
              </p>
            )}
          </div>

          {fileInfo.file.type.startsWith("image/") ? (
            isPro ? (
              <button
                type="button"
                disabled={optimizing}
                onClick={() => void handleOptimizeImage()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-teal-600 hover:bg-teal-800 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs cursor-pointer shrink-0 transition"
              >
                <FileCheck className="w-3.5 h-3.5" />
                {optimizing
                  ? t(UI_TEXT.documents.optimizer.optimizing, lang)
                  : tf(UI_TEXT.documents.optimizer.autoCompress, lang, { maxKb: preset.maxKb })}
              </button>
            ) : (
              <Link
                href="/pro"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shrink-0"
              >
                <Lock className="w-3.5 h-3.5" />
                {t(UI_TEXT.documents.optimizer.unlockPro, lang)}
              </Link>
            )
          ) : (
            <p className="text-[11px] font-medium text-stone-700 dark:text-zinc-300 max-w-xs">
              {preset.accepts === "image"
                ? "This portal slot requires an image scan (JPG/PNG). Export your PDF page as JPG to auto-compress locally."
                : isWithinLimit
                ? "PDF size already satisfies this portal limit."
                : "Re-export your PDF at 100–150 DPI or upload a JPG/PNG page scan for one-click local compression."}
            </p>
          )}
        </div>
      )}

      {optimizedUrl && optimizedKb !== null && (
        <div className="rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-stone-200 dark:border-zinc-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-zinc-950 dark:text-zinc-50">
              {tf(UI_TEXT.documents.optimizer.optimizedReady, lang, { kb: optimizedKb })}
            </p>
            <p className="text-teal-700 dark:text-teal-400 text-[11px]">
              {t(UI_TEXT.documents.optimizer.processedLocally, lang)}
            </p>
          </div>
          <a
            href={optimizedUrl}
            download={`optimized-${fileInfo?.name.replace(/\.[^.]+$/, "") || "doc"}.jpg`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {t(UI_TEXT.documents.optimizer.downloadJpg, lang)}
          </a>
        </div>
      )}
    </section>
  );
}
