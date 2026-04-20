import '../../models/user_model.dart';
import '../../models/auth_response_model.dart';
import '../../models/patient_model.dart';
import '../../models/doctor_model.dart';
import '../../models/supervisor_model.dart';
import '../../models/sensor_reading_model.dart';
import 'dart:math';
import '../../models/alert_model.dart';
import '../../models/sensor_model.dart';

class MockData {
  // --- AUTH USERS ---
  static final mockUser = UserModel(
    id: 1,
    username: "DrSarah",
    email: "doctor@murafik.health",
    role: "doctor",
    isActive: true,
    doctorId: 1,
  );

  static final mockPatientUser = UserModel(
    id: 3,
    username: "Ahmed",
    email: "patient@murafik.health",
    role: "patient",
    isActive: true,
    patientId: 101,
  );

  static final mockSupervisorUser = UserModel(
    id: 6,
    username: "Mona",
    email: "m.rashid@murafik.health",
    role: "supervisor",
    isActive: true,
    supervisorId: 201,
  );

  static final mockAuthResponse = AuthResponseModel(
    success: true,
    message: "Login successful (Mock Mode)",
    accessToken: "mock_access_token",
    refreshToken: "mock_refresh_token",
    expiresAt: DateTime.now().add(const Duration(hours: 24)),
    user: mockUser,
  );

  // --- MODELS ---
  static final mockDoctor = DoctorModel(
    id: 1,
    name: "Dr. Sarah Chen",
    specialization: "Cardiology",
    department: "Cardiology",
    avatar: "SC",
    status: "active",
    patientsCount: 3,
  );

  static final mockSupervisor = SupervisorModel(
    id: 201,
    name: "Mona Al-Rashid",
    role: "Caregiver",
    department: "Cardiology",
    avatar: "MR",
    status: "active",
  );

  static final mockPatients = [
    PatientModel(
      patientId: 101,
      name: "Ahmed Al-Rashid",
      age: 58,
      gender: "Male",
      address: "Riyadh, SA",
      phone: "555-0101",
      deviceSerial: "ESP32-001",
      doctorName: "Dr. Sarah Chen",
      supervisors: [mockSupervisor],
      room: "ICU-4",
      conditions: ["Diabetes", "Hypertension"],
      riskLevel: "warning",
      avatar: "AR",
    ),
    PatientModel(
      patientId: 102,
      name: "Fatima Al-Zahra",
      age: 34,
      gender: "Female",
      address: "Jeddah, SA",
      phone: "555-0102",
      deviceSerial: "ESP32-002",
      doctorName: "Dr. Sarah Chen",
      supervisors: [mockSupervisor],
      room: "Ward-2",
      conditions: ["Epilepsy"],
      riskLevel: "normal",
      avatar: "FZ",
    ),
    PatientModel(
      patientId: 103,
      name: "Omar Hassan",
      age: 72,
      gender: "Male",
      address: "Dammam, SA",
      phone: "555-0103",
      deviceSerial: "ESP32-003",
      doctorName: "Dr. Sarah Chen",
      supervisors: [SupervisorModel(name: "Youssef Hassan", role: "Son")],
      room: "Cardiac-1",
      conditions: ["Heart Condition", "Hypertension"],
      riskLevel: "critical",
      avatar: "OH",
    ),
  ];

  static final mockPatient = mockPatients[0];

  static List<SensorReadingModel> getMockReadings(int patientId) {
    final now = DateTime.now();
    final p = mockPatients.firstWhere((element) => element.patientId == patientId, orElse: () => mockPatients[0]);
    
    return [
      SensorReadingModel(
        patientName: p.name,
        patientId: patientId,
        readingId: 1001,
        sensorId: 1,
        sensorName: "Heart Rate",
        unit: "bpm",
        value: p.riskLevel == 'critical' ? 112.0 : 74.0,
        timeStamp: now.subtract(const Duration(minutes: 5)),
        hasAlert: p.riskLevel == 'critical',
      ),
      SensorReadingModel(
        patientName: p.name,
        patientId: patientId,
        readingId: 1002,
        sensorId: 2,
        sensorName: "SpO2",
        unit: "%",
        value: p.riskLevel == 'critical' ? 91.0 : 98.0,
        timeStamp: now.subtract(const Duration(minutes: 5)),
        hasAlert: p.riskLevel == 'critical',
      ),
    ];
  }

  static List<AlertModel> getMockAlerts(int patientId) {
    final now = DateTime.now();
    final p = mockPatients.firstWhere((element) => element.patientId == patientId, orElse: () => mockPatients[0]);

    if (p.riskLevel == 'normal') return [];

    return [
      AlertModel(
        alertId: 5001,
        sensorId: 1,
        sensorName: "Heart Rate",
        currentValue: p.riskLevel == 'critical' ? 112.0 : 92.0,
        alertType: p.riskLevel == 'critical' ? "Tachycardia" : "High HR",
        createdAt: now.subtract(const Duration(minutes: 15)),
        patientId: patientId,
        patientName: p.name,
        isSeen: false,
        severity: p.riskLevel == 'critical' ? "Critical" : "Warning",
        value: p.riskLevel == 'critical' ? 112.0 : 92.0,
        unit: "bpm",
        threshold: 110.0,
        timeStamp: now.subtract(const Duration(minutes: 15)),
      ),
    ];
  }

  static final mockSensors = [
    SensorModel(name: "Heart Rate", unit: "bpm", deviceId: 1),
    SensorModel(name: "SpO2", unit: "%", deviceId: 1),
    SensorModel(name: "Temperature", unit: "°C", deviceId: 1),
    SensorModel(name: "Glucose", unit: "mg/dL", deviceId: 1),
  ];

  static List<double> generateHistory(double baseline, double variance, int points) {
    final random = Random();
    return List.generate(points, (index) => baseline + (random.nextDouble() - 0.5) * variance * 2);
  }

  static final heartRateHistory = generateHistory(78, 12, 10);
  static final spo2History = generateHistory(97, 3, 10);
  static final glucoseHistory = generateHistory(130, 30, 10);
  static final bpHistory = generateHistory(135, 20, 10);

  static Map<String, dynamic> getMockStats() {
    return {
      "activePatients": mockPatients.length,
      "pendingAlerts": 2,
      "criticalAlertsToday": 1,
      "averageHeartRate": 82.0,
      "uptime": "99.8%"
    };
  }
}
