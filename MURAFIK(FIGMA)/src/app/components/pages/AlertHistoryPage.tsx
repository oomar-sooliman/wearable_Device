import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { mockAlerts, mockPatients } from "../../data/mockData";
import { AlertCircle, Filter, CheckCircle2, AlertTriangle, ChevronDown } from "lucide-react";

export function AlertHistoryPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState(mockAlerts);
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "normal">("all");
  const [showAcknowledged, setShowAcknowledged] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real-time clock
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // CRITICAL: Apply role-based access control
  let accessiblePatientIds: string[] = [];
  let assignedPatients = mockPatients;

  if (user?.role === "supervisor") {
    // SUPERVISOR: ONLY assigned patients
    assignedPatients = mockPatients.filter(p => p.supervisor === user.name);
    accessiblePatientIds = assignedPatients.map(p => p.id);
  } else if (user?.role === "doctor") {
    // DOCTOR: All patients under their care
    assignedPatients = mockPatients.filter(p => p.doctor === user.name);
    accessiblePatientIds = assignedPatients.map(p => p.id);
  } else if (user?.role === "patient") {
    // PATIENT: Only their own data
    const patientData = mockPatients.find(p => p.name === user.name);
    if (patientData) {
      assignedPatients = [patientData];
      accessiblePatientIds = [patientData.id];
    }
  } else if (user?.role === "admin") {
    // ADMIN: All patients
    accessiblePatientIds = mockPatients.map(p => p.id);
  }

  // Filter alerts based on accessible patients
  const roleFilteredAlerts = alerts.filter(a => accessiblePatientIds.includes(a.patientId));

  // Set default selected patient
  useEffect(() => {
    if (assignedPatients.length > 0 && !selectedPatientId) {
      setSelectedPatientId(assignedPatients[0].id);
    }
  }, [assignedPatients, selectedPatientId]);

  // Apply additional filters
  const filtered = roleFilteredAlerts.filter((a) => {
    const matchFilter = filter === "all" || a.severity === filter;
    const matchAck = showAcknowledged || !a.acknowledged;
    const matchPatient = user?.role === "supervisor" && assignedPatients.length > 1 
      ? selectedPatientId === "" || a.patientId === selectedPatientId
      : true;
    return matchFilter && matchAck && matchPatient;
  });

  // Sort by timestamp (newest first) and severity
  const sorted = [...filtered].sort((a, b) => {
    // Critical first
    if (a.severity === "critical" && b.severity !== "critical") return -1;
    if (b.severity === "critical" && a.severity !== "critical") return 1;
    // Then by timestamp
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const acknowledgeAll = () => {
    setAlerts((prev) => prev.map((a) => 
      accessiblePatientIds.includes(a.patientId) ? { ...a, acknowledged: true } : a
    ));
  };

  const unacknowledgedCount = roleFilteredAlerts.filter((a) => !a.acknowledged).length;
  const criticalCount = roleFilteredAlerts.filter((a) => !a.acknowledged && a.severity === "critical").length;
  const warningCount = roleFilteredAlerts.filter((a) => !a.acknowledged && a.severity === "warning").length;

  const selectedPatient = assignedPatients.find(p => p.id === selectedPatientId);

  // Empty state for no accessible patients
  if (accessiblePatientIds.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <div className="bg-white rounded-3xl shadow-lg border-2 border-slate-200 p-8 text-center max-w-md">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-10 h-10 text-slate-400" />
          </div>
          <h2 className="text-slate-800 text-xl font-bold mb-2">No Assigned Patients</h2>
          <p className="text-slate-600">You don't have access to any patient alerts at the moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* CRITICAL ALERT BANNER */}
      {criticalCount > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 border-b-4 border-red-700 shadow-2xl">
          <div className="px-5 py-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center animate-pulse">
                <AlertCircle className="w-7 h-7 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-white font-black text-lg uppercase tracking-wide">🚨 {criticalCount} CRITICAL ALERT{criticalCount > 1 ? "S" : ""}</p>
                <p className="text-red-100 text-base font-semibold">Immediate attention required</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={criticalCount > 0 ? "pt-24" : ""}>
        {/* Header */}
        <div className={`px-5 py-5 sticky top-0 z-10 shadow-lg ${
          user?.role === "supervisor" ? "bg-gradient-to-br from-violet-600 via-purple-600 to-violet-700" :
          user?.role === "doctor" ? "bg-gradient-to-br from-blue-600 via-sky-600 to-blue-700" :
          user?.role === "patient" ? "bg-gradient-to-br from-emerald-600 via-green-600 to-emerald-700" :
          "bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900"
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-white text-xl font-bold">
                {user?.role === "supervisor" ? "Assigned Patient Alerts" :
                 user?.role === "doctor" ? "Patient Alerts" :
                 user?.role === "patient" ? "My Health Alerts" :
                 "All System Alerts"}
              </h1>
              <p className="text-white/80 text-sm font-medium mt-1">
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm border border-white/30 px-4 py-2 rounded-full">
              <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-lg" />
              <span className="text-white text-sm font-bold uppercase">LIVE</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3 text-center">
              <p className="text-white text-2xl font-bold">{roleFilteredAlerts.length}</p>
              <p className="text-white/80 text-xs font-medium">Total</p>
            </div>
            <div className="bg-red-500/30 backdrop-blur-sm border-2 border-red-300 rounded-2xl p-3 text-center">
              <p className="text-white text-2xl font-bold">{criticalCount}</p>
              <p className="text-white text-xs font-medium">Critical</p>
            </div>
            <div className="bg-amber-500/30 backdrop-blur-sm border-2 border-amber-300 rounded-2xl p-3 text-center">
              <p className="text-white text-2xl font-bold">{warningCount}</p>
              <p className="text-white text-xs font-medium">Warning</p>
            </div>
          </div>

          {/* Supervisor Patient Selector */}
          {user?.role === "supervisor" && assignedPatients.length > 1 && (
            <div className="relative mb-4">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-2xl p-4 flex items-center justify-between hover:bg-white/25 transition"
              >
                <div className="flex items-center gap-3">
                  {selectedPatient ? (
                    <>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${
                        selectedPatient.riskLevel === "critical" ? "bg-red-500" :
                        selectedPatient.riskLevel === "warning" ? "bg-amber-500" :
                        "bg-emerald-500"
                      }`}>
                        {selectedPatient.avatar}
                      </div>
                      <div className="text-left">
                        <p className="text-white text-base font-bold">{selectedPatient.name}</p>
                        <p className="text-white/70 text-sm">{selectedPatient.room}</p>
                      </div>
                    </>
                  ) : (
                    <p className="text-white text-base font-semibold">All Assigned Patients</p>
                  )}
                </div>
                <ChevronDown className={`w-6 h-6 text-white transition-transform ${showDropdown ? "rotate-180" : ""}`} />
              </button>

              {showDropdown && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border-2 border-slate-200 overflow-hidden">
                  <button
                    onClick={() => {
                      setSelectedPatientId("");
                      setShowDropdown(false);
                    }}
                    className={`w-full p-4 text-left hover:bg-slate-50 transition ${
                      selectedPatientId === "" ? "bg-violet-50" : ""
                    }`}
                  >
                    <p className="text-slate-800 font-bold">All Assigned Patients</p>
                  </button>
                  {assignedPatients.map(patient => (
                    <button
                      key={patient.id}
                      onClick={() => {
                        setSelectedPatientId(patient.id);
                        setShowDropdown(false);
                      }}
                      className={`w-full p-4 flex items-center gap-3 hover:bg-slate-50 transition ${
                        patient.id === selectedPatientId ? "bg-violet-50" : ""
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${
                        patient.riskLevel === "critical" ? "bg-red-500" :
                        patient.riskLevel === "warning" ? "bg-amber-500" :
                        "bg-emerald-500"
                      }`}>
                        {patient.avatar}
                      </div>
                      <div className="text-left flex-1">
                        <p className="text-slate-800 font-bold">{patient.name}</p>
                        <p className="text-slate-500 text-sm">{patient.room}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Supervisor Single Patient Header */}
          {user?.role === "supervisor" && assignedPatients.length === 1 && selectedPatient && (
            <div className="bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-2xl p-4 mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${
                  selectedPatient.riskLevel === "critical" ? "bg-red-500" :
                  selectedPatient.riskLevel === "warning" ? "bg-amber-500" :
                  "bg-emerald-500"
                }`}>
                  {selectedPatient.avatar}
                </div>
                <div>
                  <p className="text-white/70 text-xs font-semibold uppercase">Assigned Patient</p>
                  <p className="text-white text-lg font-bold">{selectedPatient.name}</p>
                  <p className="text-white/70 text-sm">{selectedPatient.room}</p>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 overflow-x-auto">
              <Filter className="w-4 h-4 text-white/70 flex-shrink-0" />
              {([["all", "All"], ["critical", "Critical"], ["warning", "Warning"], ["normal", "Normal"]] as const).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition whitespace-nowrap ${
                    filter === value
                      ? value === "critical" ? "bg-red-500 text-white shadow-lg" :
                        value === "warning" ? "bg-amber-500 text-white shadow-lg" :
                        value === "normal" ? "bg-emerald-500 text-white shadow-lg" :
                        "bg-white text-slate-800 shadow-lg"
                      : "bg-white/20 text-white border border-white/30"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-white text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAcknowledged}
                  onChange={(e) => setShowAcknowledged(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                Show acknowledged
              </label>

              {unacknowledgedCount > 0 && (
                <button
                  onClick={acknowledgeAll}
                  className="px-4 py-2 bg-white text-slate-800 text-sm font-bold rounded-xl hover:bg-white/90 transition shadow-lg"
                >
                  Clear All ({unacknowledgedCount})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Alert List */}
        <div className="p-5 space-y-3">
          {sorted.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-lg border-2 border-emerald-200 p-12 text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="text-slate-800 text-xl font-bold mb-2">All Clear!</h3>
              <p className="text-slate-600 text-base">
                {user?.role === "supervisor" 
                  ? selectedPatientId && selectedPatient
                    ? `No alerts for ${selectedPatient.name}`
                    : "No alerts for your assigned patients"
                  : "No alerts to display"}
              </p>
              <p className="text-slate-500 text-sm mt-2">You're doing great! 👍</p>
            </div>
          ) : (
            sorted.map((alert, index) => (
              <div
                key={alert.id}
                className={`bg-white rounded-2xl shadow-lg border-4 p-5 transition-all ${
                  alert.severity === "critical" 
                    ? "border-red-400 shadow-red-500/20" :
                  alert.severity === "warning" 
                    ? "border-amber-400 shadow-amber-500/10" :
                  "border-emerald-400 shadow-emerald-500/10"
                } ${alert.acknowledged ? "opacity-50" : index === 0 && !alert.acknowledged && alert.severity === "critical" ? "animate-pulse" : ""}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                    alert.severity === "critical" ? "bg-red-100" :
                    alert.severity === "warning" ? "bg-amber-100" :
                    "bg-emerald-100"
                  }`}>
                    <AlertCircle className={`w-9 h-9 ${
                      alert.severity === "critical" ? "text-red-600" :
                      alert.severity === "warning" ? "text-amber-600" :
                      "text-emerald-600"
                    }`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-xs font-black px-3 py-1.5 rounded-full uppercase tracking-wide ${
                            alert.severity === "critical" ? "bg-red-200 text-red-700" :
                            alert.severity === "warning" ? "bg-amber-200 text-amber-700" :
                            "bg-emerald-200 text-emerald-700"
                          }`}>
                            {alert.severity === "critical" ? "🚨 CRITICAL" :
                             alert.severity === "warning" ? "⚠️ WARNING" :
                             "✓ NORMAL"}
                          </span>
                          <span className="text-xs font-bold px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full uppercase">
                            {alert.type}
                          </span>
                          {alert.acknowledged && (
                            <span className="text-xs px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full font-bold">
                              ✓ Acknowledged
                            </span>
                          )}
                        </div>
                        <h3 className="text-slate-800 text-xl font-bold mb-1">{alert.patientName}</h3>
                        <p className="text-slate-700 text-base font-medium mb-2">{alert.message}</p>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                          <span className="font-semibold">{new Date(alert.timestamp).toLocaleDateString()}</span>
                          <span>•</span>
                          <span className="font-semibold">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                          <span>•</span>
                          <span className="text-xs bg-slate-100 px-2 py-1 rounded">
                            {Math.floor((Date.now() - new Date(alert.timestamp).getTime()) / 60000)} min ago
                          </span>
                        </div>
                      </div>

                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className={`px-5 py-3 text-white text-sm font-bold rounded-xl transition flex-shrink-0 shadow-lg ${
                            alert.severity === "critical" ? "bg-red-600 hover:bg-red-700" :
                            alert.severity === "warning" ? "bg-amber-600 hover:bg-amber-700" :
                            "bg-emerald-600 hover:bg-emerald-700"
                          }`}
                        >
                          Acknowledge
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
