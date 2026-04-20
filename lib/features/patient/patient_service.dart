import '../../core/network/base_api_service.dart';
import '../../core/constants/api_constants.dart';
import '../../core/mock/mock_data.dart';
import '../../models/patient_model.dart';
import '../../models/doctor_model.dart';
import '../../models/sensor_reading_model.dart';
import '../../models/alert_model.dart';

class PatientService {
  final BaseApiService apiService;

  PatientService({required this.apiService});

  Future<PatientModel> getPatient(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockPatient;
    }

    final res = await apiService.get(ApiConstants.patient(id));
    return PatientModel.fromJson(res);
  }

  Future<DoctorModel> getPatientDoctor(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockDoctor;
    }

    final res = await apiService.get(ApiConstants.patientDoctor(id));
    return DoctorModel.fromJson(res);
  }

  Future<List<SensorReadingModel>> getPatientReadings(int id,
      {Map<String, dynamic>? query}) async {
    if (ApiConstants.useMock) {
      return MockData.getMockReadings(id);
    }

    final res = await apiService.get(
      ApiConstants.patientReadings(id),
      queryParameters: query,
    );

    final list = (res['readings'] ?? res) as List;
    return list
        .map((e) => SensorReadingModel.fromJson(e))
        .toList();
  }

  Future<List<SensorReadingModel>> getPatientLatestReadings(int id) async {
    if (ApiConstants.useMock) {
      return MockData.getMockReadings(id);
    }

    final res = await apiService.get(
      ApiConstants.patientLatestReadings(id),
    );

    final list = (res is List) ? res : (res['readings'] ?? []);
    return list.map((e) => SensorReadingModel.fromJson(e)).toList();
  }

  Future<List<AlertModel>> getPatientAlerts(int id,
      {Map<String, dynamic>? query}) async {
    if (ApiConstants.useMock) {
      return MockData.getMockAlerts(id);
    }

    final res = await apiService.get(
      ApiConstants.patientAlerts(id),
      queryParameters: query,
    );

    final list = (res is List) ? res : (res['alerts'] ?? []);
    return list.map((e) => AlertModel.fromJson(e)).toList();
  }

  Future<dynamic> getPatientDevice(int id) async {
    if (ApiConstants.useMock) {
      return {"serial": "MUR-8899-X", "status": "Online"};
    }
    return apiService.get(ApiConstants.patientDevice(id));
  }

  Future<dynamic> getPatientStats(int id) async {
    if (ApiConstants.useMock) {
      return MockData.getMockStats();
    }
    return apiService.get(ApiConstants.patientStats(id));
  }
}