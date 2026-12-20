"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
  }
}

const AD_BASE = "https://bancadeltempoidea.org";

// Adsterra reads window.atOptions when its script executes. Since atOptions is
// global, banner scripts must be injected one at a time, each right after its
// own atOptions is set, otherwise keys get mixed up.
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
  adKey: string;
  width: number;
  height: number;
  className?: string;
}

export function AdsterraBanner({ adKey, width, height, className }: AdsterraBannerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;

    enqueue(() => {
      if (cancelled) {
        pump();
        return;
      }
      window.atOptions = {
        key: adKey,
        format: "iframe",
        height,
        width,
        params: {},
      };
      const script = document.createElement("script");
      script.src = `${AD_BASE}/22/${adKey}`;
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

  return <div ref={ref} className={className} />;
}

const NATIVE_ID = "50bb10197f7cf2afd282ff3076658eda";

export function AdsterraNative({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const script = document.createElement("script");
    script.src = `${AD_BASE}/21/${NATIVE_ID}`;
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      <div id={`container-${NATIVE_ID}`} />
    </div>
  );
}

export function AdLeaderboard({ className }: { className?: string }) {
  return (
    <div className={`flex justify-center ${className ?? ""}`}>
      <AdsterraBanner
        adKey="46afa5068bea3b66fb914090c039f616"
        width={728}
        height={90}
        className="hidden md:block"
      />
      <AdsterraBanner
        adKey="96cb6165bee45432151fc594a14107b1"
        width={320}
        height={50}
        className="md:hidden"
      />
    </div>
  );
}

export function AdRectangle({ className }: { className?: string }) {
  return (
    <div className={`flex justify-center ${className ?? ""}`}>
      <AdsterraBanner
        adKey="25270197096d9fd62bc7cdb5ad969857"
        width={300}
        height={250}
      />
    </div>
  );
}
