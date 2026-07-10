"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Heart, Bookmark, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  isLocalFavorite,
  isLocalWatchLater,
  toggleLocalFavorite,
  toggleLocalWatchLater,
} from "@/lib/local-storage";

interface FavoriteButtonProps {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
}

export function FavoriteButton({ tmdbId, mediaType, title, posterPath, backdropPath }: FavoriteButtonProps) {
  const { data: session, status } = useSession();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (session?.user?.id) {
      fetch(`/api/favorites/check?tmdbId=${tmdbId}&mediaType=${mediaType}`)
        .then((res) => res.json())
        .then((data) => setIsFavorite(data.isFavorite))
        .catch(() => {});
    } else {
      setIsFavorite(isLocalFavorite(tmdbId, mediaType));
    }
  }, [session, status, tmdbId, mediaType]);

  const toggle = async () => {
    setLoading(true);
    try {
      if (session?.user?.id) {
        if (isFavorite) {
          await fetch("/api/favorites", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tmdbId, mediaType }),
          });
          setIsFavorite(false);
          toast.success("Removed from favorites");
        } else {
          await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tmdbId, mediaType, title, posterPath, backdropPath }),
          });
          setIsFavorite(true);
          toast.success("Added to favorites");
        }
      } else {
        const added = toggleLocalFavorite({ tmdbId, mediaType, title, posterPath, backdropPath });
        setIsFavorite(added);
        toast.success(added ? "Added to favorites" : "Removed from favorites");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={isFavorite ? "default" : "glass"}
      size="icon"
      onClick={toggle}
      disabled={loading}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      {isFavorite ? <Check className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
    </Button>
  );
}

export function WatchLaterButton({ tmdbId, mediaType, title, posterPath }: FavoriteButtonProps) {
  const { data: session, status } = useSession();
  const [inList, setInList] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (session?.user?.id) {
      fetch(`/api/watch-later/check?tmdbId=${tmdbId}&mediaType=${mediaType}`)
        .then((res) => res.json())
        .then((data) => setInList(data.inList))
        .catch(() => {});
    } else {
      setInList(isLocalWatchLater(tmdbId, mediaType));
    }
  }, [session, status, tmdbId, mediaType]);

  const toggle = async () => {
    setLoading(true);
    try {
      if (session?.user?.id) {
        if (inList) {
          await fetch("/api/watch-later", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tmdbId, mediaType }),
          });
          setInList(false);
          toast.success("Removed from watch later");
        } else {
          await fetch("/api/watch-later", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tmdbId, mediaType, title, posterPath }),
          });
          setInList(true);
          toast.success("Added to watch later");
        }
      } else {
        const added = toggleLocalWatchLater({ tmdbId, mediaType, title, posterPath });
        setInList(added);
        toast.success(added ? "Added to watch later" : "Removed from watch later");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={inList ? "default" : "glass"}
      size="icon"
      onClick={toggle}
      disabled={loading}
      aria-label={inList ? "Remove from watch later" : "Add to watch later"}
    >
      {inList ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
    </Button>
  );
}
