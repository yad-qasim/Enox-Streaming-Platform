"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Heart, Bookmark, Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface FavoriteButtonProps {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
}

export function FavoriteButton({ tmdbId, mediaType, title, posterPath, backdropPath }: FavoriteButtonProps) {
  const { data: session } = useSession();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetch(`/api/favorites/check?tmdbId=${tmdbId}&mediaType=${mediaType}`)
      .then((res) => res.json())
      .then((data) => setIsFavorite(data.isFavorite))
      .catch(() => {});
  }, [session, tmdbId, mediaType]);

  const toggle = async () => {
    if (!session?.user?.id) {
      toast.error("Please sign in to use favorites");
      return;
    }
    setLoading(true);
    try {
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
  const { data: session } = useSession();
  const [inList, setInList] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetch(`/api/watch-later/check?tmdbId=${tmdbId}&mediaType=${mediaType}`)
      .then((res) => res.json())
      .then((data) => setInList(data.inList))
      .catch(() => {});
  }, [session, tmdbId, mediaType]);

  const toggle = async () => {
    if (!session?.user?.id) {
      toast.error("Please sign in to use watch later");
      return;
    }
    setLoading(true);
    try {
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
