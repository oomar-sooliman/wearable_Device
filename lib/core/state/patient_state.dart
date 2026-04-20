import 'package:flutter/foundation.dart';
import '../../models/patient_model.dart';
import '../../features/patient/patient_service.dart';
import 'realtime_context.dart';
import '../../core/mock/mock_data.dart';

class PatientState extends ChangeNotifier {
  final PatientService _patientService;
  final RealtimeContext _realtimeContext;
  
  PatientModel? _currentPatient;
  bool _isLoading = false;
  String? _error;

  PatientState(this._patientService, this._realtimeContext) {
    // Listen to realtime context to mirror updates
    _realtimeContext.addListener(notifyListeners);
  }

  PatientModel? get currentPatient => _currentPatient;
  int? get patientId => _currentPatient?.patientId;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Realtime merged accessors
  get latestSensors => _realtimeContext.latestReadings;
  get activeAlerts => _realtimeContext.activeAlerts;

  Future<void> fetchPatientData(int patientId) async {
    if (_isLoading) return;
    _setLoading(true);
    try {
      _currentPatient = await _patientService.getPatient(patientId);
      _error = null;
    } catch (e) {
      // Fallback to mock data if API fails
      debugPrint("⚠️ PatientState: API failed, using mock data. Error: $e");
      _currentPatient = MockData.mockPatients.isNotEmpty ? MockData.mockPatients[0] : null;
      _error = "Using offline data"; // Show that we're in mock mode
    } finally {
      _setLoading(false);
    }
  }

  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  @override
  void dispose() {
    _realtimeContext.removeListener(notifyListeners);
    super.dispose();
  }
}
