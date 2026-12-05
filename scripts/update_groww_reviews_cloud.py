import csv
import hashlib
import json
import time
from pathlib import Path

from google_play_scraper import Sort, reviews

# Repository root is one level above the scripts folder.
BASE_DIR = Path(__file__).resolve().parent.parent

STATE_FILE = BASE_DIR / "scripts" / "review_id_state.json"
PUBLIC_CSV = BASE_DIR / "public" / "data" / "groww_reviews_new_public.csv"

APP_ID = "com.nextbillion.groww"
BATCH_SIZE = 100
MAX_NEW_REVIEWS = 1000
PAUSE_SECONDS = 1.5

PUBLIC_FIELDS = [
    "reviewId",
    "score",
    "content",
    "at",
    "thumbsUpCount",
    "reviewCreatedVersion",
    "appVersion",
]


def hash_review_id(review_id):
    return hashlib.sha256(review_id.encode("utf-8")).hexdigest()


def load_known_hashes():
    if not STATE_FILE.exists():
        raise FileNotFoundError(f"Review ID state file not found: {STATE_FILE}")

    with STATE_FILE.open("r", encoding="utf-8") as file:
        state = json.load(file)

    return set(state.get("review_id_hashes", []))


def save_known_hashes(hashes):
    state = {
        "version": 1,
        "review_id_hashes": sorted(hashes),
    }

    temporary_file = STATE_FILE.with_suffix(".tmp")

    with temporary_file.open("w", encoding="utf-8") as file:
        json.dump(state, file, indent=2)

    temporary_file.replace(STATE_FILE)


def read_public_review_ids():
    if not PUBLIC_CSV.exists():
        raise FileNotFoundError(f"Public reviews CSV not found: {PUBLIC_CSV}")

    with PUBLIC_CSV.open("r", newline="", encoding="utf-8-sig") as file:
        return {
            row["reviewId"]
            for row in csv.DictReader(file)
            if row.get("reviewId")
        }


def main():
    known_hashes = load_known_hashes()
    public_review_ids = read_public_review_ids()

    print("GROWW CLOUD REVIEW COLLECTION")
    print("-" * 40)
    print(f"Previously known review IDs: {len(known_hashes):,}")

    new_hashes = set()
    new_rows = []
    new_reviews_scanned = 0
    continuation_token = None
    reached_old_review = False

    while new_reviews_scanned < MAX_NEW_REVIEWS:
        batch, continuation_token = reviews(
            APP_ID,
            lang="en",
            country="in",
            sort=Sort.NEWEST,
            count=BATCH_SIZE,
            continuation_token=continuation_token,
        )

        if not batch:
            print("No more reviews returned.")
            break

        for item in batch:
            review_id = item.get("reviewId")

            if not review_id:
                continue

            review_hash = hash_review_id(review_id)

            if review_hash in known_hashes:
                if review_hash in new_hashes:
                    continue

                print("Reached previously collected reviews.")
                reached_old_review = True
                break

            known_hashes.add(review_hash)
            new_hashes.add(review_hash)
            new_reviews_scanned += 1

            content = item.get("content") or ""

            # Only reviews with text are added to the public dashboard CSV.
            if content.strip() and review_id not in public_review_ids:
                new_rows.append({
                    "reviewId": review_id,
                    "score": item.get("score", ""),
                    "content": content,
                    "at": str(item.get("at", "")),
                    "thumbsUpCount": item.get("thumbsUpCount", 0),
                    "reviewCreatedVersion": item.get("reviewCreatedVersion") or "",
                    "appVersion": item.get("appVersion") or "",
                })

            if new_reviews_scanned >= MAX_NEW_REVIEWS:
                break

        if reached_old_review or new_reviews_scanned >= MAX_NEW_REVIEWS:
            break

        if continuation_token is None:
            break

        time.sleep(PAUSE_SECONDS)

    # Append only username-free public fields.
    if new_rows:
        with PUBLIC_CSV.open("a", newline="", encoding="utf-8") as file:
            writer = csv.DictWriter(file, fieldnames=PUBLIC_FIELDS)
            writer.writerows(new_rows)

    # Save the updated ID hashes so future runs skip these reviews.
    if new_hashes:
        save_known_hashes(known_hashes)

    print("\nCOLLECTION SUMMARY")
    print("-" * 40)
    print(f"New review IDs scanned: {new_reviews_scanned:,}")
    print(f"New reviews added to dashboard CSV: {len(new_rows):,}")
    print(f"Total IDs tracked: {len(known_hashes):,}")


if __name__ == "__main__":
    main()