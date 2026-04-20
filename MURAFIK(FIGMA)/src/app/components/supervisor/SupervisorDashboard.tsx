import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { mockPatients, mockAlerts } from "../../data/mockData";
import { Heart, Activity, Droplets, Thermometer, Gauge, TrendingUp, AlertTriangle, ChevronDown } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";

export function SupervisorDashboard() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [showDropdown, setShowDropdown] = useState(false);
  
  // Simulate real-time vitals updates
  const [liveHeartRate, setLiveHeartRate] = useState(0);
  const [liveSpO2, setLiveSpO2] = useState(0);
  const [ecgData, setEcgData] = useState<number[]>([]);
  const ecgIntervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // CRITICAL: Filter patients - ONLY show assigned patients
  const assignedPatients = mockPatients.filter(p => p.supervisor === user?.name);
  
  // Set default selected patient
  useEffect(() => {
    if (assignedPatients.length > 0 && !selectedPatientId) {
      setSelectedPatientId(assignedPatients[0].id);
    }
  }, [assignedPatients, selectedPatientId]);

  const selectedPatient = assignedPatients.find(p => p.id === selectedPatientId);

  // Simulate live vitals updates
  useEffect(() => {
    if (selectedPatient) {
      const interval = setInterval(() => {
        setLiveHeartRate(prev => {
          const base = selectedPatient.vitals.heartRate;
          const newVal = prev === 0 ? base : prev + (Math.random() - 0.5) * 3;
          return Math.max(base - 5, Math.min(base + 5, newVal));
        });
        setLiveSpO2(prev => {
          const base = selectedPatient.vitals.spo2;
          const newVal = prev === 0 ? base : prev + (Math.random() - 0.5) * 1;
          return Math.max(base - 2, Math.min(base + 2, newVal));
        });
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [selectedPatient]);

  // ECG simulation
  useEffect(() => {
    const generateECG = () => {
      setEcgData(prev => {
        const newData = [...prev];
        if (newData.length > 50) newData.shift();
        
        const t = Date.now() / 100;
        const ecg = Math.sin(t) * 20 + Math.sin(t * 4) * 40 + Math.random() * 5;
        newData.push(ecg);
        return newData;
      });
    };

    ecgIntervalRef.current = setInterval(generateECG, 50);
    return () => {
      if (ecgIntervalRef.current) clearInterval(ecgIntervalRef.current);
    };
  }, []);

  // Filter alerts for assigned patients only
  const assignedPatientIds = assignedPatients.map(p => p.id);
  const patientAlerts = mockAlerts.filter(a => assignedPatientIds.includes(a.patientId));
  const criticalAlerts = patientAlerts.filter(a => !a.acknowledged && a.severity === "critical");
  const warningAlerts = patientAlerts.filter(a => !a.acknowledged && a.severity === "warning");

  if (!selectedPatient) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <div className="bg-white rounded-3xl shadow-lg border-2 border-slate-200 p-8 text-center max-w-md">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-10 h-10 text-slate-400" />
          </div>
          <h2 className="text-slate-800 text-xl font-bold mb-2">No Assigned Patients</h2>
          <p className="text-slate-600">You don't have any patients assigned to monitor at the moment.</p>
        </div>
      </div>
    );
  }

  const heartRateStatus = liveHeartRate > 100 ? "critical" : liveHeartRate > 90 ? "warning" : "normal";
  const spo2Status = liveSpO2 < 94 ? "critical" : liveSpO2 < 96 ? "warning" : "normal";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* CRITICAL ALERT BANNER - HIGHEST PRIORITY */}
      {criticalAlerts.length > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 border-b-4 border-red-700 shadow-2xl">
          <div className="px-5 py-4">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center animate-pulse">
                  <AlertTriangle className="w-7 h-7 text-red-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-lg uppercase tracking-wide">🚨 CRITICAL ALERT</p>
                <p className="text-red-100 text-base font-semibold mt-0.5">
                  {criticalAlerts[0].patientName} - {criticalAlerts[0].message}
                </p>
              </div>
              <button className="px-6 py-3 bg-white text-red-600 rounded-xl font-bold hover:bg-red-50 transition text-base">
                VIEW NOW
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WARNING ALERT BANNER */}
      {criticalAlerts.length === 0 && warningAlerts.length > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 border-b-4 border-amber-600 shadow-xl">
          <div className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-white flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-base">⚠️ WARNING</p>
                <p className="text-amber-50 text-sm font-medium">
                  {warningAlerts[0].patientName} - {warningAlerts[0].message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`${criticalAlerts.length > 0 ? "pt-24" : warningAlerts.length > 0 ? "pt-20" : "pt-0"}`}>
        {/* Header with Patient Selector */}
        <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-violet-700 px-5 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-violet-200 text-sm font-semibold uppercase tracking-wide">Supervisor Dashboard</p>
              <p className="text-white text-lg font-bold mt-0.5">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm px-4 py-2.5 rounded-full border border-white/30">
              <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50" />
              <span className="text-white text-sm font-bold uppercase tracking-wide">LIVE</span>
            </div>
          </div>

          {/* Assigned Patient Selector */}
          {assignedPatients.length > 1 ? (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-full bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-2xl p-4 flex items-center justify-between hover:bg-white/25 transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${
                    selectedPatient.riskLevel === "critical" ? "bg-red-500 shadow-lg shadow-red-500/50" :
                    selectedPatient.riskLevel === "warning" ? "bg-amber-500 shadow-lg shadow-amber-500/50" :
                    "bg-emerald-500 shadow-lg shadow-emerald-500/50"
                  }`}>
                    {selectedPatient.avatar}
                  </div>
                  <div className="text-left">
                    <p className="text-white text-lg font-bold">{selectedPatient.name}</p>
                    <p className="text-violet-200 text-sm">{selectedPatient.room} • {selectedPatient.age}y</p>
                  </div>
                </div>
                <ChevronDown className={`w-6 h-6 text-white transition-transform ${showDropdown ? "rotate-180" : ""}`} />
              </button>

              {showDropdown && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border-2 border-slate-200 overflow-hidden z-10">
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
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        patient.riskLevel === "critical" ? "bg-red-100 text-red-700" :
                        patient.riskLevel === "warning" ? "bg-amber-100 text-amber-700" :
                        "bg-emerald-100 text-emerald-700"
                      }`}>
                        {patient.riskLevel.toUpperCase()}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${
                  selectedPatient.riskLevel === "critical" ? "bg-red-500 shadow-lg shadow-red-500/50" :
                  selectedPatient.riskLevel === "warning" ? "bg-amber-500 shadow-lg shadow-amber-500/50" :
                  "bg-emerald-500 shadow-lg shadow-emerald-500/50"
                }`}>
                  {selectedPatient.avatar}
                </div>
                <div>
                  <p className="text-violet-200 text-xs font-semibold uppercase">Assigned Patient</p>
                  <p className="text-white text-lg font-bold">{selectedPatient.name}</p>
                  <p className="text-violet-200 text-sm">{selectedPatient.room} • {selectedPatient.condition.join(", ")}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-5 space-y-5">
          {/* CRITICAL VITALS - LARGEST PRIORITY */}
          <div className="grid grid-cols-2 gap-4">
            {/* Heart Rate - CRITICAL */}
            <div className={`rounded-3xl p-6 border-4 ${
              heartRateStatus === "critical" 
                ? "bg-red-50 border-red-400 shadow-xl shadow-red-500/20" 
                : heartRateStatus === "warning"
                ? "bg-amber-50 border-amber-400 shadow-lg shadow-amber-500/10"
                : "bg-emerald-50 border-emerald-400 shadow-lg shadow-emerald-500/10"
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  heartRateStatus === "critical" ? "bg-red-100" :
                  heartRateStatus === "warning" ? "bg-amber-100" : "bg-emerald-100"
                }`}>
                  <Heart className={`w-8 h-8 ${
                    heartRateStatus === "critical" ? "text-red-600 animate-pulse" :
                    heartRateStatus === "warning" ? "text-amber-600" : "text-emerald-600"
                  }`} />
                </div>
                <div>
                  <p className={`text-xs font-bold uppercase tracking-wide ${
                    heartRateStatus === "critical" ? "text-red-600" :
                    heartRateStatus === "warning" ? "text-amber-600" : "text-emerald-600"
                  }`}>Heart Rate</p>
                  <p className="text-slate-500 text-xs">Last: just now</p>
                </div>
              </div>
              <p className={`font-black mb-1 ${
                heartRateStatus === "critical" ? "text-red-700 text-6xl" :
                heartRateStatus === "warning" ? "text-amber-700 text-6xl" : "text-emerald-700 text-5xl"
              }`}>
                {Math.round(liveHeartRate || selectedPatient.vitals.heartRate)}
              </p>
              <p className={`text-base font-bold ${
                heartRateStatus === "critical" ? "text-red-600" :
                heartRateStatus === "warning" ? "text-amber-600" : "text-emerald-600"
              }`}>bpm</p>
            </div>

            {/* SpO2 - CRITICAL */}
            <div className={`rounded-3xl p-6 border-4 ${
              spo2Status === "critical" 
                ? "bg-red-50 border-red-400 shadow-xl shadow-red-500/20" 
                : spo2Status === "warning"
                ? "bg-amber-50 border-amber-400 shadow-lg shadow-amber-500/10"
                : "bg-emerald-50 border-emerald-400 shadow-lg shadow-emerald-500/10"
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  spo2Status === "critical" ? "bg-red-100" :
                  spo2Status === "warning" ? "bg-amber-100" : "bg-emerald-100"
                }`}>
                  <Activity className={`w-8 h-8 ${
                    spo2Status === "critical" ? "text-red-600 animate-pulse" :
                    spo2Status === "warning" ? "text-amber-600" : "text-emerald-600"
                  }`} />
                </div>
                <div>
                  <p className={`text-xs font-bold uppercase tracking-wide ${
                    spo2Status === "critical" ? "text-red-600" :
                    spo2Status === "warning" ? "text-amber-600" : "text-emerald-600"
                  }`}>Blood Oxygen</p>
                  <p className="text-slate-500 text-xs">Last: just now</p>
                </div>
              </div>
              <p className={`font-black mb-1 ${
                spo2Status === "critical" ? "text-red-700 text-6xl" :
                spo2Status === "warning" ? "text-amber-700 text-6xl" : "text-emerald-700 text-5xl"
              }`}>
                {Math.round(liveSpO2 || selectedPatient.vitals.spo2)}
              </p>
              <p className={`text-base font-bold ${
                spo2Status === "critical" ? "text-red-600" :
                spo2Status === "warning" ? "text-amber-600" : "text-emerald-600"
              }`}>% SpO2</p>
            </div>
          </div>

          {/* LIVE ECG STREAM */}
          <div className="bg-slate-900 rounded-3xl p-5 border-4 border-slate-700 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-white font-bold text-base">LIVE ECG MONITOR</p>
                  <p className="text-slate-400 text-xs">Real-time cardiac activity</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-emerald-500/20 px-3 py-1.5 rounded-full">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-emerald-400 text-xs font-bold">STREAMING</span>
              </div>
            </div>
            <div className="h-32 bg-slate-800/50 rounded-2xl overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ecgData.map((v, i) => ({ value: v, index: i }))}>
                  <YAxis hide domain={[-60, 60]} />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#10b981" 
                    strokeWidth={2} 
                    dot={false} 
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* SECONDARY VITALS - Smaller priority */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-5 h-5 text-sky-600" />
                <p className="text-slate-600 text-xs font-semibold uppercase">Glucose</p>
              </div>
              <p className="text-slate-800 text-3xl font-bold">{selectedPatient.vitals.glucose}</p>
              <p className="text-slate-500 text-sm font-medium">mg/dL</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="w-5 h-5 text-orange-600" />
                <p className="text-slate-600 text-xs font-semibold uppercase">Temperature</p>
              </div>
              <p className="text-slate-800 text-3xl font-bold">{selectedPatient.vitals.temperature}</p>
              <p className="text-slate-500 text-sm font-medium">°C</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-sm col-span-2">
              <div className="flex items-center gap-2 mb-2">
                <Gauge className="w-5 h-5 text-purple-600" />
                <p className="text-slate-600 text-xs font-semibold uppercase">Blood Pressure</p>
              </div>
              <p className="text-slate-800 text-3xl font-bold">
                {selectedPatient.vitals.systolic}/{selectedPatient.vitals.diastolic}
              </p>
              <p className="text-slate-500 text-sm font-medium">mmHg</p>
            </div>
          </div>

          {/* RECENT ALERTS */}
          {patientAlerts.filter(a => a.patientId === selectedPatientId).length > 0 && (
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-5">
              <h3 className="text-slate-800 text-lg font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Recent Alerts
              </h3>
              <div className="space-y-3">
                {patientAlerts
                  .filter(a => a.patientId === selectedPatientId)
                  .slice(0, 3)
                  .map(alert => (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl border-2 ${
                        alert.severity === "critical" ? "bg-red-50 border-red-200" :
                        alert.severity === "warning" ? "bg-amber-50 border-amber-200" :
                        "bg-emerald-50 border-emerald-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                          alert.severity === "critical" ? "text-red-600" :
                          alert.severity === "warning" ? "text-amber-600" : "text-emerald-600"
                        }`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              alert.severity === "critical" ? "bg-red-200 text-red-700" :
                              alert.severity === "warning" ? "bg-amber-200 text-amber-700" :
                              "bg-emerald-200 text-emerald-700"
                            }`}>
                              {alert.type}
                            </span>
                            <span className="text-slate-500 text-xs">
                              {new Date(alert.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-slate-700 text-sm">{alert.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
