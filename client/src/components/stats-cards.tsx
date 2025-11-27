import { FileText, PenTool, Send, BookOpen, Archive, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardsProps {
  counts: {
    total: number;
    draft: number;
    submitted: number;
    published: number;
    archived: number;
  };
}

export function StatsCards({ counts }: StatsCardsProps) {
  const stats = [
    {
      label: "Total Entries",
      value: counts.total,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Drafts",
      value: counts.draft,
      icon: PenTool,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
    },
    {
      label: "Submitted",
      value: counts.submitted,
      icon: Send,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Published",
      value: counts.published,
      icon: BookOpen,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="stats-cards">
      {stats.map((stat) => (
        <Card key={stat.label} className="hover-elevate transition-all">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className={`flex items-center justify-center w-10 h-10 rounded-md ${stat.bgColor}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums" data-testid={`stat-value-${stat.label.toLowerCase().replace(" ", "-")}`}>
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  {stat.label}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
