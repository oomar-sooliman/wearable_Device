export type Role = "doctor" | "patient" | "supervisor" | "admin";
export type AlertSeverity = "critical" | "warning" | "normal";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female";
  condition: string[];
  doctor: string;
  supervisor?: string; // Assigned supervisor
  room?: string;
  avatar: string;
  deviceId: string;
  deviceStatus: "connected" | "disconnected" | "low-battery";
  riskLevel: AlertSeverity;
  lastSeen: string;
  vitals: {
    heartRate: number;
    spo2: number;
    glucose: number;
    temperature: number;
    systolic: number;
    diastolic: number;
  };
}

export interface AlertItem {
  id: string;
  patientId: string;
  patientName: string;
  type: string;
  severity: AlertSeverity;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface Device {
  id: string;
  deviceId: string;
  patientId: string;
  patientName: string;
  type: string;
  firmware: string;
  battery: number;
  status: "online" | "offline" | "maintenance";
  lastPing: string;
  mqttTopic: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "inactive";
  joinDate: string;
  avatar: string;
  department?: string; // For doctors and supervisors
  assignedPatients?: number; // For doctors
}

export interface Supervisor {
  id: string;
  name: string;
  email: string;
  department: string;
  assignedDoctors: string[];
  status: "active" | "inactive";
  joinDate: string;
  avatar: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  assignedPatients: number;
  status: "active" | "inactive";
  joinDate: string;
  avatar: string;
}

export const mockPatients: Patient[] = [
  {
    id: "p1",
    name: "Ahmed Al-Rashid",
    age: 58,
    gender: "Male",
    condition: ["Diabetes", "Hypertension"],
    doctor: "Dr. Sarah Chen",
    supervisor: "Mona Al-Rashid",
    room: "ICU-4",
    avatar: "AR",
    deviceId: "ESP32-001",
    deviceStatus: "connected",
    riskLevel: "warning",
    lastSeen: "2 min ago",
    vitals: { heartRate: 92, spo2: 96, glucose: 187, temperature: 37.2, systolic: 148, diastolic: 94 },
  },
  {
    id: "p2",
    name: "Fatima Al-Zahra",
    age: 34,
    gender: "Female",
    condition: ["Epilepsy"],
    doctor: "Dr. Sarah Chen",
    supervisor: "Mona Al-Rashid",
    room: "Ward-2",
    avatar: "FZ",
    deviceId: "ESP32-002",
    deviceStatus: "connected",
    riskLevel: "normal",
    lastSeen: "Just now",
    vitals: { heartRate: 74, spo2: 98, glucose: 92, temperature: 36.8, systolic: 118, diastolic: 76 },
  },
  {
    id: "p3",
    name: "Omar Hassan",
    age: 72,
    gender: "Male",
    condition: ["Heart Condition", "Hypertension"],
    doctor: "Dr. James Miller",
    supervisor: "Youssef Hassan",
    room: "Cardiac-1",
    avatar: "OH",
    deviceId: "ESP32-003",
    deviceStatus: "low-battery",
    riskLevel: "critical",
    lastSeen: "5 min ago",
    vitals: { heartRate: 112, spo2: 91, glucose: 143, temperature: 38.1, systolic: 172, diastolic: 108 },
  },
  {
    id: "p4",
    name: "Layla Mansour",
    age: 45,
    gender: "Female",
    condition: ["Diabetes"],
    doctor: "Dr. Sarah Chen",
    supervisor: "Mona Al-Rashid",
    room: "Ward-5",
    avatar: "LM",
    deviceId: "ESP32-004",
    deviceStatus: "connected",
    riskLevel: "normal",
    lastSeen: "1 min ago",
    vitals: { heartRate: 68, spo2: 99, glucose: 105, temperature: 36.6, systolic: 122, diastolic: 80 },
  },
  {
    id: "p5",
    name: "Khalid Ibrahim",
    age: 63,
    gender: "Male",
    condition: ["Hypertension", "Heart Condition"],
    doctor: "Dr. James Miller",
    supervisor: "Youssef Hassan",
    room: "Cardiac-3",
    avatar: "KI",
    deviceId: "ESP32-005",
    deviceStatus: "disconnected",
    riskLevel: "warning",
    lastSeen: "18 min ago",
    vitals: { heartRate: 88, spo2: 95, glucose: 131, temperature: 37.4, systolic: 155, diastolic: 98 },
  },
];

export const mockAlerts: AlertItem[] = [
  {
    id: "a1",
    patientId: "p3",
    patientName: "Omar Hassan",
    type: "Heart Rate",
    severity: "critical",
    message: "Heart rate exceeded 110 bpm threshold. Immediate attention required.",
    timestamp: "2026-03-03T09:42:00",
    acknowledged: false,
  },
  {
    id: "a2",
    patientId: "p3",
    patientName: "Omar Hassan",
    type: "SpO2",
    severity: "critical",
    message: "Blood oxygen level dropped to 91% — below safe threshold of 94%.",
    timestamp: "2026-03-03T09:40:00",
    acknowledged: false,
  },
  {
    id: "a3",
    patientId: "p1",
    patientName: "Ahmed Al-Rashid",
    type: "Blood Pressure",
    severity: "warning",
    message: "Blood pressure reading 148/94 mmHg above normal range.",
    timestamp: "2026-03-03T09:15:00",
    acknowledged: false,
  },
  {
    id: "a4",
    patientId: "p1",
    patientName: "Ahmed Al-Rashid",
    type: "Glucose",
    severity: "warning",
    message: "Glucose level at 187 mg/dL — elevated post-meal reading.",
    timestamp: "2026-03-03T08:50:00",
    acknowledged: true,
  },
  {
    id: "a5",
    patientId: "p5",
    patientName: "Khalid Ibrahim",
    type: "Device Offline",
    severity: "warning",
    message: "Monitoring device ESP32-005 has been offline for 18 minutes.",
    timestamp: "2026-03-03T08:25:00",
    acknowledged: false,
  },
  {
    id: "a6",
    patientId: "p2",
    patientName: "Fatima Al-Zahra",
    type: "Seizure Detected",
    severity: "critical",
    message: "Potential seizure activity detected via accelerometer sensor.",
    timestamp: "2026-03-02T22:10:00",
    acknowledged: true,
  },
  {
    id: "a7",
    patientId: "p3",
    patientName: "Omar Hassan",
    type: "Temperature",
    severity: "warning",
    message: "Body temperature elevated to 38.1°C — possible fever.",
    timestamp: "2026-03-02T19:30:00",
    acknowledged: true,
  },
];

export const mockDevices: Device[] = [
  {
    id: "d1",
    deviceId: "ESP32-001",
    patientId: "p1",
    patientName: "Ahmed Al-Rashid",
    type: "Multi-Sensor (ECG, HR, SpO2, Glucose, Temp)",
    firmware: "v2.3.1",
    battery: 78,
    status: "online",
    lastPing: "2 min ago",
    mqttTopic: "murafik/patient/p1/vitals",
  },
  {
    id: "d2",
    deviceId: "ESP32-002",
    patientId: "p2",
    patientName: "Fatima Al-Zahra",
    type: "Multi-Sensor + Fall Detection",
    firmware: "v2.3.1",
    battery: 92,
    status: "online",
    lastPing: "Just now",
    mqttTopic: "murafik/patient/p2/vitals",
  },
  {
    id: "d3",
    deviceId: "ESP32-003",
    patientId: "p3",
    patientName: "Omar Hassan",
    type: "Cardiac Monitor (ECG, HR, SpO2)",
    firmware: "v2.2.0",
    battery: 12,
    status: "online",
    lastPing: "5 min ago",
    mqttTopic: "murafik/patient/p3/vitals",
  },
  {
    id: "d4",
    deviceId: "ESP32-004",
    patientId: "p4",
    patientName: "Layla Mansour",
    type: "Multi-Sensor (ECG, HR, SpO2, Glucose, Temp)",
    firmware: "v2.3.1",
    battery: 65,
    status: "online",
    lastPing: "1 min ago",
    mqttTopic: "murafik/patient/p4/vitals",
  },
  {
    id: "d5",
    deviceId: "ESP32-005",
    patientId: "p5",
    patientName: "Khalid Ibrahim",
    type: "Cardiac Monitor (ECG, HR, SpO2)",
    firmware: "v2.1.4",
    battery: 0,
    status: "offline",
    lastPing: "18 min ago",
    mqttTopic: "murafik/patient/p5/vitals",
  },
  {
    id: "d6",
    deviceId: "ESP32-006",
    patientId: "",
    patientName: "Unassigned",
    type: "Multi-Sensor (ECG, HR, SpO2, Glucose, Temp)",
    firmware: "v2.3.1",
    battery: 100,
    status: "maintenance",
    lastPing: "N/A",
    mqttTopic: "murafik/unassigned/esp32-006",
  },
];

export const mockSupervisors: Supervisor[] = [
  { 
    id: "s1", 
    name: "Mona Al-Rashid", 
    email: "m.rashid@murafik.health", 
    department: "Cardiology",
    assignedDoctors: ["u1", "u2"],
    status: "active", 
    joinDate: "2024-01-05", 
    avatar: "MR" 
  },
  { 
    id: "s2", 
    name: "Youssef Hassan", 
    email: "y.hassan@murafik.health", 
    department: "Emergency",
    assignedDoctors: ["u1"],
    status: "active", 
    joinDate: "2024-02-12", 
    avatar: "YH" 
  },
];

export const mockDoctors: Doctor[] = [
  { id: "u1", name: "Dr. Sarah Chen", email: "s.chen@murafik.health", specialization: "Cardiology", assignedPatients: 3, status: "active", joinDate: "2024-01-15", avatar: "SC" },
  { id: "u2", name: "Dr. James Miller", email: "j.miller@murafik.health", specialization: "Internal Medicine", assignedPatients: 2, status: "active", joinDate: "2024-02-20", avatar: "JM" },
  { id: "u3", name: "Dr. Maria Rodriguez", email: "m.rodriguez@murafik.health", specialization: "Neurology", assignedPatients: 1, status: "active", joinDate: "2024-03-01", avatar: "MR" },
];

export const mockUsers: User[] = [
  { id: "u1", name: "Dr. Sarah Chen", email: "s.chen@murafik.health", role: "doctor", status: "active", joinDate: "2024-01-15", avatar: "SC", department: "Cardiology", assignedPatients: 3 },
  { id: "u2", name: "Dr. James Miller", email: "j.miller@murafik.health", role: "doctor", status: "active", joinDate: "2024-02-20", avatar: "JM", department: "Internal Medicine", assignedPatients: 2 },
  { id: "u3", name: "Ahmed Al-Rashid", email: "a.rashid@murafik.health", role: "patient", status: "active", joinDate: "2024-03-10", avatar: "AR" },
  { id: "u4", name: "Fatima Al-Zahra", email: "f.zahra@murafik.health", role: "patient", status: "active", joinDate: "2024-03-12", avatar: "FZ" },
  { id: "u5", name: "Omar Hassan", email: "o.hassan@murafik.health", role: "patient", status: "active", joinDate: "2024-04-05", avatar: "OH" },
  { id: "s1", name: "Mona Al-Rashid", email: "m.rashid@murafik.health", role: "supervisor", status: "active", joinDate: "2024-01-05", avatar: "MR", department: "Cardiology" },
  { id: "s2", name: "Youssef Hassan", email: "y.hassan@murafik.health", role: "supervisor", status: "active", joinDate: "2024-02-12", avatar: "YH", department: "Emergency" },
  { id: "u8", name: "Admin User", email: "admin@murafik.health", role: "admin", status: "active", joinDate: "2023-12-01", avatar: "AU" },
];

export const generateHistoricalData = (baseline: number, variance: number, points = 24) => {
  return Array.from({ length: points }, (_, i) => ({
    time: `${String(i).padStart(2, "0")}:00`,
    value: Math.max(0, baseline + (Math.random() - 0.5) * variance * 2),
  }));
};

export const mockHeartRateHistory = generateHistoricalData(78, 12, 24);
export const mockSpo2History = generateHistoricalData(97, 3, 24);
export const mockGlucoseHistory = generateHistoricalData(130, 30, 24);
export const mockBPSystolicHistory = generateHistoricalData(135, 20, 24);

export const demoAccounts = [
  { role: "doctor" as Role, email: "doctor@murafik.health", password: "demo123", name: "Dr. Sarah Chen" },
  { role: "patient" as Role, email: "patient@murafik.health", password: "demo123", name: "Ahmed Al-Rashid" },
  { role: "supervisor" as Role, email: "supervisor@murafik.health", password: "demo123", name: "Mona Al-Rashid" },
  { role: "admin" as Role, email: "admin@murafik.health", password: "demo123", name: "Admin User" },
];