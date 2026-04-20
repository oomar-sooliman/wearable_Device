# Data Models & DTOs Documentation

## Overview

This document describes all data models (entities) and Data Transfer Objects (DTOs) used in the Wearable Device API, including their relationships, properties, and usage.

---

## Core Models (Database Entities)

### 1. User (Authentication Entity)

**Database Table:** `Users`

**Properties:**
```csharp
public class User : BaseEntity
{
    // Identity
    public string Username { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    
    // Authorization
    public string Role { get; set; }  // "Patient", "Doctor", "Supervisor", "Admin"
    
    // Account Status
    public bool IsActive { get; set; }              // false = pending approval
    public bool IsEmailConfirmed { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public int? ApprovedBy { get; set; }            // Admin User ID
    
    // Role-Based Foreign Keys (nullable, based on role)
    public int? PatientId { get; set; }
    public Patient Patient { get; set; }
    
    public int? DoctorId { get; set; }
    public Doctor Doctor { get; set; }
    
    public int? SupervisorId { get; set; }
    public Supervisor Supervisor { get; set; }
    
    // Token Management
    public string RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime { get; set; }
    
    // Audit Fields
    public DateTime? CreatedAt { get; set; }
    public DateTime? LastLogin { get; set; }
    public string CreatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string UpdatedBy { get; set; }
}
```

**Relationships:**
- One-to-One: `User` → `Patient` (if role is Patient)
- One-to-One: `User` → `Doctor` (if role is Doctor)
- One-to-One: `User` → `Supervisor` (if role is Supervisor)

**Database Constraints:**
- `Email` is unique
- `Username` should be unique
- Exactly one of: `PatientId`, `DoctorId`, `SupervisorId` is set

---

### 2. Patient

**Database Table:** `Patients`

**Properties:**
```csharp
public class Patient : BaseEntity
{
    // Personal Information
    public string Name { get; set; }
    public int Age { get; set; }
    public string Gender { get; set; }           // "Male", "Female", "Other"
    public string Address { get; set; }
    public string Phone { get; set; }
    
    // Assigned Doctor
    public int DoctorId { get; set; }
    public Doctor Doctor { get; set; }
    
    // Assigned Device
    public WearableDevice Device { get; set; }
    
    // Relationships
    public ICollection<Alert> alerts { get; set; }
    public ICollection<Supervisor> supervisors { get; set; }
    public ICollection<LogAlert> logAlerts { get; set; }
}
```

**Relationships:**
- Many-to-One: `Patient` → `Doctor`
- One-to-Many: `Patient` → `WearableDevice`
- One-to-Many: `Patient` → `Supervisor`
- One-to-Many: `Patient` → `Alert`
- One-to-Many: `Patient` → `LogAlert`

**Database Constraints:**
- `DoctorId` is required (not nullable)

---

### 3. Doctor

**Database Table:** `Doctor`

**Properties:**
```csharp
public class Doctor : BaseEntity
{
    // Professional Information
    public string Name { get; set; }
    public string Phone { get; set; }
    public string Specialization { get; set; }    // "Cardiology", "Neurology", etc.
    
    // Relationships
    public ICollection<Patient> Patients { get; set; }
}
```

**Relationships:**
- One-to-Many: `Doctor` → `Patient`

---

### 4. Supervisor

**Database Table:** `Supervisor`

**Properties:**
```csharp
public class Supervisor : BaseEntity
{
    // Personal Information
    public string Name { get; set; }
    public string Phone { get; set; }
    public string Role { get; set; }              // "Caregiver", "Family", "Helper", etc.
    
    // Assigned Patient
    public int PatientId { get; set; }
    public Patient Patient { get; set; }
}
```

**Relationships:**
- Many-to-One: `Supervisor` → `Patient`

**Database Constraints:**
- `PatientId` is required

---

### 5. WearableDevice

**Database Table:** `WearableDevice`

**Properties:**
```csharp
public class WearableDevice : BaseEntity
{
    // Device Information
    public string DeviceSerial { get; set; }      // Unique device identifier
    
    // Assigned Patient
    public int PatientId { get; set; }
    public Patient Patient { get; set; }
    
    // Sensors on this device
    public ICollection<Sensor> Sensors { get; set; }
}
```

**Relationships:**
- One-to-One: `WearableDevice` → `Patient` (one device per patient)
- One-to-Many: `WearableDevice` → `Sensor`

**Database Constraints:**
- `PatientId` is required
- `DeviceSerial` should be unique

---

### 6. Sensor

**Database Table:** `Sensors`

**Properties:**
```csharp
public class Sensor : BaseEntity
{
    // Sensor Information
    public string Name { get; set; }              // "Heart Rate Monitor", "SpO2", etc.
    public string Unit { get; set; }              // "bpm", "%", "mmHg", "°C", etc.
    
    // Device Reference
    public int DeviceId { get; set; }
    public WearableDevice Device { get; set; }
    
    // Configurations and Readings
    public ICollection<SensorConfig> SensorConfigs { get; set; }
    public ICollection<SensorReading> SensorReadings { get; set; }
}
```

**Common Sensors:**
| Name | Unit | Min | Max | Purpose |
|------|------|-----|-----|---------|
| Heart Rate Monitor | bpm | 40 | 180 | Cardiac monitoring |
| SpO2 (Oxygen) | % | 85 | 100 | Oxygen saturation |
| Blood Pressure Systolic | mmHg | 90 | 180 | BP monitoring |
| Blood Pressure Diastolic | mmHg | 50 | 120 | BP monitoring |
| Body Temperature | °C | 36 | 40 | Temperature monitoring |
| Respiratory Rate | breaths/min | 8 | 30 | Breathing rate |

**Relationships:**
- Many-to-One: `Sensor` → `WearableDevice`
- One-to-Many: `Sensor` → `SensorConfig`
- One-to-Many: `Sensor` → `SensorReading`

---

### 7. SensorReading

**Database Table:** `SensorReadings`

**Properties:**
```csharp
public class SensorReading : BaseEntity
{
    // Reading Data
    public double Value { get; set; }             // Actual measured value
    public DateTime TimeStamp { get; set; }       // When measurement was taken
    
    // Sensor Reference
    public int SensorId { get; set; }
    public Sensor Sensor { get; set; }
    
    // Associated Alert (if any)
    public Alert? Alert { get; set; }
}
```

**Example Data:**
```
Sensor: Heart Rate Monitor
Value: 75.5
Unit: bpm
TimeStamp: 2025-04-19T12:30:00Z
```

**Relationships:**
- Many-to-One: `SensorReading` → `Sensor`
- One-to-One: `SensorReading` → `Alert` (optional)

**Database Constraints:**
- `SensorId` is required
- `TimeStamp` should be in UTC

---

### 8. SensorConfig

**Database Table:** `SensorConfigs`

**Properties:**
```csharp
public class SensorConfig : BaseEntity
{
    // Alert Thresholds
    public double MinValue { get; set; }          // Lower bound for normal reading
    public double MaxValue { get; set; }          // Upper bound for normal reading
    
    // Configuration Profile
    public int ConfigurationProfileId { get; set; }
    public ConfigurationProfile ConfigurationProfile { get; set; }
    
    // Sensor Reference
    public int SensorId { get; set; }
    public Sensor Sensor { get; set; }
}
```

**Example Configuration:**
```
Sensor: Heart Rate Monitor
MinValue: 60
MaxValue: 100
AlertType: "LOW" (if < 60), "HIGH" (if > 100)
```

**Relationships:**
- Many-to-One: `SensorConfig` → `Sensor`
- Many-to-One: `SensorConfig` → `ConfigurationProfile`

---

### 9. ConfigurationProfile

**Database Table:** `ConfigurationProfile`

**Properties:**
```csharp
public class ConfigurationProfile : BaseEntity
{
    // Profile Information
    public string Name { get; set; }              // "Adult", "Elderly", "Athlete", etc.
    
    // Configurations
    public ICollection<SensorConfig> SensorConfigs { get; set; }
}
```

**Use Cases:**
- Different profiles for different patient demographics
- Allows reuse of configurations across multiple patients

**Relationships:**
- One-to-Many: `ConfigurationProfile` → `SensorConfig`

---

### 10. Alert

**Database Table:** `Alerts`

**Properties:**
```csharp
public class Alert : BaseEntity
{
    // Alert Trigger Information
    public int SensorId { get; set; }
    public Sensor Sensor { get; set; }
    
    public double CurrentValue { get; set; }      // Value that triggered alert
    public string AlertType { get; set; }         // "LOW" or "HIGH"
    public DateTime CreatedAt { get; set; }       // When alert was created
    
    // Patient Reference
    public int PatientId { get; set; }
    public Patient patient { get; set; }
    
    // Sensor Reading Reference
    public int SensorReadingId { get; set; }
    public SensorReading SensorReading { get; set; }
    
    // Alert Logging
    public LogAlert? LogAlert { get; set; }
}
```

**Example Alert:**
```
Sensor: Heart Rate Monitor
CurrentValue: 55 bpm
AlertType: "LOW"
ThresholdMin: 60
CreatedAt: 2025-04-19T12:30:00Z
PatientId: 1
```

**Alert Types:**
- **"LOW":** Reading below `SensorConfig.MinValue`
- **"HIGH":** Reading above `SensorConfig.MaxValue`

**Relationships:**
- Many-to-One: `Alert` → `Sensor`
- Many-to-One: `Alert` → `Patient`
- One-to-One: `Alert` → `SensorReading`
- One-to-One: `Alert` → `LogAlert`

---

### 11. LogAlert

**Database Table:** `LogAlerts`

**Properties:**
```csharp
public class LogAlert : BaseEntity
{
    // Alert Information
    public int SensorId { get; set; }
    public int DeviceId { get; set; }
    
    // Reading Information
    public double ReadingValue { get; set; }
    public double MinNormal { get; set; }
    public double MaxNormal { get; set; }
    
    public string AlertType { get; set; }         // "LOW" or "HIGH"
    public DateTime CreatedAt { get; set; }
    
    // Patient Reference
    public int PatientId { get; set; }
    public Patient Patient { get; set; }
    
    // Alert Reference
    public int AlertId { get; set; }
    public Alert Alert { get; set; }
}
```

**Purpose:** Archive/log of all alerts for compliance and audit trail

**Relationships:**
- Many-to-One: `LogAlert` → `Patient`
- Many-to-One: `LogAlert` → `Alert`

---

## Data Transfer Objects (DTOs)

DTOs are used to transfer data between frontend and API, abstracting database entities.

### Authentication DTOs

#### LoginRequest
```csharp
public class LoginRequest
{
    public string Email { get; set; }
    public string Password { get; set; }
}
```

**Used By:** POST `/api/auth/login`

---

#### RegisterRequest
```csharp
public class RegisterRequest
{
    public string Username { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public string Role { get; set; }              // "Patient", "Doctor", "Supervisor"
    
    public int? PatientId { get; set; }
    public int? DoctorId { get; set; }
    public int? SupervisorId { get; set; }
}
```

**Used By:** POST `/api/auth/register`

---

#### AuthResponse
```csharp
public class AuthResponse
{
    public bool Success { get; set; }
    public string Message { get; set; }
    public string AccessToken { get; set; }
    public string RefreshToken { get; set; }
    public DateTime ExpiresAt { get; set; }
    public UserDto User { get; set; }
}
```

**Used By:** 
- POST `/api/auth/login` (response)
- POST `/api/auth/register` (response)
- POST `/api/auth/refresh` (response)

---

#### UserDto
```csharp
public class UserDto
{
    public int Id { get; set; }
    public string Username { get; set; }
    public string Email { get; set; }
    public string Role { get; set; }
    public bool IsActive { get; set; }
    public int? PatientId { get; set; }
    public int? DoctorId { get; set; }
    public int? SupervisorId { get; set; }
}
```

**Used By:** AuthResponse, GET `/api/auth/me`

---

#### RefreshTokenRequest
```csharp
public class RefreshTokenRequest
{
    public string RefreshToken { get; set; }
}
```

**Used By:** 
- POST `/api/auth/refresh`
- POST `/api/auth/revoke`

---

### Sensor & Reading DTOs

#### SensorReadingDto (MQTT Input)
```csharp
public class SensorReadingDto
{
    public int sensor_id { get; set; }
    public double reading { get; set; }
    public DateTime time { get; set; }
}
```

**Used By:** MQTT message parsing from IoT devices

**Example MQTT Message:**
```json
{
  "sensor_id": 1,
  "reading": 75.5,
  "time": "2025-04-19T12:30:00Z"
}
```

---

#### SensorDto
```csharp
public class SensorDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Unit { get; set; }
    public int DeviceId { get; set; }
}
```

**Used By:** API responses for sensor information

---

#### SensorReadingResponseDto
```csharp
public class SensorReadingResponseDto
{
    public int Id { get; set; }
    public int SensorId { get; set; }
    public string SensorName { get; set; }
    public string Unit { get; set; }
    public double Value { get; set; }
    public DateTime TimeStamp { get; set; }
    public bool HasAlert { get; set; }
    public string AlertType { get; set; }        // "LOW", "HIGH", or null
}
```

**Used By:** GET `/api/patient/{id}/readings`

---

### Alert DTOs

#### AlertDto
```csharp
public class AlertDto
{
    public int AlertId { get; set; }
    public int SensorId { get; set; }
    public string SensorName { get; set; }
    public double CurrentValue { get; set; }
    public string AlertType { get; set; }        // "LOW" or "HIGH"
    public DateTime CreatedAt { get; set; }
    public int PatientId { get; set; }
    public string PatientName { get; set; }
}
```

**Used By:** SignalR real-time alert notifications

---

### User Management DTOs

#### CreateUserDto
```csharp
public class CreateUserDto
{
    public string Username { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public string Role { get; set; }
    
    public int? PatientId { get; set; }
    public int? DoctorId { get; set; }
    public int? SupervisorId { get; set; }
}
```

**Used By:** POST `/api/admin/users`

---

#### PatientDto
```csharp
public class PatientDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Age { get; set; }
    public string Gender { get; set; }
    public string Phone { get; set; }
    public string Address { get; set; }
    
    public object Doctor { get; set; }
    public object Device { get; set; }
    public List<object> Supervisors { get; set; }
}
```

**Used By:** GET `/api/patient/{id}`

---

#### SupervisorDto
```csharp
public class SupervisorDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Phone { get; set; }
    public string Role { get; set; }
    
    public object Patient { get; set; }
}
```

**Used By:** GET `/api/supervisor/{id}`

---

## Data Flow Diagrams

### Create Patient Sensor Reading Flow
```
IoT Device → MQTT Message
  ↓
MqttSubscriberService (parses JSON)
  ↓
SensorReadingDto (DTO)
  ↓
SensorReading Entity (saved to DB)
  ↓
AlertService (checks against SensorConfig)
  ↓
Alert Entity (created if out of range)
  ↓
LogAlert Entity (archived)
  ↓
SignalR Hub (broadcasts to connected clients)
  ↓
Frontend/Flutter App (receives real-time update)
```

### Authentication Flow
```
RegisterRequest (DTO)
  ↓
User Entity (created, IsActive=false)
  ↓
Admin approves
  ↓
LoginRequest (DTO)
  ↓
AuthResponse (DTO) with JWT tokens
  ↓
AccessToken + RefreshToken stored in Frontend
  ↓
API Requests with Bearer token
```

### Get Patient Data Flow
```
GET /api/patient/{id}
  ↓
AuthorizationHelper (validates access)
  ↓
Database Query (includes Doctor, Device, Supervisors)
  ↓
PatientDto (response)
  ↓
Frontend receives structured data
```

---

## Database Relationships Summary

```
User (1) ----[0..1]---- Patient (1) ----[1..1]---- WearableDevice (1) ----[1..*]---- Sensor
  |                        |                              |                              |
  |-- PatientId            |-- DoctorId                   |-- Sensors                   |-- SensorReadings
  |-- DoctorId          Doctor (1)                        |-- PatientId                 |-- SensorConfigs
  |-- SupervisorId         |-- Patients (1..*)                                          |
                           |                          Supervisor (1..*)                 Alert (0..1)
                        Patient (1)                       |-- PatientId                 |-- CreatedAt
                           |                              |-- PatientId                 |-- AlertType
                           |-- Doctors (1)                                             |
                           |-- Supervisors (1..*)         ConfigurationProfile         LogAlert
                           |-- Alerts (1..*)              |                            |
                           |-- LogAlerts (1..*)           |-- SensorConfigs            |-- AlertId
                           |-- Device (0..1)              |                            |-- PatientId
                                                          SensorConfig
                                                          |-- MinValue
                                                          |-- MaxValue
```

---

## Nullable/Required Fields Summary

| Model | Field | Required | Notes |
|-------|-------|----------|-------|
| User | Email | ✓ | Unique identifier |
| User | PasswordHash | ✓ | PBKDF2 hashed |
| User | Role | ✓ | Patient, Doctor, Supervisor, Admin |
| User | PatientId | ✗ | Only for Patient role |
| Patient | DoctorId | ✓ | Must have assigned doctor |
| Sensor | Name | ✓ | e.g., "Heart Rate" |
| SensorReading | Value | ✓ | Numeric measurement |
| SensorReading | TimeStamp | ✓ | UTC timestamp |
| SensorConfig | MinValue | ✓ | Alert threshold |
| Alert | AlertType | ✓ | "LOW" or "HIGH" |

---

## Best Practices for DTO Usage

1. **Input Validation:** Validate DTOs on controller entry point
2. **Property Mapping:** Use AutoMapper for DTO ↔ Entity conversion
3. **Sensitive Data:** Never expose PasswordHash in DTOs
4. **Consistency:** Keep DTO naming consistent (e.g., snake_case for IoT, PascalCase for API)
5. **Versioning:** Version DTOs if API changes occur
6. **Documentation:** Include example JSON in API documentation
