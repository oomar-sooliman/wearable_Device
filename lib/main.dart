import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'core/storage/token_storage.dart';
import 'core/network/base_api_service.dart';
import 'features/auth/auth_repository.dart';
import 'features/auth/auth_service.dart';
import 'services/signalr_service.dart';

import 'features/patient/patient_service.dart';
import 'features/doctor/doctor_service.dart';
import 'features/shared/supervisor_service.dart';

import 'core/state/realtime_context.dart';
import 'core/state/patient_state.dart';
import 'core/state/doctor_state.dart';
import 'core/state/supervisor_state.dart';
import 'core/state/app_orchestrator.dart';
import 'core/navigation/app_router.dart';
import 'ui/screens/auth/register_screen.dart';
import 'ui/screens/auth/login_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Storage
  final tokenStorage = const TokenStorage();

  // Initialize Network Core
  final apiService = BaseApiService(tokenStorage: tokenStorage);

  // Initialize Repositories
  final authRepository = AuthRepository(apiService: apiService);

  // Initialize Services
  final authService = AuthService(
    repository: authRepository,
    tokenStorage: tokenStorage,
  );
  
  final signalRService = SignalRService(tokenStorage);

  final patientService = PatientService(apiService: apiService);
  final doctorService = DoctorService(apiService: apiService);
  final supervisorService = SupervisorService(apiService: apiService);

  // Attempt to Restore Session
  await authService.initialize();

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: authService),
        Provider.value(value: signalRService),
        
        ChangeNotifierProvider<RealtimeContext>(
          create: (_) => RealtimeContext(signalRService),
        ),
        
        ChangeNotifierProxyProvider<RealtimeContext, PatientState>(
          create: (context) => PatientState(patientService, context.read<RealtimeContext>()),
          update: (context, realtime, previous) => previous ?? PatientState(patientService, realtime),
        ),
        ChangeNotifierProxyProvider<RealtimeContext, DoctorState>(
          create: (context) => DoctorState(doctorService, context.read<RealtimeContext>()),
          update: (context, realtime, previous) => previous ?? DoctorState(doctorService, realtime),
        ),
        ChangeNotifierProxyProvider<RealtimeContext, SupervisorState>(
          create: (context) => SupervisorState(supervisorService, context.read<RealtimeContext>()),
          update: (context, realtime, previous) => previous ?? SupervisorState(supervisorService, realtime),
        ),

        // Orchestrator depends on Auth, SignalR, and all Domain States
        ChangeNotifierProxyProvider4<AuthService, PatientState, DoctorState, SupervisorState, AppOrchestrator>(
          create: (context) => AppOrchestrator(
            authService, 
            signalRService,
            context.read<PatientState>(),
            context.read<DoctorState>(),
            context.read<SupervisorState>(),
          ),
          update: (context, auth, p, d, s, previous) => previous ?? AppOrchestrator(auth, signalRService, p, d, s),
        ),
      ],
      child: const MurafikApp(),
    ),
  );
}

class MurafikApp extends StatelessWidget {
  const MurafikApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Murafik App',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        primarySwatch: Colors.blue,
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue),
      ),
      routes: {
        '/login': (context) => const LoginScreen(),
        '/register': (context) => const RegisterScreen(),
      },
      home: Consumer<AuthService>(
        builder: (context, auth, _) {
          final orchestrator = context.watch<AppOrchestrator>();
          return AppRouter.getHome(auth, orchestrator);
        },
      ),
    );
  }
}
