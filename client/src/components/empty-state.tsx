import { FileText, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  type: "no-entries" | "no-results" | "no-filtered";
  onAction?: () => void;
}

export function EmptyState({ type, onAction }: EmptyStateProps) {
  const configs = {
    "no-entries": {
      icon: FileText,
      title: "No journal entries yet",
      description: "Get started by creating your first research journal entry. Track your research papers, articles, and publications all in one place.",
      actionLabel: "Add Your First Entry",
    },
    "no-results": {
      icon: Search,
      title: "No matching entries found",
      description: "We couldn't find any entries matching your search. Try adjusting your search terms or clearing your filters.",
      actionLabel: undefined,
    },
    "no-filtered": {
      icon: Filter,
      title: "No entries match your filters",
      description: "There are no journal entries that match your current filter selection. Try changing your filters or clearing them.",
      actionLabel: undefined,
    },
  };

  const config = configs[type];
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center" data-testid="empty-state">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2" data-testid="empty-state-title">{config.title}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6" data-testid="empty-state-description">
        {config.description}
      </p>
      {config.actionLabel && onAction && (
        <Button onClick={onAction} data-testid="button-empty-state-action">
          {config.actionLabel}
        </Button>
      )}
    </div>
  );
}
