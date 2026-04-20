import { useState, useEffect } from "react";
import {
  Heart,
  Activity,
  AlertCircle,
  Phone,
  CheckCircle,
} from "lucide-react";
import { ECGGraph } from "../shared/ECGGraph";
import {
  mockPatients,
  mockAlerts,
} from "../../data/mockData";

const patient = mockPatients[0]; // Ahmed Al-Rashid (Diabetes + Hypertension)

export function PatientDashboard() {
  const [liveHR, setLiveHR] = useState(patient.vitals.heartRate);
  const [liveSpO2, setLiveSpO2] = useState(patient.vitals.spo2);
  const [liveTemp, setLiveTemp] = useState(patient.vitals.temperature);
  const [showEmergency, setShowEmergency] = useState(false);
  const [emergencyCalled, setEmergencyCalled] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const patientAlerts = mockAlerts.filter((a) => a.patientId === patient.id && !a.acknowledged);
  const criticalAlerts = patientAlerts.filter((a) => a.severity === "critical");

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveHR((v) => Math.max(50, Math.min(130, v + Math.round((Math.random() - 0.5) * 3))));
      setLiveSpO2((v) => Math.max(88, Math.min(100, v + Math.round((Math.random() - 0.5) * 1))));
      setLiveTemp((v) => parseFloat((Math.max(36, Math.min(38.5, v + (Math.random() - 0.5) * 0.1))).toFixed(1)));
      setCurrentTime(new Date());
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const hrStatus = liveHR > 100 ? "critical" : liveHR > 90 ? "warning" : "normal";
  const spo2Status = liveSpO2 < 92 ? "critical" : liveSpO2 < 95 ? "warning" : "normal";

  const handleEmergency = () => {
    setEmergencyCalled(true);
    setTimeout(() => { setShowEmergency(false); setEmergencyCalled(false); }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* CRITICAL ALERT BANNER */}
      {criticalAlerts.length > 0 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 border-b-4 border-red-700 shadow-2xl">
          <div className="px-5 py-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center animate-pulse">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-white font-black text-xl uppercase">⚠️ MEDICAL ALERT</p>
                <p className="text-red-100 text-base font-semibold mt-1">
                  {criticalAlerts[0].message}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={criticalAlerts.length > 0 ? "pt-24" : ""}>
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-600 via-green-600 to-emerald-700 px-5 py-6 text-white sticky top-0 z-10 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-2xl font-bold">Hello, {patient.name.split(" ")[0]} 👋</h1>
              <p className="text-emerald-100 text-base font-medium mt-1">
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm border border-white/30 px-4 py-2.5 rounded-full">
              <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-lg" />
              <span className="text-white text-sm font-bold uppercase">LIVE</span>
            </div>
          </div>

          {/* Overall Health Status */}
          <div className={`border-2 rounded-2xl p-4 text-center ${
            hrStatus === "critical" || spo2Status === "critical"
              ? "bg-red-500/30 border-red-300"
              : hrStatus === "warning" || spo2Status === "warning"
              ? "bg-amber-500/30 border-amber-300"
              : "bg-white/20 border-white/30"
          }`}>
            <p className="text-white text-base font-semibold mb-1">Current Health Status</p>
            <p className="text-white text-2xl font-black">
              {hrStatus === "critical" || spo2Status === "critical"
                ? "⚠️ NEEDS ATTENTION"
                : hrStatus === "warning" || spo2Status === "warning"
                ? "⚡ MONITORING"
                : "✅ ALL GOOD"}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Emergency Button - ALWAYS VISIBLE */}
          <button
            onClick={() => setShowEmergency(true)}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-3xl p-6 shadow-2xl border-4 border-red-400 active:scale-95 transition-transform"
          >
            <div className="flex items-center justify-center gap-4">
              <Phone className="w-10 h-10" />
              <div className="text-left">
                <p className="text-2xl font-black uppercase">EMERGENCY HELP</p>
                <p className="text-red-100 text-base font-semibold">Tap for immediate assistance</p>
              </div>
            </div>
          </button>

          {/* CRITICAL VITALS - HUGE DISPLAY */}
          <div className="space-y-4">
            <h2 className="text-slate-700 text-lg font-bold uppercase tracking-wide">Your Vitals</h2>
            
            {/* Heart Rate - MASSIVE */}
            <div className={`rounded-3xl p-7 border-4 shadow-xl ${
              hrStatus === "critical"
                ? "bg-red-50 border-red-400"
                : hrStatus === "warning"
                ? "bg-amber-50 border-amber-400"
                : "bg-emerald-50 border-emerald-400"
            }`}>
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  hrStatus === "critical" ? "bg-red-100" :
                  hrStatus === "warning" ? "bg-amber-100" : "bg-emerald-100"
                }`}>
                  <Heart className={`w-10 h-10 ${
                    hrStatus === "critical" ? "text-red-600 animate-pulse" :
                    hrStatus === "warning" ? "text-amber-600" : "text-emerald-600"
                  }`} />
                </div>
                <div className="flex-1">
                  <p className="text-slate-600 text-base font-bold uppercase">Heart Rate</p>
                  <p className="text-slate-500 text-sm">Updating live...</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                  hrStatus === "critical" ? "bg-red-200 text-red-700" :
                  hrStatus === "warning" ? "bg-amber-200 text-amber-700" :
                  "bg-emerald-200 text-emerald-700"
                }`}>
                  {hrStatus === "critical" ? "⚠️ HIGH" : hrStatus === "warning" ? "⚡ ELEVATED" : "✅ GOOD"}
                </span>
              </div>
              <div className="text-center">
                <p className={`font-black mb-2 ${
                  hrStatus === "critical" ? "text-red-700 text-8xl" :
                  hrStatus === "warning" ? "text-amber-700 text-8xl" :
                  "text-emerald-700 text-7xl"
                }`}>
                  {liveHR}
                </p>
                <p className={`text-2xl font-bold ${
                  hrStatus === "critical" ? "text-red-600" :
                  hrStatus === "warning" ? "text-amber-600" : "text-emerald-600"
                }`}>
                  beats per minute
                </p>
              </div>
            </div>

            {/* Blood Oxygen - MASSIVE */}
            <div className={`rounded-3xl p-7 border-4 shadow-xl ${
              spo2Status === "critical"
                ? "bg-red-50 border-red-400"
                : spo2Status === "warning"
                ? "bg-amber-50 border-amber-400"
                : "bg-emerald-50 border-emerald-400"
            }`}>
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  spo2Status === "critical" ? "bg-red-100" :
                  spo2Status === "warning" ? "bg-amber-100" : "bg-emerald-100"
                }`}>
                  <Activity className={`w-10 h-10 ${
                    spo2Status === "critical" ? "text-red-600 animate-pulse" :
                    spo2Status === "warning" ? "text-amber-600" : "text-emerald-600"
                  }`} />
                </div>
                <div className="flex-1">
                  <p className="text-slate-600 text-base font-bold uppercase">Blood Oxygen</p>
                  <p className="text-slate-500 text-sm">Updating live...</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                  spo2Status === "critical" ? "bg-red-200 text-red-700" :
                  spo2Status === "warning" ? "bg-amber-200 text-amber-700" :
                  "bg-emerald-200 text-emerald-700"
                }`}>
                  {spo2Status === "critical" ? "⚠️ LOW" : spo2Status === "warning" ? "⚡ WATCH" : "✅ GOOD"}
                </span>
              </div>
              <div className="text-center">
                <p className={`font-black mb-2 ${
                  spo2Status === "critical" ? "text-red-700 text-8xl" :
                  spo2Status === "warning" ? "text-amber-700 text-8xl" :
                  "text-emerald-700 text-7xl"
                }`}>
                  {liveSpO2}
                </p>
                <p className={`text-2xl font-bold ${
                  spo2Status === "critical" ? "text-red-600" :
                  spo2Status === "warning" ? "text-amber-600" : "text-emerald-600"
                }`}>
                  % oxygen level
                </p>
              </div>
            </div>
          </div>

          {/* Secondary Vitals - Smaller but still large */}
          <div className="space-y-3">
            <h3 className="text-slate-700 text-base font-bold uppercase">Other Measurements</h3>
            
            <div className="bg-white rounded-2xl p-5 border-2 border-slate-200 shadow">
              <p className="text-slate-600 text-base font-semibold mb-2">Body Temperature</p>
              <p className="text-slate-800 text-5xl font-bold">
                {liveTemp} <span className="text-2xl text-slate-500">°C</span>
              </p>
              <p className="text-slate-500 text-sm mt-1">
                {liveTemp > 37.5 ? "⚡ Slightly elevated" : "✅ Normal range"}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border-2 border-slate-200 shadow">
              <p className="text-slate-600 text-base font-semibold mb-2">Blood Pressure</p>
              <p className="text-slate-800 text-5xl font-bold">
                {patient.vitals.systolic}/{patient.vitals.diastolic}
              </p>
              <p className="text-slate-500 text-sm mt-1">
                {patient.vitals.systolic > 140 ? "⚡ Elevated" : "✅ Normal range"}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border-2 border-slate-200 shadow">
              <p className="text-slate-600 text-base font-semibold mb-2">Blood Sugar</p>
              <p className="text-slate-800 text-5xl font-bold">
                {patient.vitals.glucose} <span className="text-2xl text-slate-500">mg/dL</span>
              </p>
              <p className="text-slate-500 text-sm mt-1">
                {patient.vitals.glucose > 180 ? "⚡ High" : patient.vitals.glucose > 140 ? "⚡ Elevated" : "✅ Normal"}
              </p>
            </div>
          </div>

          {/* Your Doctor */}
          <div className="bg-gradient-to-br from-sky-600 to-blue-600 rounded-2xl p-5 text-white shadow-lg">
            <p className="text-sky-100 text-sm font-semibold mb-2">YOUR DOCTOR</p>
            <p className="text-white text-xl font-bold">{patient.doctor}</p>
            <p className="text-sky-100 text-sm mt-1">Monitoring your health 24/7</p>
          </div>
        </div>
      </div>

      {/* Emergency Modal */}
      {showEmergency && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-5">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full">
            {!emergencyCalled ? (
              <>
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Phone className="w-10 h-10 text-red-600" />
                  </div>
                  <h2 className="text-slate-800 text-2xl font-bold mb-2">Call Emergency?</h2>
                  <p className="text-slate-600 text-base">Your doctor and emergency services will be notified immediately.</p>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={handleEmergency}
                    className="w-full bg-red-600 hover:bg-red-700 text-white text-xl font-bold py-4 rounded-2xl transition"
                  >
                    YES, CALL NOW
                  </button>
                  <button
                    onClick={() => setShowEmergency(false)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-lg font-semibold py-4 rounded-2xl transition"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-emerald-600" />
                </div>
                <h2 className="text-slate-800 text-2xl font-bold mb-2">Help is on the way!</h2>
                <p className="text-slate-600 text-base">Medical staff has been notified and will arrive shortly.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}