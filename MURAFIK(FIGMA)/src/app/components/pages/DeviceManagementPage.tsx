import { useState } from "react";
import {
  Cpu,
  Wifi,
  WifiOff,
  Battery,
  BatteryLow,
  Settings,
  RefreshCw,
  Search,
  Plus,
  AlertTriangle,
  CheckCircle,
  Activity,
  Link2,
  Link2Off,
} from "lucide-react";
import { mockDevices, mockPatients, Device } from "../../data/mockData";

export function DeviceManagementPage() {
  const [devices, setDevices] = useState(mockDevices);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "online" | "offline" | "maintenance">("all");
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const filtered = devices.filter((d) => {
    const matchSearch =
      d.deviceId.toLowerCase().includes(search.toLowerCase()) ||
      d.patientName.toLowerCase().includes(search.toLowerCase()) ||
      d.type.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || d.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const onlineCount = devices.filter((d) => d.status === "online").length;
  const offlineCount = devices.filter((d) => d.status === "offline").length;
  const maintenanceCount = devices.filter((d) => d.status === "maintenance").length;
  const lowBatteryCount = devices.filter((d) => d.battery < 20 && d.battery > 0).length;

  const getBatteryColor = (b: number) => b > 50 ? "text-emerald-600" : b > 20 ? "text-amber-600" : "text-red-600";
  const getBatteryBg = (b: number) => b > 50 ? "bg-emerald-500" : b > 20 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="space-y-6 max-w-screen-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-slate-800 text-2xl font-bold">Device Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">ESP32 IoT sensor fleet — MQTT managed</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition">
            <RefreshCw className="w-4 h-4" />
            Sync
          </button>
          <button className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition">
            <Plus className="w-4 h-4" />
            Register Device
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Online", value: onlineCount, icon: Wifi, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
          { label: "Offline", value: offlineCount, icon: WifiOff, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
          { label: "Maintenance", value: maintenanceCount, icon: Settings, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
          { label: "Low Battery", value: lowBatteryCount, icon: BatteryLow, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <div key={label} className={`bg-white border ${border} rounded-2xl p-4 flex items-center gap-3 shadow-sm`}>
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-slate-500 text-xs">{label}</p>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by device ID, patient, or type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <div className="flex gap-1 border border-slate-200 rounded-xl overflow-hidden bg-white">
          {(["all", "online", "offline", "maintenance"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-2.5 text-xs font-medium capitalize transition ${
                filterStatus === s ? "bg-sky-600 text-white" : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Device grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((device) => (
          <div
            key={device.id}
            onClick={() => setSelectedDevice(device === selectedDevice ? null : device)}
            className={`bg-white rounded-2xl border shadow-sm cursor-pointer transition hover:shadow-md ${
              selectedDevice?.id === device.id ? "border-sky-400 ring-2 ring-sky-200" :
              device.status === "offline" ? "border-red-200" :
              device.status === "maintenance" ? "border-amber-200" : "border-slate-200"
            }`}
          >
            <div className={`px-4 py-3 rounded-t-2xl flex items-center justify-between ${
              device.status === "online" ? "bg-emerald-600" :
              device.status === "offline" ? "bg-red-500" : "bg-amber-500"
            }`}>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-white" />
                <span className="text-white font-bold font-mono">{device.deviceId}</span>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-white uppercase`}>
                {device.status}
              </span>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Patient</p>
                <p className="text-slate-800 text-sm font-medium">{device.patientName || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-0.5">Sensor Type</p>
                <p className="text-slate-700 text-sm">{device.type}</p>
              </div>

              {/* Battery */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-slate-500 text-xs">Battery</p>
                  <div className="flex items-center gap-1">
                    <Battery className={`w-3.5 h-3.5 ${getBatteryColor(device.battery)}`} />
                    <span className={`text-xs font-medium ${getBatteryColor(device.battery)}`}>{device.battery}%</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${getBatteryBg(device.battery)}`}
                    style={{ width: `${device.battery}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-slate-400 text-xs">Firmware: <span className="font-mono text-slate-600">{device.firmware}</span></p>
                  <p className="text-slate-400 text-xs">Last ping: {device.lastPing}</p>
                </div>
                {device.battery < 20 && device.battery > 0 && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    <AlertTriangle className="w-3 h-3" />
                    Low Battery
                  </span>
                )}
              </div>

              {/* MQTT topic */}
              <div className="bg-slate-50 rounded-lg px-3 py-2">
                <p className="text-slate-400 text-xs mb-0.5">MQTT Topic</p>
                <p className="text-slate-600 text-xs font-mono truncate">{device.mqttTopic}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Device detail panel */}
      {selectedDevice && (
        <div className="bg-white rounded-2xl border border-sky-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-slate-800 font-semibold">Device Details: {selectedDevice.deviceId}</h3>
            <button onClick={() => setSelectedDevice(null)} className="text-slate-400 hover:text-slate-600 transition">
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Device ID", value: selectedDevice.deviceId, mono: true },
              { label: "Patient", value: selectedDevice.patientName || "Unassigned" },
              { label: "Firmware", value: selectedDevice.firmware, mono: true },
              { label: "Status", value: selectedDevice.status },
              { label: "Battery", value: `${selectedDevice.battery}%` },
              { label: "Last Ping", value: selectedDevice.lastPing },
              { label: "MQTT Topic", value: selectedDevice.mqttTopic, mono: true },
              { label: "Sensor Type", value: selectedDevice.type },
            ].map(({ label, value, mono }) => (
              <div key={label} className="p-3 bg-slate-50 rounded-xl">
                <p className="text-slate-400 text-xs mb-1">{label}</p>
                <p className={`text-slate-800 text-sm font-medium ${mono ? "font-mono" : ""} truncate`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-5">
            <button className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition">
              <Activity className="w-4 h-4" />
              View Live Data
            </button>
            <button className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-medium transition">
              <RefreshCw className="w-4 h-4" />
              Restart Device
            </button>
            <button className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 px-4 py-2 rounded-xl text-sm font-medium transition">
              <Settings className="w-4 h-4" />
              Configure
            </button>
            {selectedDevice.patientName ? (
              <button className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-medium transition">
                <Link2Off className="w-4 h-4" />
                Unassign
              </button>
            ) : (
              <button className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl text-sm font-medium transition">
                <Link2 className="w-4 h-4" />
                Assign Patient
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
