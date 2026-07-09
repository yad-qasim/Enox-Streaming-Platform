"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Maximize,
  Minimize,
  ChevronLeft,
  ChevronRight,
  Server,
  Play,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const currentSource = sources[currentSourceIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
      return "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isPlaying]);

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
  }, []);

  const handleSourceChange = useCallback((v: string) => {
    setCurrentSourceIndex(Number(v));
    setIsPlaying(false);
  }, []);

  return (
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
        referrerPolicy="origin"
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

      <div className="absolute top-3 right-3 z-20">
        <Select value={String(currentSourceIndex)} onValueChange={handleSourceChange}>
          <SelectTrigger className="w-auto h-8 text-xs glass border-white/10 text-white">
            <Server className="h-3 w-3 mr-1" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sources.map((source, i) => (
              <SelectItem key={i} value={String(i)}>{source.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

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
  );
}
