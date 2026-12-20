import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  /** Takes the full row on phones (for long values like money). */
  wide?: boolean;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color,
  wide = false,
}: StatCardProps) {
  return (
    <div
      className={`group flex h-full w-full min-w-0 flex-col gap-3 rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10 sm:p-5 ${wide ? "col-span-2 sm:col-span-1" : ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {title}
        </p>
        <div className="shrink-0 select-none rounded-2xl bg-muted/50 p-2 transition-colors group-hover:bg-muted">
          <Icon className={`size-4 ${color}`} aria-hidden />
        </div>
      </div>
      <p className="truncate text-2xl font-extrabold leading-none tracking-tight text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}
