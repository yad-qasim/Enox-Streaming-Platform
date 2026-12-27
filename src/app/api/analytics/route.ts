import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { env } from "@/lib/env";

export async function GET() {
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const apiToken = env.CLOUDFLARE_API_TOKEN;
  const zoneId = env.CLOUDFLARE_ZONE_ID;

  if (!apiToken || !zoneId) {
    return NextResponse.json(
      { error: "Cloudflare credentials not configured", configured: false },
      { status: 503 }
    );
  }

  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const yesterday = new Date(now.getTime() - 86400000).toISOString().split("T")[0];
  const thirtyDaysAgo = new Date(now.getTime() - 29 * 86400000).toISOString().split("T")[0];

  async function cfQuery(dateGeq: string, dateLeq: string, limit: number) {
    const query = `{
      viewer {
        zones(filter: {zoneTag: "${zoneId}"}) {
          httpRequests1dGroups(limit: ${limit}, filter: {date_geq: "${dateGeq}", date_leq: "${dateLeq}"}) {
            sum {
              requests pageViews bytes cachedBytes
              browserMap { uaBrowserFamily pageViews }
              responseStatusMap { edgeResponseStatus requests }
              countryMap { clientCountryName requests threats }
            }
            uniq { uniques }
          }
        }
      }
    }`;

    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = await res.json();
    if (data.errors) return null;
    const zones = data?.data?.viewer?.zones;
    if (!zones || zones.length === 0) return null;
    return zones[0].httpRequests1dGroups || [];
  }

  try {
    const dayQueries = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() - (6 - i) * 86400000).toISOString().split("T")[0];
      return cfQuery(d, d, 1);
    });

    const allResults = await Promise.all([
      cfQuery(today, today, 1),
      cfQuery(yesterday, yesterday, 1),
      ...dayQueries,
      cfQuery(thirtyDaysAgo, today, 30),
    ]);

    const todayData = allResults[0];
    const yesterdayData = allResults[1];
    const dailyQueries = allResults.slice(2, 9);
    const monthlyData = allResults[9];

    const todayAgg = (todayData && todayData[0]) || null;
    const yesterdayAgg = (yesterdayData && yesterdayData[0]) || null;
    const weekly = dailyQueries.map((d) => (d && d[0]) || null).filter(Boolean);
    const monthly = monthlyData || [];

    const monthlyAgg = monthly.reduce(
      (acc: { requests: number; pageViews: number; uniques: number; bytes: number; cachedBytes: number }, g: { sum: { requests: number; pageViews: number; bytes: number; cachedBytes: number }; uniq: { uniques: number } }) => ({
        requests: acc.requests + (g.sum?.requests || 0),
        pageViews: acc.pageViews + (g.sum?.pageViews || 0),
        uniques: acc.uniques + (g.uniq?.uniques || 0),
        bytes: acc.bytes + (g.sum?.bytes || 0),
        cachedBytes: acc.cachedBytes + (g.sum?.cachedBytes || 0),
      }),
      { requests: 0, pageViews: 0, uniques: 0, bytes: 0, cachedBytes: 0 }
    );

    const statusMap = new Map<number, number>();
    const countryMap = new Map<string, { requests: number; threats: number }>();
    const browserMap = new Map<string, number>();

    weekly.forEach((g: { sum: { responseStatusMap?: { edgeResponseStatus: number; requests: number }[]; countryMap?: { clientCountryName: string; requests: number; threats: number }[]; browserMap?: { uaBrowserFamily: string; pageViews: number }[] } }) => {
      g.sum?.responseStatusMap?.forEach((s) => {
        statusMap.set(s.edgeResponseStatus, (statusMap.get(s.edgeResponseStatus) || 0) + s.requests);
      });
      g.sum?.countryMap?.forEach((c) => {
        const existing = countryMap.get(c.clientCountryName) || { requests: 0, threats: 0 };
        countryMap.set(c.clientCountryName, {
          requests: existing.requests + c.requests,
          threats: existing.threats + c.threats,
        });
      });
      g.sum?.browserMap?.forEach((b) => {
        browserMap.set(b.uaBrowserFamily, (browserMap.get(b.uaBrowserFamily) || 0) + b.pageViews);
      });
    });

    const topCountries = Array.from(countryMap.entries())
      .sort((a, b) => b[1].requests - a[1].requests)
      .slice(0, 10)
      .map(([country, stats]) => ({ country, ...stats }));

    const topBrowsers = Array.from(browserMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([browser, pageViews]) => ({ browser, pageViews }));

    const statusBreakdown = Array.from(statusMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([status, requests]) => ({ status, requests }));

    const daily = weekly.map((g: { sum: { requests: number; pageViews: number; bytes: number; cachedBytes: number }; uniq: { uniques: number } }, i: number) => {
      const d = new Date(now.getTime() - (6 - i) * 86400000);
      return {
        date: d.toISOString().split("T")[0],
        requests: g.sum?.requests || 0,
        pageViews: g.sum?.pageViews || 0,
        uniques: g.uniq?.uniques || 0,
        bytes: g.sum?.bytes || 0,
        cachedBytes: g.sum?.cachedBytes || 0,
      };
    });

    return NextResponse.json({
      configured: true,
      today: {
        requests: todayAgg?.sum?.requests || 0,
        pageViews: todayAgg?.sum?.pageViews || 0,
        uniques: todayAgg?.uniq?.uniques || 0,
        bytes: todayAgg?.sum?.bytes || 0,
        cachedBytes: todayAgg?.sum?.cachedBytes || 0,
      },
      yesterday: {
        requests: yesterdayAgg?.sum?.requests || 0,
        pageViews: yesterdayAgg?.sum?.pageViews || 0,
        uniques: yesterdayAgg?.uniq?.uniques || 0,
        bytes: yesterdayAgg?.sum?.bytes || 0,
      },
      monthly: monthlyAgg,
      daily,
      topCountries,
      topBrowsers,
      statusBreakdown,
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
