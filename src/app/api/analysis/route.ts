import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

type DashboardAnalysisResult =
  | { ok: true; data: unknown }
  | { ok: false; status: number; message?: string };

type CachedAnalysis = {
  data: unknown;
  expiresAt: number;
};

type DashboardCacheGlobal = typeof globalThis & {
  __growwDashboardAnalysisCache?: CachedAnalysis;
  __growwDashboardAnalysisPending?: Promise<DashboardAnalysisResult>;
};

const cacheGlobal = globalThis as DashboardCacheGlobal;
const CACHE_TTL_MS = 5 * 60 * 1000;
const DASHBOARD_CACHE_TAG = "groww-dashboard-analysis";

async function fetchDashboardAnalysisRemote(
  webhookUrl: string
): Promise<DashboardAnalysisResult> {
  "use cache: remote";
  cacheLife({ revalidate: 300 });
  cacheTag(DASHBOARD_CACHE_TAG);

  const response = await fetch(webhookUrl);
  if (!response.ok) {
    return { ok: false, status: response.status, message: "Unable to fetch dashboard analysis" };
  }
  return { ok: true, data: await response.json() };
}

function saveCache(data: unknown) {
  cacheGlobal.__growwDashboardAnalysisCache = {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };
}

export async function GET(request: Request) {
  const webhookUrl = process.env.N8N_DASHBOARD_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Dashboard API URL is not configured" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const forceRefresh = new URL(request.url).searchParams.get("refresh") === "1";

  if (!forceRefresh) {
    const cached = cacheGlobal.__growwDashboardAnalysisCache;
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.data, {
        headers: { "Cache-Control": "private, no-store", "X-Dashboard-Cache": "HIT" },
      });
    }

    if (cacheGlobal.__growwDashboardAnalysisPending) {
      const pending = await cacheGlobal.__growwDashboardAnalysisPending;
      if (pending.ok) {
        saveCache(pending.data);
        return NextResponse.json(pending.data, {
          headers: { "Cache-Control": "private, no-store", "X-Dashboard-Cache": "COALESCED" },
        });
      }
      return NextResponse.json(
        { error: pending.message || "Unable to fetch dashboard analysis" },
        { status: pending.status, headers: { "Cache-Control": "no-store" } }
      );
    }
  } else {
    // The analysis workflow has completed, so expire the previous remote snapshot
    // before reading the newly saved Google Sheets row.
    revalidateTag(DASHBOARD_CACHE_TAG, { expire: 0 });
    cacheGlobal.__growwDashboardAnalysisCache = undefined;
  }

  const requestPromise = fetchDashboardAnalysisRemote(webhookUrl);
  cacheGlobal.__growwDashboardAnalysisPending = requestPromise;

  try {
    const result = await requestPromise;
    if (!result.ok) {
      return NextResponse.json(
        { error: result.message || "Unable to fetch dashboard analysis" },
        { status: result.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    saveCache(result.data);
    return NextResponse.json(result.data, {
      headers: {
        "Cache-Control": "private, no-store",
        "X-Dashboard-Cache": forceRefresh ? "REFRESHED" : "MISS",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Dashboard API connection failed" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    cacheGlobal.__growwDashboardAnalysisPending = undefined;
  }
}
