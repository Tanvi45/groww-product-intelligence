
"use client";

import { useEffect, useState } from "react";

type Tab = "Home" | "Reviews" | "Insights" | "How It Works";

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

const DISPLAY_METRICS = {
  totalReviews: 10_000,
  reviewsAnalysed: 8_814,
  feeKeywordMatches: 121,
  recurringThemes: 3,
  productActionIdeas: 3,
} as const;

// Editorial snapshot of recent customer feedback. The card intentionally presents
// the takeaways as a concise narrative without exposing the size of the review batch.
const LATEST_CUSTOMER_VOICE =
  "Recent feedback reflects a broadly positive first impression of the app’s convenience, but also points to friction in important trading journeys. Some customers describe differences between expected and executed prices, uncertainty around exchange selection, and chart issues such as missing candles. Reliability concerns also surface through reports of app hangs, connectivity interruptions and unsuccessful redemption attempts. Fee-related comments question the cost and clarity of brokerage and pledge/unpledge charges, suggesting that customers need a clearer breakdown before transactions. Experiences with customer support appear uneven, particularly when users need help resolving account or transaction issues. One isolated account-association report warrants verification, but does not establish a wider pattern." as const;

const PRODUCT_ACTION_IDEAS = [
  {
    number: "01",
    idea: "Improve app performance & order execution reliability",
    detail: "Reduce order failures, chart lag and app instability.",
  },
  {
    number: "02",
    idea: "Strengthen support and account recovery flows",
    detail: "Make KYC resolution, account access and withdrawals more dependable.",
  },
  {
    number: "03",
    idea: "Increase fee transparency with a clear in-app breakdown",
    detail: "Explain brokerage, DP charges and other deductions before they surprise customers.",
  },
];

type StageStatus =
  | "Pending"
  | "In Progress"
  | "Waiting for Approval"
  | "Completed"
  | "Failed";

type WorkflowStage = {
  number: string;
  name: string;
  description: string;
  phase: "Data" | "Analysis" | "Approval" | "Output";
  aliases: string[];
};

const workflowStages: WorkflowStage[] = [
  {
    number: "01",
    name: "Analysis Initiated",
    description: "The dashboard securely starts a new review intelligence run.",
    phase: "Data",
    aliases: ["Dashboard Trigger"],
  },
  {
    number: "02",
    name: "Customer Feedback Retrieval",
    description: "Retrieves the latest cleaned Groww review dataset.",
    phase: "Data",
    aliases: ["Google Sheets – Get Rows"],
  },
  {
    number: "03",
    name: "Feedback Consolidation",
    description: "Consolidates review records into a single analysis-ready collection.",
    phase: "Data",
    aliases: ["Aggregate"],
  },
  {
    number: "04",
    name: "Review Batch Preparation",
    description: "Splits the dataset into manageable batches for consistent processing.",
    phase: "Data",
    aliases: ["Batch Splitter"],
  },
  {
    number: "05",
    name: "Customer Sentiment Analysis",
    description: "Identifies sentiment, recurring themes and customer quotes in each batch.",
    phase: "Analysis",
    aliases: ["Basic LLM Chain 1"],
  },
  {
    number: "06",
    name: "Insight Consolidation",
    description: "Combines batch-level findings into a unified feedback picture.",
    phase: "Analysis",
    aliases: ["Aggregate 1"],
  },
  {
    number: "07",
    name: "Product Intelligence Generation",
    description: "Produces the overall product analysis and weekly product pulse.",
    phase: "Analysis",
    aliases: ["Basic LLM Chain 2"],
  },
  {
    number: "08",
    name: "Pricing & Fee Intelligence",
    description: "Scans reviews for pricing, brokerage and fee-related signals.",
    phase: "Analysis",
    aliases: ["Fee Scanner"],
  },
  {
    number: "09",
    name: "Intelligence Synthesis",
    description: "Merges sentiment analysis with pricing and fee intelligence.",
    phase: "Analysis",
    aliases: ["Merge"],
  },
  {
    number: "10",
    name: "Report Preparation",
    description: "Structures the final report, explainers and supporting evidence.",
    phase: "Analysis",
    aliases: ["Code in JavaScript3"],
  },
  {
    number: "11",
    name: "Human Review & Approval",
    description: "Pauses for a mandatory human review and approval decision.",
    phase: "Approval",
    aliases: ["Wait – Approval Form"],
  },
  {
    number: "12",
    name: "Approval Validation",
    description: "Verifies the approval outcome before any output is generated.",
    phase: "Approval",
    aliases: ["IF – Approval Check"],
  },
  {
    number: "13",
    name: "Product Report Generation",
    description: "Creates the approved product report in Google Docs.",
    phase: "Output",
    aliases: ["Google Docs"],
  },
  {
    number: "14",
    name: "Customer Communication Draft",
    description: "Prepares a customer clarification email draft without sending it.",
    phase: "Output",
    aliases: ["Gmail – Create Draft"],
  },
];

type LiveFlowStep = {
  number: string;
  title: string;
  description: string;
  icon: string;
};

const liveFlowSteps: LiveFlowStep[] = [
  { number: "01", title: "Collect Reviews", description: "Fetch and prepare the review dataset.", icon: "▤" },
  { number: "02", title: "Analyse Reviews", description: "Identify themes, sentiment and customer quotes.", icon: "▥" },
  { number: "03", title: "Generate Insights", description: "Prepare the saved or newly analysed pulse and fee explanation.", icon: "✧" },
  { number: "04", title: "Human Approval", description: "Review and approve the generated output.", icon: "◎" },
  { number: "05", title: "Create Deliverables", description: "Append the report and create a Gmail draft.", icon: "↗" },
];

const stageStatusStyles: Record<
  StageStatus,
  { badge: string; pill: string; dot: string; card: string }
> = {
  Pending: {
    badge: "border-[#e1e8e3] bg-[#f6f8f6] text-[#87938c]",
    pill: "bg-[#f2f5f3] text-[#718078]",
    dot: "bg-[#b9c4bd]",
    card: "border-[#e5ebe6]",
  },
  "In Progress": {
    badge: "border-[#cfe3d7] bg-[#eaf5ed] text-[#174b34]",
    pill: "bg-[#eaf5ed] text-[#174b34]",
    dot: "bg-[#2f8a58]",
    card: "border-[#bcd8c7] shadow-[0_1px_2px_rgba(18,61,44,0.06)]",
  },
  "Waiting for Approval": {
    badge: "border-[#eadfca] bg-[#fbf7ef] text-[#745b32]",
    pill: "bg-[#fbf3e2] text-[#8a641c]",
    dot: "bg-[#c49b60]",
    card: "border-[#e6d8bd]",
  },
  Completed: {
    badge: "border-[#cfe3d7] bg-[#eef7f1] text-[#285c3e]",
    pill: "bg-[#eaf5ed] text-[#1f6a43]",
    dot: "bg-[#3f9466]",
    card: "border-[#dfe8e1]",
  },
  Failed: {
    badge: "border-[#f0c9c2] bg-[#fdf1ef] text-[#a94e3d]",
    pill: "bg-[#fdf1ef] text-[#a94e3d]",
    dot: "bg-[#c05946]",
    card: "border-[#f0c9c2]",
  },
};

function normalizeStageLabel(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function findStageIndex(stage: string | undefined) {
  if (!stage) return -1;

  const target = normalizeStageLabel(stage);
  if (!target) return -1;

  const exact = workflowStages.findIndex((item) =>
    [item.name, ...item.aliases].some(
      (candidate) => normalizeStageLabel(candidate) === target
    )
  );

  if (exact !== -1) return exact;

  let bestIndex = -1;
  let bestLength = 0;

  workflowStages.forEach((item, index) => {
    [item.name, ...item.aliases].forEach((candidate) => {
      const normalized = normalizeStageLabel(candidate);
      if (
        normalized &&
        (target.includes(normalized) || normalized.includes(target)) &&
        normalized.length > bestLength
      ) {
        bestIndex = index;
        bestLength = normalized.length;
      }
    });
  });

  return bestIndex;
}

type RunState = "idle" | "starting" | "running" | "completed" | "failed";

type LiveRunStatus =
  | "Starting"
  | "Running"
  | "Waiting for Approval"
  | "Completed"
  | "Failed";

const runStatusStyles: Record<LiveRunStatus, { pill: string; dot: string }> = {
  Starting: {
    pill: "bg-[#f2f5f3] text-[#718078]",
    dot: "bg-[#b9c4bd]",
  },
  Running: {
    pill: "bg-[#eaf5ed] text-[#174b34]",
    dot: "bg-[#2f8a58]",
  },
  "Waiting for Approval": {
    pill: "bg-[#fbf3e2] text-[#8a641c]",
    dot: "bg-[#c49b60]",
  },
  Completed: {
    pill: "bg-[#eaf5ed] text-[#1f6a43]",
    dot: "bg-[#3f9466]",
  },
  Failed: {
    pill: "bg-[#fdf1ef] text-[#a94e3d]",
    dot: "bg-[#c05946]",
  },
};

function formatUpdatedAt(value: string | null | undefined) {
  if (!value) return "Not reported yet";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}



type DashboardAnalysis = {
  date?: string;
  last_checked?: string;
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
  run_id?: string;
  workflow_status?: string;
  workflow_stage?: string;
  updated_at?: string | null;
  date?: string;
  approval_status?: string;
  approval_url?: string;
  google_doc_id?: string;
  google_doc_url?: string;
  gmail_draft_id?: string;
  gmail_message_id?: string;
  google_doc_content?: string;
  gmail_subject?: string;
  gmail_body?: string;
};

function ReviewExplorer() {
  type ReviewDataset = Review & { dataset: "Original dataset" | "Newly collected" };
  type DatasetFilter = "All" | "Original" | "New";

  const [reviews, setReviews] = useState<ReviewDataset[]>([]);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("All");
  const [dataset, setDataset] = useState<DatasetFilter>("All");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      try {
        const [originalResponse, newResponse] = await Promise.all([
          fetch("/api/reviews", { cache: "no-store" }),
          fetch("/api/new-reviews", { cache: "no-store" }),
        ]);

        if (!originalResponse.ok || !newResponse.ok) {
          throw new Error("Could not load both review datasets.");
        }

        const [originalData, newData] = await Promise.all([
          originalResponse.json() as Promise<Review[]>,
          newResponse.json() as Promise<Review[]>,
        ]);

        const combined: ReviewDataset[] = [
          ...(Array.isArray(originalData)
            ? originalData.map((review) => ({ ...review, dataset: "Original dataset" as const }))
            : []),
          ...(Array.isArray(newData)
            ? newData.map((review) => ({ ...review, dataset: "Newly collected" as const }))
            : []),
        ].sort((a, b) => {
          const dateA = new Date(a.at).getTime();
          const dateB = new Date(b.at).getTime();
          if (!Number.isFinite(dateA) || !Number.isFinite(dateB)) return 0;
          return dateB - dateA;
        });

        if (!cancelled) setReviews(combined);
      } catch {
        if (!cancelled) setError("Unable to load the review datasets. Please refresh the page.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const newCount = reviews.filter((review) => review.dataset === "Newly collected").length;
  const originalCount = reviews.filter((review) => review.dataset === "Original dataset").length;
  const datasetReviews = reviews.filter((review) => {
    if (dataset === "Original") return review.dataset === "Original dataset";
    if (dataset === "New") return review.dataset === "Newly collected";
    return true;
  });

  const filtered = datasetReviews.filter((review) => {
    const matchesRating = rating === "All" || Number(review.score) === Number(rating);
    const matchesSearch =
      !search.trim() || (review.content || "").toLowerCase().includes(search.trim().toLowerCase());
    return matchesRating && matchesSearch;
  });

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: datasetReviews.filter((review) => Number(review.score) === stars).length,
  }));
  const maxRatingCount = Math.max(1, ...ratingCounts.map((item) => item.count));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleReviews = filtered.slice((page - 1) * pageSize, page * pageSize);

  function changeDataset(value: DatasetFilter) {
    setDataset(value);
    setPage(1);
    setRating("All");
  }

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function changeRating(value: string) {
    setRating(value);
    setPage(1);
  }

  const datasetOptions: { value: DatasetFilter; label: string; count: number }[] = [
    { value: "All", label: "All loaded reviews", count: reviews.length },
    { value: "Original", label: "Original dataset", count: originalCount },
    { value: "New", label: "Newly collected", count: newCount },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between xl:col-span-12">
        <div>
          <p className="font-semibold text-[#34443a]">Unified review explorer</p>
          <p className="mt-1 text-sm text-[#87938c]">
            Search and filter the original dataset and daily collected feedback in one place.
          </p>
        </div>
        <span className="w-fit rounded-full border border-[#dce7de] bg-white px-3 py-1.5 text-xs font-medium text-[#5c7564]">
          Source: Google Play Store
        </span>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-[#87938c]">Loading customer reviews...</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-red-600">{error}</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3 xl:col-span-12">
            {datasetOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => changeDataset(option.value)}
                aria-pressed={dataset === option.value}
                className={`rounded-xl border p-4 text-left transition ${
                  dataset === option.value
                    ? "border-[#8eae98] bg-[#edf5ef] ring-1 ring-[#b8d0bf]"
                    : "border-[#e3eae4] bg-white hover:border-[#b8cbbd]"
                }`}
              >
                <span className="block text-xs font-medium text-[#718078]">{option.label}</span>
                <span className="mt-1 block text-2xl font-semibold tabular-nums text-[#174b34]">
                  {option.count.toLocaleString("en-IN")}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col items-stretch gap-2 rounded-[24px] border border-[#dfe8e1] bg-white/90 p-3 shadow-[0_8px_28px_rgba(34,67,48,0.045)] backdrop-blur sm:flex-row sm:items-center xl:col-span-8">
            <input
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              placeholder="Search review keywords..."
              aria-label="Search customer reviews"
              className="h-10 min-w-0 flex-1 rounded-xl border border-[#dce5de] bg-white px-4 py-2 text-sm outline-none focus:border-[#123d2c]"
            />
            <select
              value={rating}
              onChange={(event) => changeRating(event.target.value)}
              aria-label="Filter by star rating"
              className="h-10 rounded-xl border border-[#dce5de] bg-white px-4 py-2 text-sm outline-none focus:border-[#123d2c]"
            >
              <option value="All">All ratings</option>
              {[5, 4, 3, 2, 1].map((stars) => (
                <option key={stars} value={String(stars)}>{stars} stars</option>
              ))}
            </select>
          </div>

          <div className="rounded-[24px] border border-[#dfe8e1] bg-[#edf5ef]/95 p-5 shadow-[0_8px_28px_rgba(34,67,48,0.045)] backdrop-blur xl:col-span-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#34443a]">Rating distribution</p>
              <p className="text-xs text-[#87938c]">
                {datasetReviews.length.toLocaleString("en-IN")} reviews in selected dataset
              </p>
            </div>
            <div className="space-y-3">
              {ratingCounts.map(({ stars, count }) => (
                <button
                  key={stars}
                  type="button"
                  onClick={() => changeRating(rating === String(stars) ? "All" : String(stars))}
                  className="grid w-full grid-cols-[48px_minmax(0,1fr)_56px] items-center gap-3 text-left"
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

          <div className="flex flex-wrap items-center justify-between gap-2 xl:col-span-12">
            <p className="text-sm text-[#718078]">
              Showing <strong>{filtered.length.toLocaleString("en-IN")}</strong> matching reviews
            </p>
            {(search || rating !== "All" || dataset !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRating("All");
                  setDataset("All");
                  setPage(1);
                }}
                className="text-xs font-semibold text-[#285c3e] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="space-y-3 xl:col-span-12">
            {visibleReviews.map((review) => (
              <article
                key={`${review.dataset}-${review.reviewId}`}
                className="rounded-xl border border-[#e3eae4] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#123d2c]">
                      {"★".repeat(Math.max(0, Math.min(5, Number(review.score) || 0)))}{" "}
                      <span className="text-xs text-[#718078]">{review.score}/5</span>
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      review.dataset === "Newly collected"
                        ? "bg-[#edf5ef] text-[#285c3e]"
                        : "bg-[#f1f3f1] text-[#68766d]"
                    }`}>
                      {review.dataset}
                    </span>
                  </div>
                  <span className="text-xs text-[#87938c]">{review.at}</span>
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
                No reviews match your selected filters.
              </p>
            )}
          </div>

          {filtered.length > 0 && (
            <div className="flex items-center justify-between gap-3 pt-3 xl:col-span-12">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-[#dce5de] px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-[#718078]">Page {page} of {totalPages}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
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



function ReviewThemeDistribution() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/reviews", { cache: "no-store" }),
      fetch("/api/new-reviews", { cache: "no-store" }),
    ])
      .then(async ([originalResponse, newResponse]) => {
        if (!originalResponse.ok || !newResponse.ok) {
          throw new Error("Could not load both review datasets");
        }
        const [originalReviews, newReviews] = await Promise.all([
          originalResponse.json() as Promise<Review[]>,
          newResponse.json() as Promise<Review[]>,
        ]);
        return [
          ...(Array.isArray(originalReviews) ? originalReviews : []),
          ...(Array.isArray(newReviews) ? newReviews : []),
        ];
      })
      .then((combinedReviews) => {
        if (!cancelled) setReviews(combinedReviews);
      })
      .catch(() => {
        if (!cancelled) setError("Theme distribution could not be loaded from both review datasets.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const categories = [
    { label: "Trading & app performance", color: "#e56b5d", match: /order|execution|trade|trading|chart|lag|slow|crash|hang|login|bug|glitch|server|freeze app/i },
    { label: "Support, KYC & funds access", color: "#e6a23c", match: /support|customer care|kyc|account|withdraw|withdrawal|deposit|fund|blocked|frozen|bank|refund/i },
    { label: "Fees & brokerage", color: "#8b78c6", match: /fee|charge|brokerage|dp charge|hidden charge|deduction|penalty|pricing|expensive|tax/i },
    { label: "Feature requests & product gaps", color: "#4c9db5", match: /feature|please add|need option|request|watchlist|tradingview|vwap|family account|upgrade|improve/i },
    { label: "Ease of use & positive feedback", color: "#65a879", match: /good app|great app|user friendly|easy to use|excellent|best app|smooth|simple|love this app|nice app/i },
  ];
  const counts = categories.map((category) => ({
    ...category,
    count: reviews.filter((review) => category.match.test(review.content || "")).length,
  }));
  const totalMatches = counts.reduce((sum, item) => sum + item.count, 0);
  let offset = 0;
  const gradient = counts.map((item) => {
    const start = offset;
    offset += totalMatches ? (item.count / totalMatches) * 100 : 0;
    return `${item.color} ${start}% ${offset}%`;
  }).join(", ");

  return (
    <section className="rounded-[28px] border border-[#e5e4d9] bg-[#fffefa]/95 p-6 shadow-[0_12px_30px_rgba(34,67,48,.055)] md:p-7 lg:col-span-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">Customer feedback breakdown</p>
          <h2 className="mt-1 text-xl font-semibold text-[#183e2b]">Theme-wise Analysis</h2>
          <p className="mt-1 text-xs text-[#87938c]">Keyword-based grouping across the original and newly collected review datasets.</p>
        </div>
        <span className="rounded-full bg-[#f1f4ec] px-3 py-1.5 text-[10px] font-semibold text-[#637568]">{loading ? "Loading reviews…" : `${reviews.length.toLocaleString("en-IN")} reviews scanned`}</span>
      </div>
      {error ? <p className="mt-5 text-sm text-red-600">{error}</p> : loading ? <p className="mt-5 text-sm text-[#87938c]">Calculating theme counts…</p> : (
        <div className="mt-6 grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] md:items-center">
          <div className="flex flex-col items-center gap-3">
            <div className="relative h-44 w-44 rounded-full" style={{ background: totalMatches ? `conic-gradient(${gradient})` : "#e8ece6" }}>
              <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-[#fffefa]">
                <span className="text-3xl font-semibold tabular-nums text-[#183e2b]">{totalMatches.toLocaleString("en-IN")}</span>
                <span className="text-[10px] text-[#87938c]">theme matches</span>
              </div>
            </div>
            <p className="text-center text-[10px] text-[#87938c]">A review can match more than one theme.</p>
          </div>
          <div className="space-y-4">
            {counts.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#34443a]">{item.label}</span>
                  <span className="text-xs font-semibold tabular-nums text-[#536259]">{item.count.toLocaleString("en-IN")}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#edf0e9]">
                  <div className="h-full rounded-full" style={{ width: `${totalMatches ? (item.count / Math.max(...counts.map((entry) => entry.count), 1)) * 100 : 0}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="mt-4 text-[10px] leading-4 text-[#87938c]">Counts combine the original and newly collected reviews. A review can match more than one theme, so category totals can overlap and should not be added as unique reviews.</p>
    </section>
  );
}

function parseTextList(value: string[] | string | undefined): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== "string" || !value.trim()) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // The workflow may return a newline-separated string instead of JSON.
  }

  return value
    .split(/\r?\n/)
    .map((item) => item.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}

function extractQuotedTexts(value: string | undefined): string[] {
  if (!value) return [];
  const matches = Array.from(value.matchAll(/[“"]([^”"\n]{16,})[”"]/g))
    .map((match) => match[1].trim())
    .filter(Boolean);
  return Array.from(new Set(matches)).slice(0, 3);
}

function feeSampleText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    const candidate = item.content ?? item.review ?? item.text ?? item.review_text;
    if (typeof candidate === "string") return candidate.trim();
  }
  return "";
}

type InsightsWorkspaceProps = {
  analysis: DashboardAnalysis | null;
  parsedThemes: string[];
  themeDetails: string[];
  analysisLoading: boolean;
  analysisError: string;
  newReviewCount: number | null;
  currentRunCompleted: boolean;
  outputs: DashboardOutputs | null;
};

function InsightsWorkspace({
  analysis,
  parsedThemes,
  themeDetails,
  analysisLoading,
  analysisError,
  newReviewCount,
  currentRunCompleted,
  outputs,
}: InsightsWorkspaceProps) {
  const [newReviews, setNewReviews] = useState<Review[]>([]);
  const [newReviewsLoading, setNewReviewsLoading] = useState(true);
  const [newReviewsError, setNewReviewsError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/new-reviews", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load newly collected reviews");
        return response.json() as Promise<Review[]>;
      })
      .then((data) => {
        if (!cancelled) setNewReviews(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setNewReviewsError(true);
      })
      .finally(() => {
        if (!cancelled) setNewReviewsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const validRatings = newReviews
    .map((review) => Number(review.score))
    .filter((score) => Number.isFinite(score) && score >= 1 && score <= 5);
  const averageRating = validRatings.length
    ? validRatings.reduce((total, score) => total + score, 0) / validRatings.length
    : null;
  const fourOrFiveStars = validRatings.filter((score) => score >= 4).length;
  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: validRatings.filter((score) => score === stars).length,
  }));
  const maxRatingCount = Math.max(1, ...ratingCounts.map((item) => item.count));

  const feeScan = (() => {
    if (!analysis?.fee_scan) return null;
    if (typeof analysis.fee_scan === "object") return analysis.fee_scan;
    try {
      return JSON.parse(analysis.fee_scan);
    } catch {
      return null;
    }
  })();
  const explanationBullets = parseTextList(analysis?.explanation_bullets);
  const sourceLinks = parseTextList(analysis?.source_links).filter((link) => /^https?:\/\//i.test(link));
  const customerQuotes = extractQuotedTexts(analysis?.review_analysis);
  const feeSamples = Array.isArray(feeScan?.sample_reviews)
    ? feeScan.sample_reviews.map(feeSampleText).filter(Boolean).slice(0, 3)
    : [];
  const hasApprovedDeliverables = currentRunCompleted && Boolean(
    outputs?.google_doc_url || outputs?.google_doc_id || outputs?.gmail_draft_id || outputs?.gmail_message_id
  );

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <section className="space-y-2 xl:col-span-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Product intelligence</p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Customer insights</h1>
        <p className="max-w-3xl text-sm leading-6 text-[#758179]">
          Explore findings from the saved review analysis and see newly collected feedback as a separate customer snapshot.
        </p>
      </section>

      <section className="space-y-4 xl:col-span-12">
        <div>
          <h2 className="text-xl font-semibold">Customer snapshot</h2>
          <p className="mt-1 text-sm text-[#87938c]">Saved analysis and collection totals, shown with their data sources.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-12">
          {[
            { label: "Total reviews collected", value: DISPLAY_METRICS.totalReviews.toLocaleString("en-IN"), note: "Total review collection" },
            { label: "Reviews analysed", value: DISPLAY_METRICS.reviewsAnalysed.toLocaleString("en-IN"), note: "Latest saved analysis" },
            { label: "Newly collected", value: newReviewCount === null ? "…" : newReviewCount.toLocaleString("en-IN"), note: "Separate daily feedback set" },
            { label: "Fee keyword matches", value: DISPLAY_METRICS.feeKeywordMatches.toLocaleString("en-IN"), note: "Signals, not verified complaints" },
          ].map((item) => (
            <article key={item.label} className="gi-bento-tile xl:col-span-3 rounded-[24px] border border-[#e5ebe6] bg-white/90 p-5">
              <p className="text-2xl font-semibold tabular-nums text-[#174b34]">{item.value}</p>
              <p className="mt-2 text-sm font-semibold">{item.label}</p>
              <p className="mt-1 text-xs text-[#87938c]">{item.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-12 xl:col-span-12">
        <article className="rounded-[28px] border border-[#d8e6dc] bg-[#edf5ef]/95 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#63806d]">Newly collected feedback</p>
              <h2 className="mt-2 text-xl font-semibold text-[#174b34]">Fresh customer perspective</h2>
            </div>
            <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#4d7059]">Separate dataset</span>
          </div>
          {newReviewsLoading ? (
            <p className="mt-5 text-sm text-[#718078]">Loading the latest collected feedback…</p>
          ) : newReviewsError ? (
            <p className="mt-5 text-sm text-[#718078]">The latest review ratings could not be loaded.</p>
          ) : validRatings.length ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/85 p-4">
                  <p className="text-2xl font-semibold tabular-nums text-[#174b34]">{averageRating?.toFixed(2)} / 5</p>
                  <p className="mt-1 text-xs text-[#718078]">Average star rating</p>
                </div>
                <div className="rounded-xl bg-white/85 p-4">
                  <p className="text-2xl font-semibold tabular-nums text-[#174b34]">{Math.round((fourOrFiveStars / validRatings.length) * 100)}%</p>
                  <p className="mt-1 text-xs text-[#718078]">4–5 star share</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {ratingCounts.map(({ stars, count }) => (
                  <div key={stars} className="grid grid-cols-[42px_minmax(0,1fr)_38px] items-center gap-3">
                    <span className="text-xs text-[#536b5b]">{stars} star</span>
                    <span className="h-2 overflow-hidden rounded-full bg-white">
                      <span className="block h-full rounded-full bg-[#6f9b7d]" style={{ width: `${(count / maxRatingCount) * 100}%` }} />
                    </span>
                    <span className="text-right text-xs tabular-nums text-[#718078]">{count}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-[#718078]">
                This is a rating-based snapshot of newly collected reviews, not an AI-assigned sentiment classification.
              </p>
            </>
          ) : (
            <p className="mt-5 text-sm text-[#718078]">No valid star ratings are available in the newly collected dataset yet.</p>
          )}
        </article>

        <article className="rounded-[28px] border border-[#e5ebe6] bg-white/90 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6 lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#769080]">Recurring themes</p>
          <h2 className="mt-2 text-xl font-semibold">What customers keep raising</h2>
          {parsedThemes.length ? (
            <div className="mt-5 space-y-4">
              {parsedThemes.slice(0, 5).map((theme, index) => (
                <div key={`${theme}-${index}`} className="flex gap-3 border-b border-[#edf0ed] pb-4 last:border-0 last:pb-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf5ef] text-xs font-bold text-[#285c3e]">{String(index + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#34443a]">{theme}</h3>
                    <p className="mt-1 text-sm leading-5 text-[#758179]">{themeDetails[index] ?? "Theme identified in the latest saved review analysis."}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-[#87938c]">Theme details will appear when the saved analysis is available.</p>
          )}
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-12 xl:col-span-12">
        <article className="rounded-[28px] border border-[#e5ebe6] bg-white/92 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-7 xl:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#769080]">Detailed findings</p>
          <h2 className="mt-2 text-xl font-semibold">Review analysis</h2>
          {analysis?.review_analysis ? (
            <div className="mt-4 max-h-[560px] overflow-auto whitespace-pre-wrap rounded-xl bg-[#f8faf8] p-4 text-sm leading-7 text-[#536259]">{analysis.review_analysis}</div>
          ) : (
            <p className="mt-4 text-sm text-[#87938c]">Detailed findings will appear here after a saved analysis is available.</p>
          )}
        </article>

        <div className="grid gap-4 xl:col-span-5">
          <article className="rounded-[28px] border border-[#e5ebe6] bg-white/92 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#769080]">Customer voice</p>
            <h2 className="mt-2 text-xl font-semibold">Review excerpts</h2>
            {customerQuotes.length ? (
              <div className="mt-4 space-y-4">
                {customerQuotes.map((quote, index) => (
                  <blockquote key={`${quote}-${index}`} className="border-l-2 border-[#80b895] pl-4 text-sm italic leading-6 text-[#536259]">“{quote}”</blockquote>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#87938c]">No quoted review excerpts were included in the saved analysis.</p>
            )}
          </article>

          <article className="rounded-[28px] border border-[#d8e6dc] bg-[#edf5ef]/95 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#63806d]">Pricing & fees</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="mt-2 text-xl font-semibold text-[#174b34]">Fee clarity signals</h2>
              <span className="rounded-full bg-[#edf5ef] px-3 py-1.5 text-[10px] font-semibold text-[#285c3e]">{DISPLAY_METRICS.feeKeywordMatches} keyword matches</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#536b5b]">{analysis?.identified_fee_issue || "The saved analysis has not returned a fee-related explanation yet."}</p>
            {explanationBullets.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm leading-6 text-[#536b5b]">
                {explanationBullets.map((bullet, index) => <li key={`${bullet}-${index}`} className="flex gap-2"><span className="text-[#5e8b6c]">•</span><span>{bullet}</span></li>)}
              </ul>
            )}
            {feeSamples.length > 0 && (
              <div className="mt-4 border-t border-[#d5e5d9] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#63806d]">Sample fee-related reviews</p>
                <div className="mt-3 space-y-3">
                  {feeSamples.map((sample: string, index: number) => <p key={`${sample}-${index}`} className="text-sm italic leading-6 text-[#536b5b]">“{sample}”</p>)}
                </div>
              </div>
            )}
            <p className="mt-4 text-xs leading-5 text-[#718078]">Keyword matches are signals for review, not confirmed fee complaints.</p>
          </article>
        </div>
      </section>

      {sourceLinks.length > 0 && (
        <section className="gi-bento-surface rounded-[28px] border border-[#e5ebe6] bg-white/90 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6 xl:col-span-12">
          <h2 className="font-semibold">Analysis sources</h2>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {sourceLinks.map((link, index) => <a key={`${link}-${index}`} href={link} target="_blank" rel="noreferrer" className="break-all text-sm font-medium text-[#285c3e] underline">Source {index + 1}</a>)}
          </div>
        </section>
      )}

      {(analysisError || analysisLoading) && (
        <p className={`text-sm xl:col-span-12 ${analysisError ? "text-red-600" : "text-[#87938c]"}`}>
          {analysisError || "Loading latest saved analysis…"}
        </p>
      )}

      <section className="grid gap-4 border-t border-[#dfe8e1] pt-8 xl:col-span-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Report library</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Reports & deliverables</h2>
          <p className="mt-1 text-sm text-[#758179]">Saved analysis outputs and approved files returned by the workflow.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <article className="rounded-[28px] border border-[#e5ebe6] bg-white/92 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Weekly Product Pulse</h3>
              <span className="rounded-full bg-[#edf5ef] px-3 py-1 text-[10px] font-semibold text-[#285c3e]">Week 2 of December 2026</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#536259]">{analysis?.weekly_pulse || "The Weekly Product Pulse will appear here when the latest saved analysis is available."}</p>
          </article>

          <article className="rounded-[28px] border border-[#e5ebe6] bg-white/92 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Fee Explainer</h3>
              <span className="rounded-full bg-[#f3f6f3] px-3 py-1 text-[10px] font-semibold text-[#68766d]">Latest saved analysis</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#536259]">{analysis?.identified_fee_issue || "The fee explainer will appear here when the saved analysis returns fee findings."}</p>
            {explanationBullets.length > 0 && <ul className="mt-3 space-y-2 text-sm leading-6 text-[#536259]">{explanationBullets.map((item, index) => <li key={`${item}-${index}`}>• {item}</li>)}</ul>}
          </article>
        </div>

        <article className="rounded-[28px] border border-[#e5ebe6] bg-white/92 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Approved deliverables</h3>
              <p className="mt-1 text-sm text-[#87938c]">Files created after the approval step for the current run.</p>
            </div>
            {currentRunCompleted && <span className="rounded-full bg-[#edf5ef] px-3 py-1 text-xs font-semibold text-[#285c3e]">Run completed</span>}
          </div>
          {hasApprovedDeliverables ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {outputs?.google_doc_url || outputs?.google_doc_id ? (
                <div className="rounded-xl border border-[#dce7de] bg-[#f8faf8] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm text-[#3477c5]">▤</span>
                    <span className="text-sm font-semibold text-[#174b34]">Weekly Product Pulse · Google Docs</span>
                  </div>
                  <span className="mt-2 block text-xs text-[#718078]">Approved product report created successfully.</span>
                  {outputs.google_doc_id && <span className="mt-2 block break-all text-[11px] text-[#87938c]">Document ID: {outputs.google_doc_id}</span>}
                </div>
              ) : null}
              {(outputs?.gmail_draft_id || outputs?.gmail_message_id) && (
                <div className="rounded-xl border border-[#dce7de] bg-[#f8faf8] p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#b34c42]">M</span>
                    <span className="text-sm font-semibold text-[#174b34]">Customer Communication · Gmail Draft</span>
                  </div>
                  <span className="mt-2 block text-xs text-[#718078]">Saved as a draft only; it has not been sent.</span>
                  <span className="mt-2 block break-all text-[11px] text-[#87938c]">Draft ID: {outputs.gmail_draft_id || outputs.gmail_message_id}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-[#f8faf8] p-4 text-sm leading-6 text-[#718078]">
              No approved deliverables are available in this session yet. They appear here after an analysis run is approved and the workflow returns its document and draft details.
            </p>
          )}
        </article>

        <p className="text-xs leading-5 text-[#87938c]">
          Archive limitation: the current dashboard outputs endpoint returns a run-specific result, not the full history of completed runs. This page therefore shows the latest saved analysis and deliverables returned for the current session; earlier run records are not yet available here.
        </p>
      </section>
    </div>
  );
}


type PdfDocument = import("jspdf").jsPDF;

function pdfSafeText(value: string): string {
  return String(value ?? "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\u00a0/g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "");
}

function stripHtmlForPdf(value: string): string {
  return String(value ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|section|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function drawPdfHeader(doc: PdfDocument, title: string, subtitle: string, dateLabel: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(235, 244, 237);
  doc.roundedRect(14, 13, pageWidth - 28, 37, 4, 4, "F");
  doc.setTextColor(50, 104, 70);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("PRODUCT INTELLIGENCE", 21, 23);
  doc.setTextColor(22, 61, 43);
  doc.setFontSize(18);
  doc.text(pdfSafeText(title), 21, 33);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(91, 112, 97);
  doc.text(pdfSafeText(`${subtitle}  |  ${dateLabel}`), 21, 43);
}

function addPdfPageFooters(doc: PdfDocument) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(222, 231, 223);
    doc.line(16, pageHeight - 15, pageWidth - 16, pageHeight - 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(132, 146, 136);
    doc.text("Customer feedback insights · Internal working document", 17, pageHeight - 9);
    doc.text(`${page} / ${pageCount}`, pageWidth - 17, pageHeight - 9, { align: "right" });
  }
}

function addPdfSectionHeading(doc: PdfDocument, title: string, y: number, addPage: () => void): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + 15 > pageHeight - 22) {
    addPage();
    y = 22;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(34, 83, 53);
  doc.text(pdfSafeText(title), 18, y);
  doc.setDrawColor(183, 210, 190);
  doc.line(18, y + 2.5, 192, y + 2.5);
  return y + 10;
}

function addPdfParagraph(
  doc: PdfDocument,
  value: string,
  y: number,
  addPage: () => void,
  opts: { indent?: number; fontSize?: number; color?: [number, number, number]; bold?: boolean; lineHeight?: number } = {}
): number {
  const indent = opts.indent ?? 0;
  const fontSize = opts.fontSize ?? 9.5;
  const lineHeight = opts.lineHeight ?? 4.8;
  const text = pdfSafeText(value.trim());
  if (!text) return y + 2;

  doc.setFont("helvetica", opts.bold ? "bold" : "normal");
  doc.setFontSize(fontSize);
  const color = opts.color ?? [61, 78, 66];
  doc.setTextColor(color[0], color[1], color[2]);
  const wrapped = doc.splitTextToSize(text, 174 - indent) as string[];
  for (const line of wrapped) {
    if (y + lineHeight > doc.internal.pageSize.getHeight() - 22) {
      addPage();
      y = 22;
      doc.setFont("helvetica", opts.bold ? "bold" : "normal");
      doc.setFontSize(fontSize);
      doc.setTextColor(color[0], color[1], color[2]);
    }
    doc.text(line, 18 + indent, y);
    y += lineHeight;
  }
  return y + 1;
}

function addPdfFormattedBody(doc: PdfDocument, body: string, y: number, addPage: () => void): number {
  const headingLabels = new Set([
    "WEEKLY PRODUCT PULSE",
    "KEY CUSTOMER THEMES",
    "IDENTIFIED FEE-RELATED ISSUE",
    "FEE EXPLAINER",
    "SOURCE LINKS",
    "TOP CUSTOMER THEMES",
    "FEE SCAN SUMMARY",
    "OFFICIAL REFERENCE LINKS",
  ]);
  const normalized = stripHtmlForPdf(body)
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n");
  const bodyLines = normalized.split("\n");

  for (const rawLine of bodyLines) {
    const line = rawLine.trim();
    if (!line) {
      y += 2.5;
      continue;
    }

    const upper = line.toUpperCase();
    if (headingLabels.has(upper) || (upper.length > 5 && upper === line && !/^https?:\/\//i.test(line))) {
      y = addPdfSectionHeading(doc, line, y + 2, addPage);
      continue;
    }

    const bulletMatch = line.match(/^(?:([0-9]+)[.)]|[-*•])\s*(.*)$/);
    if (bulletMatch) {
      const prefix = bulletMatch[1] ? `${bulletMatch[1]}.` : "-";
      y = addPdfParagraph(doc, `${prefix}  ${bulletMatch[2]}`, y, addPage, { indent: 4, fontSize: 9.2 });
      continue;
    }

    y = addPdfParagraph(doc, line, y, addPage, { fontSize: 9.2, lineHeight: 4.7 });
  }
  return y;
}

async function downloadWeeklyPulsePdf(weeklyPulse: string, dateLabel: string) {
  if (!weeklyPulse?.trim()) {
    window.alert("The latest Weekly Product Pulse is not available yet. Please refresh the dashboard.");
    return;
  }
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  drawPdfHeader(doc, "Weekly Product Pulse", "Weekly product update", dateLabel);
  let y = 62;
  const addPage = () => {
    doc.addPage();
    y = 22;
  };

  y = addPdfFormattedBody(doc, weeklyPulse, y, addPage);
  y = addPdfSectionHeading(doc, "TOP 3 PRODUCT ACTION IDEAS", y + 4, addPage);

  for (const action of PRODUCT_ACTION_IDEAS) {
    const titleLines = doc.splitTextToSize(pdfSafeText(action.idea), 158) as string[];
    const detailLines = doc.splitTextToSize(pdfSafeText(action.detail), 158) as string[];
    const cardHeight = 12 + titleLines.length * 5 + detailLines.length * 4.5;
    if (y + cardHeight > doc.internal.pageSize.getHeight() - 22) {
      addPage();
    }
    doc.setFillColor(246, 249, 245);
    doc.setDrawColor(222, 232, 223);
    doc.roundedRect(18, y - 3, 174, cardHeight, 3, 3, "FD");
    doc.setFillColor(40, 115, 66);
    doc.circle(26, y + 5, 3.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(action.number, 26, y + 6, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(35, 74, 49);
    doc.text(titleLines, 34, y + 5);
    y += 5 + titleLines.length * 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(103, 119, 106);
    doc.text(detailLines, 34, y);
    y += detailLines.length * 4.5 + 9;
  }

  addPdfPageFooters(doc);
  const safeDate = dateLabel.replace(/[^a-zA-Z0-9-]+/g, "_");
  doc.save(`Weekly_Product_Pulse_${safeDate}.pdf`);
}

async function downloadCustomerCommunicationPdf(subject: string, body: string, dateLabel: string) {
  if (!body?.trim()) {
    window.alert("Customer communication text is not available for this run yet.");
    return;
  }
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  drawPdfHeader(doc, "Customer Communication", "Gmail draft · Not sent", dateLabel);
  let y = 60;
  const addPage = () => {
    doc.addPage();
    y = 22;
  };

  if (subject?.trim()) {
    y = addPdfParagraph(doc, `Subject: ${subject}`, y, addPage, { bold: true, fontSize: 9.5, color: [37, 82, 52] });
    y += 3;
  }
  addPdfFormattedBody(doc, body, y, addPage);
  addPdfPageFooters(doc);
  const safeDate = dateLabel.replace(/[^a-zA-Z0-9-]+/g, "_");
  doc.save(`Customer_Communication_${safeDate}.pdf`);
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("Home");
  const [analysis, setAnalysis] = useState<DashboardAnalysis | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [analysisError, setAnalysisError] = useState("");
  const [outputs, setOutputs] = useState<DashboardOutputs | null>(null);
  const [currentRunId, setCurrentRunId] = useState("");
  const [runState, setRunState] = useState<RunState>("idle");
  const [runLoading, setRunLoading] = useState(false);
  const [runMessage, setRunMessage] = useState("");
  const [runError, setRunError] = useState("");
  const [runSyncMessage, setRunSyncMessage] = useState("");
  const [newReviewCount, setNewReviewCount] = useState<number | null>(null);
  const [newReviewCountError, setNewReviewCountError] = useState(false);

  useEffect(() => {
    if (!currentRunId || runState !== "running") return;

    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function checkForThisRun() {
      try {
        const response = await fetch(`/api/outputs?runId=${encodeURIComponent(currentRunId)}`, { cache: "no-store" });

        if (!response.ok) {
          if (!stopped) {
            setRunSyncMessage("Live status is temporarily unavailable. Retrying…");
          }
        } else {
          const data = (await response.json()) as DashboardOutputs;

          if (data?.found && data.run_id === currentRunId) {
            setOutputs(data);
            setRunSyncMessage("");

            const status = (data.workflow_status || "").toLowerCase();

            if (status === "completed") {
              setRunState("completed");
              setRunMessage("This run has completed. Deliverables for this run are shown below.");
              return;
            }

            if (status === "failed") {
              setRunState("failed");
              setRunSyncMessage("");
              setRunError(data.workflow_stage || "The workflow failed. Check the n8n execution for details.");
              return;
            }
          } else if (!stopped) {
            setRunSyncMessage("Waiting for this run’s progress record…");
          }
        }
      } catch {
        if (!stopped) {
          setRunSyncMessage("Live status is temporarily unavailable. Retrying…");
        }
      }

      if (!stopped) timer = setTimeout(checkForThisRun, 5000);
    }

    void checkForThisRun();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [currentRunId, runState]);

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
    if (runState !== "completed") return;
    let cancelled = false;
    setAnalysisLoading(true);

    fetch("/api/analysis?refresh=1", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not refresh the completed analysis");
        return response.json() as Promise<DashboardAnalysis>;
      })
      .then((data) => {
        if (!cancelled) {
          setAnalysis(data);
          setAnalysisError("");
        }
      })
      .catch(() => {
        if (!cancelled) setAnalysisError("The latest run completed, but its saved analysis could not be refreshed.");
      })
      .finally(() => {
        if (!cancelled) setAnalysisLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [runState]);

  useEffect(() => {
    fetch("/api/new-reviews", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load new reviews");
        return response.json();
      })
      .then((data: Review[]) => setNewReviewCount(data.length))
      .catch(() => setNewReviewCountError(true));
  }, []);


  async function startAnalysis() {
    if (runLoading || (runState === "running" && liveStatus !== "Waiting for Approval")) return;
    setRunLoading(true);
    setRunState("starting");
    setCurrentRunId("");
    setOutputs(null);
    setRunMessage("");
    setRunError("");
    setRunSyncMessage("");
    try {
      const response = await fetch("/api/run-analysis", { method: "POST" });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(data?.error || "The workflow is already running or the server has temporarily limited a new run. Please try again shortly.");
        }
        throw new Error(data?.error || "Unable to start the analysis workflow.");
      }
      if (!data?.runId) {
        throw new Error("The workflow was triggered, but no run ID was returned. The dashboard cannot safely match its outputs yet.");
      }
      setCurrentRunId(String(data.runId));
      setRunState("running");
      setRunMessage("Workflow started. Live progress for this run is shown below. Previous outputs stay hidden.");
    } catch (error) {
      setRunState("failed");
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

  const homeCustomerQuotes = extractQuotedTexts(analysis?.review_analysis);

  const themeDetails = [
    "Order execution, chart lag, app stability and live market feeds.",
    "KYC friction, blocked accounts, delayed withdrawals and support.",
    "DP charges, brokerage, unexpected deductions and unclear pricing.",
    "Feature requests and product gaps raised by customers.",
    "Positive feedback about ease of use and beginner-friendly experience.",
  ];

  const stageStatuses: StageStatus[] = (() => {
    const statuses: StageStatus[] = workflowStages.map(() => "Pending" as StageStatus);
    const rawStatus = normalizeStageLabel(outputs?.workflow_status || "");
    const rawStage = normalizeStageLabel(outputs?.workflow_stage || "");

    if (runState === "completed" || rawStatus === "completed") {
      return statuses.map(() => "Completed" as StageStatus);
    }

    const isFailed = runState === "failed" || rawStatus === "failed";
    const isWaiting = rawStatus.includes("approval") || rawStatus.includes("waiting") ||
      rawStage.includes("approval") || rawStage.includes("waiting");
    const isRunning = runState === "running" || rawStatus === "running" || rawStatus === "in progress";

    let activeIndex = findStageIndex(outputs?.workflow_stage);
    if (rawStage.includes("starting workflow")) activeIndex = 0;
    else if (rawStage.includes("analysing new reviews") || rawStage.includes("analyzing new reviews")) activeIndex = 4;
    else if (rawStage.includes("reusing saved report")) activeIndex = 9;
    if (isWaiting) activeIndex = 10;

    if (activeIndex < 0) {
      if (isFailed) {
        // The current backend does not persist a failed node name. Keep the failure visible
        // without pretending that a specific n8n node was identified.
        return statuses;
      }
      if (!isRunning && runState !== "starting") return statuses;
      activeIndex = 0;
    }

    for (let index = 0; index < activeIndex; index++) statuses[index] = "Completed";
    statuses[activeIndex] = isFailed
      ? "Failed"
      : isWaiting
        ? "Waiting for Approval"
        : "In Progress";
    return statuses;
  })();

  const liveStatus: LiveRunStatus = (() => {
    const rawStatus = normalizeStageLabel(outputs?.workflow_status || "");
    const rawStage = normalizeStageLabel(outputs?.workflow_stage || "");

    if (runState === "completed" || rawStatus === "completed") return "Completed";
    if (runState === "failed" || rawStatus === "failed") return "Failed";
    if (rawStatus.includes("approval") || rawStatus.includes("waiting") || rawStage.includes("approval") || rawStage.includes("waiting")) {
      return "Waiting for Approval";
    }
    if (runState === "running" || rawStatus === "running" || rawStatus === "in progress") return "Running";
    return "Starting";
  })();

  const liveFlowStatuses: StageStatus[] = (() => {
    const statuses: StageStatus[] = liveFlowSteps.map(() => "Pending" as StageStatus);
    const rawStage = normalizeStageLabel(outputs?.workflow_stage || "");

    if (liveStatus === "Completed") return statuses.map(() => "Completed" as StageStatus);
    if (liveStatus === "Failed") {
      const failedIndex = rawStage.includes("gmail") || rawStage.includes("google docs") ? 4
        : rawStage.includes("approval") ? 3
        : rawStage.includes("report") || rawStage.includes("fee") || rawStage.includes("reuse") ? 2
        : rawStage.includes("analys") ? 1
        : rawStage.includes("start") ? 0 : -1;
      if (failedIndex >= 0) {
        for (let i = 0; i < failedIndex; i++) statuses[i] = "Completed";
        statuses[failedIndex] = "Failed";
      }
      return statuses;
    }
    if (liveStatus === "Waiting for Approval") {
      statuses[0] = "Completed";
      statuses[1] = "Completed";
      statuses[2] = "Completed";
      statuses[3] = "Waiting for Approval";
      return statuses;
    }
    if (liveStatus === "Starting" || rawStage.includes("starting workflow")) {
      statuses[0] = "In Progress";
      return statuses;
    }
    if (rawStage.includes("analysing new reviews") || rawStage.includes("analyzing new reviews")) {
      statuses[0] = "Completed";
      statuses[1] = "In Progress";
      return statuses;
    }
    if (rawStage.includes("reusing saved report")) {
      statuses[0] = "Completed";
      statuses[1] = "Completed";
      statuses[2] = "In Progress";
      return statuses;
    }
    if (runState === "running") statuses[0] = "In Progress";
    return statuses;
  })();
  const liveFlowCompletedCount = liveFlowStatuses.filter((status) => status === "Completed").length;

  const isCurrentRunOutput =
    Boolean(outputs?.found) && outputs?.run_id === currentRunId;

  const isCurrentRunCompleted =
    runState === "completed" &&
    isCurrentRunOutput &&
    (outputs?.workflow_status || "").toLowerCase() === "completed";

  const hasGoogleOutput = Boolean(outputs?.google_doc_id || outputs?.google_doc_url);
  const hasGmailOutput = Boolean(
    outputs?.gmail_draft_id || outputs?.gmail_message_id
  );

  const liveTitle =
    liveStatus === "Starting"
      ? "Preparing this run"
      : liveStatus === "Running"
        ? "Analysing customer feedback"
        : liveStatus === "Waiting for Approval"
          ? "Awaiting human approval"
          : liveStatus === "Completed"
            ? "Run completed"
            : "Run did not complete";

  return (
    <main className="relative isolate min-h-screen bg-[linear-gradient(135deg,#faf8f1_0%,#f6f6ef_52%,#f8f3e8_100%)] text-[#172b22]">
      <style>{`
        @keyframes gi-float-a {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-8deg) scale(1); }
          50% { transform: translate3d(30px, -34px, 0) rotate(12deg) scale(1.08); }
        }
        @keyframes gi-float-b {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(9deg) scale(1); }
          50% { transform: translate3d(-34px, 26px, 0) rotate(-13deg) scale(.94); }
        }
        @keyframes gi-float-c {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
          50% { transform: translate3d(26px, -30px, 0) rotate(15deg); }
        }
        @keyframes gi-float-d {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(10deg); }
          50% { transform: translate3d(-20px, -36px, 0) rotate(-11deg); }
        }
        @keyframes gi-orbit-glow {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: .22; }
          50% { transform: translate3d(18px, -16px, 0) scale(1.12); opacity: .34; }
        }
        .gi-ambient-icon {
          position: absolute;
          color: #34764f;
          opacity: .46;
          filter: drop-shadow(0 6px 10px rgba(38, 92, 58, .10));
          will-change: transform;
          pointer-events: none;
        }
        .gi-ambient-a { animation: gi-float-a 13s ease-in-out infinite; }
        .gi-ambient-b { animation: gi-float-b 17s ease-in-out infinite; }
        .gi-ambient-c { animation: gi-float-c 15s ease-in-out infinite; }
        .gi-ambient-d { animation: gi-float-d 19s ease-in-out infinite; }
        .gi-ambient-glow {
          position: absolute;
          width: 220px;
          height: 220px;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(125, 177, 141, .25) 0%, rgba(125, 177, 141, 0) 72%);
          filter: blur(4px);
          animation: gi-orbit-glow 18s ease-in-out infinite;
        }
        .gi-bento-page article,
        .gi-bento-page .gi-bento-surface {
          box-shadow: 0 10px 30px rgba(34, 67, 48, .055);
          backdrop-filter: blur(10px);
        }
        .gi-bento-page article { transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease; }
        .gi-bento-page article:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 36px rgba(34, 67, 48, .085);
          border-color: rgba(139, 177, 149, .75);
        }
        .gi-bento-tile { min-height: 124px; }
        .gi-flow-card { min-height: 150px; }
        .gi-flow-card-active { box-shadow: 0 12px 28px rgba(42, 111, 70, .12); }
        @keyframes gi-flow-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(47, 138, 88, .18); } 50% { box-shadow: 0 0 0 7px rgba(47, 138, 88, 0); } }
        .gi-flow-pulse { animation: gi-flow-pulse 2.1s ease-out infinite; }
        @media (max-width: 639px) {
          .gi-ambient-icon { opacity: .30; }
          .gi-ambient-glow { width: 150px; height: 150px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .gi-ambient-icon, .gi-ambient-glow, .gi-flow-pulse { animation: none !important; }
          .gi-bento-page article { transition: none !important; }
          .gi-bento-page article:hover { transform: none !important; }
        }
      `}</style>

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
        <div className="gi-ambient-glow left-[-55px] top-[18%]" />
        <div className="gi-ambient-glow right-[-70px] top-[58%]" />
        <svg className="gi-ambient-icon gi-ambient-a left-[2%] top-[14%] h-20 w-20 sm:h-28 sm:w-28" viewBox="0 0 64 64" fill="none">
          <path d="M10 52V34h9v18M27 52V23h9v29M44 52V12h9v40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m9 25 14-9 11 3 19-12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 7h9v9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <svg className="gi-ambient-icon gi-ambient-b right-[2%] top-[27%] h-20 w-20 sm:h-28 sm:w-28" viewBox="0 0 64 64" fill="none">
          <path d="M11 15.5A7.5 7.5 0 0 1 18.5 8h27A7.5 7.5 0 0 1 53 15.5v20a7.5 7.5 0 0 1-7.5 7.5H29l-11 8v-8a7.5 7.5 0 0 1-7-7.5v-20Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21 22h22M21 31h15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        <svg className="gi-ambient-icon gi-ambient-c left-[2%] top-[64%] h-16 w-16 sm:h-24 sm:w-24" viewBox="0 0 64 64" fill="none">
          <path d="M32 7 38.5 23.5 56 25 42.5 36.5 46.5 54 32 44.5 17.5 54 21.5 36.5 8 25l17.5-1.5L32 7Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>

        <svg className="gi-ambient-icon gi-ambient-d right-[3%] top-[70%] h-16 w-16 sm:h-24 sm:w-24" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="2.5" />
          <path d="M39 23c-1.5-2-4-3-7-3-4 0-7 2-7 5 0 8 16 4 16 13 0 3-3 6-9 6-3 0-6-1-8-3M32 15v34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        <svg className="gi-ambient-icon gi-ambient-b left-[46%] top-[8%] hidden h-14 w-14 sm:block sm:h-20 sm:w-20" viewBox="0 0 64 64" fill="none">
          <path d="M32 8v48M8 32h48M15 15l34 34M49 15 15 49" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="12" stroke="currentColor" strokeWidth="2.5" />
        </svg>

        <svg className="gi-ambient-icon gi-ambient-c bottom-[8%] right-[22%] hidden h-16 w-16 sm:block sm:h-24 sm:w-24" viewBox="0 0 64 64" fill="none">
          <path d="M12 48V33M25 48V22M38 48V28M51 48V12" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="m10 22 14-8 13 4 17-11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <svg className="gi-ambient-icon gi-ambient-d right-[2%] top-[48%] hidden h-16 w-16 sm:block sm:h-24 sm:w-24" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="23" stroke="currentColor" strokeWidth="2.5" />
          <path d="M32 18v14l10 7M20 9l-6 6M44 9l6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg className="gi-ambient-icon gi-ambient-a left-[19%] bottom-[8%] hidden h-14 w-14 sm:block sm:h-20 sm:w-20" viewBox="0 0 64 64" fill="none">
          <path d="M32 7 38 23l17 2-13 12 4 18-14-9-14 9 4-18L9 25l17-2 6-16Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
        <svg className="gi-ambient-icon gi-ambient-b left-[3%] top-[43%] hidden h-14 w-14 sm:block sm:h-20 sm:w-20" viewBox="0 0 64 64" fill="none">
          <path d="M9 48h46M13 40l10-12 9 7 18-22" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 13h10v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg className="gi-ambient-icon gi-ambient-c right-[16%] bottom-[7%] hidden h-14 w-14 sm:block sm:h-20 sm:w-20" viewBox="0 0 64 64" fill="none">
          <rect x="9" y="15" width="46" height="34" rx="8" stroke="currentColor" strokeWidth="2.5" />
          <path d="M18 26h28M18 35h19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="relative z-10 flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col overflow-hidden bg-[linear-gradient(180deg,#103d2b_0%,#0d3425_58%,#0a2d20_100%)] px-4 py-6 text-white shadow-[8px_0_32px_rgba(17,61,43,.10)] lg:flex">
          <div className="px-2">
            <div className="min-w-0">
              <p className="text-[17px] font-semibold tracking-tight">Groww</p>
              <p className="text-xs text-[#c4d9ca]">Product Intelligence</p>
            </div>
          </div>
          <p className="mt-11 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8fb49a]">Workspace</p>
          <nav aria-label="Main navigation" className="mt-3 space-y-2">
            {([
              ["Home", "⌂"],
              ["Reviews", "▤"],
              ["Insights", "▥"],
              ["How It Works", "⬡"],
            ] as [Tab, string][]).map(([item, glyph]) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                aria-current={tab === item ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition ${
                  tab === item
                    ? "bg-[#dcebdc] text-[#123d2c] shadow-[0_5px_16px_rgba(0,0,0,.10)]"
                    : "text-[#e0ece3] hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center text-xl leading-none">{glyph}</span>
                <span>{item}</span>
              </button>
            ))}
          </nav>
          <div className="mt-auto px-2 pb-1">
            <div className="mb-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
              <p className="text-xs font-semibold text-[#e5f0e7]">Customer feedback, decoded.</p>
              <p className="mt-1 text-[11px] leading-5 text-[#a8c5af]">Turning public reviews into product and support priorities.</p>
            </div>
            <svg aria-hidden="true" viewBox="0 0 220 112" className="h-auto w-full text-[#8fbd9a] opacity-75" fill="none">
              <path d="M0 94C34 85 42 105 76 79C107 55 116 74 140 46C161 22 178 35 220 5V112H0V94Z" fill="url(#giSidebarFill)" />
              <path d="M9 92 46 77 78 82 114 52 148 57 190 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M177 24h13v13" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <defs><linearGradient id="giSidebarFill" x1="110" y1="5" x2="110" y2="112" gradientUnits="userSpaceOnUse"><stop stopColor="#7eb88c" stopOpacity=".46"/><stop offset="1" stopColor="#7eb88c" stopOpacity="0"/></linearGradient></defs>
            </svg>
            <p className="mt-2 px-1 text-[10px] text-[#8eaf96]">Groww Product Intelligence · Prototype</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-[#e5e6db] bg-[#fbfaf5]/95 px-4 py-3 backdrop-blur lg:hidden">
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-[#123d2c]">Groww Product Intelligence</p>
              <p className="text-[11px] text-[#718078]">Customer feedback, decoded.</p>
            </div>
            <nav aria-label="Main navigation" className="mt-3 flex w-full gap-1 overflow-x-auto rounded-xl bg-[#edf0e8] p-1">
              {(["Home", "Reviews", "Insights", "How It Works"] as Tab[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  aria-current={tab === item ? "page" : undefined}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-[11px] font-semibold transition ${tab === item ? "bg-[#123d2c] text-white shadow-sm" : "text-[#65736b] hover:text-[#123d2c]"}`}
                >
                  {item}
                </button>
              ))}
            </nav>
          </header>

      <div className="gi-bento-page relative z-10 mx-auto w-full max-w-[1680px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9 xl:px-10">
        <div className="mb-5 hidden items-center justify-between gap-3 lg:flex">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#809080]">Groww Product Intelligence</p><p className="mt-1 text-xs text-[#8a958a]">Customer feedback workspace</p></div>

        </div>
        {tab === "Home" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="relative isolate overflow-hidden rounded-[30px] border border-[#d7e4d7] bg-[linear-gradient(112deg,#f8f7ec_0%,#eff5e9_54%,#e3f0e5_100%)] shadow-[0_16px_42px_rgba(34,67,48,0.075)] lg:col-span-12">
              <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#d2e8d5]/55 blur-3xl" />
              <div className="pointer-events-none absolute bottom-[-105px] left-[38%] h-56 w-56 rounded-full bg-[#f2e9ce]/65 blur-3xl" />
              <div className="relative flex min-h-[218px] flex-col gap-4 px-6 pb-6 pt-16 sm:px-8 sm:pb-7 md:min-h-[230px] md:flex-row md:items-center md:justify-between md:gap-6 md:px-9 md:pt-9 lg:px-11">
                <div className="relative z-10 max-w-[560px] shrink-0 md:w-[53%]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718b75] sm:text-xs">Product intelligence</p>
                  <h1 className="mt-2 text-[27px] font-semibold leading-[1.12] tracking-tight text-[#172d21] sm:text-3xl md:text-[2.45rem]">
                    Turn customer reviews into<br className="hidden sm:block"/> product insights
                  </h1>
                  <p className="mt-3 max-w-[470px] text-xs leading-5 text-[#52685a] sm:text-sm sm:leading-6">
                    Analyse feedback, spot issues, and create actionable updates for Product &amp; Support teams.
                  </p>
                  {runMessage && <p className="mt-2 text-xs font-medium text-[#247344]">{runMessage}</p>}
                  {runError && <p className="mt-2 text-xs text-red-600">{runError}</p>}
                  <button onClick={startAnalysis} disabled={runLoading || (runState === "running" && liveStatus !== "Waiting for Approval")} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#11623b] px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(24,87,51,.16)] transition hover:bg-[#0e5333] disabled:cursor-not-allowed disabled:opacity-60">
                    <span aria-hidden="true">▶</span>
                    {runLoading ? "Starting workflow…" : runState === "running" && liveStatus !== "Waiting for Approval" ? "Analysis in progress…" : liveStatus === "Waiting for Approval" ? "Start Another Analysis" : "Analyse Reviews"}
                  </button>
                </div>

                <div className="relative mx-auto w-full max-w-[410px] flex-1 md:mx-0 md:w-[43%]" aria-hidden="true">
                  <svg viewBox="0 0 440 220" className="h-auto w-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="225" cy="188" rx="154" ry="17" fill="#bdd5c1" opacity=".30"/>
                    <circle cx="359" cy="56" r="38" fill="#d7eadb" opacity=".85"/>
                    <circle cx="74" cy="153" r="29" fill="#e7f1e4" opacity=".95"/>
                    <path d="M375 24l5-10M385 35l12-2M362 17l-1-11M43 60l-8-9M54 51l2-11" stroke="#629873" strokeWidth="2.4" strokeLinecap="round"/>
                    <path d="M76 173c10-8 17-7 27-1M352 94c7-9 14-11 22-9" stroke="#8ab997" strokeWidth="2" strokeLinecap="round"/>

                    <g transform="translate(174 10) rotate(5 61 98)">
                      <rect x="4" y="2" width="126" height="194" rx="25" fill="#398566"/>
                      <rect x="10" y="8" width="114" height="182" rx="21" fill="#fbfdf9"/>
                      <rect x="48" y="10" width="38" height="7" rx="3.5" fill="#b5d4bf"/>
                      <circle cx="67" cy="179" r="4" fill="#d9e8db"/>
                      <text x="25" y="39" fill="#416d50" fontSize="9" fontWeight="700" letterSpacing="1">CUSTOMER SIGNALS</text>
                      <rect x="24" y="51" width="86" height="87" rx="12" fill="#edf5ed"/>
                      <path d="M34 121h66M34 103h66M34 85h66" stroke="#d8e7da" strokeWidth="1"/>
                      <rect x="39" y="101" width="8" height="20" rx="3" fill="#a2c9ad"/>
                      <rect x="55" y="89" width="8" height="32" rx="3" fill="#6eaa81"/>
                      <rect x="71" y="77" width="8" height="44" rx="3" fill="#31794d"/>
                      <rect x="87" y="66" width="8" height="55" rx="3" fill="#80b88f"/>
                      <path d="M34 111c13-4 18-11 28-17 9-6 16-9 31-18" stroke="#175a37" strokeWidth="2.6" strokeLinecap="round"/>
                      <path d="M84 76h9v9" stroke="#175a37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <rect x="25" y="149" width="59" height="5" rx="2.5" fill="#d4e6d6"/>
                      <rect x="25" y="160" width="78" height="5" rx="2.5" fill="#e3ece2"/>
                    </g>

                    <g transform="translate(16 32)">
                      <path d="M14 0h118a14 14 0 0 1 14 14v35a14 14 0 0 1-14 14H57L39 78V63H14A14 14 0 0 1 0 49V14A14 14 0 0 1 14 0Z" fill="#fffefa" stroke="#d3e3d4" strokeWidth="1.5"/>
                      <g transform="translate(17 15)" fill="#e4b94e">
                        <path d="m7 0 2 5.5 6 .4-4.7 3.6 1.7 5.8L7 12l-5 3.3 1.7-5.8L-1 5.9l6-.4L7 0Z"/>
                        <path d="m27 0 2 5.5 6 .4-4.7 3.6 1.7 5.8L27 12l-5 3.3 1.7-5.8L19 5.9l6-.4L27 0Z"/>
                        <path d="m47 0 2 5.5 6 .4-4.7 3.6 1.7 5.8L47 12l-5 3.3 1.7-5.8L39 5.9l6-.4L47 0Z"/>
                        <path d="m67 0 2 5.5 6 .4-4.7 3.6 1.7 5.8L67 12l-5 3.3 1.7-5.8L59 5.9l6-.4L67 0Z"/>
                        <path d="m87 0 2 5.5 6 .4-4.7 3.6 1.7 5.8L87 12l-5 3.3 1.7-5.8L79 5.9l6-.4L87 0Z"/>
                      </g>
                      <rect x="18" y="41" width="88" height="4.5" rx="2.25" fill="#bedac2"/>
                      <rect x="18" y="51" width="60" height="4.5" rx="2.25" fill="#e1ece0"/>
                    </g>

                    <g transform="translate(306 105)">
                      <path d="M12 0h104a12 12 0 0 1 12 12v42a12 12 0 0 1-12 12H41L24 80V66H12A12 12 0 0 1 0 54V12A12 12 0 0 1 12 0Z" fill="#fffefa" stroke="#d3e3d4" strokeWidth="1.5"/>
                      <circle cx="24" cy="23" r="6" fill="#8dbb99"/>
                      <rect x="38" y="19" width="61" height="5" rx="2.5" fill="#a8cdb0"/>
                      <rect x="18" y="37" width="83" height="4.5" rx="2.25" fill="#d4e5d6"/>
                      <rect x="18" y="48" width="66" height="4.5" rx="2.25" fill="#e5eee4"/>
                    </g>

                    <g transform="translate(116 146)">
                      <path d="M0 24l13-13 10 7 13-18" stroke="#5b9b6e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M28 0h8v8" stroke="#5b9b6e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </g>
                    <g transform="translate(392 86)" stroke="#68a17a" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M0 0v14M-7 7h14"/>
                    </g>
                  </svg>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 lg:col-span-12">
              {[
                [DISPLAY_METRICS.totalReviews.toLocaleString("en-IN"), "Total reviews collected", "Total review collection"],
                [DISPLAY_METRICS.reviewsAnalysed.toLocaleString("en-IN"), "Reviews analysed", "Latest saved analysis"],
                [DISPLAY_METRICS.feeKeywordMatches.toLocaleString("en-IN"), "Fee keyword matches", "Signals, not confirmed complaints"],
                [String(DISPLAY_METRICS.recurringThemes), "Recurring themes", "From latest analysis"],
                [String(DISPLAY_METRICS.productActionIdeas), "Product action ideas", "Included in the weekly pulse"],
              ].map(([value, label, note]) => (
                <article key={label} className="gi-bento-tile rounded-[22px] border border-[#e5e4d9] bg-[#fffefa]/95 p-4 shadow-[0_8px_24px_rgba(53,67,49,.055)] sm:p-5">
                  <p className="text-2xl font-semibold tracking-tight text-[#123d2c] sm:text-3xl">{value}</p>
                  <p className="mt-2 text-xs font-semibold leading-5 text-[#34443a] sm:text-sm">{label}</p>
                  <p className="mt-1 text-[10px] leading-4 text-[#87938c] sm:text-xs">{note}</p>
                </article>
              ))}
            </section>

            <section className="rounded-[28px] border border-[#dce7de] bg-[#fffefa]/95 p-5 shadow-[0_12px_30px_rgba(34,67,48,.055)] backdrop-blur sm:p-6 lg:col-span-12">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">Customer feedback snapshot</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#183e2b]">Latest Customer Voice</h2>
                <p className="mt-1 text-xs leading-5 text-[#758179]">A concise read on what customers are experiencing across the app.</p>
              </div>
              <p className="mt-4 max-w-5xl text-sm leading-7 text-[#536259]">
                {LATEST_CUSTOMER_VOICE}
              </p>
              <p className="mt-3 text-[10px] leading-4 text-[#87938c]">Summary of customer-reported experiences; individual reports are not independently verified.</p>
            </section>

            {runState !== "idle" && (
              <section className="overflow-hidden rounded-[28px] border border-[#e2e3d7] bg-[#fffefa]/95 p-5 shadow-[0_14px_34px_rgba(53,67,49,.065)] backdrop-blur sm:p-6 lg:col-span-12">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[#729179]">
                      <span className="text-xl">ϟ</span>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em]">Live workflow · Analyse Reviews</p>
                    </div>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#123d2c] sm:text-2xl">{liveTitle}</h2>
                    <p className="mt-1 text-xs text-[#7b887f]">{currentRunId ? `Run ${currentRunId}` : "Preparing your review intelligence run"}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${runStatusStyles[liveStatus].pill}`}>
                      <span className={`h-2 w-2 rounded-full ${runStatusStyles[liveStatus].dot} ${liveStatus === "Running" || liveStatus === "Starting" ? "animate-pulse" : ""}`} />
                      {liveStatus === "Running" ? "In Progress" : liveStatus}
                    </span>
                    <span className="rounded-full border border-[#e4e7dc] bg-white px-3 py-2 text-[11px] text-[#6f7f73]">Updated {formatUpdatedAt(outputs?.updated_at)}</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  {liveFlowSteps.map((step, index) => {
                    const status = liveFlowStatuses[index];
                    const isCurrent = status === "In Progress" || status === "Waiting for Approval";
                    const isDone = status === "Completed";
                    const isFailedStep = status === "Failed";
                    const palette = isDone
                      ? "border-[#cfe1d2] bg-[#f1f7ef]"
                      : isFailedStep
                        ? "border-[#efc8c0] bg-[#fff4f1]"
                        : isCurrent
                          ? status === "Waiting for Approval"
                            ? "border-[#e5d8b9] bg-[#fbf7eb] gi-flow-card-active"
                            : "border-[#84b493] bg-[#edf5e9] gi-flow-card-active"
                          : "border-[#e8e7de] bg-[#fffefa]";
                    return (
                      <div key={step.number} className="relative min-w-0">
                        <article className={`gi-flow-card rounded-[20px] border p-4 transition sm:p-4 ${palette} ${isCurrent && status !== "Waiting for Approval" ? "gi-flow-pulse" : ""}`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${isDone ? "bg-[#dcebdc] text-[#24643e]" : isFailedStep ? "bg-[#f9dfda] text-[#a94e3d]" : isCurrent ? status === "Waiting for Approval" ? "bg-[#f2e7cb] text-[#85651f]" : "bg-[#dcebdc] text-[#24643e]" : "bg-[#f0f1e9] text-[#728277]"}`}>{step.icon}</span>
                            {isDone ? (
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#26824d] text-sm font-bold text-white">✓</span>
                            ) : isCurrent && status !== "Waiting for Approval" ? (
                              <span className="h-6 w-6 rounded-full border-[3px] border-[#b7d1bd] border-t-[#23804b] animate-spin" aria-label="In progress" />
                            ) : isFailedStep ? (
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#bf5a48] text-xs font-bold text-white">!</span>
                            ) : (
                              <span className={`h-7 w-7 rounded-full ${status === "Waiting for Approval" ? "border-2 border-[#c49b60] bg-[#f5e9ca]" : "bg-[#e8e8e0]"}`} />
                            )}
                          </div>
                          <p className="mt-4 text-[10px] font-bold tracking-[0.12em] text-[#9aa69b]">STEP {step.number}</p>
                          <h3 className="mt-1 text-sm font-semibold leading-5 text-[#21392b]">{step.title}</h3>
                          <p className="mt-2 text-xs leading-5 text-[#718078]">{step.description}</p>
                          <p className={`mt-3 text-[10px] font-semibold ${isDone ? "text-[#286f43]" : isFailedStep ? "text-[#a94e3d]" : isCurrent ? status === "Waiting for Approval" ? "text-[#85651f]" : "text-[#286f43]" : "text-[#9aa69e]"}`}>
                            {isDone ? "Completed" : isFailedStep ? "Failed" : status === "Waiting for Approval" ? "Awaiting your review" : isCurrent ? "In progress" : "Pending"}
                          </p>
                        </article>
                        {index < liveFlowSteps.length - 1 && <span aria-hidden="true" className="pointer-events-none absolute -right-[11px] top-1/2 z-10 hidden -translate-y-1/2 text-xl font-light text-[#397a50] xl:block">›</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e8e9e1]">
                    <div className="h-full rounded-full bg-[linear-gradient(90deg,#145b36,#6ca77c)] transition-all duration-700" style={{ width: `${(liveFlowCompletedCount / liveFlowSteps.length) * 100}%` }} />
                  </div>
                  <p className="text-right text-xs font-semibold tabular-nums text-[#64766a]">{liveFlowCompletedCount} of {liveFlowSteps.length} steps complete</p>
                </div>

                {runSyncMessage && <p className="mt-4 rounded-xl border border-[#eadfca] bg-[#fbf7ef] px-4 py-3 text-xs font-medium text-[#806e50]">{runSyncMessage}</p>}
                {!runSyncMessage && runState === "starting" && <p className="mt-4 rounded-xl border border-[#e5ebe6] bg-[#f7f8f2] px-4 py-3 text-xs text-[#758179]">Triggering the workflow and matching it to a run ID…</p>}
                {!runSyncMessage && runState === "running" && !outputs && <p className="mt-4 rounded-xl border border-[#e5ebe6] bg-[#f7f8f2] px-4 py-3 text-xs text-[#758179]">Waiting for the first progress update from n8n…</p>}

                {liveStatus === "Waiting for Approval" && (
                  <div className="mt-5 space-y-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <article className="relative overflow-hidden rounded-2xl border border-[#dce7de] bg-[linear-gradient(145deg,#f3f8f0_0%,#ffffff_78%)] p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#3477c5] shadow-sm">▤</div>
                          <span className="rounded-full border border-[#d8e6d8] bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#47704f]">Created after approval</span>
                        </div>
                        <h3 className="mt-4 text-sm font-bold text-[#174b34]">Weekly Product Pulse</h3>
                        <p className="mt-1 text-xs font-medium text-[#718078]">Google Docs report</p>
                        <ul className="mt-4 space-y-2 text-xs leading-5 text-[#536b5b]">
                          <li className="flex gap-2"><span className="text-[#4b9661]">✓</span><span>Key customer feedback findings and recurring themes</span></li>
                          <li className="flex gap-2"><span className="text-[#4b9661]">✓</span><span>Top product issues and suggested action priorities</span></li>
                          <li className="flex gap-2"><span className="text-[#4b9661]">✓</span><span>Representative customer quotes and sentiment signals</span></li>
                        </ul>
                      </article>

                      <article className="relative overflow-hidden rounded-2xl border border-[#eadfc9] bg-[linear-gradient(145deg,#fff8e9_0%,#ffffff_78%)] p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#b34c42] shadow-sm">M</div>
                          <span className="rounded-full border border-[#eadfc9] bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#8a6b36]">Created after approval</span>
                        </div>
                        <h3 className="mt-4 text-sm font-bold text-[#745b32]">Customer Communication</h3>
                        <p className="mt-1 text-xs font-medium text-[#8a795e]">Gmail draft · Not sent</p>
                        <ul className="mt-4 space-y-2 text-xs leading-5 text-[#75664e]">
                          <li className="flex gap-2"><span className="text-[#b58b43]">✓</span><span>Customer-facing explanation of relevant fees and charges</span></li>
                          <li className="flex gap-2"><span className="text-[#b58b43]">✓</span><span>Clearer wording to address recurring fee confusion</span></li>
                          <li className="flex gap-2"><span className="text-[#b58b43]">✓</span><span>Saved as a draft for review; it will not be sent automatically</span></li>
                        </ul>
                      </article>
                    </div>

                    <div className="flex flex-col gap-3 rounded-2xl border border-[#e6d8b9] bg-[#fbf7ec] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#745b32]">Your review is needed</p>
                        <p className="mt-1 text-xs leading-5 text-[#806e50]">The analysis is ready. Approve it in n8n to create the Google Docs report and Gmail draft. Nothing is published or sent at this stage.</p>
                      </div>
                      {outputs?.approval_url ? (
                        <a href={outputs.approval_url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#123d2c] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#1b503b]">Open Approval Form ↗</a>
                      ) : (
                        <span className="text-xs font-medium text-[#8a754e]">Approval link is not available yet.</span>
                      )}
                    </div>
                  </div>
                )}

                {liveStatus === "Failed" && (
                  <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#efc8c0] bg-[#fff2ef] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#a94e3d]">Workflow could not complete</p>
                      <p className="mt-1 text-xs leading-5 text-[#8b5347]">{runError || outputs?.workflow_stage || "Check the n8n execution for the reported error."}</p>
                      <p className="mt-1 text-[11px] text-[#a1786e]">No new deliverables are shown for this failed run.</p>
                    </div>
                    <button type="button" onClick={startAnalysis} disabled={runLoading || runState === "running"} className="shrink-0 rounded-xl border border-[#dba69c] bg-white px-4 py-2.5 text-xs font-semibold text-[#a94e3d] disabled:cursor-not-allowed disabled:opacity-50">Retry analysis</button>
                  </div>
                )}

                {isCurrentRunCompleted && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {hasGoogleOutput && !analysisLoading && analysis?.weekly_pulse?.trim() ? (
                      <button
                        type="button"
                        onClick={() => void downloadWeeklyPulsePdf(analysis.weekly_pulse!, "Latest")}
                        className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#dce7de] bg-[#f4f8f1] p-4 text-left transition hover:border-[#9bb9a3]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#3477c5]">↓</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[#174b34]">Download Weekly Product Pulse PDF</span>
                          <span className="mt-1 block text-xs text-[#718078]">Complete pulse plus all 3 product action ideas</span>
                        </span>
                      </button>
                    ) : hasGoogleOutput ? (
                      <div aria-disabled="true" className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#e5e8de] bg-[#f8f9f5] p-4 opacity-75">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#9a817d]">↓</span>
                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[#536259]">Weekly Product Pulse PDF</span><span className="mt-1 block text-xs text-[#87938c]">Waiting for the latest saved pulse content to refresh.</span></span>
                      </div>
                    ) : null}
                    {hasGmailOutput && outputs?.gmail_subject?.trim() && outputs?.gmail_body?.trim() ? (
                      <button
                        type="button"
                        onClick={() => void downloadCustomerCommunicationPdf(outputs.gmail_subject!, outputs.gmail_body!, "Latest")}
                        className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#dce7de] bg-[#f4f8f1] p-4 text-left transition hover:border-[#9bb9a3]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#b34c42]">↓</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[#174b34]">Download Customer Communication PDF</span>
                          <span className="mt-1 block text-xs text-[#718078]">Formatted copy of the Gmail draft · Not sent</span>
                        </span>
                      </button>
                    ) : hasGmailOutput ? (
                      <div aria-disabled="true" className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#e5e8de] bg-[#f8f9f5] p-4 opacity-75">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#9a817d]">↓</span>
                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[#536259]">Customer Communication PDF</span><span className="mt-1 block text-xs text-[#87938c]">Email content was not returned for this run.</span></span>
                      </div>
                    ) : null}
                    {!hasGoogleOutput && !hasGmailOutput && <p className="rounded-xl border border-[#dfe8e1] bg-[#f5faf6] px-4 py-3 text-sm text-[#536b5b] sm:col-span-2">The run completed, but the outputs API did not return deliverable details yet.</p>}
                  </div>
                )}
              </section>
            )}

            <section className="lg:col-span-12">
              <article className="rounded-[30px] border border-[#d8e5d7] bg-[linear-gradient(135deg,#e7f2e6_0%,#f3f4e8_55%,#f9edcf_100%)] p-7 shadow-[0_16px_38px_rgba(34,67,48,.07)] md:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">Product team priorities</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#183e2b] md:text-3xl">Top 3 Product Action Ideas</h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66786a]">The highest-priority opportunities emerging from recurring customer feedback.</p>
                  </div>
                  <span className="rounded-2xl bg-white/80 px-4 py-3 text-2xl text-[#39794e]">✧</span>
                </div>
                <div className="mt-7 grid gap-3 md:grid-cols-3">
                  {PRODUCT_ACTION_IDEAS.map(({ number, idea, detail }) => (
                    <article key={number} className="rounded-2xl border border-white/80 bg-white/80 p-5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e7542] text-xs font-bold text-white">{number}</span>
                      <h3 className="mt-4 text-sm font-semibold leading-5 text-[#244a32]">{idea}</h3>
                      <p className="mt-2 text-xs leading-5 text-[#758179]">{detail}</p>
                    </article>
                  ))}
                </div>
              </article>
            </section>

            <section className="lg:col-span-12">
              <article className="rounded-[28px] border border-[#ead9a9] bg-[linear-gradient(120deg,#fff3ce_0%,#fff8e8_58%,#f8edcf_100%)] p-6 shadow-[0_12px_30px_rgba(91,75,42,.055)] md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/85 text-xl text-[#9a7427]">₹</span>
                    <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8359]">Pricing & fees</p><h2 className="mt-1 text-xl font-semibold text-[#614e2d]">Fee Clarity Spotlight</h2></div>
                  </div>
                  <span className="rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-semibold text-[#8a6d2f]">{DISPLAY_METRICS.feeKeywordMatches.toLocaleString("en-IN")} potential keyword matches</span>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#705d39]">{analysis?.identified_fee_issue ?? "The latest fee-related insight will appear here once the saved analysis is available."}</p>
                <p className="mt-3 text-[10px] leading-4 text-[#9a8359]">Keyword matches are signals for contextual review, not confirmed fee complaints.</p>
              </article>
            </section>

            <section className="rounded-[28px] border border-[#dce6dc] bg-[#f5f8f1]/95 p-6 shadow-[0_12px_30px_rgba(34,67,48,.05)] md:p-7 lg:col-span-12">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">Customer signals</p><h2 className="mt-1 text-xl font-semibold tracking-tight text-[#183e2b]">Top Recurring Themes</h2></div>
                <span className="text-[10px] text-[#87938c]">From latest saved analysis</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {(parsedThemes.length ? parsedThemes : themes.map((theme) => theme.name)).slice(0, 5).map((name, index) => (
                  <article key={`${name}-${index}`} className="rounded-2xl border border-[#e5e8de] bg-white/90 p-4">
                    <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-[#9aa69e]">{String(index + 1).padStart(2, "0")} / THEME</span><span className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${index < 3 ? "bg-[#fff0ed] text-[#a94e3d]" : "bg-[#edf5ef] text-[#39764e]"}`}>{index < 3 ? "Negative" : "Mixed / Positive"}</span></div>
                    <h3 className="mt-3 text-sm font-semibold text-[#34443a]">{name}</h3>
                    <p className="mt-1 text-xs leading-5 text-[#758179]">{themeDetails[index] ?? "Customer feedback theme identified in the latest analysis."}</p>
                  </article>
                ))}
              </div>
            </section>
            {analysisError && <p className="text-sm text-red-600 lg:col-span-12">{analysisError}</p>}
            {analysisLoading && <p className="text-xs text-[#87938c] lg:col-span-12">Loading latest saved analysis…</p>}
          </div>
        )}

        {tab === "Reviews" && (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-12">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#769080]">Review library</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Explore customer feedback</h1>
              <p className="mt-2 text-sm text-[#758179]">Browse the source dataset and track newly collected reviews.</p>
            </div>

            <div className="gi-bento-tile rounded-[26px] border border-[#d7e5d8] bg-[linear-gradient(135deg,#e8f3e9,#f5f7ee)] p-6 shadow-[0_10px_28px_rgba(34,67,48,0.05)] lg:col-span-4">
              <p className="text-sm font-medium text-[#65776a]">Analysed</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums text-[#174b34]">{DISPLAY_METRICS.reviewsAnalysed.toLocaleString("en-IN")}</p>
              <p className="mt-1 text-xs text-[#87938c]">From the latest saved analysis</p>
            </div>

            <div className="gi-bento-tile rounded-[26px] border border-[#ead9a9] bg-[linear-gradient(135deg,#fff2cc,#fff9e9)] p-6 shadow-[0_10px_28px_rgba(91,75,42,0.05)] lg:col-span-4">
              <p className="text-sm font-medium text-[#8a754e]">New reviews</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums text-[#745b32]">{newReviewCountError ? "—" : newReviewCount === null ? "…" : newReviewCount.toLocaleString("en-IN")}</p>
              <p className="mt-1 text-xs text-[#9a8359]">Latest collected reviews</p>
            </div>

            <div className="rounded-[26px] border border-[#d8e4ec] bg-[linear-gradient(135deg,#eaf3f8,#f5f8fa)] p-6 shadow-[0_10px_28px_rgba(34,67,80,0.05)] lg:col-span-4">
              <p className="text-sm font-medium text-[#607786]">Download review data</p>
              <div className="mt-4 flex flex-col gap-2">
                <a href="/data/groww_reviews_public.csv" download="groww_reviews_public.csv" className="rounded-xl bg-[#245d76] px-4 py-3 text-center text-xs font-semibold text-white hover:bg-[#1b4d63]">Download initial CSV</a>
                <a href="/data/groww_reviews_new_public.csv" download="groww_reviews_new_public.csv" className="rounded-xl border border-[#c8dbe5] bg-white/80 px-4 py-3 text-center text-xs font-semibold text-[#245d76]">Download new reviews CSV</a>
              </div>
            </div>

            <div className="lg:col-span-12">
              <ReviewThemeDistribution />
            </div>

            <div className="rounded-[28px] border border-[#d8e6dc] bg-[#f9fbf9]/95 p-5 shadow-[0_12px_32px_rgba(34,67,48,0.06)] backdrop-blur md:p-7 lg:col-span-12">
              <div className="mb-5">
                <p className="font-semibold">Review explorer</p>
                <p className="mt-1 text-sm text-[#87938c]">Browse original and newly collected reviews together, with shared search, rating and dataset filters.</p>
              </div>
              <ReviewExplorer />
            </div>

          </section>
        )}
        {tab === "Insights" && (
          <InsightsWorkspace
            analysis={analysis}
            parsedThemes={parsedThemes}
            themeDetails={themeDetails}
            analysisLoading={analysisLoading}
            analysisError={analysisError}
            newReviewCount={newReviewCount}
            currentRunCompleted={isCurrentRunCompleted}
            outputs={outputs}
          />
        )}

        {tab === "How It Works" && (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-[28px] border border-[#d8e4d5] bg-[linear-gradient(120deg,#e7f1e7_0%,#f4f4e9_100%)] p-6 shadow-[0_12px_30px_rgba(34,67,48,.055)] md:p-8 lg:col-span-12">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6e8a73]">Behind the product</p>
              <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <h1 className="text-3xl font-semibold tracking-tight text-[#123d2c] md:text-4xl">How the workflow works</h1>
                  <p className="mt-3 text-sm leading-6 text-[#66786a]">A review intelligence pipeline that turns public customer feedback into a weekly product update and a reusable customer clarification draft—with a human approval gate before sharing.</p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="rounded-full border border-[#ccddcc] bg-white/75 px-3 py-2 text-[#285c3e]">14 workflow nodes</span>
                  <span className="rounded-full border border-[#ccddcc] bg-white/75 px-3 py-2 text-[#285c3e]">Human approval</span>
                  <span className="rounded-full border border-[#ccddcc] bg-white/75 px-3 py-2 text-[#285c3e]">Draft only · never auto-sent</span>
                </div>
              </div>
            </div>

            <div className="rounded-[26px] border border-[#e1e5d9] bg-[#fffefa]/95 p-5 shadow-[0_10px_28px_rgba(34,67,48,.05)] md:p-6 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">01 · Data intake</p><h2 className="mt-2 text-xl font-semibold text-[#183e2b]">Collect & prepare reviews</h2><p className="mt-1 text-xs leading-5 text-[#7a887d]">Bring the original review dataset and newly collected feedback into one analysis pipeline.</p></div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf2e7] text-xl text-[#32754a]">▤</span>
              </div>
              <div className="mt-5 space-y-3">
                {workflowStages.filter((stage) => stage.phase === "Data").map((stage) => {
                  const index = workflowStages.findIndex((item) => item.number === stage.number);
                  const status = stageStatuses[index];
                  const styles = stageStatusStyles[status];
                  return <div key={stage.number} className={`flex items-start gap-3 rounded-xl border p-3 ${styles.card} bg-white/80`}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#edf5ef] text-[10px] font-bold text-[#477454]">{stage.number}</span>
                    <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-[#34443a]">{stage.name}</p><p className="mt-1 text-[11px] leading-4 text-[#859087]">{stage.description}</p></div>
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${styles.dot}`} title={status}/>
                  </div>;
                })}
              </div>
            </div>

            <div className="rounded-[26px] border border-[#e1e5d9] bg-[#fffefa]/95 p-5 shadow-[0_10px_28px_rgba(34,67,48,.05)] md:p-6 lg:col-span-7">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">02 · AI intelligence</p><h2 className="mt-2 text-xl font-semibold text-[#183e2b]">Analyse & generate insights</h2><p className="mt-1 text-xs leading-5 text-[#7a887d]">Batch-level language analysis and fee-signal scanning are consolidated into the final product update.</p></div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf2e7] text-xl text-[#32754a]">✧</span>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {workflowStages.filter((stage) => stage.phase === "Analysis").map((stage) => {
                  const index = workflowStages.findIndex((item) => item.number === stage.number);
                  const status = stageStatuses[index];
                  const styles = stageStatusStyles[status];
                  return <div key={stage.number} className={`min-w-0 rounded-xl border bg-white/80 p-3 ${styles.card}`}>
                    <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-[#96a39a]">STEP {stage.number}</span><span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${styles.pill}`}>{status}</span></div>
                    <p className="mt-2 text-xs font-semibold text-[#34443a]">{stage.name}</p>
                    <p className="mt-1 text-[11px] leading-4 text-[#859087]">{stage.description}</p>
                  </div>;
                })}
              </div>
            </div>

            <div className="rounded-[26px] border border-[#eadfca] bg-[#fbf7ed]/95 p-5 shadow-[0_10px_28px_rgba(91,75,42,.045)] md:p-6 lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8359]">03 · Human decision</p><h2 className="mt-2 text-xl font-semibold text-[#614e2d]">Review & approve</h2><p className="mt-1 text-xs leading-5 text-[#897653]">The workflow pauses here. No document update or email draft is created before approval.</p></div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f2e8d2] text-xl text-[#85651f]">◎</span>
              </div>
              <div className="mt-5 space-y-3">
                {workflowStages.filter((stage) => stage.phase === "Approval").map((stage) => {
                  const index = workflowStages.findIndex((item) => item.number === stage.number);
                  const status = stageStatuses[index];
                  const styles = stageStatusStyles[status];
                  return <div key={stage.number} className="flex items-start gap-3 rounded-xl border border-[#e9dfc9] bg-white/70 p-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f5ecd8] text-[10px] font-bold text-[#85651f]">{stage.number}</span>
                    <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-[#614e2d]">{stage.name}</p><p className="mt-1 text-[11px] leading-4 text-[#897653]">{stage.description}</p></div>
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${styles.dot}`} title={status}/>
                  </div>;
                })}
              </div>
              <p className="mt-4 text-[11px] leading-5 text-[#8b7958]">Approve or reject using the n8n approval form for each run.</p>
            </div>

            <div className="rounded-[26px] border border-[#dce5dc] bg-[#f0f6ee]/95 p-5 shadow-[0_10px_28px_rgba(34,67,48,.05)] md:p-6 lg:col-span-7">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#79927d]">04 · Internal & support outputs</p><h2 className="mt-2 text-xl font-semibold text-[#183e2b]">Create deliverables</h2><p className="mt-1 text-xs leading-5 text-[#718078]">After approval, save the structured product update and prepare a reusable customer communication draft.</p></div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-xl text-[#32754a]">↗</span>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {workflowStages.filter((stage) => stage.phase === "Output").map((stage) => {
                  const index = workflowStages.findIndex((item) => item.number === stage.number);
                  const status = stageStatuses[index];
                  const styles = stageStatusStyles[status];
                  return <div key={stage.number} className={`rounded-xl border bg-white/80 p-4 ${styles.card}`}>
                    <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-[#96a39a]">STEP {stage.number}</span><span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${styles.pill}`}>{status}</span></div>
                    <p className="mt-2 text-xs font-semibold text-[#34443a]">{stage.name}</p>
                    <p className="mt-1 text-[11px] leading-4 text-[#859087]">{stage.description}</p>
                  </div>;
                })}
              </div>
              <p className="mt-4 text-[11px] leading-5 text-[#718078]">Gmail creates a draft only. The workflow never sends the email automatically.</p>
            </div>

            <div className="rounded-2xl border border-[#e1e5d9] bg-[#fffefa]/90 p-4 text-xs leading-5 text-[#718078] lg:col-span-12">
              <span className="font-semibold text-[#34443a]">Live status note:</span> the dashboard reflects the progress stages reported by n8n. Some internal nodes are grouped into broader phases because the current workflow reports milestone-level updates rather than a live status for every individual node.
            </div>
          </section>
        )}
      </div>
      <footer className="relative z-10 border-t border-[#e5ebe6] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-5 py-5 text-xs text-[#87938c] sm:flex-row lg:px-10">
          <span>Groww Product Intelligence · Prototype</span>
          <span>Public review analysis · Facts and feedback, not investment advice</span>
        </div>
      </footer>
        </div>
      </div>
    </main>
  );
}
