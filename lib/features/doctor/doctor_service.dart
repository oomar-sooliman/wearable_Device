import '../../core/network/base_api_service.dart';
import '../../core/constants/api_constants.dart';
import '../../core/mock/mock_data.dart';
import '../../models/doctor_model.dart';
import '../../models/sensor_reading_model.dart';
import '../../models/alert_model.dart';

class DoctorService {
  final BaseApiService apiService;

  DoctorService({required this.apiService});

  Future<DoctorModel> getDoctor(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockDoctor;
    }

    final res = await apiService.get(ApiConstants.doctor(id));
    return DoctorModel.fromJson(res);
  }

  Future<dynamic> getDoctorPatients(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockPatients.map((e) => e.toJson()).toList();
    }
    return apiService.get(ApiConstants.doctorPatients(id));
  }

  Future<List<SensorReadingModel>> getDoctorPatientReadings(
    int doctorId,
    int patientId,
  ) async {
    if (ApiConstants.useMock) {
      return MockData.getMockReadings(patientId);
    }

    final res = await apiService.get(
      ApiConstants.doctorPatientReadings(doctorId, patientId),
    );

    final list = (res['readings'] ?? res) as List;
    return list.map((e) => SensorReadingModel.fromJson(e)).toList();
  }

  Future<List<AlertModel>> getDoctorPatientAlerts(
    int doctorId,
    int patientId,
  ) async {
    if (ApiConstants.useMock) {
      return MockData.getMockAlerts(patientId);
    }

    final res = await apiService.get(
      ApiConstants.doctorPatientAlerts(doctorId, patientId),
    );

    final list = (res is List) ? res : [];
    return list.map((e) => AlertModel.fromJson(e)).toList();
  }

  Future<List<AlertModel>> getDoctorAllAlerts(int id) async {
    if (ApiConstants.useMock) {
      return MockData.getMockAlerts(0);
    }

    final res = await apiService.get(ApiConstants.doctorAllAlerts(id));
    final list = (res is List) ? res : [];
    return list.map((e) => AlertModel.fromJson(e)).toList();
  }

  Future<dynamic> getDoctorStats(int id) async {
    if (ApiConstants.useMock) {
      return MockData.getMockStats();
    }
    return apiService.get(ApiConstants.doctorStats(id));
  }

  Future<dynamic> getPriorityPatients(int id) async {
    if (ApiConstants.useMock) {
      return MockData.mockPatients.map((e) => e.toJson()).toList();
    }
    return apiService.get(ApiConstants.doctorPriorityPatients(id));
  }
}