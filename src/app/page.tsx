
"use client";

import { useEffect, useState } from "react";

type Tab = "Home" | "Reviews" | "New Reviews" | "How It Works";

const themes = [
  {
    number: "01",
    name: "Trading & app performance",
    detail: "Order execution, chart lag, app stability and live market feeds.",
    sentiment: "Negative",
  },
  {
    number: "02",
    name: "Customer support & funds access",
    detail: "KYC friction, blocked accounts, delayed withdrawals and support.",
    sentiment: "Negative",
  },
  {
    number: "03",
    name: "Fees & brokerage transparency",
    detail: "DP charges, brokerage, unexpected deductions and unclear pricing.",
    sentiment: "Negative",
  },
];

const workflow = [
  ["01", "Dashboard Trigger", "The Analyse Reviews button starts the review intelligence workflow."],
  ["02", "Google Sheets – Get Rows", "Retrieves the cleaned Groww reviews dataset."],
  ["03", "Aggregate", "Collects review records for downstream processing."],
  ["04", "Batch Splitter", "Divides reviews into batches of 100."],
  ["05", "Basic LLM Chain 1", "Identifies themes, sentiment and customer quotes in each batch."],
  ["06", "Aggregate 1", "Combines the batch-level AI analyses."],
  ["07", "Basic LLM Chain 2", "Creates the overall product analysis and weekly pulse."],
  ["08", "Fee Scanner", "Scans reviews for potential fee-related keyword matches."],
  ["09", "Merge", "Combines AI analysis and fee scanner results."],
  ["10", "Code in JavaScript3", "Structures the final report and fee explainer."],
  ["11", "Wait – Approval Form", "Pauses for a human approval decision."],
  ["12", "IF – Approval Check", "Checks whether the report was approved."],
  ["13", "Google Docs", "Appends the structured report after approval."],
  ["14", "Gmail – Create Draft", "Creates a customer clarification email draft. Never auto-sends."],
];


type DashboardAnalysis = {
  reviews_analysed?: number;
  top_themes?: string[] | string;
  review_analysis?: string;
  weekly_pulse?: string;
  identified_fee_issue?: string;
  fee_scan?: { total_reviews_checked?: number; keyword_matches?: number; sample_reviews?: unknown[] } | string;
  explanation_bullets?: string[] | string;
  source_links?: string[] | string;
};

type Review = {
  reviewId: string;
  score: string;
  content: string;
  at: string;
  thumbsUpCount: string;
  reviewCreatedVersion: string;
  appVersion: string;
};

type DashboardOutputs = {
  found?: boolean;
  date?: string;
  approval_status?: string;
  google_doc_id?: string;
  google_doc_url?: string;
  gmail_draft_id?: string;
  gmail_message_id?: string;
  google_doc_content?: string;
  gmail_subject?: string;
  gmail_body?: string;
};

function ReviewExplorer() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("All");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 20;

  useEffect(() => {
    fetch("/api/reviews")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load reviews.");
        return response.json();
      })
      .then((data: Review[]) => setReviews(data))
      .catch(() => setError("Unable to load reviews. Please refresh the page."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = reviews.filter((review) => {
    const matchesRating =
      rating === "All" || Number(review.score) === Number(rating);

    const matchesSearch =
      !search.trim() ||
      review.content.toLowerCase().includes(search.toLowerCase());

    return matchesRating && matchesSearch;
  });

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => Number(review.score) === stars).length,
  }));
  const maxRatingCount = Math.max(1, ...ratingCounts.map((item) => item.count));

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleReviews = filtered.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function changeRating(value: string) {
    setRating(value);
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(e) => changeSearch(e.target.value)}
          placeholder="Search review keywords..."
          className="min-w-0 flex-1 rounded-xl border border-[#dce5de] bg-white px-4 py-3 text-sm outline-none focus:border-[#123d2c]"
        />

        <select
          value={rating}
          onChange={(e) => changeRating(e.target.value)}
          className="rounded-xl border border-[#dce5de] bg-white px-4 py-3 text-sm outline-none focus:border-[#123d2c]"
        >
          <option value="All">All ratings</option>
          <option value="5">5 stars</option>
          <option value="4">4 stars</option>
          <option value="3">3 stars</option>
          <option value="2">2 stars</option>
          <option value="1">1 star</option>
        </select>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-[#87938c]">
          Loading customer reviews...
        </p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-red-600">{error}</p>
      ) : (
        <>
          <div className="rounded-xl border border-[#e3eae4] bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#34443a]">Rating distribution</p>
              <p className="text-xs text-[#87938c]">
                {reviews.length.toLocaleString("en-IN")} reviews in dataset
              </p>
            </div>
            <div className="space-y-3">
              {ratingCounts.map(({ stars, count }) => (
                <button
                  key={stars}
                  type="button"
                  onClick={() => changeRating(rating === String(stars) ? "All" : String(stars))}
                  className="grid w-full grid-cols-[48px_1fr_56px] items-center gap-3 text-left"
                  aria-label={`Filter ${stars} star reviews`}
                >
                  <span className="text-xs font-medium text-[#536259]">{stars} star</span>
                  <span className="h-2 overflow-hidden rounded-full bg-[#edf1ed]">
                    <span
                      className="block h-full rounded-full bg-[#6f9b7d]"
                      style={{ width: `${(count / maxRatingCount) * 100}%` }}
                    />
                  </span>
                  <span className="text-right text-xs tabular-nums text-[#718078]">
                    {count.toLocaleString("en-IN")}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#718078]">
              Showing <strong>{filtered.length.toLocaleString("en-IN")}</strong>{" "}
              matching reviews
            </p>
            {(search || rating !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRating("All");
                  setPage(1);
                }}
                className="text-xs font-semibold text-[#285c3e] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="space-y-3">
            {visibleReviews.map((review) => (
              <article
                key={review.reviewId}
                className="rounded-xl border border-[#e3eae4] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#123d2c]">
                    {"★".repeat(Number(review.score))}{" "}
                    <span className="text-xs text-[#718078]">
                      {review.score}/5
                    </span>
                  </span>
                  <span className="text-xs text-[#87938c]">
                    {review.at}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#34443a]">
                  {review.content}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#87938c]">
                  <span>Helpful votes: {review.thumbsUpCount || 0}</span>
                  <span>App version: {review.appVersion || "N/A"}</span>
                </div>
              </article>
            ))}

            {filtered.length === 0 && (
              <p className="rounded-xl bg-white py-10 text-center text-sm text-[#87938c]">
                No reviews match your search.
              </p>
            )}
          </div>

          {filtered.length > 0 && (
            <div className="flex items-center justify-between gap-3 pt-3">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#dce5de] px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-xs text-[#718078]">
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#dce5de] px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}


function NewReviewExplorer() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("All");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 10;

  useEffect(() => {
    fetch("/api/new-reviews", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load new reviews.");
        return response.json();
      })
      .then((data: Review[]) => setReviews(data))
      .catch(() => setError("Unable to load new reviews. Please refresh."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = reviews.filter((review) => {
    const matchesRating =
      rating === "All" || Number(review.score) === Number(rating);

    const matchesSearch =
      !search.trim() ||
      review.content.toLowerCase().includes(search.toLowerCase());

    return matchesRating && matchesSearch;
  });

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => Number(review.score) === stars).length,
  }));

  const maxRatingCount = Math.max(1, ...ratingCounts.map((item) => item.count));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleReviews = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-lg font-semibold">New Reviews Explorer</p>
        <p className="mt-1 text-sm text-[#87938c]">
          Browse newly collected customer feedback separately from the initial dataset.
        </p>
        <p className="mt-3 text-3xl font-semibold text-[#174b34]">
          {loading ? "…" : reviews.length.toLocaleString("en-IN")}
        </p>
        <p className="text-xs text-[#718078]">New reviews collected</p>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-[#87938c]">Loading new reviews...</p>
      ) : error ? (
        <p className="py-8 text-center text-sm text-red-600">{error}</p>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search new reviews..."
              className="min-w-0 flex-1 rounded-xl border border-[#dce5de] bg-white px-4 py-3 text-sm outline-none"
            />
            <select
              value={rating}
              onChange={(e) => {
                setRating(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#dce5de] bg-white px-4 py-3 text-sm"
            >
              <option value="All">All ratings</option>
              {[5, 4, 3, 2, 1].map((stars) => (
                <option key={stars} value={String(stars)}>
                  {stars} stars
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-[#e3eae4] bg-white p-5">
            <p className="mb-4 text-sm font-semibold">New review rating distribution</p>
            <div className="space-y-3">
              {ratingCounts.map(({ stars, count }) => (
                <button
                  key={stars}
                  type="button"
                  onClick={() => {
                    setRating(rating === String(stars) ? "All" : String(stars));
                    setPage(1);
                  }}
                  className="grid w-full grid-cols-[48px_1fr_40px] items-center gap-3 text-left"
                >
                  <span className="text-xs">{stars} star</span>
                  <span className="h-2 overflow-hidden rounded-full bg-[#edf1ed]">
                    <span
                      className="block h-full rounded-full bg-[#6f9b7d]"
                      style={{ width: `${(count / maxRatingCount) * 100}%` }}
                    />
                  </span>
                  <span className="text-right text-xs">{count}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-[#718078]">
            Showing <strong>{filtered.length}</strong> matching new reviews
          </p>

          <div className="space-y-3">
            {visibleReviews.map((review) => (
              <article
                key={review.reviewId}
                className="rounded-xl border border-[#e3eae4] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#123d2c]">
                    {"★".repeat(Number(review.score))}{" "}
                    <span className="text-xs text-[#718078]">{review.score}/5</span>
                  </span>
                  <span className="text-xs text-[#87938c]">{review.at}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#34443a]">
                  {review.content}
                </p>
                <div className="mt-3 text-xs text-[#87938c]">
                  Helpful votes: {review.thumbsUpCount || 0} · App version: {review.appVersion || "N/A"}
                </div>
              </article>
            ))}

            {filtered.length === 0 && (
              <p className="rounded-xl bg-white py-8 text-center text-sm text-[#87938c]">
                No new reviews match your search.
              </p>
            )}
          </div>

          {filtered.length > 0 && (
            <div className="flex items-center justify-between pt-3">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#dce5de] px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-[#718078]">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#dce5de] px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("Home");
  const [analysis, setAnalysis] = useState<DashboardAnalysis | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [analysisError, setAnalysisError] = useState("");
  const [outputs, setOutputs] = useState<DashboardOutputs | null>(null);
  const [outputsLoading, setOutputsLoading] = useState(true);
  const [outputsError, setOutputsError] = useState("");
  const [runLoading, setRunLoading] = useState(false);
  const [runMessage, setRunMessage] = useState("");
  const [runError, setRunError] = useState("");
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [newReviewCount, setNewReviewCount] = useState<number | null>(null);
  const [newReviewCountError, setNewReviewCountError] = useState(false);

  useEffect(() => {
    fetch("/api/outputs", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load output details");
        return response.json();
      })
      .then((data: DashboardOutputs) => setOutputs(data))
      .catch(() => setOutputsError("Unable to load approval and output details."))
      .finally(() => setOutputsLoading(false));
  }, []);

  useEffect(() => {
    fetch("/api/analysis", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load saved analysis");
        return response.json();
      })
      .then((data: DashboardAnalysis) => setAnalysis(data))
      .catch(() => setAnalysisError("Unable to load the latest saved analysis."))
      .finally(() => setAnalysisLoading(false));
  }, []);

  useEffect(() => {
    fetch("/api/new-reviews", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load new reviews");
        return response.json();
      })
      .then((data: Review[]) => setNewReviewCount(data.length))
      .catch(() => setNewReviewCountError(true));
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(() => {
      setCooldownSeconds((seconds) => (seconds <= 1 ? 0 : seconds - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldownSeconds]);

  async function startAnalysis() {
    if (runLoading || cooldownSeconds > 0) return;
    setRunLoading(true);
    setRunMessage("");
    setRunError("");
    try {
      const response = await fetch("/api/run-analysis", { method: "POST" });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const retryAfter = Number(data?.retryAfterSeconds);
        if (response.status === 429) {
          setCooldownSeconds(retryAfter > 0 ? retryAfter : 60);
          return;
        }
        throw new Error(data?.error || "Unable to start the analysis workflow.");
      }
      setRunMessage(data?.message || "Analysis workflow started. Complete the human approval form when n8n pauses.");
      setCooldownSeconds(60);
    } catch (error) {
      setRunError(error instanceof Error ? error.message : "Unable to start the analysis workflow.");
    } finally {
      setRunLoading(false);
    }
  }

  const parsedThemes = (() => {
    if (!analysis?.top_themes) return [];
    if (Array.isArray(analysis.top_themes)) return analysis.top_themes;
    try { return JSON.parse(analysis.top_themes) as string[]; } catch { return []; }
  })();

  const feeScan = (() => {
    if (!analysis?.fee_scan) return null;
    if (typeof analysis.fee_scan === "object") return analysis.fee_scan;
    try { return JSON.parse(analysis.fee_scan); } catch { return null; }
  })();

  const themeDetails = [
    "Order execution, chart lag, app stability and live market feeds.",
    "KYC friction, blocked accounts, delayed withdrawals and support.",
    "DP charges, brokerage, unexpected deductions and unclear pricing.",
    "Feature requests and product gaps raised by customers.",
    "Positive feedback about ease of use and beginner-friendly experience.",
  ];

  return (
    <main className="min-h-screen bg-[#f5f7f5] text-[#172b22]">
      <header className="sticky top-0 z-20 border-b border-[#e5ebe6] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123d2c] text-lg font-bold text-white">G</div>
            <div>
              <p className="font-bold tracking-tight">Groww Intelligence</p>
              <p className="text-xs text-[#718078]">Customer feedback, decoded.</p>
            </div>
          </div>
          <nav className="flex gap-1 rounded-xl bg-[#f3f6f3] p-1">
            {(["Home", "Reviews", "New Reviews", "How It Works"] as Tab[]).map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-5 sm:text-sm ${
                  tab === item
                    ? "bg-[#123d2c] text-white shadow-sm"
                    : "text-[#65736b] hover:text-[#123d2c]"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 py-8 lg:px-10 lg:py-12">
        {tab === "Home" && (
          <div className="space-y-8">
            <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#dfe8e1] bg-white p-6 md:flex-row md:items-center md:p-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Run the AI agents</p>
                <h2 className="mt-2 text-2xl font-semibold">Generate a fresh Weekly Product Pulse</h2>
                <p className="mt-2 text-sm leading-6 text-[#758179]">Starts the full review-analysis workflow. It pauses for your approval before creating the Google Docs report and Gmail draft.</p>
                {runMessage && <p className="mt-3 text-sm font-medium text-[#247344]">{runMessage}</p>}
                {runError && <p className="mt-3 text-sm text-red-600">{runError}</p>}
                {!runLoading && cooldownSeconds > 0 && (
                  <p className="mt-3 text-sm font-medium text-[#8a6d1f]">
                    Please wait {cooldownSeconds}s before starting another analysis.
                  </p>
                )}
              </div>
              <button onClick={startAnalysis} disabled={runLoading || cooldownSeconds > 0} className="shrink-0 rounded-xl bg-[#123d2c] px-6 py-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1b503b] disabled:cursor-not-allowed disabled:opacity-60">
                {runLoading ? "Starting workflow…" : cooldownSeconds > 0 ? `Wait ${cooldownSeconds}s` : "▶ Analyse Reviews"}
              </button>
            </section>
            {outputs?.found && (
              <section className="space-y-5 rounded-2xl border border-[#e5ebe6] bg-white p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Latest completed run</p><h2 className="mt-1 text-2xl font-semibold">Approval & generated deliverables</h2></div>
                  <span className="rounded-full bg-[#eaf5ed] px-4 py-2 text-sm font-semibold text-[#174b34]">{outputs.approval_status || "Status unavailable"}</span>
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                  <article className="rounded-xl border border-[#e5ebe6] bg-[#fbfcfb] p-5">
                    <h3 className="font-semibold">Google Docs report</h3>
                    <div className="mt-3 max-h-[520px] overflow-auto whitespace-pre-wrap rounded-lg bg-white p-4 text-sm leading-6 text-[#536259]">{outputs.google_doc_content || "Report content will appear here when the Outputs API returns google_doc_content."}</div>
                    {outputs.google_doc_url && <a className="mt-3 inline-block text-xs font-semibold text-[#285c3e] underline" href={outputs.google_doc_url} target="_blank" rel="noreferrer">Open original document</a>}
                  </article>
                  <article className="rounded-xl border border-[#e5ebe6] bg-[#fbfcfb] p-5">
                    <h3 className="font-semibold">Gmail draft · Not sent</h3>
                    <p className="mt-3 rounded-lg bg-white p-3 text-sm font-semibold">{outputs.gmail_subject || "Email subject will appear here when returned by the Outputs API."}</p>
                    <div className="mt-3 max-h-[480px] overflow-auto whitespace-pre-wrap rounded-lg bg-white p-4 text-sm leading-6 text-[#536259]">{outputs.gmail_body || "Email draft body will appear here when the Outputs API returns gmail_body."}</div>
                    <p className="mt-3 text-xs text-[#87938c]">Saved as a draft only. It is not automatically sent.</p>
                  </article>
                </div>
              </section>
            )}
            <section className="overflow-hidden rounded-3xl bg-[#123d2c] p-7 text-white md:p-10">
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#a9d9bb]">Product intelligence / India</p>
                  <h1 className="text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
                    Understand what your customers are really saying.
                  </h1>
                  <p className="mt-4 max-w-xl text-sm leading-6 text-[#d0e1d6]">
                    AI-powered analysis of public Groww app reviews, turning customer feedback into actionable product insights.
                  </p>
                </div>
                <div className="w-full rounded-2xl border border-white/15 bg-white/10 p-7 md:w-[420px] md:min-w-[420px] md:flex-shrink-0">
                  <p className="text-sm text-[#c2d8ca]">Review coverage</p>
                  <div className="mt-5 grid grid-cols-2 gap-7">
                    <div>
                      <p className="text-5xl font-semibold tabular-nums">10,000</p>
                      <p className="mt-1 text-xs text-[#c2d8ca]">Total collected</p>
                    </div>
                    <div>
                      <p className="text-5xl font-semibold tabular-nums">{analysisLoading ? "…" : (analysis?.reviews_analysed ?? "—").toLocaleString("en-IN")}</p>
                      <p className="mt-1 text-xs text-[#c2d8ca]">Analysed</p>
                    </div>
                  </div>
                  <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#a9d9bb] transition-all"
                      style={{ width: `${Math.min(100, ((analysis?.reviews_analysed ?? 0) / 10000) * 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[#c2d8ca]">
                    <span>{analysisLoading ? "Calculating…" : `${(((analysis?.reviews_analysed ?? 0) / 10000) * 100).toFixed(1)}% analysed`}</span>
                    <span>Combined original and new review dataset</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [(analysis?.reviews_analysed ?? "—").toLocaleString("en-IN"), "Reviews analysed", "Saved analysis"],
                [(feeScan?.keyword_matches ?? "—").toLocaleString("en-IN"), "Fee keyword matches", "Not confirmed complaints"],
                [String(parsedThemes.length || "—"), "Recurring themes", "From latest analysis"],
                ["3", "Product action ideas", "In the weekly pulse"],
              ].map(([value, label, note]) => (
                <div key={label} className="rounded-2xl border border-[#e5ebe6] bg-white p-5">
                  <p className="text-3xl font-semibold tracking-tight">{value}</p>
                  <p className="mt-2 text-sm font-semibold">{label}</p>
                  <p className="mt-1 text-xs text-[#87938c]">{note}</p>
                </div>
              ))}
            </section>

            <section>
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">What customers are saying</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">Top recurring themes</h2>
                </div>
                <span className="hidden text-xs text-[#87938c] sm:block">Based on the current analysis</span>
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                {(parsedThemes.length ? parsedThemes : themes.map((theme) => theme.name)).slice(0, 5).map((name, index) => (
                  <article key={`${name}-${index}`} className="rounded-2xl border border-[#e5ebe6] bg-white p-6">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#9aa69e]">{String(index + 1).padStart(2, "0")} / THEME</span>
                      <span className="rounded-full bg-[#fff0ed] px-3 py-1 text-[11px] font-semibold text-[#a94e3d]">{index < 3 ? "Negative" : "Mixed / Positive"}</span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold">{name}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#758179]">{themeDetails[index] ?? "Customer feedback theme identified in the latest analysis."}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6 md:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Weekly product pulse</p>
                <h2 className="mt-2 text-2xl font-semibold">The key observation</h2>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#536259]">
                  {analysis?.weekly_pulse ?? "The latest weekly product pulse will appear here once the saved analysis loads."}
                </p>
                <div className="mt-6 border-t border-[#edf0ed] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#769080]">Customer voice</p>
                  <blockquote className="mt-3 border-l-2 border-[#80b895] pl-4 text-sm italic leading-6 text-[#536259]">
                    “Everything is okay and user friendly but brokerage and pricing is on higher side compared to Zerodha. I don't understand what's that groww DP charges, when there is CDSL.”
                  </blockquote>
                </div>
              </div>
              <div className="rounded-2xl border border-[#e5ebe6] bg-[#eaf2ec] p-6 md:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#63806d]">Product opportunity</p>
                <h2 className="mt-2 text-2xl font-semibold">Make every charge clear.</h2>
                <p className="mt-4 text-sm leading-7 text-[#536b5b]">
                  {analysis?.identified_fee_issue ?? "The latest fee-related insight will appear here."}
                </p>
                <p className="mt-5 text-4xl font-semibold text-[#174b34]">{(feeScan?.keyword_matches ?? "—").toLocaleString("en-IN")}</p>
                <p className="text-xs text-[#63806d]">potential fee-related keyword matches</p>
                <p className="mt-3 text-xs leading-5 text-[#718078]">Keyword matches require manual/contextual interpretation; they are not 108 verified complaints.</p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#e5ebe6] bg-white p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Recommended next steps</p>
              <h2 className="mt-2 text-2xl font-semibold">Three ideas for the product team</h2>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {[
                  ["01", "Reliability triage", "Prioritise order execution errors, adapter failures and chart latency during market hours."],
                  ["02", "Funds & KYC support", "Create a dedicated escalation path and a clear status tracker for deposits and withdrawals."],
                  ["03", "Fee transparency", "Show itemised pre-trade and post-trade fees with clear explanations where charges apply."],
                ].map(([n, title, body]) => (
                  <div key={n} className="border-t-2 border-[#b6d4c0] pt-4">
                    <p className="text-xs font-semibold text-[#83a38d]">{n}</p>
                    <h3 className="mt-2 font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#758179]">{body}</p>
                  </div>
                ))}
              </div>
            </section>
            {analysisError && <p className="text-sm text-red-600">{analysisError}</p>}
            {analysisLoading && <p className="text-xs text-[#87938c]">Loading latest saved analysis…</p>}
          </div>
        )}

        {tab === "Reviews" && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Review library</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Explore customer feedback</h1>
              <p className="mt-2 text-sm text-[#758179]">Browse the source dataset and track newly collected reviews.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6">
                <p className="text-sm text-[#758179]">Analysed</p>
                <p className="mt-2 text-3xl font-semibold">{analysisLoading ? "…" : (analysis?.reviews_analysed ?? "—").toLocaleString("en-IN")}</p>
                <p className="mt-1 text-xs text-[#87938c]">From the latest saved analysis</p>
              </div>
              <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6">
                <p className="text-sm text-[#758179]">New reviews</p>
                <p className="mt-2 text-3xl font-semibold">
                  {newReviewCountError ? "—" : newReviewCount === null ? "…" : newReviewCount.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-[#87938c]">Latest collected reviews</p>
              </div>
   
            </div>
            <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6 md:p-8">
              <h2 className="text-xl font-semibold">Download review data</h2>
              <p className="mt-2 text-sm leading-6 text-[#758179]">Download the cleaned dataset used for the current product analysis.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
  href="/data/groww_reviews_public.csv"
  download="groww_reviews_public.csv"
  className="rounded-xl bg-[#123d2c] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1b503b]"
>
  Download initial CSV
</a>
                <a href="/data/groww_reviews_new_public.csv" download="groww_reviews_new_public.csv" className="rounded-xl border border-[#dce5de] px-5 py-3 text-sm font-semibold text-[#123d2c]">Download new reviews CSV</a>
              </div>
            </div>
<div className="rounded-2xl border border-[#e3eae4] bg-[#f9fbf9] p-5 md:p-7">
  <div className="mb-5">
    <p className="font-semibold">Review explorer</p>
    <p className="mt-1 text-sm text-[#87938c]">
      Explore customer feedback using keyword search and rating filters.
    </p>
  </div>
  <ReviewExplorer />

</div>

          </section>
        )}

	{tab === "New Reviews" && (
  <section className="space-y-6">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">
        Latest customer feedback
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        New Reviews
      </h1>
      <p className="mt-2 text-sm text-[#758179]">
        Explore newly collected Groww customer reviews separately from the initial dataset.
      </p>
    </div>

    <div className="rounded-2xl border border-[#e3eae4] bg-[#f9fbf9] p-5 md:p-7">
      <NewReviewExplorer />
    </div>

    <a
      href="/data/groww_reviews_new_public.csv"
      download="groww_reviews_new_public.csv"
      className="inline-block rounded-xl bg-[#123d2c] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1b503b]"
    >
      Download new reviews CSV
    </a>
  </section>
)}
        {tab === "How It Works" && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Behind the product</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">How the workflow works</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758179]">A human-approved automation pipeline that transforms public customer reviews into product insights and a ready-to-use customer communication draft.</p>
            </div>
            <div className="rounded-2xl border border-[#e5ebe6] bg-white p-6">
              <div className="flex flex-wrap gap-6 text-xs text-[#758179]">
                <span><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#77a889]" />Data collection</span>
                <span><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#6d94b4]" />AI analysis</span>
                <span><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#c49b60]" />Validation & approval</span>
                <span><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#8a80b8]" />Output</span>
              </div>
            </div>
            <div className="space-y-3">
              {workflow.map(([number, name, description], i) => (
                <article key={number} className="flex gap-4 rounded-2xl border border-[#e5ebe6] bg-white p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf2ec] text-sm font-bold text-[#285c3e]">{number}</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{name}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#758179]">{description}</p>
                  </div>
                  <span className="hidden self-center text-xs text-[#a0aaa3] sm:block">{i < 3 ? "DATA" : i < 10 ? "ANALYSIS" : i < 12 ? "APPROVAL" : "OUTPUT"}</span>
                </article>
              ))}
            </div>
            <div className="rounded-2xl border border-[#eadfca] bg-[#fbf7ef] p-6">
              <p className="font-semibold text-[#745b32]">Human approval is mandatory</p>
              <p className="mt-2 text-sm leading-6 text-[#806e50]">The workflow pauses at the approval form. Only an approved report proceeds to Google Docs and Gmail draft creation. The workflow does not automatically send emails.</p>
            </div>
          </section>
        )}
      </div>
      <footer className="border-t border-[#e5ebe6] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-5 py-5 text-xs text-[#87938c] sm:flex-row lg:px-10">
          <span>Groww Product Intelligence · Prototype</span>
          <span>Public review analysis · Facts and feedback, not investment advice</span>
        </div>
      </footer>
    </main>
  );
}
