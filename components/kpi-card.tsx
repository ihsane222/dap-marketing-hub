"use client";

import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string | number;
  trend?: number;
  subtitle?: string;
  icon: LucideIcon;
  onClick?: () => void;
}

export default function KpiCard({ title, value, trend, subtitle, icon: Icon, onClick }: KpiCardProps) {
  const isClickable = !!onClick;

  return (
    <div
      className={cn(
        "card-hover p-5",
        isClickable && "cursor-pointer"
      )}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === "Enter") onClick?.(); } : undefined}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dap-secondary/10">
          <Icon size={20} className="text-dap-secondary" />
        </div>
        {trend !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              trend >= 0
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-600"
            )}
          >
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend >= 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
      <p className="mt-3 text-sm text-gray-500">{title}</p>
      <p className="mt-1 text-2xl font-bold text-dap-text">{value}</p>
      {subtitle && <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>}
    </div>
  );
}
