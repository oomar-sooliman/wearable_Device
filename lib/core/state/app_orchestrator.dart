import 'dart:async';
import 'package:flutter/foundation.dart';
import '../../features/auth/auth_service.dart';
import '../../services/signalr_service.dart';
import '../state/patient_state.dart';
import '../state/doctor_state.dart';
import '../state/supervisor_state.dart';

class AppOrchestrator extends ChangeNotifier {
  final AuthService _authService;
  final SignalRService _signalRService;
  final PatientState _patientState;
  final DoctorState _doctorState;
  final SupervisorState _supervisorState;

  StreamSubscription? _signalRStatusSub;
  bool _isReady = false;

  AppOrchestrator(
    this._authService,
    this._signalRService,
    this._patientState,
    this._doctorState,
    this._supervisorState,
  ) {
    _authService.addListener(_handleAuthStateChange);
    _signalRStatusSub = _signalRService.onStatusChanged.listen(_handleSignalRStatusChange);
    
    // Initial check in case we are already authenticated (session restore)
    if (_authService.isAuthenticated) {
      _handleAuthStateChange();
    }
  }

  bool get isReady => _isReady;

  void _handleSignalRStatusChange(SignalRStatus status) {
    // Re-join groups automatically whenever SignalR legitimately connects (initial or auto-reconnect)
    if (status == SignalRStatus.connected) {
      _restoreGroupSubscriptions();
    }
  }

  Future<void> _restoreGroupSubscriptions() async {
    if (!_authService.isAuthenticated || _authService.currentUser == null) return;
    
    final user = _authService.currentUser!;
    switch (user.role.toLowerCase()) {
      case 'patient':
        if (user.patientId != null) await _signalRService.joinPatientGroup(user.patientId!);
        break;
      case 'doctor':
        if (user.doctorId != null) await _signalRService.joinDoctorGroup(user.doctorId!);
        break;
      case 'supervisor':
        if (user.supervisorId != null) await _signalRService.joinSupervisorGroup(user.supervisorId!);
        break;
    }
  }

  Future<void> _handleAuthStateChange() async {
    if (_authService.isAuthenticated && _authService.currentUser != null) {
      final user = _authService.currentUser!;
      debugPrint("🚀 APPORCHESTRATOR: Starting session for ${user.role}");

      try {
        // 1. Connect SignalR with timeout (Don't let it block the whole app if backend is down)
        try {
          await _signalRService.connect().timeout(const Duration(seconds: 5));
        } catch (e) {
          debugPrint("⚠️ APPORCHESTRATOR: SignalR connection failed/timed out: $e");
          // App can still function without real-time data in many views
        }

        // 2. Fetch Initial Domain Data
        try {
          switch (user.role.toLowerCase()) {
            case 'patient':
              if (user.patientId != null) await _patientState.fetchPatientData(user.patientId!);
              break;
            case 'doctor':
              if (user.doctorId != null) await _doctorState.loadDashboard(user.doctorId!);
              break;
            case 'supervisor':
              if (user.supervisorId != null) await _supervisorState.fetchSupervisorData(user.supervisorId!);
              break;
          }
        } catch (e) {
          debugPrint("⚠️ APPORCHESTRATOR: Domain data fetch failed: $e");
          // We still set ready so the user sees the dashboard (where they will see the error via state)
        }
      } finally {
        _isReady = true;
        debugPrint("✅ APPORCHESTRATOR: Initialization finished. App is ready.");
        notifyListeners();
      }
    } else {
      // Clean disconnection on logout
      try {
        await _signalRService.disconnect();
      } catch (_) {}
      _isReady = false;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    _authService.removeListener(_handleAuthStateChange);
    _signalRStatusSub?.cancel();
    super.dispose();
  }
}
