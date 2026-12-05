import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

function parseCSV(csv: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let insideQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (char === '"') {
      if (insideQuotes && csv[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && csv[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some(value => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  const headers = rows.shift()?.map(h => h.replace(/^\uFEFF/, "").trim()) ?? [];

  return rows.map(values =>
    Object.fromEntries(
      headers.map((header, index) => [header, values[index] ?? ""])
    )
  );
}

export async function GET() {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "data",
      "groww_reviews_new_public.csv"
    );

    const csv = await readFile(filePath, "utf8");
    const reviews = parseCSV(csv);

    return NextResponse.json(reviews);
  } catch {
    return NextResponse.json(
      { error: "Could not load new reviews dataset." },
      { status: 500 }
    );
  }
}