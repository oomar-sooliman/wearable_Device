import 'package:flutter/foundation.dart';

class ApiConstants {
  static const bool isProduction = false;
  static const bool useMock = true;

  static String get baseUrl {
    if (isProduction) {
      return 'https://your-production-api-url/api';
    }

    if (kIsWeb) return 'http://127.0.0.1:5079/api';
    
    // Default to 10.0.2.2 for Android Emulator, 127.0.0.1 for iOS Simulator/Desktop
    return defaultTargetPlatform == TargetPlatform.android
        ? 'http://10.0.2.2:5079/api'
        : 'http://127.0.0.1:5079/api';
  }

  static String get signalRHubPath {
    if (isProduction) {
      return 'https://your-production-api-url/sensorHub';
    }

    if (kIsWeb) return 'http://127.0.0.1:5079/sensorHub';

    return defaultTargetPlatform == TargetPlatform.android
        ? 'http://10.0.2.2:5079/sensorHub'
        : 'http://127.0.0.1:5079/sensorHub';
  }

  // Auth
  static const login = '/auth/login';
  static const register = '/auth/register';
  static const refresh = '/auth/refresh';
  static const revoke = '/auth/revoke';
  static const me = '/auth/me';

  // Patient
  static String patient(int id) => '/patient/$id';
  static String patientDoctor(int id) => '/patient/$id/doctor';
  static String patientReadings(int id) => '/patient/$id/readings';
  static String patientLatestReadings(int id) => '/patient/$id/latest-readings';
  static String patientAlerts(int id) => '/patient/$id/alerts';
  static String patientDevice(int id) => '/patient/$id/device';
  static String patientStats(int id) => '/patient/$id/stats';

  // Doctor
  static String doctor(int id) => '/doctor/$id';
  static String doctorPatients(int id) => '/doctor/$id/patients';
  static String doctorPatientReadings(int d, int p) =>
      '/doctor/$d/patients/$p/readings';
  static String doctorPatientAlerts(int d, int p) =>
      '/doctor/$d/patients/$p/alerts';
  static String doctorAllAlerts(int id) => '/doctor/$id/all-alerts';
  static String doctorStats(int id) => '/doctor/$id/stats';
  static String doctorPriorityPatients(int id) =>
      '/doctor/$id/priority-patients';

  // Supervisor
  static String supervisor(int id) => '/supervisor/$id';
  static String supervisorPatient(int id) => '/supervisor/$id/patient';
  static String supervisorPatientReadings(int id) =>
      '/supervisor/$id/patient-readings';
  static String supervisorPatientAlerts(int id) =>
      '/supervisor/$id/patient-alerts';
  static String supervisorPatientLatestReadings(int id) =>
      '/supervisor/$id/patient-latest-readings';
  static String supervisorPatientStats(int id) =>
      '/supervisor/$id/patient-stats';

  // Admin
  static const adminUsersPending = '/admin/users/pending';
  static const adminUsers = '/admin/users';

  static String adminUsersApprove(int id) => '/admin/users/approve/$id';
  static String adminUsersReject(int id) => '/admin/users/reject/$id';
  static String adminUsersRole(int id) => '/admin/users/$id/role';
  static String adminUsersDelete(int id) => '/admin/users/$id';
  static String adminUsersDeactivate(int id) =>
      '/admin/users/$id/deactivate';
  static String adminUsersActivate(int id) => '/admin/users/$id/activate';

  static const adminSensors = '/admin/sensors';
  static String adminSensor(int id) => '/admin/sensors/$id';

  static const adminStats = '/admin/stats';
  static const adminActivity = '/admin/activity';
  static const adminCriticalAlerts = '/admin/critical-alerts';
}