import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  Heart,
  Wind,
  Droplets,
  Thermometer,
  Activity,
  Battery,
  Wifi,
  WifiOff,
  MapPin,
  Clock,
  User,
  ChevronRight,
} from "lucide-react";
import {
  mockPatients,
  mockAlerts,
  mockHeartRateHistory,
  mockSpo2History,
  mockGlucoseHistory,
  mockBPSystolicHistory,
} from "../../data/mockData";
import { ECGGraph } from "../shared/ECGGraph";
import { AlertBadge } from "../shared/AlertBadge";
import { HistoricalChart } from "../shared/HistoricalChart";
import { useState } from "react";

export function PatientProfilePage() {
  const { id } = useParams<{ id: string }>();
  const patient = mockPatients.find((p) => p.id === id);
  const [chartTab, setChartTab] = useState<"hr" | "spo2" | "glucose" | "bp">("hr");

  if (!patient) {
    return (
      <div className="text-center py-24">
        <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-slate-700 text-xl font-bold mb-2">Patient Not Found</h2>
        <p className="text-slate-400 mb-6">The patient with ID "{id}" does not exist.</p>
        <Link to="/app/dashboard" className="text-sky-600 hover:text-sky-700 font-medium flex items-center justify-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const patientAlerts = mockAlerts.filter((a) => a.patientId === patient.id);

  const chartData = {
    hr: mockHeartRateHistory,
    spo2: mockSpo2History,
    glucose: mockGlucoseHistory,
    bp: mockBPSystolicHistory,
  }[chartTab];

  const chartConfig = {
    hr: { color: "#ef4444", unit: "bpm", high: 100, low: 50 },
    spo2: { color: "#0ea5e9", unit: "%", low: 94 },
    glucose: { color: "#a855f7", unit: "mg/dL", high: 140 },
    bp: { color: "#f97316", unit: "mmHg", high: 140 },
  }[chartTab] as { color: string; unit: string; high?: number; low?: number };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back */}
      <Link to="/app/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-sky-600 text-sm font-medium transition">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      {/* VIEWING CONTEXT INDICATOR - CRITICAL FOR UX */}
      <div className="bg-gradient-to-r from-sky-100 to-blue-100 border-2 border-sky-300 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-sky-600 rounded-xl flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sky-700 text-xs font-bold uppercase tracking-wide">Patient Profile - Viewing</p>
            <p className="text-slate-800 text-2xl font-black">{patient.name}</p>
            <p className="text-slate-600 text-base font-medium">{patient.room} • All data on this page is for this patient only</p>
          </div>
        </div>
      </div>

      {/* Patient header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-start gap-5">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0 ${
            patient.riskLevel === "critical" ? "bg-red-500" :
            patient.riskLevel === "warning" ? "bg-amber-500" : "bg-emerald-500"
          }`}>
            {patient.avatar}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-slate-800 text-2xl font-bold">{patient.name}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-slate-500 text-sm">{patient.age} years old</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500 text-sm">{patient.gender}</span>
                  <span className="text-slate-300">•</span>
                  <span className="flex items-center gap-1 text-slate-500 text-sm">
                    <MapPin className="w-3.5 h-3.5" />
                    {patient.room}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {patient.condition.map((c) => (
                    <span key={c} className="text-xs bg-sky-100 text-sky-700 px-2.5 py-1 rounded-full font-medium">{c}</span>
                  ))}
                </div>
              </div>
              <AlertBadge severity={patient.riskLevel} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-100">
          <div>
            <p className="text-slate-400 text-xs mb-1">Assigned Doctor</p>
            <p className="text-slate-800 text-sm font-medium">{patient.doctor}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-1">Device ID</p>
            <p className="text-slate-800 text-sm font-medium font-mono">{patient.deviceId}</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-1">Device Status</p>
            <span className={`flex items-center gap-1.5 text-sm font-medium ${
              patient.deviceStatus === "connected" ? "text-emerald-600" :
              patient.deviceStatus === "low-battery" ? "text-amber-600" : "text-red-500"
            }`}>
              {patient.deviceStatus === "connected"
                ? <><Wifi className="w-3.5 h-3.5" /> Connected</>
                : patient.deviceStatus === "low-battery"
                ? <><Battery className="w-3.5 h-3.5" /> Low Battery</>
                : <><WifiOff className="w-3.5 h-3.5" /> Offline</>
              }
            </span>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-1">Last Seen</p>
            <span className="flex items-center gap-1.5 text-slate-800 text-sm font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {patient.lastSeen}
            </span>
          </div>
        </div>
      </div>

      {/* Live ECG */}
      <div className="bg-slate-900 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-emerald-400 font-medium">LIVE ECG Monitor</span>
          </div>
          <span className="text-white font-bold">
            {patient.vitals.heartRate} <span className="text-slate-400 text-sm">bpm</span>
          </span>
        </div>
        <ECGGraph
          color={patient.riskLevel === "critical" ? "#f87171" : "#22c55e"}
          height={90}
          speed={patient.riskLevel === "critical" ? 2.2 : 1.5}
          gridColor="rgba(255,255,255,0.06)"
        />
      </div>

      {/* Current vitals */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: "Heart Rate", value: patient.vitals.heartRate, unit: "bpm", icon: Heart, color: "text-red-600", bg: "bg-red-50", border: "border-red-200", normal: "50–100" },
          { label: "SpO2", value: patient.vitals.spo2, unit: "%", icon: Wind, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-200", normal: "≥95%" },
          { label: "Glucose", value: patient.vitals.glucose, unit: "mg/dL", icon: Droplets, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200", normal: "70–140" },
          { label: "Temperature", value: patient.vitals.temperature, unit: "°C", icon: Thermometer, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", normal: "36.1–37.2" },
          { label: "Blood Pressure", value: `${patient.vitals.systolic}/${patient.vitals.diastolic}`, unit: "mmHg", icon: Activity, color: "text-pink-600", bg: "bg-pink-50", border: "border-pink-200", normal: "≤120/80" },
        ].map(({ label, value, unit, icon: Icon, color, bg, border, normal }) => (
          <div key={label} className={`bg-white border ${border} rounded-2xl p-4 shadow-sm`}>
            <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center ${color} mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-slate-500 text-xs mb-1">{label}</p>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-slate-400 text-xs mt-1">{unit} • {normal}</p>
          </div>
        ))}
      </div>

      {/* Historical charts */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-800 font-semibold">24-Hour History</h3>
          <div className="flex gap-1">
            {(["hr", "spo2", "glucose", "bp"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setChartTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  chartTab === t ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                {t === "hr" ? "Heart Rate" : t === "spo2" ? "SpO2" : t === "glucose" ? "Glucose" : "BP"}
              </button>
            ))}
          </div>
        </div>
        <HistoricalChart
          data={chartData}
          color={chartConfig.color}
          gradientColor={chartConfig.color}
          unit={chartConfig.unit}
          referenceHigh={chartConfig.high}
          referenceLow={chartConfig.low}
          height={200}
        />
      </div>

      {/* Alert history */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-slate-800 font-semibold mb-4">Alert History</h3>
        {patientAlerts.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <Heart className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
            <p>No alerts recorded for this patient.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {patientAlerts.map((alert) => (
              <div key={alert.id} className={`flex items-start gap-3 p-4 rounded-xl border ${
                alert.severity === "critical" ? "border-red-200 bg-red-50" :
                alert.severity === "warning" ? "border-amber-200 bg-amber-50" :
                "border-emerald-200 bg-emerald-50"
              } ${alert.acknowledged ? "opacity-60" : ""}`}>
                <AlertBadge severity={alert.severity} size="sm" />
                <div className="flex-1">
                  <p className="text-slate-700 text-sm font-medium">{alert.type}</p>
                  <p className="text-slate-600 text-sm">{alert.message}</p>
                  <p className="text-slate-400 text-xs mt-1">
                    {new Date(alert.timestamp).toLocaleString()} • {alert.acknowledged ? "Acknowledged" : "Active"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}