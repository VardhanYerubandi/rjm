import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Search, Download, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EntryCard } from "@/components/entry-card";
import { EntryFormModal } from "@/components/entry-form-modal";
import { EntryViewModal } from "@/components/entry-view-modal";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";
import { BulkActionsBar } from "@/components/bulk-actions-bar";
import { ImportJSONModal } from "@/components/import-json-modal";
import { EmptyState } from "@/components/empty-state";
import { StatsCards } from "@/components/stats-cards";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { exportToCSV } from "@/lib/csv-export";
import { parseJournalJSON } from "@/lib/json-import";
import type { Journal, JournalStatus, InsertJournal } from "@shared/schema";

interface DashboardProps {
  statusFilter: JournalStatus | "all";
  tagFilter: string | null;
  sortOption: string;
  onStatusCountsChange: (counts: Record<string, number>) => void;
  onAllTagsChange: (tags: string[]) => void;
}

export default function Dashboard({
  statusFilter,
  tagFilter,
  sortOption,
  onStatusCountsChange,
  onAllTagsChange,
}: DashboardProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  
  const [editingEntry, setEditingEntry] = useState<Journal | null>(null);
  const [viewingEntry, setViewingEntry] = useState<Journal | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<Journal | null>(null);
  const [deletedEntry, setDeletedEntry] = useState<Journal | null>(null);

  const { data: allJournals = [] } = useQuery<Journal[]>({
    queryKey: ["/api/journals"],
  });

  const buildQueryUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (tagFilter) params.set("tag", tagFilter);
    if (sortOption && sortOption !== "newest") params.set("sort", sortOption);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    const queryString = params.toString();
    return queryString ? `/api/journals?${queryString}` : "/api/journals";
  }, [statusFilter, tagFilter, sortOption, searchQuery]);

  const { data: filteredJournals = [], isLoading } = useQuery<Journal[]>({
    queryKey: ["/api/journals", "filtered", statusFilter, tagFilter, sortOption, searchQuery],
    queryFn: async () => {
      const res = await fetch(buildQueryUrl(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch journals");
      return res.json();
    },
  });

  const prevCountsRef = useRef<string>("");
  const prevTagsRef = useRef<string>("");

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      draft: 0,
      submitted: 0,
      published: 0,
      archived: 0,
    };
    allJournals.forEach((j) => {
      counts[j.status] = (counts[j.status] || 0) + 1;
    });
    return counts;
  }, [allJournals]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    allJournals.forEach((j) => j.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [allJournals]);

  useEffect(() => {
    const countsStr = JSON.stringify(statusCounts);
    if (countsStr !== prevCountsRef.current) {
      prevCountsRef.current = countsStr;
      onStatusCountsChange(statusCounts);
    }
  }, [statusCounts, onStatusCountsChange]);

  useEffect(() => {
    const tagsStr = JSON.stringify(allTags);
    if (tagsStr !== prevTagsRef.current) {
      prevTagsRef.current = tagsStr;
      onAllTagsChange(allTags);
    }
  }, [allTags, onAllTagsChange]);

  const displayedJournals = filteredJournals;

  const createMutation = useMutation({
    mutationFn: async (data: InsertJournal) => {
      const res = await apiRequest("POST", "/api/journals", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
      setFormModalOpen(false);
      toast({ title: "Entry created", description: "Your journal entry has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create entry.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertJournal> }) => {
      const res = await apiRequest("PATCH", `/api/journals/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
      setFormModalOpen(false);
      setEditingEntry(null);
      toast({ title: "Entry updated", description: "Your changes have been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update entry.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/journals/${id}`);
    },
    onSuccess: (_, id) => {
      const deleted = allJournals.find((j) => j.id === id);
      if (deleted) {
        setDeletedEntry(deleted);
        setTimeout(() => setDeletedEntry(null), 8000);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
      setDeleteModalOpen(false);
      setDeletingEntry(null);
      toast({
        title: "Entry deleted",
        description: "The entry has been removed.",
        action: deleted ? (
          <Button variant="outline" size="sm" onClick={() => handleUndo(deleted)}>
            Undo
          </Button>
        ) : undefined,
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete entry.", variant: "destructive" });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await apiRequest("POST", "/api/journals/bulk-delete", { ids });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
      setSelectedIds(new Set());
      setDeleteModalOpen(false);
      toast({ title: "Entries deleted", description: "Selected entries have been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete some entries.", variant: "destructive" });
    },
  });

  const bulkAddTagMutation = useMutation({
    mutationFn: async ({ ids, tag }: { ids: string[]; tag: string }) => {
      const res = await apiRequest("POST", "/api/journals/bulk-add-tag", { ids, tag });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
      setSelectedIds(new Set());
      toast({ title: "Tag added", description: "Tag has been added to selected entries." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add tag.", variant: "destructive" });
    },
  });

  const importMutation = useMutation({
    mutationFn: async (entries: InsertJournal[]) => {
      await Promise.all(
        entries.map((entry) => apiRequest("POST", "/api/journals", entry))
      );
      return entries.length;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to import some entries.", variant: "destructive" });
    },
  });

  const handleUndo = useCallback(async (entry: Journal) => {
    try {
      await apiRequest("POST", "/api/journals", {
        title: entry.title,
        authors: entry.authors,
        abstract: entry.abstract,
        tags: entry.tags,
        status: entry.status,
        notes: entry.notes,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/journals"] });
      setDeletedEntry(null);
      toast({ title: "Entry restored", description: "The entry has been restored." });
    } catch {
      toast({ title: "Error", description: "Failed to restore entry.", variant: "destructive" });
    }
  }, [toast]);

  const handleFormSubmit = (data: {
    title: string;
    authors: string;
    abstract?: string;
    status: JournalStatus;
    tags: string;
    notes?: string;
  }) => {
    const formattedData: InsertJournal = {
      title: data.title,
      authors: data.authors.split(",").map((a) => a.trim()).filter(Boolean),
      abstract: data.abstract || null,
      status: data.status,
      tags: data.tags.split(",").map((t) => t.trim()).filter(Boolean),
      notes: data.notes || null,
    };

    if (editingEntry) {
      updateMutation.mutate({ id: editingEntry.id, data: formattedData });
    } else {
      createMutation.mutate(formattedData);
    }
  };

  const handleSelect = (id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    const result = parseJournalJSON(text);
    if (result.entries.length > 0) {
      await importMutation.mutateAsync(result.entries);
    }
    return { imported: result.imported, skipped: result.skipped };
  };

  const handleExportAll = () => {
    exportToCSV(allJournals, "all_journal_entries.csv");
    toast({ title: "Export complete", description: "All entries have been exported to CSV." });
  };

  const handleExportSelected = () => {
    const selected = displayedJournals.filter((j) => selectedIds.has(j.id));
    exportToCSV(selected, "selected_journal_entries.csv");
    toast({ title: "Export complete", description: `${selected.length} entries have been exported.` });
  };

  const totalCounts = useMemo(
    () => ({
      total: allJournals.length,
      ...statusCounts,
    }),
    [allJournals.length, statusCounts]
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold" data-testid="text-page-title">Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your research journal entries
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setImportModalOpen(true)}
                data-testid="button-import"
              >
                <Upload className="h-4 w-4 mr-1.5" />
                Import
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportAll}
                disabled={allJournals.length === 0}
                data-testid="button-export-all"
              >
                <Download className="h-4 w-4 mr-1.5" />
                Export All
              </Button>
              <Button
                onClick={() => {
                  setEditingEntry(null);
                  setFormModalOpen(true);
                }}
                data-testid="button-add-entry"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Add Entry
              </Button>
            </div>
          </div>

          <StatsCards counts={totalCounts} />

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, authors, or abstract..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
              data-testid="input-search"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setSearchQuery("")}
                data-testid="button-clear-search"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-4 border rounded-lg space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-16 w-full" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedJournals.length === 0 ? (
            allJournals.length === 0 ? (
              <EmptyState
                type="no-entries"
                onAction={() => {
                  setEditingEntry(null);
                  setFormModalOpen(true);
                }}
              />
            ) : searchQuery ? (
              <EmptyState type="no-results" />
            ) : (
              <EmptyState type="no-filtered" />
            )
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="entries-grid">
              {displayedJournals.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  isSelected={selectedIds.has(entry.id)}
                  onSelect={handleSelect}
                  onView={(e) => {
                    setViewingEntry(e);
                    setViewModalOpen(true);
                  }}
                  onEdit={(e) => {
                    setEditingEntry(e);
                    setFormModalOpen(true);
                  }}
                  onDelete={(e) => {
                    setDeletingEntry(e);
                    setDeleteModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <BulkActionsBar
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onDeleteSelected={() => {
          setDeletingEntry(null);
          setDeleteModalOpen(true);
        }}
        onAddTagToSelected={(tag) => {
          bulkAddTagMutation.mutate({ ids: Array.from(selectedIds), tag });
        }}
        onExportSelected={handleExportSelected}
      />

      <EntryFormModal
        open={formModalOpen}
        onOpenChange={(open) => {
          setFormModalOpen(open);
          if (!open) setEditingEntry(null);
        }}
        entry={editingEntry}
        onSubmit={handleFormSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <EntryViewModal
        open={viewModalOpen}
        onOpenChange={setViewModalOpen}
        entry={viewingEntry}
        onEdit={(e) => {
          setEditingEntry(e);
          setFormModalOpen(true);
        }}
      />

      <ConfirmDeleteModal
        open={deleteModalOpen}
        onOpenChange={(open) => {
          setDeleteModalOpen(open);
          if (!open) setDeletingEntry(null);
        }}
        title={
          deletingEntry
            ? "Delete this entry?"
            : `Delete ${selectedIds.size} entries?`
        }
        description={
          deletingEntry
            ? `Are you sure you want to delete "${deletingEntry.title}"? This action cannot be undone.`
            : `Are you sure you want to delete ${selectedIds.size} selected entries? This action cannot be undone.`
        }
        onConfirm={() => {
          if (deletingEntry) {
            deleteMutation.mutate(deletingEntry.id);
          } else {
            bulkDeleteMutation.mutate(Array.from(selectedIds));
          }
        }}
        isDeleting={deleteMutation.isPending || bulkDeleteMutation.isPending}
      />

      <ImportJSONModal
        open={importModalOpen}
        onOpenChange={setImportModalOpen}
        onImport={handleImport}
      />
    </div>
  );
}
