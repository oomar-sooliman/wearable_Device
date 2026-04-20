class SupervisorModel {
  final int? id;
  final String name;
  final String role;

  final String? avatar;
  final String? department;
  final String? status;

  SupervisorModel({
    this.id,
    required this.name,
    required this.role,
    this.avatar,
    this.department,
    this.status,
  });

  factory SupervisorModel.fromJson(Map<String, dynamic> json) {
    return SupervisorModel(
      id: json['id'] as int? ?? json['Id'] as int?,
      name: json['name'] as String? ?? json['Name'] as String? ?? '',
      role: json['role'] as String? ?? json['Role'] as String? ?? '',
      avatar: json['avatar'] as String?,
      department: json['department'] as String?,
      status: json['status'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'role': role,
      if (avatar != null) 'avatar': avatar,
      if (department != null) 'department': department,
      if (status != null) 'status': status,
    };
  }
}
