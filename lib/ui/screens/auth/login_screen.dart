import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/constants/app_design.dart';
import '../../../features/auth/auth_service.dart';
import '../../components/themed_widgets.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _isLoading = false;
  String? _error;
  bool _showPassword = false;

  void _login() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final success = await context.read<AuthService>().login(
        _emailController.text,
        _passwordController.text,
      );
      if (!success) {
        setState(() => _error = "Invalid credentials. Use a demo account below.");
      }
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _fillDemo(String email, String password) {
    _emailController.text = email;
    _passwordController.text = password;
    _login();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SingleChildScrollView(
        child: Column(
          children: [
            // Header (Figma style)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 60),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF0284C7), Color(0xFF2563EB)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: Column(
                children: [
                  Container(
                    width: 70,
                    height: 70,
                    decoration: BoxDecoration(
                      color: Colors.white.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(24),
                    ),
                    child: const Icon(Icons.favorite_rounded, color: Colors.white, size: 40),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    "MURAFIK",
                    style: TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w900, letterSpacing: 1.5),
                  ),
                  const Text(
                    "Smart Healthcare Monitoring",
                    style: TextStyle(color: Color(0xFFE0F2FE), fontSize: 14, fontWeight: FontWeight.w500),
                  ),
                ],
              ),
            ),

            Padding(
              padding: const EdgeInsets.all(32),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text("Welcome Back", style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: AppColors.slate800)),
                  const SizedBox(height: 8),
                  const Text("Sign in to monitor your patients", style: TextStyle(color: AppColors.slate500, fontSize: 16)),
                  const SizedBox(height: 40),

                  // Email
                  const Text("Email Address", style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate700)),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _emailController,
                    decoration: AppDesign.inputDecoration(hint: "you@murafik.health", icon: Icons.email_outlined),
                  ),
                  const SizedBox(height: 24),

                  // Password
                  const Text("Password", style: TextStyle(fontWeight: FontWeight.bold, color: AppColors.slate700)),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _passwordController,
                    obscureText: !_showPassword,
                    decoration: AppDesign.inputDecoration(
                      hint: "••••••••",
                      icon: Icons.lock_outline_rounded,
                    ).copyWith(
                      suffixIcon: IconButton(
                        icon: Icon(_showPassword ? Icons.visibility_off : Icons.visibility, color: AppColors.slate400),
                        onPressed: () => setState(() => _showPassword = !_showPassword),
                      ),
                    ),
                  ),

                  if (_error != null) ...[
                    const SizedBox(height: 16),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(color: const Color(0xFFFEF2F2), borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFFCA5A5))),
                      child: Text(_error!, style: const TextStyle(color: Color(0xFFDC2626), fontWeight: FontWeight.w500)),
                    ),
                  ],

                  const SizedBox(height: 32),

                  MurafikButton(
                    label: "Sign In",
                    onPressed: _login,
                    isLoading: _isLoading,
                  ),

                  const SizedBox(height: 48),

                  // Quick Login Grid
                  Row(
                    children: [
                      const Expanded(child: Divider()),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: Text("QUICK LOGIN", style: TextStyle(color: AppColors.slate400, fontWeight: FontWeight.w900, fontSize: 12, letterSpacing: 1)),
                      ),
                      const Expanded(child: Divider()),
                    ],
                  ),
                  const SizedBox(height: 20),
                  GridView.count(
                    shrinkWrap: true,
                    crossAxisCount: 2,
                    childAspectRatio: 1.8,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    physics: const NeverScrollableScrollPhysics(),
                    children: [
                      _QuickLoginCard(role: "Patient", name: "Ahmed Al-Rashid", color: AppColors.emerald, onTap: () => _fillDemo("patient@demo.com", "password")),
                      _QuickLoginCard(role: "Doctor", name: "Dr. Sarah", color: Colors.blue, onTap: () => _fillDemo("doctor@demo.com", "password")),
                      _QuickLoginCard(role: "Supervisor", name: "Khaled", color: AppColors.violet, onTap: () => _fillDemo("supervisor@demo.com", "password")),
                      _QuickLoginCard(role: "Admin", name: "System Admin", color: Colors.amber, onTap: () => _fillDemo("admin@demo.com", "password")),
                    ],
                  ),
                  
                  const SizedBox(height: 32),
                  Center(
                    child: TextButton(
                      onPressed: () => Navigator.pushNamed(context, '/register'),
                      child: RichText(
                        text: const TextSpan(
                          style: TextStyle(color: AppColors.slate600, fontSize: 15),
                          children: [
                            TextSpan(text: "Don't have an account? "),
                            TextSpan(text: "Register Now", style: TextStyle(color: Color(0xFF0284C7), fontWeight: FontWeight.bold)),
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

class _QuickLoginCard extends StatelessWidget {
  final String role;
  final String name;
  final Color color;
  final VoidCallback onTap;

  const _QuickLoginCard({required this.role, required this.name, required this.color, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return MurafikCard(
      padding: const EdgeInsets.all(12),
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Row(
            children: [
              Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
              const SizedBox(width: 8),
              Text(role, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 14)),
            ],
          ),
          const SizedBox(height: 4),
          Text(name, style: const TextStyle(color: AppColors.slate500, fontSize: 11, overflow: TextOverflow.ellipsis)),
        ],
      ),
    );
  }
}
