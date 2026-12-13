import { connection, NextResponse } from "next/server";

export async function GET(request: Request) {
  await connection();

  const runId = new URL(request.url).searchParams.get("runId");

  if (!runId) {
    return NextResponse.json(
      { found: false, message: "A runId query parameter is required." },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const webhookUrl = process.env.N8N_OUTPUTS_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Outputs API URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const outputsUrl = new URL(webhookUrl);
outputsUrl.searchParams.set("runId", runId);

const response = await fetch(outputsUrl.toString(), {
  cache: "no-store",
});

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to fetch dashboard outputs" },
        { status: 502 }
      );
    }

    const data = await response.json();

    // Never let a previous run's latest_outputs row satisfy the current run.
    if (!data?.found || String(data.run_id || "") !== runId) {
      return NextResponse.json(
        { found: false, pending: true, run_id: runId, message: "No output record is available for this run yet." },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json(
      { error: "Outputs API connection failed" },
      { status: 502 }
    );
  }
}
