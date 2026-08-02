import { NextResponse } from "next/server";

export async function GET() {
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  const zoneId = process.env.CLOUDFLARE_ZONE_ID;

  if (!apiToken || !zoneId) {
    return NextResponse.json(
      { error: "Cloudflare credentials not configured", configured: false },
      { status: 503 }
    );
  }

  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const yesterday = new Date(now.getTime() - 86400000).toISOString().split("T")[0];
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000).toISOString().split("T")[0];
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000).toISOString().split("T")[0];

  const query = `
    query {
      viewer {
        zones(filter: { zoneTag: "${zoneId}" }) {
          httpRequests1dGroups(
            limit: 1
            filter: { date_geq: "${today}", date_leq: "${today}" }
          ) {
            sum {
              requests
              pageViews
              bytes
              cachedBytes
              requests
            }
            uniq {
              uniques
            }
          }

          httpRequests1dGroups(
            limit: 1
            filter: { date_geq: "${yesterday}", date_leq: "${yesterday}" }
          ) {
            sum {
              requests
              pageViews
              bytes
            }
            uniq {
              uniques
            }
          }

          httpRequests1dGroups(
            limit: 7
            filter: { date_geq: "${sevenDaysAgo}", date_leq: "${today}" }
            orderBy: [date_ASC]
          ) {
            date
            sum {
              requests
              pageViews
              bytes
              cachedBytes
            }
            uniq {
              uniques
            }
          }

          httpRequests1dGroups(
            limit: 30
            filter: { date_geq: "${thirtyDaysAgo}", date_leq: "${today}" }
          ) {
            sum {
              requests
              pageViews
              bytes
              cachedBytes
            }
            uniq {
              uniques
            }
          }

          httpRequests1dGroups(
            limit: 100
            filter: { date_geq: "${sevenDaysAgo}", date_leq: "${today}" }
          ) {
            sum {
              requests
              browserMap {
                uaBrowserFamily
                pageViews
              }
              responseStatusMap {
                edgeResponseStatus
                requests
              }
              countryMap {
                clientCountryName
                requests
                threats
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Cloudflare API error", status: res.status },
        { status: 502 }
      );
    }

    const data = await res.json();
    const zones = data?.data?.viewer?.zones;

    if (!zones || zones.length === 0) {
      return NextResponse.json({ error: "No zone data found" }, { status: 404 });
    }

    const zone = zones[0];
    const groups = zone.httpRequests1dGroups;

    const todayData = groups[0] || null;
    const yesterdayData = groups[1] || null;
    const weeklyData = groups.slice(2, 9);
    const monthlyAgg = groups.slice(9).reduce(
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

    groups.slice(9).forEach((g: { sum: { responseStatusMap?: { edgeResponseStatus: number; requests: number }[]; countryMap?: { clientCountryName: string; requests: number; threats: number }[]; browserMap?: { uaBrowserFamily: string; pageViews: number }[] } }) => {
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

    const dailyData = weeklyData.map((g: { date: string; sum: { requests: number; pageViews: number; bytes: number; cachedBytes: number }; uniq: { uniques: number } }) => ({
      date: g.date,
      requests: g.sum?.requests || 0,
      pageViews: g.sum?.pageViews || 0,
      uniques: g.uniq?.uniques || 0,
      bytes: g.sum?.bytes || 0,
      cachedBytes: g.sum?.cachedBytes || 0,
    }));

    return NextResponse.json({
      configured: true,
      today: {
        requests: todayData?.sum?.requests || 0,
        pageViews: todayData?.sum?.pageViews || 0,
        uniques: todayData?.uniq?.uniques || 0,
        bytes: todayData?.sum?.bytes || 0,
        cachedBytes: todayData?.sum?.cachedBytes || 0,
      },
      yesterday: {
        requests: yesterdayData?.sum?.requests || 0,
        pageViews: yesterdayData?.sum?.pageViews || 0,
        uniques: yesterdayData?.uniq?.uniques || 0,
        bytes: yesterdayData?.sum?.bytes || 0,
      },
      monthly: monthlyAgg,
      daily: dailyData,
      topCountries,
      topBrowsers,
      statusBreakdown,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
