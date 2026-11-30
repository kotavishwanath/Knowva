import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2" aria-label="Knowva home">
      <span className="relative grid size-10 place-items-center rounded-2xl bg-ink text-xl text-white shadow-[0_3px_0_0_rgb(0_0_0/0.3)] transition group-hover:rotate-6">
        <span aria-hidden>✦</span>
        <span className="absolute -right-1 -top-1 size-3 rounded-full bg-sun" />
      </span>
      <span className="font-display text-2xl font-bold tracking-tight">Knowva</span>
    </Link>
  );
}
