import { useState } from "react";
import { format } from "date-fns";
import {
  Eye,
  Edit,
  Trash2,
  Calendar,
  User,
  Tag,
  MoreVertical,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Journal, JournalStatus } from "@shared/schema";

interface EntryCardProps {
  entry: Journal;
  isSelected: boolean;
  onSelect: (id: string, selected: boolean) => void;
  onView: (entry: Journal) => void;
  onEdit: (entry: Journal) => void;
  onDelete: (entry: Journal) => void;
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

export function EntryCard({
  entry,
  isSelected,
  onSelect,
  onView,
  onEdit,
  onDelete,
}: EntryCardProps) {
  return (
    <Card
      className={`group transition-all duration-150 hover-elevate ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
      data-testid={`card-entry-${entry.id}`}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(entry.id, checked as boolean)}
            className="mt-1"
            data-testid={`checkbox-entry-${entry.id}`}
          />
          <div className="flex-1 min-w-0">
            <h3 
              className="font-semibold text-base leading-tight line-clamp-2 cursor-pointer hover:text-primary transition-colors"
              onClick={() => onView(entry)}
              data-testid={`title-entry-${entry.id}`}
            >
              {entry.title}
            </h3>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <Badge 
                variant="secondary" 
                className={`text-xs px-2 py-0.5 ${statusColors[entry.status]}`}
                data-testid={`status-entry-${entry.id}`}
              >
                {statusLabels[entry.status]}
              </Badge>
              {entry.tags.slice(0, 2).map((tag) => (
                <Badge 
                  key={tag} 
                  variant="outline" 
                  className="text-xs"
                  data-testid={`tag-${tag}-entry-${entry.id}`}
                >
                  {tag}
                </Badge>
              ))}
              {entry.tags.length > 2 && (
                <Badge variant="outline" className="text-xs">
                  +{entry.tags.length - 2}
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              data-testid={`menu-entry-${entry.id}`}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(entry)} data-testid={`menu-view-${entry.id}`}>
              <Eye className="mr-2 h-4 w-4" />
              View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(entry)} data-testid={`menu-edit-${entry.id}`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(entry)}
              className="text-destructive focus:text-destructive"
              data-testid={`menu-delete-${entry.id}`}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="pt-0">
        {entry.authors.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <User className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate" data-testid={`authors-entry-${entry.id}`}>
              {entry.authors.join(", ")}
            </span>
          </div>
        )}
        
        {entry.abstract && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3" data-testid={`abstract-entry-${entry.id}`}>
            {entry.abstract}
          </p>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span data-testid={`date-entry-${entry.id}`}>
              {format(new Date(entry.createdAt), "MMM d, yyyy")}
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView(entry)}
              className="h-7 px-2 text-xs"
              data-testid={`button-view-${entry.id}`}
            >
              <Eye className="h-3 w-3 mr-1" />
              View
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(entry)}
              className="h-7 px-2 text-xs"
              data-testid={`button-edit-${entry.id}`}
            >
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(entry)}
              className="h-7 px-2 text-xs text-destructive hover:text-destructive"
              data-testid={`button-delete-${entry.id}`}
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Delete
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
