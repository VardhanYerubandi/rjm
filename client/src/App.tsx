import { useState, useCallback } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import ApiDocs from "@/pages/api-docs";
import type { JournalStatus } from "@shared/schema";

function Router({
  statusFilter,
  tagFilter,
  sortOption,
  onStatusCountsChange,
  onAllTagsChange,
}: {
  statusFilter: JournalStatus | "all";
  tagFilter: string | null;
  sortOption: string;
  onStatusCountsChange: (counts: Record<string, number>) => void;
  onAllTagsChange: (tags: string[]) => void;
}) {
  return (
    <Switch>
      <Route path="/">
        <Dashboard
          statusFilter={statusFilter}
          tagFilter={tagFilter}
          sortOption={sortOption}
          onStatusCountsChange={onStatusCountsChange}
          onAllTagsChange={onAllTagsChange}
        />
      </Route>
      <Route path="/api-docs" component={ApiDocs} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [statusFilter, setStatusFilter] = useState<JournalStatus | "all">("all");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState("newest");
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [allTags, setAllTags] = useState<string[]>([]);

  const handleStatusCountsChange = useCallback((counts: Record<string, number>) => {
    setStatusCounts(counts);
  }, []);

  const handleAllTagsChange = useCallback((tags: string[]) => {
    setAllTags(tags);
  }, []);

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          tagFilter={tagFilter}
          onTagFilterChange={setTagFilter}
          sortOption={sortOption}
          onSortChange={setSortOption}
          allTags={allTags}
          statusCounts={statusCounts}
        />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-2 px-4 py-2 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-hidden bg-background">
            <Router
              statusFilter={statusFilter}
              tagFilter={tagFilter}
              sortOption={sortOption}
              onStatusCountsChange={handleStatusCountsChange}
              onAllTagsChange={handleAllTagsChange}
            />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="journal-theme">
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
