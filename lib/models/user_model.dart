class UserModel {
  final int id;
  final String username;
  final String email;
  final String role;
  final bool isActive;
  final int? patientId;
  final int? doctorId;
  final int? supervisorId;

  UserModel({
    required this.id,
    required this.username,
    required this.email,
    required this.role,
    required this.isActive,
    this.patientId,
    this.doctorId,
    this.supervisorId,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: (json['id'] as num?)?.toInt() ?? 0,
      username: json['username']?.toString() ?? '',
      email: json['email']?.toString() ?? '',
      role: json['role']?.toString() ?? '',
      isActive: json['isActive'] as bool? ?? false,
      patientId: (json['patientId'] as num?)?.toInt(),
      doctorId: (json['doctorId'] as num?)?.toInt(),
      supervisorId: (json['supervisorId'] as num?)?.toInt(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'username': username,
      'email': email,
      'role': role,
      'isActive': isActive,
      'patientId': patientId,
      'doctorId': doctorId,
      'supervisorId': supervisorId,
    };
  }

  UserModel copyWith({
    int? id,
    String? username,
    String? email,
    String? role,
    bool? isActive,
    int? patientId,
    int? doctorId,
    int? supervisorId,
  }) {
    return UserModel(
      id: id ?? this.id,
      username: username ?? this.username,
      email: email ?? this.email,
      role: role ?? this.role,
      isActive: isActive ?? this.isActive,
      patientId: patientId ?? this.patientId,
      doctorId: doctorId ?? this.doctorId,
      supervisorId: supervisorId ?? this.supervisorId,
    );
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is UserModel &&
        other.id == id &&
        other.username == username &&
        other.email == email &&
        other.role == role &&
        other.isActive == isActive &&
        other.patientId == patientId &&
        other.doctorId == doctorId &&
        other.supervisorId == supervisorId;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        username.hashCode ^
        email.hashCode ^
        role.hashCode ^
        isActive.hashCode ^
        patientId.hashCode ^
        doctorId.hashCode ^
        supervisorId.hashCode;
  }
}
