
import { NextResponse } from "next/server";

export async function GET() {
  const webhookUrl = process.env.N8N_DASHBOARD_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Dashboard API URL is not configured" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(webhookUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to fetch dashboard analysis" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Dashboard API connection failed" },
      { status: 500 }
    );
  }
}
