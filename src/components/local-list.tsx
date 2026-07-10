"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { MediaCard } from "@/components/media-card";
import { getLocalFavorites, getLocalWatchLater, getLocalHistory } from "@/lib/local-storage";
import type { LocalItem } from "@/lib/local-storage";
import { Bookmark, Heart, Clock } from "lucide-react";

interface LocalListProps {
  type: "favorites" | "watch-later" | "history";
}

export function LocalList({ type }: LocalListProps) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<LocalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (session?.user?.id) return;
    if (type === "favorites") {
      setItems(getLocalFavorites());
    } else if (type === "watch-later") {
      setItems(getLocalWatchLater());
    } else {
      setItems(getLocalHistory());
    }
    setLoading(false);
  }, [status, session, type]);

  if (status === "loading" || loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <div className="h-10 w-48 skeleton rounded-lg mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const titles: Record<string, string> = {
    favorites: "Favorites",
    "watch-later": "Watch Later",
    history: "Watch History",
  };
  const emptyText: Record<string, string> = {
    favorites: "No favorites yet",
    "watch-later": "Nothing in watch later",
    history: "No watch history yet",
  };
  const emptySub: Record<string, string> = {
    favorites: "Browse and add movies or TV shows to your favorites",
    "watch-later": "Save content to watch later",
    history: "Start watching to see your history here",
  };
  const icons: Record<string, typeof Heart> = {
    favorites: Heart,
    "watch-later": Bookmark,
    history: Clock,
  };
  const Icon = icons[type];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Icon className="h-7 w-7 text-primary" />
        <h1 className="text-3xl font-black tracking-tight">{titles[type]}</h1>
        {!session?.user?.id && (
          <span className="text-xs text-muted-foreground ml-auto bg-white/5 px-3 py-1 rounded-full">
            Saved locally on this device
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">{emptyText[type]}</p>
          <p className="text-muted-foreground text-sm mt-2">{emptySub[type]}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {items.map((item) => (
            <MediaCard
              key={`${item.tmdbId}-${item.mediaType}`}
              id={item.tmdbId}
              mediaType={item.mediaType}
              title={item.title}
              posterPath={item.posterPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}
