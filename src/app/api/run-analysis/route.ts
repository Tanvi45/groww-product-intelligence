import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

const COOLDOWN_MS = 60_000;
const WEBHOOK_TIMEOUT_MS = 10_000;

let lastSuccessfulTriggerAt = 0;
let triggerInProgress = false;

export async function POST() {
  const webhookUrl = process.env.N8N_ANALYSIS_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      { error: "Analysis workflow is not configured. Please try again later." },
      { status: 500 }
    );
  }

  if (triggerInProgress) {
    return NextResponse.json(
      {
        error:
          "An analysis is already being started. Please wait a moment and try again.",
      },
      { status: 429 }
    );
  }

  const now = Date.now();
  const remainingMs = COOLDOWN_MS - (now - lastSuccessfulTriggerAt);

  if (remainingMs > 0) {
    const retryAfterSeconds = Math.ceil(remainingMs / 1000);

    return NextResponse.json(
      {
        error: `Please wait ${retryAfterSeconds} seconds before starting another analysis.`,
        retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSeconds) },
      }
    );
  }

  triggerInProgress = true;
  const runId = randomUUID();

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "groww_dashboard",
        action: "analyse_reviews",
        run_id: runId,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            "The analysis workflow could not be started. Please try again later.",
        },
        { status: 502 }
      );
    }

    lastSuccessfulTriggerAt = Date.now();

    return NextResponse.json({
      started: true,
      runId,
      message:
        "Analysis workflow triggered. Complete the approval form when n8n pauses.",
    });
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    return NextResponse.json(
      {
        error: timedOut
          ? "The analysis workflow took too long to respond. Please try again."
          : "Could not connect to the analysis workflow. Please try again later.",
      },
      { status: timedOut ? 504 : 502 }
    );
  } finally {
    triggerInProgress = false;
  }
}
