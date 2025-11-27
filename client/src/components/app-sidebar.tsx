import { useLocation, Link } from "wouter";
import {
  LayoutDashboard,
  FileText,
  Filter,
  Download,
  Upload,
  BookOpen,
  Tags,
  Archive,
  Send,
  PenTool,
  Code,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import type { JournalStatus } from "@shared/schema";

interface AppSidebarProps {
  statusFilter: JournalStatus | "all";
  onStatusFilterChange: (status: JournalStatus | "all") => void;
  tagFilter: string | null;
  onTagFilterChange: (tag: string | null) => void;
  sortOption: string;
  onSortChange: (sort: string) => void;
  allTags: string[];
  statusCounts: Record<string, number>;
}

const statusItems = [
  { value: "all" as const, label: "All Entries", icon: FileText },
  { value: "draft" as const, label: "Draft", icon: PenTool },
  { value: "submitted" as const, label: "Submitted", icon: Send },
  { value: "published" as const, label: "Published", icon: BookOpen },
  { value: "archived" as const, label: "Archived", icon: Archive },
];

const sortOptions = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "title-asc", label: "Title A–Z" },
  { value: "title-desc", label: "Title Z–A" },
];

export function AppSidebar({
  statusFilter,
  onStatusFilterChange,
  tagFilter,
  onTagFilterChange,
  sortOption,
  onSortChange,
  allTags,
  statusCounts,
}: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-4 border-b border-sidebar-border">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer" data-testid="link-home">
            <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary text-primary-foreground">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-sidebar-foreground">Research Journal</span>
              <span className="text-xs text-muted-foreground">Management System</span>
            </div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs uppercase tracking-wide text-muted-foreground">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/"}
                  data-testid="nav-dashboard"
                >
                  <Link href="/">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/api-docs"}
                  data-testid="nav-api-docs"
                >
                  <Link href="/api-docs">
                    <Code className="w-4 h-4" />
                    <span>API Documentation</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-4 flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
            <Filter className="w-3 h-3" />
            Filter by Status
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {statusItems.map((item) => (
                <SidebarMenuItem key={item.value}>
                  <SidebarMenuButton
                    isActive={statusFilter === item.value}
                    onClick={() => onStatusFilterChange(item.value)}
                    data-testid={`filter-status-${item.value}`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="flex-1">{item.label}</span>
                    {item.value !== "all" && statusCounts[item.value] !== undefined && (
                      <Badge variant="secondary" className="ml-auto text-xs">
                        {statusCounts[item.value] || 0}
                      </Badge>
                    )}
                    {item.value === "all" && (
                      <Badge variant="secondary" className="ml-auto text-xs">
                        {Object.values(statusCounts).reduce((a, b) => a + b, 0)}
                      </Badge>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {allTags.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="px-4 flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
              <Tags className="w-3 h-3" />
              Filter by Tag
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={tagFilter === null}
                    onClick={() => onTagFilterChange(null)}
                    data-testid="filter-tag-all"
                  >
                    <span>All Tags</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {allTags.slice(0, 10).map((tag) => (
                  <SidebarMenuItem key={tag}>
                    <SidebarMenuButton
                      isActive={tagFilter === tag}
                      onClick={() => onTagFilterChange(tag)}
                      data-testid={`filter-tag-${tag}`}
                    >
                      <span className="truncate">{tag}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs uppercase tracking-wide text-muted-foreground">
            Sort Order
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sortOptions.map((option) => (
                <SidebarMenuItem key={option.value}>
                  <SidebarMenuButton
                    isActive={sortOption === option.value}
                    onClick={() => onSortChange(option.value)}
                    data-testid={`sort-${option.value}`}
                  >
                    <span>{option.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-4 py-3 border-t border-sidebar-border">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Download className="w-3 h-3" />
            <span>Export Available</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Upload className="w-3 h-3" />
            <span>Import JSON</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
