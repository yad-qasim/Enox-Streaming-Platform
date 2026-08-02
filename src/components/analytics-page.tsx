"use client";

import { useState, useEffect } from "react";
import { Activity, Users, Eye, Server, TrendingUp, Globe, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalyticsData {
  configured: boolean;
  error?: string;
  today: { requests: number; pageViews: number; uniques: number; bytes: number; cachedBytes: number };
  yesterday: { requests: number; pageViews: number; uniques: number; bytes: number };
  monthly: { requests: number; pageViews: number; uniques: number; bytes: number; cachedBytes: number };
  daily: Array<{ date: string; requests: number; pageViews: number; uniques: number; bytes: number; cachedBytes: number }>;
  topCountries: Array<{ country: string; requests: number; threats: number }>;
  topBrowsers: Array<{ browser: string; pageViews: number }>;
  statusBreakdown: Array<{ status: number; requests: number }>;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000_000) return (bytes / 1_000_000_000).toFixed(2) + " GB";
  if (bytes >= 1_000_000) return (bytes / 1_000_000).toFixed(2) + " MB";
  if (bytes >= 1_000) return (bytes / 1_000).toFixed(2) + " KB";
  return bytes + " B";
}

const COUNTRY_NAMES: Record<string, string> = {
  US: "United States", GB: "United Kingdom", IN: "India", DE: "Germany",
  FR: "France", CA: "Canada", AU: "Australia", BR: "Brazil", JP: "Japan",
  NL: "Netherlands", SE: "Sweden", NO: "Norway", FI: "Finland",
  DK: "Denmark", PL: "Poland", ES: "Spain", IT: "Italy", MX: "Mexico",
  RU: "Russia", CN: "China", KR: "South Korea", SG: "Singapore",
  AE: "UAE", SA: "Saudi Arabia", TR: "Turkey", ZA: "South Africa",
  EG: "Egypt", NG: "Nigeria", KE: "Kenya", PK: "Pakistan", BD: "Bangladesh",
  ID: "Indonesia", PH: "Philippines", VN: "Vietnam", TH: "Thailand",
  MY: "Malaysia", NZ: "New Zealand", CH: "Switzerland", AT: "Austria",
  BE: "Belgium", IE: "Ireland", PT: "Portugal", GR: "Greece",
  CZ: "Czech Republic", RO: "Romania", HU: "Hungary", UA: "Ukraine",
  IL: "Israel", QA: "Qatar", KW: "Kuwait", BH: "Bahrain", OM: "Oman",
  JO: "Jordan", LB: "Lebanon", IQ: "Iraq", IR: "Iran", MA: "Morocco",
  DZ: "Algeria", TN: "Tunisia", LY: "Libya", SD: "Sudan",
};

function getCountryName(code: string): string {
  return COUNTRY_NAMES[code] || code;
}

function getMaxValue(arr: Array<{ requests: number }>): number {
  return Math.max(...arr.map((d) => d.requests), 1);
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analytics");
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setData(json);
      }
    } catch {
      setError("Failed to fetch analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-48 skeleton rounded-xl mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 skeleton rounded-2xl" />
            ))}
          </div>
          <div className="h-64 skeleton rounded-2xl mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="h-48 skeleton rounded-2xl" />
            <div className="h-48 skeleton rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-8 text-center">
            <AlertCircle className="h-10 w-10 text-amber-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Analytics Unavailable</h2>
            <p className="text-muted-foreground text-sm mb-4">
              {error || "Cloudflare credentials not configured."}
            </p>
            <p className="text-muted-foreground text-xs mb-4">
              Add <code className="bg-white/10 px-1.5 py-0.5 rounded">CLOUDFLARE_API_TOKEN</code> and{" "}
              <code className="bg-white/10 px-1.5 py-0.5 rounded">CLOUDFLARE_ZONE_ID</code> environment variables.
            </p>
            <button
              onClick={fetchAnalytics}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isUp = data.today.requests > 0 || data.yesterday.requests > 0;
  const maxDailyRequests = getMaxValue(data.daily);
  const cacheRatio = data.monthly.bytes > 0 ? (data.monthly.cachedBytes / data.monthly.bytes) * 100 : 0;
  const requestsChange = data.yesterday.requests > 0
    ? ((data.today.requests - data.yesterday.requests) / data.yesterday.requests) * 100
    : 0;

  const stats = [
    {
      label: "Status",
      value: isUp ? "Operational" : "No Traffic",
      icon: Activity,
      color: isUp ? "text-green-500" : "text-muted-foreground",
      bg: isUp ? "bg-green-500/10 border-green-500/20" : "bg-white/5 border-white/10",
    },
    {
      label: "Today's Requests",
      value: formatNumber(data.today.requests),
      icon: Server,
      change: `${requestsChange >= 0 ? "+" : ""}${requestsChange.toFixed(1)}% vs yesterday`,
      color: requestsChange >= 0 ? "text-green-500" : "text-red-500",
      bg: "bg-white/5 border-white/10",
    },
    {
      label: "Unique Visitors",
      value: formatNumber(data.today.uniques),
      icon: Users,
      sub: `${formatNumber(data.monthly.uniques)} this month`,
      color: "text-primary",
      bg: "bg-white/5 border-white/10",
    },
    {
      label: "Page Views",
      value: formatNumber(data.today.pageViews),
      icon: Eye,
      sub: `${formatNumber(data.monthly.pageViews)} this month`,
      color: "text-primary",
      bg: "bg-white/5 border-white/10",
    },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 pb-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight mb-1">Analytics</h1>
            <p className="text-muted-foreground text-sm">Real-time stats powered by Cloudflare</p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        {/* Status banner */}
        <div className={cn(
          "flex items-center gap-3 rounded-2xl border px-4 py-3 mb-6",
          isUp ? "bg-green-500/5 border-green-500/20" : "bg-amber-500/5 border-amber-500/20"
        )}>
          <div className={cn(
            "h-3 w-3 rounded-full",
            isUp ? "bg-green-500 animate-pulse" : "bg-amber-500"
          )} />
          <span className="text-sm font-medium">
            {isUp ? "All systems operational" : "No traffic detected today"}
          </span>
          <span className="text-xs text-muted-foreground ml-auto">
            Updated {new Date().toLocaleTimeString()}
          </span>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <div key={stat.label} className={cn("rounded-2xl border p-5", stat.bg)}>
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={cn("h-5 w-5", stat.color)} />
                {stat.change && (
                  <span className={cn("text-xs font-medium", stat.color)}>{stat.change}</span>
                )}
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              {stat.sub && <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>}
            </div>
          ))}
        </div>

        {/* Daily requests chart */}
        <div className="rounded-2xl border border-border glass p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">Requests (Last 7 Days)</h2>
            <span className="text-sm text-muted-foreground ml-auto">
              {formatNumber(data.daily.reduce((acc, d) => acc + d.requests, 0))} total
            </span>
          </div>
          <div className="flex items-end gap-2 h-48">
            {data.daily.map((day) => {
              const height = (day.requests / maxDailyRequests) * 100;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1 h-full">
                  <span className="text-[10px] text-muted-foreground font-medium shrink-0">
                    {formatNumber(day.requests)}
                  </span>
                  <div className="w-full flex items-end justify-center h-full">
                    <div
                      className="w-full max-w-[60px] rounded-t-lg bg-primary/80 hover:bg-primary transition-all"
                      style={{ height: `${Math.max(height, 2)}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {/* Top countries */}
          <div className="rounded-2xl border border-border glass p-5">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold">Top Countries</h2>
            </div>
            <div className="space-y-3">
              {data.topCountries.slice(0, 8).map((country) => {
                const maxReq = data.topCountries[0]?.requests || 1;
                const width = (country.requests / maxReq) * 100;
                return (
                  <div key={country.country} className="flex items-center gap-3">
                    <span className="text-sm font-medium w-28 shrink-0 truncate">
                      {getCountryName(country.country)}
                    </span>
                    <div className="flex-1 h-6 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary/60 transition-all"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-16 text-right shrink-0">
                      {formatNumber(country.requests)}
                    </span>
                  </div>
                );
              })}
              {data.topCountries.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No data</p>
              )}
            </div>
          </div>

          {/* Status breakdown */}
          <div className="rounded-2xl border border-border glass p-5">
            <div className="flex items-center gap-2 mb-4">
              <Server className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold">Response Status (7 Days)</h2>
            </div>
            <div className="space-y-3">
              {data.statusBreakdown.slice(0, 8).map((s) => {
                const maxReq = data.statusBreakdown[0]?.requests || 1;
                const width = (s.requests / maxReq) * 100;
                const isSuccess = s.status >= 200 && s.status < 300;
                const isRedirect = s.status >= 300 && s.status < 400;
                const isClientError = s.status >= 400 && s.status < 500;
                const isServerError = s.status >= 500;
                const color = isSuccess ? "bg-green-500/60" : isRedirect ? "bg-blue-500/60" : isClientError ? "bg-amber-500/60" : isServerError ? "bg-red-500/60" : "bg-white/20";
                return (
                  <div key={s.status} className="flex items-center gap-3">
                    <span className={cn("text-sm font-mono font-bold w-12 shrink-0", isSuccess ? "text-green-500" : isRedirect ? "text-blue-500" : isClientError ? "text-amber-500" : isServerError ? "text-red-500" : "text-muted-foreground")}>
                      {s.status}
                    </span>
                    <div className="flex-1 h-6 rounded-full bg-white/5 overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${width}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground w-16 text-right shrink-0">
                      {formatNumber(s.requests)}
                    </span>
                  </div>
                );
              })}
              {data.statusBreakdown.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No data</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border glass p-5">
            <p className="text-xs text-muted-foreground mb-2">Monthly Bandwidth</p>
            <p className="text-2xl font-bold">{formatBytes(data.monthly.bytes)}</p>
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Cached</span>
                <span>{cacheRatio.toFixed(1)}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full bg-primary/60 rounded-full" style={{ width: `${cacheRatio}%` }} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border glass p-5">
            <p className="text-xs text-muted-foreground mb-2">Monthly Requests</p>
            <p className="text-2xl font-bold">{formatNumber(data.monthly.requests)}</p>
            <p className="text-xs text-muted-foreground mt-2">
              {formatNumber(data.monthly.pageViews)} page views
            </p>
          </div>

          <div className="rounded-2xl border border-border glass p-5">
            <p className="text-xs text-muted-foreground mb-2">Top Browsers</p>
            <div className="space-y-1.5">
              {data.topBrowsers.slice(0, 3).map((b) => (
                <div key={b.browser} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{b.browser || "Unknown"}</span>
                  <span className="text-muted-foreground text-xs">{formatNumber(b.pageViews)}</span>
                </div>
              ))}
              {data.topBrowsers.length === 0 && (
                <p className="text-sm text-muted-foreground">No data</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
