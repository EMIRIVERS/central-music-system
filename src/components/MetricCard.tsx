import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  className?: string;
}

export function MetricCard({ title, value, subtitle, icon: Icon, className }: MetricCardProps) {
  return (
    <div className={cn(
      "bg-card border border-border rounded-sm p-6 shadow-card hover:shadow-card-hover transition-shadow",
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">
            {title}
          </p>
          <p className="text-4xl font-display font-bold text-foreground tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs font-mono text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div className="p-2 border border-border rounded-sm">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </div>
    </div>
  );
}
