import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_design.dart';
import '../../../features/auth/auth_service.dart';
import '../../../models/create_user_model.dart';
import '../../components/themed_widgets.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  
  int _step = 1;
  String _selectedRole = 'patient';
  bool _isLoading = false;
  String? _error;

  void _nextStep() {
    if (_nameController.text.isNotEmpty && _emailController.text.isNotEmpty && _passwordController.text.length >= 6) {
      setState(() => _step = 2);
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please fill all fields correctly")),
      );
    }
  }

  void _register() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final success = await context.read<AuthService>().register(
        CreateUserModel(
          username: _nameController.text.trim(),
          email: _emailController.text.trim(),
          password: _passwordController.text,
          role: _selectedRole,
        ),
      );
      if (success) {
        if (mounted) Navigator.pushReplacementNamed(context, '/home');
      } else {
        setState(() => _error = "Registration failed. Try a different email.");
      }
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SingleChildScrollView(
        child: Column(
          children: [
            // Header
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 48, horizontal: 32),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF0EA5E9), Color(0xFF2563EB)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: SafeArea(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 48,
                          height: 48,
                          decoration: BoxDecoration(
                            color: Colors.white.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(Icons.favorite_rounded, color: Colors.white),
                        ),
                        const SizedBox(width: 16),
                        const Text(
                          "MURAFIK",
                          style: TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w900, letterSpacing: 1),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),
                    const Text("Create your account", style: TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.bold)),
                    const Text("Monitoring health, together", style: TextStyle(color: Color(0xFFE0F2FE), fontSize: 14)),
                  ],
                ),
              ),
            ),

            Padding(
              padding: const EdgeInsets.all(32),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Progress Steps
                  Row(
                    children: [
                      _StepIndicator(index: 1, current: _step, label: "Account Info"),
                      const SizedBox(width: 8),
                      Container(width: 40, height: 2, color: _step >= 2 ? const Color(0xFF0EA5E9) : AppColors.slate200),
                      const SizedBox(width: 8),
                      _StepIndicator(index: 2, current: _step, label: "Role Selection"),
                    ],
                  ),
                  const SizedBox(height: 40),

                  if (_step == 1) ...[
                    const Text("Full Name", style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate700)),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _nameController,
                      decoration: AppDesign.inputDecoration(hint: "Dr. John Smith", icon: Icons.person_outline),
                    ),
                    const SizedBox(height: 24),
                    const Text("Email Address", style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate700)),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _emailController,
                      decoration: AppDesign.inputDecoration(hint: "you@murafik.health", icon: Icons.email_outlined),
                    ),
                    const SizedBox(height: 24),
                    const Text("Password", style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate700)),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _passwordController,
                      obscureText: true,
                      decoration: AppDesign.inputDecoration(hint: "••••••••", icon: Icons.lock_outline_rounded),
                    ),
                    const SizedBox(height: 40),
                    MurafikButton(label: "Continue", onPressed: _nextStep),
                  ] else ...[
                    const Text("Select your role", style: TextStyle(color: AppColors.slate600, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 20),
                    _RoleOption(
                      role: "patient",
                      label: "Patient",
                      desc: "View your personal health data",
                      color: AppColors.emerald,
                      current: _selectedRole,
                      onSelect: (v) => setState(() => _selectedRole = v),
                    ),
                    const SizedBox(height: 12),
                    _RoleOption(
                      role: "doctor",
                      label: "Doctor",
                      desc: "Monitor patients and manage care",
                      color: Colors.blue,
                      current: _selectedRole,
                      onSelect: (v) => setState(() => _selectedRole = v),
                    ),
                    const SizedBox(height: 12),
                    _RoleOption(
                      role: "caregiver",
                      label: "Caregiver / Family",
                      desc: "Monitor assigned patients",
                      color: AppColors.violet,
                      current: _selectedRole,
                      onSelect: (v) => setState(() => _selectedRole = v),
                    ),
                    const SizedBox(height: 12),
                    _RoleOption(
                      role: "admin",
                      label: "Administrator",
                      desc: "Manage system and users",
                      color: Colors.amber,
                      current: _selectedRole,
                      onSelect: (v) => setState(() => _selectedRole = v),
                    ),

                    if (_error != null) ...[
                      const SizedBox(height: 16),
                      Text(_error!, style: const TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
                    ],

                    const SizedBox(height: 40),
                    Row(
                      children: [
                        Expanded(
                          child: MurafikButton(
                            label: "Back",
                            onPressed: () => setState(() => _step = 1),
                            backgroundColor: AppColors.slate100,
                            textColor: AppColors.slate700,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: MurafikButton(
                            label: "Finish",
                            onPressed: _register,
                            isLoading: _isLoading,
                          ),
                        ),
                      ],
                    ),
                  ],

                  const SizedBox(height: 40),
                  Center(
                    child: TextButton(
                      onPressed: () => Navigator.pop(context),
                      child: RichText(
                        text: const TextSpan(
                          style: TextStyle(color: AppColors.slate600, fontSize: 14),
                          children: [
                            TextSpan(text: "Already have an account? "),
                            TextSpan(text: "Sign In", style: TextStyle(color: Color(0xFF0EA5E9), fontWeight: FontWeight.bold)),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StepIndicator extends StatelessWidget {
  final int index;
  final int current;
  final String label;

  const _StepIndicator({required this.index, required this.current, required this.label});

  @override
  Widget build(BuildContext context) {
    final isActive = current >= index;
    return Row(
      children: [
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            color: isActive ? const Color(0xFF0EA5E9) : AppColors.slate100,
            shape: BoxShape.circle,
          ),
          child: Center(
            child: isActive && current > index 
                ? const Icon(Icons.check, color: Colors.white, size: 16)
                : Text(index.toString(), style: TextStyle(color: isActive ? Colors.white : AppColors.slate400, fontWeight: FontWeight.bold)),
          ),
        ),
        const SizedBox(width: 8),
        Text(label, style: TextStyle(color: isActive ? AppColors.slate800 : AppColors.slate400, fontSize: 12, fontWeight: FontWeight.bold)),
      ],
    );
  }
}

class _RoleOption extends StatelessWidget {
  final String role;
  final String label;
  final String desc;
  final Color color;
  final String current;
  final Function(String) onSelect;

  const _RoleOption({
    required this.role,
    required this.label,
    required this.desc,
    required this.color,
    required this.current,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    final isSelected = current == role;
    return MurafikCard(
      onTap: () => onSelect(role),
      border: Border.all(color: isSelected ? const Color(0xFF0EA5E9) : AppColors.slate200, width: 2),
      color: isSelected ? const Color(0xFFF0F9FF) : Colors.white,
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Container(width: 12, height: 12, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                Text(desc, style: const TextStyle(color: AppColors.slate500, fontSize: 12)),
              ],
            ),
          ),
          if (isSelected) const Icon(Icons.check_circle_rounded, color: Color(0xFF0EA5E9)),
        ],
      ),
    );
  }
}
