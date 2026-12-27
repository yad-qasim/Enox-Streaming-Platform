"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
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
  SkipForward,
  Home,
  X,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { addLocalHistory, addLocalContinueWatching } from "@/lib/local-storage";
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
  episodeRuntime?: number;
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
  episodeRuntime,
}: VideoPlayerProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [showUpNext, setShowUpNext] = useState(false);
  const [upNextDismissed, setUpNextDismissed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const upNextShownRef = useRef(false);
  const runtimeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasPostMessageRef = useRef(false);

  const currentSource = sources[currentSourceIndex];
  const currentSourceOrigin = useMemo(() => {
    if (!currentSource?.url) return null;
    try {
      const url = new URL(currentSource.url);
      return url.protocol === "https:" ? url.origin : null;
    } catch {
      return null;
    }
  }, [currentSource]);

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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying) return;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      switch (e.key.toLowerCase()) {
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "escape":
          if (fullscreen) document.exitFullscreen?.();
          break;
        case "arrowright":
          if (nextHref) { e.preventDefault(); router.push(nextHref); }
          break;
        case "arrowleft":
          if (prevHref) { e.preventDefault(); router.push(prevHref); }
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, fullscreen, nextHref, prevHref, router, toggleFullscreen]);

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
    setCurrentTime(0);
    setDuration(0);
    upNextShownRef.current = false;
    hasPostMessageRef.current = false;
    if (session?.user?.id) {
      fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tmdbId, mediaType, title, posterPath: posterUrl ?? null, season, episode }),
      }).catch(() => {});
      fetch("/api/continue-watching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tmdbId, mediaType, title, posterPath: posterUrl ?? null, season, episode }),
      }).catch(() => {});
    } else {
      addLocalHistory({ tmdbId, mediaType, title, posterPath: posterUrl ?? null });
      addLocalContinueWatching({
        tmdbId, mediaType, title, posterPath: posterUrl ?? null, backdropPath: null, season: season ?? null, episode: episode ?? null });
    }

    // Fallback: if we have real TMDB runtime data, use it as a timer for up-next
    // This only fires if postMessage events never arrive (provider doesn't support them)
    if (hasNext && nextHref && episodeRuntime && episodeRuntime > 0) {
      const upNextDelay = (episodeRuntime - 2) * 60 * 1000; // 2 min before end
      runtimeTimerRef.current = setTimeout(() => {
        if (!upNextShownRef.current && !upNextDismissed && !hasPostMessageRef.current) {
          upNextShownRef.current = true;
          setShowUpNext(true);
        }
      }, upNextDelay);
    }
  }, [session, tmdbId, mediaType, title, posterUrl, season, episode, hasNext, nextHref, episodeRuntime, upNextDismissed]);

  const handleSourceChange = useCallback((index: number) => {
    setCurrentSourceIndex(index);
    setIsPlaying(false);
    setShowSkipIntro(false);
    setShowUpNext(false);
    setUpNextDismissed(false);
    setCurrentTime(0);
    setDuration(0);
    upNextShownRef.current = false;
    hasPostMessageRef.current = false;
    if (runtimeTimerRef.current) clearTimeout(runtimeTimerRef.current);
  }, []);

  const dismissUpNext = useCallback(() => {
    setShowUpNext(false);
    setUpNextDismissed(true);
  }, []);

  // Send seek command to iframe for skip intro
  const handleSkipIntro = useCallback(() => {
    if (iframeRef.current?.contentWindow) {
      // Try multiple postMessage formats supported by different providers
      if (!currentSourceOrigin) return;
      const iframe = iframeRef.current.contentWindow;
      iframe.postMessage(JSON.stringify({ command: "seek", time: 90 }), currentSourceOrigin);
      iframe.postMessage({ command: "seek", time: 90 }, currentSourceOrigin);
      iframe.postMessage({ method: "setCurrentTime", value: 90 }, currentSourceOrigin);
    }
    setShowSkipIntro(false);
  }, [currentSourceOrigin]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (runtimeTimerRef.current) clearTimeout(runtimeTimerRef.current);
    };
  }, []);

  // Listen for postMessage events from the embed iframe
  // Providers like VidLink, VidFast, AutoEmbed send PLAYER_EVENT messages
  useEffect(() => {
    if (!isPlaying) return;

    const handleMessage = (event: MessageEvent) => {
      if (!currentSourceOrigin || event.origin !== currentSourceOrigin) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;

      // Format 1: { type: "PLAYER_EVENT", data: { event, currentTime, duration, ... } }
      // Format 2: { event: "timeupdate", currentTime, duration, ... }
      const eventData = data.type === "PLAYER_EVENT" ? data.data : data;
      const eventType = eventData?.event || eventData?.type;
      const t = eventData?.currentTime ?? eventData?.value?.seconds ?? 0;
      const d = eventData?.duration ?? eventData?.value?.duration ?? 0;

      // Mark that this provider supports postMessage — cancel runtime fallback
      if (!hasPostMessageRef.current) {
        hasPostMessageRef.current = true;
        if (runtimeTimerRef.current) clearTimeout(runtimeTimerRef.current);
      }

      if (typeof t === "number" && t > 0) setCurrentTime(t);
      if (typeof d === "number" && d > 0) setDuration(d);

      if (eventType === "ended") {
        if (hasNext && nextHref && !upNextDismissed && !upNextShownRef.current) {
          upNextShownRef.current = true;
          setShowUpNext(true);
        }
      }

      if (eventType === "timeupdate" || eventType === "play" || eventType === "seeked") {
        // Show skip intro when video is in first 3 minutes (real data only)
        if (t > 3 && t < 180 && !showSkipIntro) {
          setShowSkipIntro(true);
        } else if (t >= 180 && showSkipIntro) {
          setShowSkipIntro(false);
        }

        // Show up-next when 90% through the video (real data)
        if (d > 0 && t / d >= 0.9 && hasNext && nextHref && !upNextDismissed && !upNextShownRef.current) {
          upNextShownRef.current = true;
          setShowUpNext(true);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isPlaying, hasNext, nextHref, upNextDismissed, showSkipIntro, currentSourceOrigin]);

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
          ref={iframeRef}
          src={isPlaying ? currentSource.url : undefined}
          title={title}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full z-0"
          frameBorder="0"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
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

        {/* Skip Intro Button — shown when currentTime is in first 3 minutes */}
        {isPlaying && showSkipIntro && (
          <div className="absolute bottom-20 right-4 sm:bottom-24 sm:right-6 z-30 animate-fade-in pointer-events-auto">
            <button
              onClick={handleSkipIntro}
              className="flex items-center gap-2 bg-primary/90 hover:bg-primary backdrop-blur-md text-white px-5 py-3 rounded-xl text-sm font-bold transition-all border border-white/20 shadow-lg shadow-primary/30"
            >
              <SkipForward className="h-4 w-4" />
              Skip Intro
            </button>
          </div>
        )}

        {/* Up Next Overlay — triggered by real video "ended" event or 90% progress */}
        {isPlaying && showUpNext && hasNext && nextHref && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="text-center space-y-6 max-w-md px-4">
              <div className="space-y-2">
                <p className="text-white/60 text-sm font-medium uppercase tracking-wider">Up Next</p>
                <h3 className="text-white text-2xl sm:text-3xl font-bold">{title}</h3>
                {mediaType === "tv" && (
                  <p className="text-white/70 text-base">Season {season} • Episode {(episode ?? 0) + 1}</p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => router.push(nextHref)}
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-lg glow-red"
                >
                  <Play className="h-5 w-5 fill-white" />
                  Play Next Episode
                </button>
                <button
                  onClick={dismissUpNext}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl text-sm font-medium transition-all border border-white/20"
                >
                  <X className="h-4 w-4" />
                  Dismiss
                </button>
              </div>
              <div className="flex items-center justify-center gap-4 pt-2">
                <Link href={`/${mediaType}/${tmdbId}`} className="flex items-center gap-1.5 text-white/60 hover:text-white text-xs transition-colors">
                  <Home className="h-3.5 w-3.5" />
                  Back to Details
                </Link>
                <Link href="/" className="flex items-center gap-1.5 text-white/60 hover:text-white text-xs transition-colors">
                  <Home className="h-3.5 w-3.5" />
                  Home
                </Link>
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
              {duration > 0 && (
                <span className="text-xs text-white/60 shrink-0 tabular-nums">
                  {Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, "0")} / {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, "0")}
                </span>
              )}
            </div>

            {/* Progress bar */}
            {duration > 0 && (
              <div className="absolute bottom-12 left-3 right-3 h-1 bg-white/20 rounded-full overflow-hidden z-10 pointer-events-none">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>
            )}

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
