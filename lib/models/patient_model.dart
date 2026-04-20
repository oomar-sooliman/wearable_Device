import 'supervisor_model.dart';

class PatientModel {
  final int patientId;
  final String name;
  final int age;
  final String gender;
  final String address;
  final String phone;
  final String? deviceSerial;
  final String doctorName;
  final List<SupervisorModel> supervisors;
  final String? room;
  final List<String> conditions;
  final String riskLevel; // 'normal', 'warning', 'critical'
  final String avatar;

  PatientModel({
    required this.patientId,
    required this.name,
    required this.age,
    required this.gender,
    required this.address,
    required this.phone,
    this.deviceSerial,
    required this.doctorName,
    required this.supervisors,
    this.room,
    this.conditions = const [],
    this.riskLevel = 'normal',
    this.avatar = '',
  });

  factory PatientModel.fromJson(Map<String, dynamic> json) {
    return PatientModel(
      patientId: json['patientId'] as int? ?? json['id'] as int? ?? 0,
      name: json['name'] as String? ?? '',
      age: json['age'] as int? ?? 0,
      gender: json['gender'] as String? ?? '',
      address: json['address'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      deviceSerial: json['deviceSerial'] as String?,
      doctorName: json['doctorName'] as String? ?? '',
      supervisors: json['supervisors'] != null
          ? (json['supervisors'] as List).map((i) => SupervisorModel.fromJson(i)).toList()
          : [],
      room: json['room'] as String?,
      conditions: json['conditions'] != null ? List<String>.from(json['conditions']) : [],
      riskLevel: json['riskLevel'] as String? ?? 'normal',
      avatar: json['avatar'] as String? ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'patientId': patientId,
      'name': name,
      'age': age,
      'gender': gender,
      'address': address,
      'phone': phone,
      'deviceSerial': deviceSerial,
      'doctorName': doctorName,
      'supervisors': supervisors.map((e) => e.toJson()).toList(),
      'room': room,
      'conditions': conditions,
      'riskLevel': riskLevel,
      'avatar': avatar,
    };
  }
}
