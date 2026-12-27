"use client";

import { useEffect, useRef } from "react";
import { clientConfig } from "@/lib/client-config";

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
  }
}

function normalizedScriptBase() {
  const value = clientConfig.adsterra.scriptBase;
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin.replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

function validAdKey(key: string | undefined) {
  return key && /^[a-f0-9]{16,64}$/i.test(key) ? key : null;
}

// Adsterra reads window.atOptions when its script executes. Because that value is
// global, banner scripts are loaded one at a time so placements never share keys.
const queue: Array<() => void> = [];
let pumping = false;

function pump() {
  const job = queue.shift();
  if (!job) {
    pumping = false;
    return;
  }
  job();
}

function enqueue(job: () => void) {
  queue.push(job);
  if (!pumping) {
    pumping = true;
    pump();
  }
}

interface AdsterraBannerProps {
  adKey?: string;
  width: number;
  height: number;
  className?: string;
}

export function AdsterraBanner({ adKey, width, height, className }: AdsterraBannerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const base = normalizedScriptBase();
    const key = validAdKey(adKey);
    if (!el || !base || !key) return;
    let cancelled = false;

    enqueue(() => {
      if (cancelled) {
        pump();
        return;
      }
      window.atOptions = {
        key,
        format: "iframe",
        height,
        width,
        params: {},
      };
      const script = document.createElement("script");
      script.src = `${base}/22/${key}`;
      script.async = true;
      script.setAttribute("data-cfasync", "false");
      script.onload = () => pump();
      script.onerror = () => pump();
      el.appendChild(script);
    });

    return () => {
      cancelled = true;
    };
  }, [adKey, width, height]);

  if (!normalizedScriptBase() || !validAdKey(adKey)) return null;
  return <div ref={ref} className={className} />;
}

export function AdsterraNative({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const base = normalizedScriptBase();
  const nativeKey = validAdKey(clientConfig.adsterra.nativeKey);

  useEffect(() => {
    const el = ref.current;
    if (!el || !base || !nativeKey) return;
    const script = document.createElement("script");
    script.src = `${base}/21/${nativeKey}`;
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    el.appendChild(script);
    return () => {
      el.replaceChildren();
    };
  }, [base, nativeKey]);

  if (!base || !nativeKey) return null;
  return (
    <div ref={ref} className={className}>
      <div id={`container-${nativeKey}`} />
    </div>
  );
}

export function AdLeaderboard({ className }: { className?: string }) {
  if (!clientConfig.adsterra.leaderboardKey && !clientConfig.adsterra.mobileBannerKey) return null;

  return (
    <div className={`flex justify-center ${className ?? ""}`}>
      <AdsterraBanner
        adKey={clientConfig.adsterra.leaderboardKey}
        width={728}
        height={90}
        className="hidden md:block"
      />
      <AdsterraBanner
        adKey={clientConfig.adsterra.mobileBannerKey}
        width={320}
        height={50}
        className="md:hidden"
      />
    </div>
  );
}

export function AdRectangle({ className }: { className?: string }) {
  if (!clientConfig.adsterra.rectangleKey) return null;

  return (
    <div className={`flex justify-center ${className ?? ""}`}>
      <AdsterraBanner
        adKey={clientConfig.adsterra.rectangleKey}
        width={300}
        height={250}
      />
    </div>
  );
}
