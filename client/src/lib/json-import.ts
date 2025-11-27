import type { InsertJournal, JournalStatus } from "@shared/schema";

interface ImportResult {
  imported: number;
  skipped: number;
  entries: InsertJournal[];
}

const validStatuses: JournalStatus[] = ["draft", "submitted", "published", "archived"];

function isValidStatus(status: string): status is JournalStatus {
  return validStatuses.includes(status as JournalStatus);
}

export function parseJournalJSON(jsonString: string): ImportResult {
  let data: unknown;
  
  try {
    data = JSON.parse(jsonString);
  } catch {
    throw new Error("Invalid JSON format");
  }

  if (!Array.isArray(data)) {
    throw new Error("JSON must be an array of journal entries");
  }

  const entries: InsertJournal[] = [];
  let skipped = 0;

  for (const item of data) {
    if (typeof item !== "object" || item === null) {
      skipped++;
      continue;
    }

    const entry = item as Record<string, unknown>;

    if (!entry.title || typeof entry.title !== "string" || entry.title.trim() === "") {
      skipped++;
      continue;
    }

    let authors: string[] = [];
    if (Array.isArray(entry.authors)) {
      authors = entry.authors.filter((a): a is string => typeof a === "string");
    } else if (typeof entry.authors === "string") {
      authors = entry.authors.split(",").map((a) => a.trim()).filter(Boolean);
    }

    let tags: string[] = [];
    if (Array.isArray(entry.tags)) {
      tags = entry.tags.filter((t): t is string => typeof t === "string");
    } else if (typeof entry.tags === "string") {
      tags = entry.tags.split(",").map((t) => t.trim()).filter(Boolean);
    }

    let status: JournalStatus = "draft";
    if (typeof entry.status === "string" && isValidStatus(entry.status)) {
      status = entry.status;
    }

    entries.push({
      title: entry.title.trim(),
      authors,
      abstract: typeof entry.abstract === "string" ? entry.abstract : null,
      tags,
      status,
      notes: typeof entry.notes === "string" ? entry.notes : null,
    });
  }

  return {
    imported: entries.length,
    skipped,
    entries,
  };
}
