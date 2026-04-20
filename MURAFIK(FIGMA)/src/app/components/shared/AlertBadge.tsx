import { AlertSeverity } from "../../data/mockData";
import { AlertTriangle, AlertCircle, CheckCircle, Clock } from "lucide-react";

interface AlertBadgeProps {
  severity: AlertSeverity;
  showIcon?: boolean;
  size?: "sm" | "md";
}

export function AlertBadge({ severity, showIcon = true, size = "md" }: AlertBadgeProps) {
  const config = {
    critical: {
      bg: "bg-red-100",
      text: "text-red-700",
      border: "border-red-200",
      icon: AlertCircle,
      label: "Critical",
    },
    warning: {
      bg: "bg-amber-100",
      text: "text-amber-700",
      border: "border-amber-200",
      icon: AlertTriangle,
      label: "Warning",
    },
    normal: {
      bg: "bg-emerald-100",
      text: "text-emerald-700",
      border: "border-emerald-200",
      icon: CheckCircle,
      label: "Normal",
    },
  }[severity];

  const Icon = config.icon;
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${config.bg} ${config.text} ${config.border} ${padding}`}>
      {showIcon && <Icon className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />}
      {config.label}
    </span>
  );
}

interface AlertRowProps {
  id: string;
  patientName: string;
  type: string;
  severity: AlertSeverity;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  onAcknowledge?: (id: string) => void;
}

export function AlertRow({
  id,
  patientName,
  type,
  severity,
  message,
  timestamp,
  acknowledged,
  onAcknowledge,
}: AlertRowProps) {
  const borderLeft = severity === "critical" ? "border-l-red-500" : severity === "warning" ? "border-l-amber-500" : "border-l-emerald-500";

  const date = new Date(timestamp);
  const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateStr = date.toLocaleDateString([], { month: "short", day: "numeric" });

  return (
    <div className={`bg-white border border-slate-200 border-l-4 ${borderLeft} rounded-xl p-4 flex items-start gap-4 ${acknowledged ? "opacity-60" : ""}`}>
      <AlertBadge severity={severity} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-slate-800 font-medium text-sm">{patientName}</span>
          <span className="text-slate-400 text-xs">•</span>
          <span className="text-slate-500 text-xs">{type}</span>
        </div>
        <p className="text-slate-600 text-sm">{message}</p>
      </div>
      <div className="flex flex-col items-end gap-2 flex-shrink-0">
        <div className="flex items-center gap-1 text-slate-400 text-xs">
          <Clock className="w-3 h-3" />
          <span>{timeStr}</span>
          <span>{dateStr}</span>
        </div>
        {!acknowledged && onAcknowledge && (
          <button
            onClick={() => onAcknowledge(id)}
            className="text-xs text-sky-600 hover:text-sky-700 font-medium transition"
          >
            Acknowledge
          </button>
        )}
        {acknowledged && (
          <span className="text-xs text-slate-400 font-medium">Acknowledged</span>
        )}
      </div>
    </div>
  );
}
