import 'package:flutter/foundation.dart';
import '../../models/user_model.dart';
import '../../models/create_user_model.dart';
import '../../core/storage/token_storage.dart';
import '../../core/network/auth_interceptor.dart';
import 'auth_repository.dart';

enum AuthState { initial, authenticated, unauthenticated }

class AuthService extends ChangeNotifier {
  final AuthRepository _repository;
  final TokenStorage _tokenStorage;

  AuthState _authState = AuthState.initial;
  UserModel? _currentUser;

  bool _initializing = false;
  bool _logoutLocked = false;

  AuthService({
    required AuthRepository repository,
    required TokenStorage tokenStorage,
  })  : _repository = repository,
        _tokenStorage = tokenStorage {

    // 🔥 SAFE LISTENER
    AuthInterceptor.onAuthError.listen((_) {
      debugPrint("Auth error ignored (safe mode)");
    });
  }

  AuthState get authState => _authState;
  UserModel? get currentUser => _currentUser;
  bool get isAuthenticated => _authState == AuthState.authenticated;

  // ----------------------------
  // INIT
  // ----------------------------
  Future<void> initialize() async {
    if (_initializing) return;
    _initializing = true;

    try {
      final token = await _tokenStorage.getAccessToken();

      if (token == null || token.isEmpty) {
        _setState(AuthState.unauthenticated);
        return;
      }

      try {
        _currentUser = await _repository.getCurrentUser();
        _setState(AuthState.authenticated);
      } catch (e) {
        debugPrint("getCurrentUser failed but keeping session: $e");
        _setState(AuthState.authenticated);
      }
    } finally {
      _initializing = false;
    }
  }

  // ----------------------------
  // LOGIN
  // ----------------------------
  Future<bool> login(String email, String password) async {
    debugPrint("🔥 LOGIN FUNCTION CALLED");
    debugPrint("Email: $email");
    debugPrint("Password: $password");

    // 🔥 DEV/DEMO LOGIN
    final cleanEmail = email.trim().toLowerCase();
    if (cleanEmail.contains("@demo.com") || cleanEmail == "dev@murafik.local") {
      debugPrint("✅ DEMO LOGIN DETECTED for $cleanEmail");

      await _tokenStorage.saveTokens(
        accessToken: "demo_token",
        refreshToken: "demo_refresh_token",
      );

      String role = "patient";
      int? doctorId, patientId, supervisorId;

      if (cleanEmail.contains("doctor")) {
        role = "doctor";
        doctorId = 1;
      } else if (cleanEmail.contains("patient")) {
        role = "patient";
        patientId = 101;
      } else if (cleanEmail.contains("supervisor")) {
        role = "supervisor";
        supervisorId = 201;
      } else if (cleanEmail.contains("admin")) {
        role = "admin";
      }

      _currentUser = UserModel(
        id: (cleanEmail == "dev@murafik.local") ? 1 : 100,
        username: cleanEmail.split("@")[0].toUpperCase(),
        email: cleanEmail,
        role: role,
        isActive: true,
        doctorId: doctorId,
        patientId: patientId,
        supervisorId: supervisorId,
      );

      _setState(AuthState.authenticated);
      return true;
    }

    // 🔴 NORMAL LOGIN
    try {
      debugPrint("➡️ CALLING BACKEND LOGIN");

      final response = await _repository.login(email, password);

      if (response.success &&
          response.accessToken != null &&
          response.refreshToken != null) {

        debugPrint("✅ BACKEND LOGIN SUCCESS");

        await _tokenStorage.saveTokens(
          accessToken: response.accessToken!,
          refreshToken: response.refreshToken!,
        );

        _currentUser = response.user;
        _setState(AuthState.authenticated);
        return true;
      }

      debugPrint("❌ BACKEND LOGIN FAILED");
      return false;
    } catch (e) {
      debugPrint("💥 Login error: $e");
      return false;
    }
  }

  // ----------------------------
  // REGISTER
  // ----------------------------
  Future<bool> register(CreateUserModel userData) async {
    try {
      final res = await _repository.register(userData);
      return res.success;
    } catch (e) {
      debugPrint("Register error: $e");
      return false;
    }
  }

  // ----------------------------
  // LOGOUT
  // ----------------------------
  Future<void> logout() async {
    if (_logoutLocked) return;
    _logoutLocked = true;

    try {
      final refresh = await _tokenStorage.getRefreshToken();

      if (refresh != null) {
        await _repository.revoke(refresh);
      }
    } catch (_) {
      // ignore
    } finally {
      await _clearSession();
      _logoutLocked = false;
    }
  }

  // ----------------------------
  // CLEAR SESSION
  // ----------------------------
  Future<void> _clearSession() async {
    await _tokenStorage.clearTokens();
    _currentUser = null;
    _setState(AuthState.unauthenticated);
  }

  // ----------------------------
  // STATE
  // ----------------------------
  void _setState(AuthState state) {
    debugPrint("🔄 STATE CHANGED TO: $state");
    _authState = state;
    notifyListeners();
  }
}