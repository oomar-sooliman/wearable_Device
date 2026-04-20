import 'package:flutter/material.dart';
import '../../features/auth/auth_service.dart';
import '../../ui/screens/shared/main_screen.dart';
import '../../ui/screens/auth/login_screen.dart';
import '../../ui/screens/shared/splash_screen.dart';
import '../state/app_orchestrator.dart';

class AppRouter {
  static Widget getHome(AuthService auth, AppOrchestrator orchestrator) {
    if (auth.authState == AuthState.initial) {
      return const SplashScreen(message: "Initializing App...");
    }

    if (auth.isAuthenticated) {
      if (!orchestrator.isReady) {
        return const SplashScreen(message: "Syncing Medical Records...");
      }
      return MainScreen(auth: auth);
    }

    return const LoginScreen();
  }
}
