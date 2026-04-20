class DoctorModel {
  final int id;
  final String name;
  final String? phone;
  final String? specialization;
  final int? patientsCount;
  final int? activePatientsToday;
  final int? totalPatients;

  final String? avatar;
  final String? department;
  final String? status;

  DoctorModel({
    required this.id,
    required this.name,
    this.phone,
    this.specialization,
    this.patientsCount,
    this.activePatientsToday,
    this.totalPatients,
    this.avatar,
    this.department,
    this.status,
  });

  factory DoctorModel.fromJson(Map<String, dynamic> json) {
    return DoctorModel(
      id: json['id'] as int,
      name: json['name'] as String,
      phone: json['phone'] as String?,
      specialization: json['specialization'] as String?,
      patientsCount: json['patientsCount'] as int?,
      activePatientsToday: json['activePatientsToday'] as int?,
      totalPatients: json['totalPatients'] as int?,
      avatar: json['avatar'] as String?,
      department: json['department'] as String?,
      status: json['status'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (id != 0) 'id': id,
      'name': name,
      if (phone != null) 'phone': phone,
      if (specialization != null) 'specialization': specialization,
      if (patientsCount != null) 'patientsCount': patientsCount,
      if (activePatientsToday != null) 'activePatientsToday': activePatientsToday,
      if (totalPatients != null) 'totalPatients': totalPatients,
      if (avatar != null) 'avatar': avatar,
      if (department != null) 'department': department,
      if (status != null) 'status': status,
    };
  }
}
