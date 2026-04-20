import '../../core/network/base_api_service.dart';
import '../../core/constants/api_constants.dart';
import '../../core/mock/mock_data.dart';
import '../../models/supervisor_model.dart';
import '../../models/patient_model.dart';
import '../../models/sensor_reading_model.dart';
import '../../models/alert_model.dart';

class SupervisorService {
  final BaseApiService apiService;

  SupervisorService({required this.apiService});

  Future<SupervisorModel> getSupervisor(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockSupervisor;
    }

    final response = await apiService.get(ApiConstants.supervisor(id));
    return SupervisorModel.fromJson(response);
  }

  Future<PatientModel> getSupervisorPatient(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockPatient;
    }

    final response = await apiService.get(ApiConstants.supervisorPatient(id));
    return PatientModel.fromJson(response);
  }

  Future<List<SensorReadingModel>> getSupervisorPatientReadings(int id, {Map<String, dynamic>? query}) async {
    if (ApiConstants.useMock) {
      return MockData.getMockReadings(id);
    }

    final response = await apiService.get(
      ApiConstants.supervisorPatientReadings(id),
      queryParameters: query,
    );
    final data = response['readings'] as List? ?? [];
    return data.map((json) => SensorReadingModel.fromJson(json)).toList();
  }

  Future<List<AlertModel>> getSupervisorPatientAlerts(int id, {Map<String, dynamic>? query}) async {
    if (ApiConstants.useMock) {
      return MockData.getMockAlerts(id);
    }

    final response = await apiService.get(
      ApiConstants.supervisorPatientAlerts(id),
      queryParameters: query,
    );
    final data = response as List? ?? [];
    return data.map((json) => AlertModel.fromJson(json)).toList();
  }

  Future<List<SensorReadingModel>> getSupervisorPatientLatestReadings(int id) async {
    if (ApiConstants.useMock) {
      return MockData.getMockReadings(id);
    }

    final response = await apiService.get(ApiConstants.supervisorPatientLatestReadings(id));
    final data = response as List? ?? [];
    return data.map((json) => SensorReadingModel.fromJson(json)).toList();
  }

  Future<dynamic> getSupervisorPatientStats(int id) async {
    if (ApiConstants.useMock) {
      return MockData.getMockStats();
    }
    return await apiService.get(ApiConstants.supervisorPatientStats(id));
  }
}
