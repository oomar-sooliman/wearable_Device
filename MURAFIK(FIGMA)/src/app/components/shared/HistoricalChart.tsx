import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine,
} from "recharts";

interface ChartDataPoint {
  time: string;
  value: number;
}

interface HistoricalChartProps {
  data: ChartDataPoint[];
  color?: string;
  gradientColor?: string;
  unit?: string;
  referenceHigh?: number;
  referenceLow?: number;
  type?: "area" | "line";
  height?: number;
}

const CustomTooltip = ({ active, payload, label, unit }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-md px-3 py-2">
        <p className="text-slate-500 text-xs mb-1">{label}</p>
        <p className="text-slate-800 font-medium text-sm">
          {payload[0].value.toFixed(1)} {unit}
        </p>
      </div>
    );
  }
  return null;
};

export function HistoricalChart({
  data,
  color = "#0ea5e9",
  gradientColor = "#0ea5e9",
  unit = "",
  referenceHigh,
  referenceLow,
  type = "area",
  height = 200,
}: HistoricalChartProps) {
  const id = `gradient-${color.replace("#", "")}`;

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={gradientColor} stopOpacity={0.15} />
              <stop offset="95%" stopColor={gradientColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
            interval={3}
          />
          <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {referenceHigh && (
            <ReferenceLine y={referenceHigh} stroke="#ef4444" strokeDasharray="4 4" strokeWidth={1.5} />
          )}
          {referenceLow && (
            <ReferenceLine y={referenceLow} stroke="#f59e0b" strokeDasharray="4 4" strokeWidth={1.5} />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={gradientColor} stopOpacity={0.2} />
            <stop offset="95%" stopColor={gradientColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 11, fill: "#94a3b8" }}
          tickLine={false}
          axisLine={false}
          interval={3}
        />
        <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip unit={unit} />} />
        {referenceHigh && (
          <ReferenceLine y={referenceHigh} stroke="#ef4444" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: "High", fill: "#ef4444", fontSize: 10 }} />
        )}
        {referenceLow && (
          <ReferenceLine y={referenceLow} stroke="#f59e0b" strokeDasharray="4 4" strokeWidth={1.5} />
        )}
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${id})`}
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
