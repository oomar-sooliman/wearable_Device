import '../../core/network/base_api_service.dart';
import '../../core/constants/api_constants.dart';
import '../../core/mock/mock_data.dart';
import '../../models/user_model.dart';
import '../../models/create_user_model.dart';
import '../../models/sensor_model.dart';
import '../../models/alert_model.dart';

class AdminService {
  final BaseApiService apiService;

  AdminService({required this.apiService});

  // ---------------- USERS ----------------

  Future<dynamic> getPendingUsers() async {
    if (ApiConstants.useMock) {
      return [MockData.mockUser.toJson()];
    }
    return apiService.get(ApiConstants.adminUsersPending);
  }

  Future<dynamic> getAllUsers({Map<String, dynamic>? query}) async {
    if (ApiConstants.useMock) {
      return [
        MockData.mockUser.toJson(),
        MockData.mockPatientUser.toJson(),
        MockData.mockSupervisorUser.toJson(),
      ];
    }
    return apiService.get(
      ApiConstants.adminUsers,
      queryParameters: query,
    );
  }

  Future<UserModel> approveUser(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockUser;
    }

    final res = await apiService.post(
      ApiConstants.adminUsersApprove(id),
    );

    return UserModel.fromJson(res['user']);
  }

  Future<void> rejectUser(int id) async {
    if (ApiConstants.useMock) return;

    return apiService.delete(ApiConstants.adminUsersReject(id));
  }

  Future<UserModel> createUser(CreateUserModel model) async {
    if (ApiConstants.useMock) {
      return MockData.mockUser;
    }

    final res = await apiService.post(
      ApiConstants.adminUsers,
      data: model.toJson(),
    );

    return UserModel.fromJson(res['user']);
  }

  Future<String> updateUserRole(int id, String role) async {
    if (ApiConstants.useMock) {
      return role;
    }

    final res = await apiService.put(
      ApiConstants.adminUsersRole(id),
      data: role,
    );

    return res['newRole'];
  }

  Future<void> deleteUser(int id) async {
    if (ApiConstants.useMock) return;

    return apiService.delete(ApiConstants.adminUsersDelete(id));
  }

  Future<void> deactivateUser(int id) async {
    if (ApiConstants.useMock) return;

    return apiService.put(ApiConstants.adminUsersDeactivate(id));
  }

  Future<void> activateUser(int id) async {
    if (ApiConstants.useMock) return;

    return apiService.put(ApiConstants.adminUsersActivate(id));
  }

  // ---------------- SENSORS ----------------

  Future<List<SensorModel>> getSensors() async {
    if (ApiConstants.useMock) {
      return MockData.mockSensors;
    }

    final res = await apiService.get(ApiConstants.adminSensors);

    final list = (res is List) ? res : [];

    return list.map((e) => SensorModel.fromJson(e)).toList();
  }

  Future<SensorModel> createSensor(SensorModel sensor) async {
    if (ApiConstants.useMock) {
      return sensor;
    }

    final res = await apiService.post(
      ApiConstants.adminSensors,
      data: sensor.toJson(),
    );

    return SensorModel.fromJson(res);
  }

  Future<SensorModel> updateSensor(int id, SensorModel sensor) async {
    if (ApiConstants.useMock) {
      return sensor;
    }

    final res = await apiService.put(
      ApiConstants.adminSensor(id),
      data: sensor.toJson(),
    );

    return SensorModel.fromJson(res);
  }

  Future<void> deleteSensor(int id) async {
    if (ApiConstants.useMock) return;

    return apiService.delete(ApiConstants.adminSensor(id));
  }

  // ---------------- SYSTEM ----------------

  Future<dynamic> getStats() async {
    if (ApiConstants.useMock) {
      return MockData.getMockStats();
    }

    return apiService.get(ApiConstants.adminStats);
  }

  Future<dynamic> getActivity() async {
    if (ApiConstants.useMock) {
      return [];
    }

    return apiService.get(ApiConstants.adminActivity);
  }

  // Filter alerts by severity level
  Future<List<AlertModel>> getCriticalAlerts() async {
    try {
      late List<dynamic> rawData;

      if (ApiConstants.useMock) {
        rawData = MockData.getMockAlerts(0);
      } else {
        final res = await apiService.get(ApiConstants.adminCriticalAlerts);
        rawData = res is List ? res : [];
      }

      return _parseAndFilterAlerts(rawData, 'Critical');
    } catch (e) {
      return [];
    }
  }

  List<AlertModel> _parseAndFilterAlerts(
    List<dynamic> rawData,
    String targetSeverity,
  ) {
    return rawData
        .map((item) => _safeParseAlert(item))
        .whereType<AlertModel>()
        .where((alert) => _isSeverityMatch(alert, targetSeverity))
        .toList();
  }

  AlertModel? _safeParseAlert(dynamic item) {
    try {
      if (item is AlertModel) {
        return item;
      }

      if (item is Map<String, dynamic>) {
        return AlertModel.fromJson(item);
      }

      if (item is Map) {
        final json = Map<String, dynamic>.from(item);
        return AlertModel.fromJson(json);
      }

      return null;
    } catch (_) {
      return null;
    }
  }

  bool _isSeverityMatch(AlertModel alert, String severity) {
    final alertSeverity = alert.severity?.trim().toLowerCase() ?? '';
    final targetSev = severity.trim().toLowerCase();
    return alertSeverity == targetSev;
  }
}