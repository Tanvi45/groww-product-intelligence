import { cacheLife } from "next/cache";
import { connection, NextResponse } from "next/server";

type DashboardOutputsResult =
  | { ok: true; data: unknown }
  | { ok: false; status: number };

async function fetchDashboardOutputs(
  webhookUrl: string
): Promise<DashboardOutputsResult> {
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

  const webhookUrl = process.env.N8N_OUTPUTS_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Outputs API URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const result = await fetchDashboardOutputs(webhookUrl);

    if (!result.ok) {
      return NextResponse.json(
        { error: "Unable to fetch dashboard outputs" },
        { status: 502 }
      );
    }

    return NextResponse.json(result.data);
  } catch {
    return NextResponse.json(
      { error: "Outputs API connection failed" },
      { status: 502 }
    );
  }
}
