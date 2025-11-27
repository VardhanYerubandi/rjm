import { useState } from "react";
import { Trash2, Tag, Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface BulkActionsBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onDeleteSelected: () => void;
  onAddTagToSelected: (tag: string) => void;
  onExportSelected: () => void;
}

export function BulkActionsBar({
  selectedCount,
  onClearSelection,
  onDeleteSelected,
  onAddTagToSelected,
  onExportSelected,
}: BulkActionsBarProps) {
  const [newTag, setNewTag] = useState("");
  const [tagPopoverOpen, setTagPopoverOpen] = useState(false);

  const handleAddTag = () => {
    if (newTag.trim()) {
      onAddTagToSelected(newTag.trim());
      setNewTag("");
      setTagPopoverOpen(false);
    }
  };

  if (selectedCount === 0) return null;

  return (
    <div 
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-3 bg-card border border-card-border rounded-lg shadow-lg"
      data-testid="bulk-actions-bar"
    >
      <div className="flex items-center gap-2 pr-3 border-r border-border">
        <span className="text-sm font-medium" data-testid="text-selected-count">
          {selectedCount} selected
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onClearSelection}
          data-testid="button-clear-selection"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onDeleteSelected}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          data-testid="button-delete-selected"
        >
          <Trash2 className="h-4 w-4 mr-1.5" />
          Delete
        </Button>

        <Popover open={tagPopoverOpen} onOpenChange={setTagPopoverOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" data-testid="button-add-tag-selected">
              <Tag className="h-4 w-4 mr-1.5" />
              Add Tag
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64" align="center">
            <div className="space-y-3">
              <p className="text-sm font-medium">Add tag to selected entries</p>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter tag name..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                  data-testid="input-bulk-tag"
                />
                <Button size="sm" onClick={handleAddTag} data-testid="button-confirm-add-tag">
                  Add
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="sm"
          onClick={onExportSelected}
          data-testid="button-export-selected"
        >
          <Download className="h-4 w-4 mr-1.5" />
          Export
        </Button>
      </div>
    </div>
  );
}
