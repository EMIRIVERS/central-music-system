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
      "bg-card rounded-2xl p-7 shadow-soft card-boutique border border-border/50",
      className
    )}>
      <div className="flex items-start justify-between mb-6">
        <p className="text-[13px] text-muted-foreground font-medium">
          {title}
        </p>
        <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center">
          <Icon className="h-[18px] w-[18px] text-primary" strokeWidth={1.5} />
        </div>
      </div>
      <p className="text-4xl font-display font-bold text-foreground tracking-tight">
        {value}
      </p>
      {subtitle && (
        <p className="text-[13px] text-muted-foreground mt-1.5 font-light">{subtitle}</p>
      )}
    </div>
  );
}
