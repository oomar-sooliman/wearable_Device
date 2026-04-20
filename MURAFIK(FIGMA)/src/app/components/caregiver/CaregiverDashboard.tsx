import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Phone,
  AlertCircle,
  Heart,
  Activity,
  ChevronRight,
  BellRing,
} from "lucide-react";
import { mockPatients, mockAlerts, Patient } from "../../data/mockData";
import { ECGGraph } from "../shared/ECGGraph";

// Caregiver monitors patients: Ahmed (p1) and Omar (p3)
const monitoredPatients = mockPatients.filter((p) => ["p1", "p3"].includes(p.id));

export function CaregiverDashboard() {
  const [liveVitals, setLiveVitals] = useState(
    Object.fromEntries(monitoredPatients.map((p) => [p.id, { hr: p.vitals.heartRate, spo2: p.vitals.spo2 }]))
  );
  const [selectedPatient, setSelectedPatient] = useState<Patient>(monitoredPatients[0]);
  const [alerts, setAlerts] = useState(
    mockAlerts.filter((a) => ["p1", "p3"].includes(a.patientId))
  );
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveVitals((prev) => {
        const updated = { ...prev };
        monitoredPatients.forEach((p) => {
          updated[p.id] = {
            hr: Math.max(45, Math.min(130, prev[p.id].hr + Math.round((Math.random() - 0.5) * 3))),
            spo2: Math.max(85, Math.min(100, prev[p.id].spo2 + Math.round((Math.random() - 0.5) * 2))),
          };
        });
        return updated;
      });
      setCurrentTime(new Date());
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const criticalAlerts = alerts.filter((a) => a.severity === "critical" && !a.acknowledged);
  const warningAlerts = alerts.filter((a) => a.severity === "warning" && !a.acknowledged);
  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, acknowledged: true } : a));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-5 py-5 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-slate-800 text-xl font-bold">Caregiver Dashboard</h1>
            <p className="text-slate-500 text-sm">
              Monitoring {monitoredPatients.length} patients • {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-full">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-emerald-700 text-xs font-semibold">LIVE</span>
          </div>
        </div>

        {/* Alert Count */}
        {unacknowledgedCount > 0 && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-2xl ${
            criticalAlerts.length > 0 ? "bg-red-50 border-2 border-red-300" : "bg-amber-50 border-2 border-amber-300"
          }`}>
            <BellRing className={`w-5 h-5 ${criticalAlerts.length > 0 ? "text-red-600" : "text-amber-600"} animate-pulse`} />
            <div className="flex-1">
              <p className={`font-bold text-sm ${criticalAlerts.length > 0 ? "text-red-700" : "text-amber-700"}`}>
                {criticalAlerts.length > 0 ? `${criticalAlerts.length} CRITICAL ALERTS` : `${warningAlerts.length} Warnings`}
              </p>
              <p className={`text-xs ${criticalAlerts.length > 0 ? "text-red-600" : "text-amber-600"}`}>
                {criticalAlerts.length > 0 ? "Immediate attention required" : "Monitor closely"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="p-5 space-y-5">
        {/* Patient Cards */}
        {monitoredPatients.map((patient) => {
          const vitals = liveVitals[patient.id];
          const isCritical = patient.riskLevel === "critical";
          const isWarning = patient.riskLevel === "warning";

          return (
            <div
              key={patient.id}
              className={`bg-white rounded-3xl shadow-lg overflow-hidden border-2 ${
                isCritical ? "border-red-300" :
                isWarning ? "border-amber-300" :
                "border-emerald-300"
              }`}
            >
              {/* Patient Header */}
              <div className={`px-5 py-4 ${
                isCritical ? "bg-red-500" :
                isWarning ? "bg-amber-500" :
                "bg-emerald-500"
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white text-lg font-bold">
                      {patient.avatar}
                    </div>
                    <div>
                      <h3 className="text-white text-lg font-bold">{patient.name}</h3>
                      <p className="text-white/90 text-sm">{patient.age}y • {patient.gender} • {patient.room}</p>
                    </div>
                  </div>
                  <Link
                    to={`/app/patients/${patient.id}`}
                    className="text-white"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Link>
                </div>
              </div>

              {/* ECG */}
              <div className="bg-slate-900 px-5 py-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="text-emerald-400 text-sm font-bold">LIVE ECG</span>
                  </div>
                  <span className="text-white text-xl font-bold">
                    {vitals.hr} <span className="text-slate-400 text-sm">bpm</span>
                  </span>
                </div>
                <ECGGraph
                  color={isCritical ? "#f87171" : "#22c55e"}
                  height={100}
                  speed={isCritical ? 2.2 : 1.5}
                  gridColor="rgba(255,255,255,0.06)"
                  bgColor="transparent"
                />
              </div>

              {/* Vitals - Large */}
              <div className="p-5 space-y-4">
                {/* Heart Rate */}
                <div className={`p-5 rounded-2xl border-2 ${
                  vitals.hr > 120 ? "bg-red-50 border-red-300" :
                  vitals.hr > 100 ? "bg-amber-50 border-amber-300" :
                  "bg-emerald-50 border-emerald-300"
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Heart className={`w-6 h-6 ${
                        vitals.hr > 120 ? "text-red-600" :
                        vitals.hr > 100 ? "text-amber-600" :
                        "text-emerald-600"
                      }`} />
                      <span className="text-slate-700 text-base font-semibold">Heart Rate</span>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      vitals.hr > 120 ? "bg-red-200 text-red-700" :
                      vitals.hr > 100 ? "bg-amber-200 text-amber-700" :
                      "bg-emerald-200 text-emerald-700"
                    }`}>
                      {vitals.hr > 120 ? "CRITICAL" : vitals.hr > 100 ? "HIGH" : "NORMAL"}
                    </span>
                  </div>
                  <p className={`text-5xl font-bold ${
                    vitals.hr > 120 ? "text-red-600" :
                    vitals.hr > 100 ? "text-amber-600" :
                    "text-emerald-600"
                  }`}>
                    {vitals.hr} <span className="text-2xl text-slate-500">bpm</span>
                  </p>
                </div>

                {/* Oxygen Level */}
                <div className={`p-5 rounded-2xl border-2 ${
                  vitals.spo2 < 90 ? "bg-red-50 border-red-300" :
                  vitals.spo2 < 94 ? "bg-amber-50 border-amber-300" :
                  "bg-sky-50 border-sky-300"
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Activity className={`w-6 h-6 ${
                        vitals.spo2 < 90 ? "text-red-600" :
                        vitals.spo2 < 94 ? "text-amber-600" :
                        "text-sky-600"
                      }`} />
                      <span className="text-slate-700 text-base font-semibold">Oxygen Level</span>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      vitals.spo2 < 90 ? "bg-red-200 text-red-700" :
                      vitals.spo2 < 94 ? "bg-amber-200 text-amber-700" :
                      "bg-sky-200 text-sky-700"
                    }`}>
                      {vitals.spo2 < 90 ? "LOW" : vitals.spo2 < 94 ? "WATCH" : "GOOD"}
                    </span>
                  </div>
                  <p className={`text-5xl font-bold ${
                    vitals.spo2 < 90 ? "text-red-600" :
                    vitals.spo2 < 94 ? "text-amber-600" :
                    "text-sky-600"
                  }`}>
                    {vitals.spo2} <span className="text-2xl text-slate-500">%</span>
                  </p>
                </div>

                {/* Emergency Actions */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button className="bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base transition-colors shadow-lg flex items-center justify-center gap-2">
                    <Phone className="w-5 h-5" />
                    Call Doctor
                  </button>
                  <button className="bg-sky-500 hover:bg-sky-600 text-white py-4 rounded-2xl font-bold text-base transition-colors shadow-lg flex items-center justify-center gap-2">
                    <Phone className="w-5 h-5" />
                    Call Patient
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* All Alerts */}
        <div className="bg-white rounded-2xl shadow border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-800 text-base font-bold">All Alerts</h3>
            <Link to="/app/alerts" className="text-sky-600 text-sm font-semibold">
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {alerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start gap-3 p-4 rounded-2xl border-2 ${
                  alert.severity === "critical" ? "border-red-300 bg-red-50" :
                  alert.severity === "warning" ? "border-amber-300 bg-amber-50" :
                  "border-emerald-300 bg-emerald-50"
                } ${alert.acknowledged ? "opacity-50" : ""}`}
              >
                <AlertCircle className={`w-6 h-6 flex-shrink-0 ${
                  alert.severity === "critical" ? "text-red-600" :
                  alert.severity === "warning" ? "text-amber-600" :
                  "text-emerald-600"
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-slate-800 text-base font-semibold">{alert.patientName}</p>
                  <p className="text-slate-700 text-sm mt-1">{alert.message}</p>
                  <p className="text-slate-500 text-xs mt-1">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
                {!alert.acknowledged && (
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="px-4 py-2 bg-sky-500 text-white text-sm font-semibold rounded-xl hover:bg-sky-600 transition"
                  >
                    ACK
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}