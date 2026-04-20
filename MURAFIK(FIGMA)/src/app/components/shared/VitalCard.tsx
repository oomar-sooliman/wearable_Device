import { ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

type Status = "critical" | "warning" | "normal" | "info";

interface VitalCardProps {
  label: string;
  value: string | number;
  unit?: string;
  status?: Status;
  trend?: "up" | "down" | "stable";
  icon?: ReactNode;
  subText?: string;
  large?: boolean;
}

const statusConfig: Record<Status, { bg: string; border: string; text: string; dot: string; badge: string }> = {
  critical: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-600",
    dot: "bg-red-500",
    badge: "bg-red-100 text-red-700",
  },
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-600",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700",
  },
  normal: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-600",
    dot: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-700",
  },
  info: {
    bg: "bg-sky-50",
    border: "border-sky-200",
    text: "text-sky-600",
    dot: "bg-sky-500",
    badge: "bg-sky-100 text-sky-700",
  },
};

export function VitalCard({
  label,
  value,
  unit,
  status = "normal",
  trend,
  icon,
  subText,
  large = false,
}: VitalCardProps) {
  const cfg = statusConfig[status];

  return (
    <div className={`bg-white rounded-2xl border ${cfg.border} p-4 flex flex-col gap-2 shadow-sm`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${cfg.dot} ${status === "critical" ? "animate-pulse" : ""}`} />
          <span className="text-slate-500 text-sm font-medium">{label}</span>
        </div>
        {icon && (
          <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center ${cfg.text}`}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end gap-1.5">
        <span className={`font-bold ${cfg.text} ${large ? "text-5xl" : "text-3xl"}`}>
          {value}
        </span>
        {unit && (
          <span className="text-slate-400 text-sm mb-1">{unit}</span>
        )}
      </div>

      <div className="flex items-center justify-between">
        {subText && <span className="text-slate-400 text-xs">{subText}</span>}
        <div className="flex items-center gap-1">
          {trend === "up" && <TrendingUp className="w-3.5 h-3.5 text-red-500" />}
          {trend === "down" && <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />}
          {trend === "stable" && <Minus className="w-3.5 h-3.5 text-slate-400" />}
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${cfg.badge}`}>
            {status === "critical" ? "CRITICAL" : status === "warning" ? "WARNING" : status === "info" ? "INFO" : "NORMAL"}
          </span>
        </div>
      </div>
    </div>
  );
}
