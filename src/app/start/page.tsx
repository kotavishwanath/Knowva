import type { Metadata } from "next";
import { Logo } from "@/components/site/Logo";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";

export const metadata: Metadata = { title: "Start your adventure" };

export default function StartPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-8">
      <Logo />
      <div>
        <h1 className="font-display text-4xl font-bold">Let&apos;s set up your adventure</h1>
        <p className="mt-2 text-ink-soft">
          Three quick taps. We never ask for real names, emails or photos of people.
        </p>
      </div>
      <OnboardingForm />
    </main>
  );
}
