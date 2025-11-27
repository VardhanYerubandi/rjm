import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  User,
  Calendar,
  Tag,
  FileText,
  Edit,
  Copy,
  Check,
  Clock,
} from "lucide-react";
import type { Journal, JournalStatus } from "@shared/schema";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface EntryViewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: Journal | null;
  onEdit: (entry: Journal) => void;
}

const statusColors: Record<JournalStatus, string> = {
  draft: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  submitted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  published: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  archived: "bg-gray-100 text-gray-800 dark:bg-gray-800/50 dark:text-gray-400",
};

const statusLabels: Record<JournalStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  published: "Published",
  archived: "Archived",
};

export function EntryViewModal({
  open,
  onOpenChange,
  entry,
  onEdit,
}: EntryViewModalProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  if (!entry) return null;

  const handleCopyCitation = () => {
    const citation = `${entry.authors.join(", ")}. "${entry.title}." ${format(
      new Date(entry.createdAt),
      "yyyy"
    )}.`;
    navigator.clipboard.writeText(citation);
    setCopied(true);
    toast({
      title: "Citation copied",
      description: "The citation has been copied to your clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader className="pr-8">
          <div className="flex items-start gap-3">
            <Badge 
              className={`mt-1 ${statusColors[entry.status]}`}
              data-testid="view-status"
            >
              {statusLabels[entry.status]}
            </Badge>
          </div>
          <DialogTitle className="text-xl font-semibold leading-tight mt-2" data-testid="view-title">
            {entry.title}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6 pr-4">
            {entry.authors.length > 0 && (
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Authors</p>
                  <p className="text-sm" data-testid="view-authors">{entry.authors.join(", ")}</p>
                </div>
              </div>
            )}

            {entry.tags.length > 0 && (
              <div className="flex items-start gap-3">
                <Tag className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs" data-testid={`view-tag-${tag}`}>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {entry.abstract && (
              <>
                <Separator />
                <div className="flex items-start gap-3">
                  <FileText className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Abstract</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="view-abstract">
                      {entry.abstract}
                    </p>
                  </div>
                </div>
              </>
            )}

            {entry.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground" data-testid="view-notes">
                    {entry.notes}
                  </p>
                </div>
              </>
            )}

            <Separator />

            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Created: {format(new Date(entry.createdAt), "MMM d, yyyy 'at' h:mm a")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Updated: {format(new Date(entry.updatedAt), "MMM d, yyyy 'at' h:mm a")}</span>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 sm:gap-0 flex-row justify-between sm:justify-end">
          <Button
            variant="outline"
            onClick={handleCopyCitation}
            data-testid="button-copy-citation"
          >
            {copied ? (
              <Check className="mr-2 h-4 w-4" />
            ) : (
              <Copy className="mr-2 h-4 w-4" />
            )}
            {copied ? "Copied!" : "Copy Citation"}
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-close-view"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                onOpenChange(false);
                onEdit(entry);
              }}
              data-testid="button-edit-from-view"
            >
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
