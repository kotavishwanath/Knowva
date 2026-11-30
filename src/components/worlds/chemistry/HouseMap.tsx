"use client";

import { useState } from "react";
import { ROOMS, ROOM_ORDER, mysteryClues, recipesInRoom, type Room } from "@/lib/chemistry/house";
import { getRecipeById, type Recipe } from "@/lib/chemistry/recipes";

function MysteryCard({ mystery, onSkip }: { mystery: Recipe | null; onSkip: () => void }) {
  const [cluesShown, setCluesShown] = useState(1);
  const clues = mystery ? mysteryClues(mystery) : [];
  return (
    <div className="card space-y-2 border-grape/40 bg-grape/5 p-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-semibold">🕵️ Mystery compound</p>
        {mystery && (
          <button type="button" onClick={onSkip} className="text-xs font-semibold underline">
            Try another
          </button>
        )}
      </div>
      {mystery ? (
        <>
          <ol className="space-y-1 text-sm">
            {clues.slice(0, cluesShown).map((c) => (
              <li key={c} className="animate-pop rounded-xl bg-paper px-3 py-1.5">{c}</li>
            ))}
          </ol>
          {cluesShown < clues.length && (
            <button type="button" onClick={() => setCluesShown((n) => n + 1)} className="text-sm font-bold text-grape-ink underline">
              Need another clue? ({clues.length - cluesShown} left)
            </button>
          )}
          <p className="text-xs text-ink-soft">Craft it in the dome to solve the case. Fewer clues = more glory!</p>
        </>
      ) : (
        <p className="text-sm">🏆 You&apos;ve discovered every compound in the house. Legendary chemist!</p>
      )}
    </div>
  );
}

/**
 * “My House”: every compound you craft lights up where it lives — plus a mystery
 * compound to hunt down with progressive clues.
 */
export function HouseMap({ discovered, mystery, onSkip }: { discovered: ReadonlySet<string>; mystery: Recipe | null; onSkip: () => void }) {
  const [open, setOpen] = useState<Recipe | null>(null);
  const total = ROOM_ORDER.reduce((a, r) => a + recipesInRoom(r).length, 0);
  const found = [...discovered].filter((id) => getRecipeById(id)).length;

  return (
    <div className="space-y-4">
      <MysteryCard key={mystery?.id ?? "done"} mystery={mystery} onSkip={onSkip} />

      {/* The house */}
      <div className="card overflow-hidden p-0">
        <div className="flex items-center justify-between px-4 pt-3">
          <p className="label">🏠 My House · {found}/{total} found</p>
        </div>
        <div className="relative mx-4 mt-2">
          <div className="mx-auto h-10 w-full bg-tangerine/70" style={{ clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} aria-hidden />
        </div>
        <div className="mx-4 grid grid-cols-2 gap-1.5 rounded-b-xl border-x-4 border-b-4 border-tangerine/70 bg-tangerine/10 p-1.5">
          {(["kitchen", "bathroom", "living", "garage"] as Room[]).map((r) => (
            <RoomBox key={r} room={r} discovered={discovered} onOpen={setOpen} mysteryId={mystery?.id} />
          ))}
        </div>
        <div className="grid gap-1.5 p-4 pt-2 sm:grid-cols-3">
          {(["garden", "body", "beyond"] as Room[]).map((r) => (
            <RoomBox key={r} room={r} discovered={discovered} onOpen={setOpen} mysteryId={mystery?.id} />
          ))}
        </div>
      </div>

      {open && (
        <div className="card animate-pop space-y-1 p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-lg font-semibold">{open.emoji} {open.name} <span className="font-mono text-base">{open.formula}</span></p>
            <button type="button" onClick={() => setOpen(null)} className="text-sm underline">Close</button>
          </div>
          <p className="text-sm">{open.where}</p>
          <p className="text-xs text-ink-soft">{open.fact}</p>
        </div>
      )}
    </div>
  );
}

function RoomBox({ room, discovered, onOpen, mysteryId }: { room: Room; discovered: ReadonlySet<string>; onOpen: (r: Recipe) => void; mysteryId?: string }) {
  const info = ROOMS[room];
  const items = recipesInRoom(room);
  const got = items.filter((r) => discovered.has(r.id)).length;
  return (
    <div className="rounded-xl p-2" style={{ background: info.tint }}>
      <p className="flex items-center justify-between text-xs font-bold">
        <span>{info.emoji} {info.label}</span>
        <span className="text-ink-soft">{got}/{items.length}</span>
      </p>
      <div className="mt-1 flex flex-wrap gap-1">
        {items.map((r) =>
          discovered.has(r.id) ? (
            <button key={r.id} type="button" onClick={() => onOpen(r)} title={`${r.name} (${r.formula})`} className="grid size-7 place-items-center rounded-lg bg-paper text-base shadow transition hover:scale-110">
              {r.emoji}
            </button>
          ) : (
            <span key={r.id} title="Not discovered yet" className={`grid size-7 place-items-center rounded-lg text-xs font-bold ${r.id === mysteryId ? "animate-pulse bg-grape/30 text-grape-ink" : "bg-ink/5 text-ink-soft"}`}>
              ?
            </span>
          ),
        )}
      </div>
    </div>
  );
}
