"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Layers } from "lucide-react";
import type { UniverseCardData } from "@/lib/universes";

export function UniversesGrid({ cards }: { cards: UniverseCardData[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return cards;
    return cards.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [cards, query]);

  return (
    <>
      <div className="relative max-w-md mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search universes..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm placeholder:text-muted-foreground"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg">No universes found matching &quot;{query}&quot;</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filtered.map((card) => (
            <UniverseCard key={card.id} card={card} />
          ))}
        </div>
      )}
    </>
  );
}

function UniverseCard({ card }: { card: UniverseCardData }) {
  const backdrop = card.backdropPath
    ? `https://image.tmdb.org/t/p/w780${card.backdropPath}`
    : card.posterPath
    ? `https://image.tmdb.org/t/p/w500${card.posterPath}`
    : null;

  return (
    <Link
      href={`/universes/${card.id}`}
      className="group relative aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/10 hover:border-white/25 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:shadow-black/60"
    >
      {backdrop ? (
        <img
          src={backdrop}
          alt={card.name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
          <Layers className="h-10 w-10 text-primary/50" />
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-3">
        <h3 className="font-bold text-white text-sm leading-tight line-clamp-1 group-hover:text-primary transition-colors">
          {card.name}
        </h3>
        <p className="text-[11px] text-white/60 mt-0.5">
          {card.itemCount} title{card.itemCount !== 1 ? "s" : ""}
        </p>
      </div>
    </Link>
  );
}
