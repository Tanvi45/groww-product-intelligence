
import { cacheLife } from "next/cache";
import { connection, NextResponse } from "next/server";

type DashboardAnalysisResult =
  | { ok: true; data: unknown }
  | { ok: false; status: number };

async function fetchDashboardAnalysis(
  webhookUrl: string
): Promise<DashboardAnalysisResult> {
  "use cache: remote";
  cacheLife({ revalidate: 300 });

  const response = await fetch(webhookUrl);

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  return { ok: true, data: await response.json() };
}

export async function GET() {
  await connection();

  const webhookUrl = process.env.N8N_DASHBOARD_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Dashboard API URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const result = await fetchDashboardAnalysis(webhookUrl);

    if (!result.ok) {
      return NextResponse.json(
        { error: "Unable to fetch dashboard analysis" },
        { status: result.status }
      );
    }

    return NextResponse.json(result.data);
  } catch {
    return NextResponse.json(
      { error: "Dashboard API connection failed" },
      { status: 500 }
    );
  }
}
