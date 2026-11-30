"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { analyzeSnap } from "@/app/actions/snap";
import type { SnapBreakdown } from "@/db/schema";
import { useMastery } from "@/components/play/MasteryProvider";

const PRESETS = [
  { id: "toaster", label: "Toaster", emoji: "🍞" },
  { id: "leaf", label: "Leaf", emoji: "🍃" },
  { id: "bicycle-gear", label: "Bike gears", emoji: "🚲" },
  { id: "frosty-window", label: "Frosty window", emoji: "❄️" },
  { id: "kettle", label: "Kettle", emoji: "🫖" },
  { id: "fridge-magnet", label: "Fridge magnet", emoji: "🧲" },
];

/** Downscale to ≤1024 px JPEG in the browser: smaller uploads, and EXIF (incl. GPS) is stripped. */
async function prepare(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/jpeg", 0.85),
  );
}

export function SnapAsk() {
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<SnapBreakdown | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const { notify } = useMastery();

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function run(fd: FormData) {
    setError(null);
    setResult(null);
    start(async () => {
      const res = await analyzeSnap(fd);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResult(res.breakdown);
      notify(`Scanned: ${res.breakdown.object}`, "Science found hiding in everyday life!", 10);
    });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const blob = await prepare(file);
      setPreview(URL.createObjectURL(blob));
      const fd = new FormData();
      fd.set("photo", new File([blob], "snap.jpg", { type: "image/jpeg" }));
      run(fd);
    } catch {
      setError("That photo couldn't be opened. Try a JPG or PNG.");
    }
  }

  function preset(id: string) {
    setPreview(null);
    const fd = new FormData();
    fd.set("preset", id);
    run(fd);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <div className="space-y-4">
        <div className="card flex flex-col items-center gap-4 p-6 text-center">
          {preview ? (
            <Image src={preview} alt="Your snap" width={320} height={240} unoptimized className="max-h-60 w-auto rounded-2xl object-contain" />
          ) : (
            <span className="text-7xl" aria-hidden>📷</span>
          )}
          <input ref={input} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
          <button type="button" onClick={() => input.current?.click()} disabled={pending} className="btn btn-sun w-full">
            {pending ? "Scanning…" : "Snap or upload a photo"}
          </button>
          <p className="text-xs text-ink-soft">Photos are shrunk and location data removed before upload.</p>
        </div>
        <div className="card p-5">
          <p className="label mb-3">…or pick something from around the house</p>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" disabled={pending} onClick={() => preset(p.id)} className="flex flex-col items-center gap-1 rounded-2xl bg-cream p-3 transition hover:bg-sun/40">
                <span className="text-3xl" aria-hidden>{p.emoji}</span>
                <span className="text-xs font-bold">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {error && <p role="alert" className="card border-berry p-5 font-semibold text-berry">{error}</p>}
        {pending && <div className="card grid h-80 place-items-center p-6 font-display text-2xl animate-pulse">🔍 Nova is scanning…</div>}
        {result && !pending && (
          <div className="animate-pop space-y-4">
            <div className="card flex items-center gap-4 p-5">
              <span className="text-6xl" aria-hidden>{result.emoji}</span>
              <h2 className="font-display text-3xl font-bold">{result.object}</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Lens emoji="🔢" title="Maths" text={result.maths} tint="bg-sun/20" />
              <Lens emoji="🧲" title="Physics" text={result.physics} tint="bg-sky/15" />
              <Lens emoji="⚗️" title="Chemistry" text={result.chemistry} tint="bg-grape/15" />
            </div>
            <div className="card bg-leaf/10 p-5">
              <p className="label">🧪 Try this at home</p>
              <p className="mt-1">{result.tryThis}</p>
            </div>
          </div>
        )}
        {!result && !pending && !error && (
          <div className="card grid h-80 place-items-center p-6 text-center text-ink-soft">
            <p>Your science breakdown appears here ✨</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Lens({ emoji, title, text, tint }: { emoji: string; title: string; text: string; tint: string }) {
  return (
    <article className={`card p-5 ${tint}`}>
      <p className="font-display text-xl font-semibold">{emoji} {title}</p>
      <p className="mt-2 text-sm">{text}</p>
    </article>
  );
}
