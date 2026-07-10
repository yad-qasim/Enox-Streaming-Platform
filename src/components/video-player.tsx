"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Maximize,
  Minimize,
  ChevronLeft,
  ChevronRight,
  Play,
  ShieldCheck,
  Server,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { addLocalHistory } from "@/lib/local-storage";
import type { MediaType } from "@/lib/tmdb";

interface PlayerSource {
  name: string;
  url: string;
  quality: string;
}

interface VideoPlayerProps {
  mediaType: MediaType;
  tmdbId: number;
  title: string;
  season?: number;
  episode?: number;
  hasPrev?: boolean;
  hasNext?: boolean;
  prevHref?: string;
  nextHref?: string;
  sources: PlayerSource[];
  subtitleLanguage: string;
  posterUrl?: string;
}

export function VideoPlayer({
  tmdbId,
  mediaType,
  title,
  season,
  episode,
  hasPrev,
  hasNext,
  prevHref,
  nextHref,
  sources,
  posterUrl,
}: VideoPlayerProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const containerRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const currentSource = sources[currentSourceIndex];

  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (!isPlaying) return;
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }, [isPlaying]);

  const handleMouseLeave = useCallback(() => {
    setShowControls(false);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
  }, []);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
    if (session?.user?.id) {
      fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tmdbId, mediaType, title, posterPath: posterUrl ?? null, season, episode }),
      }).catch(() => {});
    } else {
      addLocalHistory({ tmdbId, mediaType, title, posterPath: posterUrl ?? null });
    }
  }, [session, tmdbId, mediaType, title, posterUrl, season, episode]);

  const handleSourceChange = useCallback((index: number) => {
    setCurrentSourceIndex(index);
    setIsPlaying(false);
  }, []);

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="relative w-full bg-black rounded-2xl overflow-hidden aspect-video"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <iframe
          key={currentSourceIndex}
          src={isPlaying ? currentSource.url : undefined}
          title={title}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full z-0"
          frameBorder="0"
          referrerPolicy="no-referrer"
        />

        {!isPlaying && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center cursor-pointer bg-black"
            onClick={handlePlay}
          >
            {posterUrl && (
              <Image
                src={posterUrl}
                alt={title}
                fill
                className="object-cover opacity-50"
                sizes="100%"
                priority
              />
            )}
            <div className="relative z-10 flex flex-col items-center gap-4">
              <div className="bg-primary/90 hover:bg-primary rounded-full p-6 transition-all hover:scale-110 shadow-2xl">
                <Play className="h-12 w-12 text-white fill-white ml-1" />
              </div>
              <p className="text-white text-lg font-medium drop-shadow-lg">Click to Play</p>
              <p className="text-white/60 text-sm drop-shadow-lg">
                Server: {currentSource.name}
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/10 backdrop-blur-sm px-3 py-2 max-w-xs">
                <ShieldCheck className="h-4 w-4 text-green-400 shrink-0" />
                <p className="text-white/70 text-xs leading-tight">
                  Tip: Install{" "}
                  <a
                    href="https://ublockorigin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-400 hover:text-green-300 underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    uBlock Origin
                  </a>{" "}
                  for ad-free playback
                </p>
              </div>
            </div>
          </div>
        )}

        {isPlaying && showControls && (
          <>
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-3 flex items-center justify-between pointer-events-none z-10">
              <div className="flex items-center gap-3 min-w-0">
                <h3 className="text-sm font-medium text-white line-clamp-1">{title}</h3>
                {season && episode && (
                  <span className="text-xs text-white/60 shrink-0">S{season}E{episode}</span>
                )}
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex items-center justify-between pointer-events-none z-10">
              <div className="flex items-center gap-1 pointer-events-auto">
                {hasPrev && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-white hover:bg-white/10"
                    onClick={() => prevHref && router.push(prevHref)}
                    aria-label="Previous episode"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                )}
                {hasNext && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-white hover:bg-white/10"
                    onClick={() => nextHref && router.push(nextHref)}
                    aria-label="Next episode"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-1 pointer-events-auto">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-white hover:bg-white/10"
                  onClick={toggleFullscreen}
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                >
                  {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="rounded-2xl border border-white/5 bg-card/50 backdrop-blur-sm p-4 space-y-3">
        <div className="flex items-start gap-3 rounded-xl bg-amber-500/5 border border-amber-500/15 px-3 py-2.5">
          <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground space-y-1">
            <p>
              For ad-free playback, install{" "}
              <a
                href="https://ublockorigin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-amber-500 hover:text-amber-400 underline underline-offset-2"
              >
                uBlock Origin
              </a>{" "}
              (Chrome) or{" "}
              <a
                href="https://apps.apple.com/app/adblock-pro/id1018301773"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-amber-500 hover:text-amber-400 underline underline-offset-2"
              >
                AdBlock Pro
              </a>{" "}
              (iOS Safari, free). If a server doesn&apos;t load, try another one below.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Servers</h3>
          <span className="text-xs text-muted-foreground ml-auto">
            {sources.length} available
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {sources.map((source, i) => (
            <button
              key={i}
              onClick={() => handleSourceChange(i)}
              className={cn(
                "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border",
                i === currentSourceIndex
                  ? "bg-primary/15 border-primary/40 text-primary shadow-sm shadow-primary/20"
                  : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground hover:border-white/10"
              )}
            >
              <span className="truncate">{source.name}</span>
              {i === currentSourceIndex && (
                <Check className="h-3.5 w-3.5 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
