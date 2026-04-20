import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Heart,
  Activity,
  AlertCircle,
  ChevronRight,
  Filter,
  RefreshCw,
} from "lucide-react";
import {
  mockPatients,
  mockAlerts,
  Patient,
} from "../../data/mockData";
import { ECGGraph } from "../shared/ECGGraph";

export function DoctorDashboard() {
  const [selectedPatient, setSelectedPatient] = useState<Patient>(mockPatients[0]);
  const [filterRisk, setFilterRisk] = useState<"all" | "critical" | "warning" | "normal">("all");
  const [liveHR, setLiveHR] = useState(selectedPatient.vitals.heartRate);
  const [liveSpO2, setLiveSpO2] = useState(selectedPatient.vitals.spo2);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Simulate live data updates every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveHR((v) => Math.max(40, Math.min(140, v + Math.round((Math.random() - 0.5) * 4))));
      setLiveSpO2((v) => Math.max(85, Math.min(100, v + Math.round((Math.random() - 0.5) * 2))));
      setCurrentTime(new Date());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLiveHR(selectedPatient.vitals.heartRate);
    setLiveSpO2(selectedPatient.vitals.spo2);
  }, [selectedPatient]);

  const filtered = mockPatients.filter((p) => {
    const matchFilter = filterRisk === "all" || p.riskLevel === filterRisk;
    return matchFilter;
  });

  const criticalCount = mockPatients.filter((p) => p.riskLevel === "critical").length;
  const warningCount = mockPatients.filter((p) => p.riskLevel === "warning").length;
  const criticalPatients = mockPatients.filter((p) => p.riskLevel === "critical");
  const patientAlerts = mockAlerts.filter((a) => a.patientId === selectedPatient.id && !a.acknowledged);

  const hrStatus = liveHR > 100 ? "critical" : liveHR > 90 ? "warning" : "normal";
  const spo2Status = liveSpO2 < 94 ? "critical" : liveSpO2 < 96 ? "warning" : "normal";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* CRITICAL ALERT BANNER - TOP PRIORITY */}
      {criticalCount > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 border-b-4 border-red-700 shadow-2xl">
          <div className="px-5 py-4">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center animate-pulse">
                  <AlertCircle className="w-7 h-7 text-red-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-lg uppercase tracking-wide">🚨 CRITICAL PATIENT ALERT</p>
                <p className="text-red-100 text-base font-semibold mt-0.5">
                  {criticalPatients[0].name} - Room {criticalPatients[0].room} - Immediate attention required
                </p>
              </div>
              <Link
                to={`/app/patients/${criticalPatients[0].id}`}
                className="px-6 py-3 bg-white text-red-600 rounded-xl font-bold hover:bg-red-50 transition text-base"
              >
                VIEW NOW
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className={criticalCount > 0 ? "pt-24" : ""}>
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 via-sky-600 to-blue-700 px-5 py-5 sticky top-0 z-10 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-white text-xl font-bold">Doctor Dashboard</h1>
              <p className="text-blue-100 text-sm font-medium">
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm border border-white/30 px-4 py-2 rounded-full">
              <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50" />
              <span className="text-white text-sm font-bold uppercase tracking-wide">LIVE</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3 text-center">
              <p className="text-white text-2xl font-bold">{mockPatients.length}</p>
              <p className="text-blue-100 text-xs font-medium mt-0.5">Total Patients</p>
            </div>
            <div className="bg-red-500/30 backdrop-blur-sm border-2 border-red-300 rounded-2xl p-3 text-center">
              <p className="text-white text-2xl font-bold">{criticalCount}</p>
              <p className="text-white text-xs font-medium mt-0.5">Critical</p>
            </div>
            <div className="bg-amber-500/30 backdrop-blur-sm border-2 border-amber-300 rounded-2xl p-3 text-center">
              <p className="text-white text-2xl font-bold">{warningCount}</p>
              <p className="text-white text-xs font-medium mt-0.5">Warning</p>
            </div>
          </div>
        </div>

        {/* Patient List Filters */}
        <div className="px-5 py-4 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2 overflow-x-auto">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            {(["all", "critical", "warning", "normal"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterRisk(f)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition capitalize whitespace-nowrap ${
                  filterRisk === f
                    ? f === "critical" ? "bg-red-500 text-white"
                      : f === "warning" ? "bg-amber-500 text-white"
                      : f === "normal" ? "bg-emerald-500 text-white"
                      : "bg-sky-500 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Patient */}
        <div className="p-5 space-y-4">
          {/* VIEWING CONTEXT INDICATOR - CRITICAL FOR UX */}
          <div className="bg-gradient-to-r from-sky-100 to-blue-100 border-2 border-sky-300 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-sky-600 rounded-xl flex items-center justify-center">
                <Activity className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sky-700 text-xs font-bold uppercase tracking-wide">Currently Viewing</p>
                <p className="text-slate-800 text-xl font-black">{selectedPatient.name}</p>
                <p className="text-slate-600 text-sm font-medium">{selectedPatient.room} • All data below is for this patient only</p>
              </div>
            </div>
          </div>

          {/* Patient Card */}
          <div className="bg-white rounded-3xl shadow-lg border-2 border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-sky-600 to-blue-600 px-5 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-lg font-bold ${
                    selectedPatient.riskLevel === "critical" ? "bg-red-500" :
                    selectedPatient.riskLevel === "warning" ? "bg-amber-500" : "bg-emerald-500"
                  }`}>
                    {selectedPatient.avatar}
                  </div>
                  <div>
                    <h3 className="text-white text-lg font-bold">{selectedPatient.name}</h3>
                    <p className="text-sky-100 text-sm">
                      {selectedPatient.age}y • {selectedPatient.gender} • {selectedPatient.room}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/app/patients/${selectedPatient.id}`}
                  className="text-white"
                >
                  <ChevronRight className="w-6 h-6" />
                </Link>
              </div>
            </div>

            {/* Live ECG */}
            <div className="bg-slate-900 px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-emerald-400 text-sm font-bold">LIVE ECG</span>
                </div>
                <span className="text-white text-xl font-bold">
                  {liveHR} <span className="text-slate-400 text-sm">bpm</span>
                </span>
              </div>
              <ECGGraph
                color="#22c55e"
                height={100}
                speed={selectedPatient.riskLevel === "critical" ? 2.2 : 1.5}
                gridColor="rgba(255,255,255,0.06)"
                bgColor="transparent"
              />
            </div>

            {/* Critical Vitals - Large and Prominent */}
            <div className="p-5 space-y-3">
              <h4 className="text-slate-600 text-sm font-bold uppercase">Critical Vitals</h4>
              
              {/* Heart Rate */}
              <div className={`p-5 rounded-2xl border-2 ${
                liveHR > 120 ? "bg-red-50 border-red-300" :
                liveHR > 100 ? "bg-amber-50 border-amber-300" :
                "bg-emerald-50 border-emerald-300"
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Heart className={`w-6 h-6 ${
                      liveHR > 120 ? "text-red-600" :
                      liveHR > 100 ? "text-amber-600" :
                      "text-emerald-600"
                    }`} />
                    <span className="text-slate-700 text-base font-semibold">Heart Rate</span>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    liveHR > 120 ? "bg-red-200 text-red-700" :
                    liveHR > 100 ? "bg-amber-200 text-amber-700" :
                    "bg-emerald-200 text-emerald-700"
                  }`}>
                    {liveHR > 120 ? "CRITICAL" : liveHR > 100 ? "WARNING" : "NORMAL"}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-bold ${
                    liveHR > 120 ? "text-red-600" :
                    liveHR > 100 ? "text-amber-600" :
                    "text-emerald-600"
                  }`}>{liveHR}</span>
                  <span className="text-slate-500 text-xl font-medium">bpm</span>
                </div>
              </div>

              {/* SpO2 */}
              <div className={`p-5 rounded-2xl border-2 ${
                liveSpO2 < 90 ? "bg-red-50 border-red-300" :
                liveSpO2 < 94 ? "bg-amber-50 border-amber-300" :
                "bg-emerald-50 border-emerald-300"
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className={`w-6 h-6 ${
                      liveSpO2 < 90 ? "text-red-600" :
                      liveSpO2 < 94 ? "text-amber-600" :
                      "text-emerald-600"
                    }`} />
                    <span className="text-slate-700 text-base font-semibold">Oxygen Level</span>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    liveSpO2 < 90 ? "bg-red-200 text-red-700" :
                    liveSpO2 < 94 ? "bg-amber-200 text-amber-700" :
                    "bg-emerald-200 text-emerald-700"
                  }`}>
                    {liveSpO2 < 90 ? "CRITICAL" : liveSpO2 < 94 ? "WARNING" : "NORMAL"}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-bold ${
                    liveSpO2 < 90 ? "text-red-600" :
                    liveSpO2 < 94 ? "text-amber-600" :
                    "text-emerald-600"
                  }`}>{liveSpO2}</span>
                  <span className="text-slate-500 text-xl font-medium">%</span>
                </div>
              </div>

              {/* Secondary Vitals - Smaller */}
              <h4 className="text-slate-600 text-sm font-bold uppercase pt-3">Other Vitals</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <p className="text-slate-600 text-xs font-medium mb-1">Temperature</p>
                  <p className="text-slate-800 text-2xl font-bold">
                    {selectedPatient.vitals.temperature}
                    <span className="text-sm text-slate-500 ml-1">°C</span>
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <p className="text-slate-600 text-xs font-medium mb-1">Blood Pressure</p>
                  <p className="text-slate-800 text-2xl font-bold">
                    {selectedPatient.vitals.systolic}/{selectedPatient.vitals.diastolic}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PATIENT-SPECIFIC ALERTS - ONLY FOR SELECTED PATIENT */}
          {patientAlerts.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg border-2 border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <h3 className="text-slate-800 text-base font-bold">Active Alerts for {selectedPatient.name}</h3>
                </div>
                <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                  {patientAlerts.filter(a => a.severity === "critical").length} Critical
                </span>
              </div>
              <div className="space-y-2">
                {patientAlerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-xl border-2 ${
                      alert.severity === "critical" ? "bg-red-50 border-red-200" :
                      alert.severity === "warning" ? "bg-amber-50 border-amber-200" :
                      "bg-emerald-50 border-emerald-200"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                        alert.severity === "critical" ? "text-red-600" :
                        alert.severity === "warning" ? "text-amber-600" : "text-emerald-600"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase ${
                            alert.severity === "critical" ? "bg-red-200 text-red-700" :
                            alert.severity === "warning" ? "bg-amber-200 text-amber-700" :
                            "bg-emerald-200 text-emerald-700"
                          }`}>
                            {alert.severity}
                          </span>
                          <span className="text-slate-500 text-xs">
                            {new Date(alert.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-slate-700 text-sm font-medium">{alert.type}</p>
                        <p className="text-slate-600 text-sm">{alert.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {patientAlerts.length > 3 && (
                <Link
                  to="/app/alerts"
                  className="block mt-3 text-center text-sky-600 hover:text-sky-700 text-sm font-semibold"
                >
                  View all {patientAlerts.length} alerts →
                </Link>
              )}
            </div>
          )}

          {/* Other Patients */}
          <div className="bg-white rounded-2xl shadow border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-slate-800 text-base font-bold">All Patients</h3>
              <span className="text-slate-500 text-sm">{filtered.length} total</span>
            </div>
            <div className="space-y-2">
              {filtered.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition ${
                    selectedPatient.id === patient.id
                      ? "bg-sky-50 border-sky-300"
                      : "bg-white border-slate-200 active:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold ${
                      patient.riskLevel === "critical" ? "bg-red-500" :
                      patient.riskLevel === "warning" ? "bg-amber-500" : "bg-emerald-500"
                    }`}>
                      {patient.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-800 text-base font-bold">{patient.name}</p>
                      <p className="text-slate-500 text-sm">{patient.room}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-800 text-lg font-bold">{patient.vitals.heartRate}</p>
                      <p className="text-slate-500 text-xs">bpm</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}