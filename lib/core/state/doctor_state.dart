import 'package:flutter/foundation.dart';
import '../../models/doctor_model.dart';
import '../../models/patient_model.dart';
import '../../features/doctor/doctor_service.dart';
import 'realtime_context.dart';
import '../../core/mock/mock_data.dart';

class DoctorState extends ChangeNotifier {
  final DoctorService _doctorService;
  final RealtimeContext _realtimeContext;
  
  DoctorModel? _currentDoctor;
  List<PatientModel> _patientsOverview = [];
  PatientModel? _selectedPatient;
  bool _isLoading = false;
  String? _error;

  DoctorState(this._doctorService, this._realtimeContext) {
    _realtimeContext.addListener(notifyListeners);
  }

  DoctorModel? get currentDoctor => _currentDoctor;
  int? get doctorId => _currentDoctor?.id;
  List<PatientModel> get patientsOverview => _patientsOverview;
  PatientModel? get selectedPatient => _selectedPatient;
  bool get isLoading => _isLoading;
  String? get error => _error;

  int get criticalCount => _patientsOverview.where((p) => p.riskLevel == 'critical').length;
  int get warningCount => _patientsOverview.where((p) => p.riskLevel == 'warning').length;

  void selectPatient(PatientModel patient) {
    _selectedPatient = patient;
    notifyListeners();
  }

  // Realtime context natively merges alerts and readings across multiple tracked patients
  get globalLatestSensors => _realtimeContext.latestReadings;
  get globalActiveAlerts => _realtimeContext.activeAlerts;

  Future<void> loadDashboard(int doctorId) async {
    if (_isLoading) return;
    _setLoading(true);
    try {
      _currentDoctor = await _doctorService.getDoctor(doctorId);
      final rawPatients = await _doctorService.getPriorityPatients(doctorId);
      _patientsOverview = (rawPatients as List).map((e) => PatientModel.fromJson(e)).toList();
      
      if (_patientsOverview.isNotEmpty && _selectedPatient == null) {
        _selectedPatient = _patientsOverview[0];
      }
      
      _error = null;
    } catch (e) {
      // Fallback to mock data if API fails
      debugPrint("⚠️ DoctorState: API failed, using mock data. Error: $e");
      _patientsOverview = MockData.mockPatients;
      if (_patientsOverview.isNotEmpty && _selectedPatient == null) {
        _selectedPatient = _patientsOverview[0];
      }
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
