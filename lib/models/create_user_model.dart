class CreateUserModel {
  final String username;
  final String email;
  final String password;
  final String role;
  final int? patientId;
  final int? doctorId;
  final int? supervisorId;

  CreateUserModel({
    required this.username,
    required this.email,
    required this.password,
    required this.role,
    this.patientId,
    this.doctorId,
    this.supervisorId,
  });

  Map<String, dynamic> toJson() {
    return {
      'username': username,
      'email': email,
      'password': password,
      'role': role,
      'patientId': patientId,
      'doctorId': doctorId,
      'supervisorId': supervisorId,
    };
  }
}
