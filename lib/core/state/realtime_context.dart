import 'dart:async';
import 'package:flutter/foundation.dart';
import '../../models/sensor_reading_model.dart';
import '../../models/alert_model.dart';
import '../../services/signalr_service.dart';

class RealtimeContext extends ChangeNotifier {
  final SignalRService _signalRService;
  
  // High-performance state buffers
  final Map<int, SensorReadingModel> _latestReadings = {};
  final List<AlertModel> _activeAlerts = [];
  SignalRStatus _status = SignalRStatus.disconnected;

  // Staging Queues (Step 5.5 Production design)
  final Map<int, SensorReadingModel> _stagingReadings = {};
  final List<AlertModel> _stagingAlerts = [];

  Timer? _throttleTimer;
  static const Duration _throttleDuration = Duration(milliseconds: 100);

  // Subscriptions
  StreamSubscription? _readingSub;
  StreamSubscription? _alertSub;
  StreamSubscription? _statusSub;

  RealtimeContext(this._signalRService) {
    _initializeSubscriptions();
  }

  Map<int, SensorReadingModel> get latestReadings => Map.unmodifiable(_latestReadings);
  List<AlertModel> get activeAlerts => List.unmodifiable(_activeAlerts);
  SignalRStatus get status => _status;

  void _initializeSubscriptions() {
    _readingSub = _signalRService.onNewReading.listen(_onNewReading);
    _alertSub = _signalRService.onAlertTriggered.listen(_onAlertTriggered);
    _statusSub = _signalRService.onStatusChanged.listen((status) {
      _status = status;
      _throttledNotify();
    });
  }

  void _onNewReading(SensorReadingModel reading) {
    // Stage update instead of updating state directly (deduplication still applies)
    final currentLatest = _latestReadings[reading.sensorId];
    if (currentLatest != null) {
      if (currentLatest.readingId == reading.readingId || 
          reading.timeStamp.isBefore(currentLatest.timeStamp)) {
        return;
      }
    }
    
    _stagingReadings[reading.sensorId] = reading;
    _throttledNotify();
  }

  void _onAlertTriggered(AlertModel alert) {
    if (!_activeAlerts.any((existing) => existing.alertId == alert.alertId)) {
      _stagingAlerts.add(alert);
      _throttledNotify();
    }
  }

  // Implementation of Step 5.5: Priority Queue Throttling
  void _throttledNotify() {
    if (_throttleTimer?.isActive ?? false) return;

    _throttleTimer = Timer(_throttleDuration, () {
      _processStagingTick();
    });
  }

  void _processStagingTick() {
    bool stateChanged = false;

    // 1. Process Priority Queue First (Alerts)
    if (_stagingAlerts.isNotEmpty) {
      for (var alert in _stagingAlerts) {
        if (!_activeAlerts.any((a) => a.alertId == alert.alertId)) {
          _activeAlerts.insert(0, alert);
          stateChanged = true;
        }
      }
      _stagingAlerts.clear();
      
      // Keep alert history bounded
      if (_activeAlerts.length > 50) {
        _activeAlerts.removeRange(50, _activeAlerts.length);
      }
    }

    // 2. Process Telemetry Telemetry
    if (_stagingReadings.isNotEmpty) {
      _latestReadings.addAll(_stagingReadings);
      _stagingReadings.clear();
      stateChanged = true;
    }

    if (stateChanged) {
      notifyListeners();
    }
  }

  void markAlertAsSeen(int alertId) {
    final index = _activeAlerts.indexWhere((a) => a.alertId == alertId);
    if (index != -1 && !_activeAlerts[index].isSeen) {
      _activeAlerts[index] = _activeAlerts[index].copyWith(isSeen: true);
      notifyListeners();
    }
  }

  @override
  void dispose() {
    _readingSub?.cancel();
    _alertSub?.cancel();
    _statusSub?.cancel();
    _throttleTimer?.cancel();
    super.dispose();
  }
}
