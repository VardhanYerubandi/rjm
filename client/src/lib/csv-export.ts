import type { Journal } from "@shared/schema";

export function exportToCSV(entries: Journal[], filename: string = "journal_entries.csv") {
  const headers = [
    "id",
    "title",
    "authors",
    "tags",
    "status",
    "createdAt",
    "updatedAt",
    "notes",
  ];

  const escapeCSV = (value: string | number | null | undefined): string => {
    if (value === null || value === undefined) return "";
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = entries.map((entry) => [
    escapeCSV(entry.id),
    escapeCSV(entry.title),
    escapeCSV(entry.authors.join("; ")),
    escapeCSV(entry.tags.join("; ")),
    escapeCSV(entry.status),
    escapeCSV(new Date(entry.createdAt).toISOString()),
    escapeCSV(new Date(entry.updatedAt).toISOString()),
    escapeCSV(entry.notes),
  ]);

  const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
