import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:signalr_netcore/signalr_client.dart';
import '../core/constants/api_constants.dart';
import '../core/storage/token_storage.dart';
import '../core/network/auth_interceptor.dart';
import '../models/sensor_reading_model.dart';
import '../models/alert_model.dart';

enum SignalRStatus { connected, connecting, disconnected, reconnecting }

class SignalRService {
  final TokenStorage _tokenStorage;
  HubConnection? _hubConnection;

  // Stream Controllers
  final _readingController = StreamController<SensorReadingModel>.broadcast();
  final _alertController = StreamController<AlertModel>.broadcast();
  final _errorController = StreamController<String>.broadcast();
  final _statusController = StreamController<SignalRStatus>.broadcast();

  // Streams
  Stream<SensorReadingModel> get onNewReading => _readingController.stream;
  Stream<AlertModel> get onAlertTriggered => _alertController.stream;
  Stream<String> get onError => _errorController.stream;
  Stream<SignalRStatus> get onStatusChanged => _statusController.stream;

  SignalRService(this._tokenStorage);

  Future<void> connect() async {
    if (ApiConstants.useMock) {
      debugPrint("SignalR Hub disabled (Mock Mode)");
      _statusController.add(SignalRStatus.disconnected);
      return;
    }

    if (_hubConnection != null && _hubConnection!.state == HubConnectionState.Connected) {
      return;
    }

    _statusController.add(SignalRStatus.connecting);
    final token = await _tokenStorage.getAccessToken();
    if (token == null) {
      _errorController.add("No access token found. Cannot connect to SignalR.");
      _statusController.add(SignalRStatus.disconnected);
      return;
    }

    final hubUrl = ApiConstants.signalRHubPath;

    _hubConnection = HubConnectionBuilder()
        .withUrl(
          hubUrl,
          options: HttpConnectionOptions(
            accessTokenFactory: () async {
              // Wait for any global refresh to finish before fetching token
              await AuthInterceptor.waitForRefresh();
              return await _tokenStorage.getAccessToken() ?? '';
            },
            // Ensure WebSockets are prioritized
            skipNegotiation: true,
            transport: HttpTransportType.WebSockets,
          ),
        )
        .withAutomaticReconnect()
        .build();

    _hubConnection!.onreconnecting(({error}) {
      _statusController.add(SignalRStatus.reconnecting);
      if (error != null) _errorController.add("Reconnecting: $error");
    });

    _hubConnection!.onreconnected(({connectionId}) {
      _statusController.add(SignalRStatus.connected);
    });

    _hubConnection!.onclose(({error}) {
      _statusController.add(SignalRStatus.disconnected);
      if (error != null) _errorController.add("Disconnected: $error");
    });

    _setupListeners();

    try {
      await _hubConnection!.start();
      _statusController.add(SignalRStatus.connected);
    } catch (e) {
      _errorController.add("SignalR Start Error: $e");
      _statusController.add(SignalRStatus.disconnected);
    }
  }

  void _setupListeners() {
    if (_hubConnection == null) return;

    _hubConnection!.on('NewSensorReading', (message) {
      if (message != null && message.isNotEmpty) {
        try {
          final data = message.first as Map<String, dynamic>;
          final reading = SensorReadingModel.fromJson(data);
          _readingController.add(reading);
        } catch (e) {
          _errorController.add("Mapping Error (Reading): $e");
        }
      }
    });

    _hubConnection!.on('AlertTriggered', (message) {
      if (message != null && message.isNotEmpty) {
        try {
          final data = message.first as Map<String, dynamic>;
          final alert = AlertModel.fromJson(data);
          _alertController.add(alert);
        } catch (e) {
          _errorController.add("Mapping Error (Alert): $e");
        }
      }
    });

    _hubConnection!.on('Joined', (message) {
      if (message != null && message.isNotEmpty) {
        // Log group joins if needed
      }
    });

    _hubConnection!.on('Error', (message) {
      if (message != null && message.isNotEmpty) {
        _errorController.add("Hub Error: ${message.first}");
      }
    });
  }

  Future<void> joinPatientGroup(int id) async {
    await _invoke('JoinPatientGroup', [id]);
  }

  Future<void> joinDoctorGroup(int id) async {
    await _invoke('JoinDoctorGroup', [id]);
  }

  Future<void> joinSupervisorGroup(int id) async {
    await _invoke('JoinSupervisorGroup', [id]);
  }

  Future<void> leaveGroup(String groupName) async {
    await _invoke('LeaveGroup', [groupName]);
  }

  Future<void> _invoke(String methodName, List<Object>? args) async {
    if (_hubConnection != null && _hubConnection!.state == HubConnectionState.Connected) {
      try {
        await _hubConnection!.invoke(methodName, args: args);
      } catch (e) {
        _errorController.add("Invoke Error ($methodName): $e");
      }
    } else {
      _errorController.add("Cannot invoke $methodName: Not connected.");
    }
  }

  Future<void> disconnect() async {
    if (_hubConnection != null) {
      await _hubConnection!.stop();
      _hubConnection = null;
      _statusController.add(SignalRStatus.disconnected);
    }
  }

  void dispose() {
    disconnect();
    _readingController.close();
    _alertController.close();
    _errorController.close();
    _statusController.close();
  }
}