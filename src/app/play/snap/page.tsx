import type { Metadata } from "next";
import { SnapAsk } from "@/components/retention/SnapAsk";
import { getNovaModels } from "@/lib/ai";

export const metadata: Metadata = { title: "Snap & Ask" };

export default function SnapPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-4xl font-bold">📸 Snap &amp; Ask</h1>
        <p className="text-ink-soft">
          Photograph something at home — a toaster, a leaf, a bike gear, frost on a window — and ask Nova anything about it. Nova works
          out what it is, how it works and the maths, physics and chemistry hiding inside. Snap <strong>objects</strong>, not people.
        </p>
      </header>
      <SnapAsk aiReady={getNovaModels().length > 0} />
    </div>
  );
}
