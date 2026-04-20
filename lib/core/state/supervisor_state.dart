import 'package:flutter/foundation.dart';
import '../../models/supervisor_model.dart';
import '../../features/shared/supervisor_service.dart';
import 'realtime_context.dart';
import '../../models/patient_model.dart';
import '../../core/mock/mock_data.dart';

class SupervisorState extends ChangeNotifier {
  final SupervisorService _supervisorService;
  final RealtimeContext _realtimeContext;
  
  SupervisorModel? _currentSupervisor;
  List<PatientModel> _monitoredPatients = [];
  PatientModel? _selectedPatient;
  bool _isLoading = false;
  String? _error;

  SupervisorState(this._supervisorService, this._realtimeContext) {
    _realtimeContext.addListener(notifyListeners);
  }

  SupervisorModel? get currentSupervisor => _currentSupervisor;
  List<PatientModel> get monitoredPatients => _monitoredPatients;
  PatientModel? get selectedPatient => _selectedPatient;
  int? get supervisorId => _currentSupervisor?.id;
  bool get isLoading => _isLoading;
  String? get error => _error;

  void selectPatient(PatientModel p) {
    _selectedPatient = p;
    notifyListeners();
  }

  get latestPatientSensors => _realtimeContext.latestReadings;
  get activePatientAlerts => _realtimeContext.activeAlerts;

  Future<void> fetchSupervisorData(int supervisorId) async {
    if (_isLoading) return;
    _setLoading(true);
    try {
      _currentSupervisor = await _supervisorService.getSupervisor(supervisorId);
      // In a real app, patients would be fetched from the service
      // For now, using mock patients logic
      _monitoredPatients = MockData.mockPatients; 
      _error = null;
    } catch (e) {
      // Fallback to mock data if API fails
      debugPrint("⚠️ SupervisorState: API failed, using mock data. Error: $e");
      _monitoredPatients = MockData.mockPatients;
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
