# API Endpoints Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication Header (Required for most endpoints)
```
Authorization: Bearer {accessToken}
```

---

## 1. Authentication Controller

**Base Route:** `/api/auth`

### 1.1 Register User
- **Endpoint:** `POST /auth/register`
- **Authentication:** Not required
- **Description:** Register a new user (account requires admin approval before login)
- **Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123!",
  "role": "Patient",
  "patientId": 1,
  "doctorId": null,
  "supervisorId": null
}
```
- **Valid Roles:** `Patient`, `Doctor`, `Supervisor`, `Admin`
- **Role Requirements:**
  - `Patient`: Requires `patientId`
  - `Doctor`: Requires `doctorId`
  - `Supervisor`: Requires `supervisorId`
  - `Admin`: No specific ID required
- **Response (Success):**
```json
{
  "success": true,
  "message": "Registration successful! Your account is pending approval by an administrator.",
  "accessToken": null,
  "refreshToken": null,
  "expiresAt": "0001-01-01T00:00:00",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "Patient",
    "isActive": false,
    "patientId": 1,
    "doctorId": null,
    "supervisorId": null
  }
}
```

### 1.2 Login
- **Endpoint:** `POST /auth/login`
- **Authentication:** Not required
- **Description:** Login with email and password (only for approved accounts)
- **Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```
- **Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "base64encodedrefreshtoken",
  "expiresAt": "2025-04-19T15:30:00Z",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "Patient",
    "isActive": true,
    "patientId": 1,
    "doctorId": null,
    "supervisorId": null
  }
}
```
- **Error Responses:**
  - `Invalid email or password` (401)
  - `Your account is pending approval` (401)

### 1.3 Refresh Token
- **Endpoint:** `POST /auth/refresh`
- **Authentication:** Not required
- **Description:** Get a new access token using refresh token
- **Request Body:**
```json
{
  "refreshToken": "base64encodedrefreshtoken"
}
```
- **Response (Success):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "accessToken": "newAccessToken...",
  "refreshToken": "newRefreshToken...",
  "expiresAt": "2025-04-19T15:30:00Z",
  "user": {...}
}
```

### 1.4 Revoke Token (Logout)
- **Endpoint:** `POST /auth/revoke`
- **Authentication:** Required (Bearer token)
- **Description:** Logout by revoking refresh token
- **Request Body:**
```json
{
  "refreshToken": "base64encodedrefreshtoken"
}
```
- **Response (Success):**
```json
{
  "message": "Token revoked successfully. You have been logged out."
}
```

### 1.5 Get Current User
- **Endpoint:** `GET /auth/me`
- **Authentication:** Required (Bearer token)
- **Description:** Get logged-in user information
- **Response (Success):**
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "role": "Patient",
  "isActive": true,
  "patientId": 1,
  "doctorId": null,
  "supervisorId": null,
  "lastLogin": "2025-04-19T12:00:00Z"
}
```

---

## 2. Patient Controller

**Base Route:** `/api/patient`
**Authentication:** Required - Roles: `Patient`, `Doctor`, `Admin`

### 2.1 Get Patient Information
- **Endpoint:** `GET /patient/{id}`
- **Authorization:** Patient can access own data, Doctor can access assigned patients, Admin can access all
- **Response:**
```json
{
  "id": 1,
  "name": "John Patient",
  "age": 45,
  "gender": "Male",
  "address": "123 Main St",
  "phone": "555-0001",
  "doctor": {
    "id": 1,
    "name": "Dr. Smith",
    "phone": "555-0100",
    "specialization": "Cardiology"
  },
  "device": {
    "id": 1,
    "deviceSerial": "DEV-001"
  },
  "supervisors": [
    {
      "id": 1,
      "name": "Supervisor A",
      "phone": "555-0200",
      "role": "Caregiver"
    }
  ]
}
```

### 2.2 Get Patient's Doctor
- **Endpoint:** `GET /patient/{id}/doctor`
- **Response:**
```json
{
  "id": 1,
  "name": "Dr. Smith",
  "phone": "555-0100",
  "specialization": "Cardiology",
  "totalPatients": 5
}
```

### 2.3 Get Patient Sensor Readings
- **Endpoint:** `GET /patient/{id}/readings`
- **Query Parameters:**
  - `from` (DateTime, optional): Start date filter
  - `to` (DateTime, optional): End date filter
  - `sensorId` (int, optional): Filter by specific sensor
  - `limit` (int, default=100): Maximum records to return
- **Response:**
```json
{
  "readings": [
    {
      "id": 1001,
      "sensorId": 1,
      "sensorName": "Heart Rate Monitor",
      "unit": "bpm",
      "value": 75.5,
      "timeStamp": "2025-04-19T12:30:00Z",
      "hasAlert": false,
      "alertType": null
    },
    {
      "id": 1002,
      "sensorId": 2,
      "sensorName": "Blood Pressure",
      "unit": "mmHg",
      "value": 120,
      "timeStamp": "2025-04-19T12:25:00Z",
      "hasAlert": true,
      "alertType": "HIGH"
    }
  ]
}
```

---

## 3. Doctor Controller

**Base Route:** `/api/doctor`
**Authentication:** Required - Roles: `Doctor`, `Admin`

### 3.1 Get Doctor Information
- **Endpoint:** `GET /doctor/{id}`
- **Response:**
```json
{
  "id": 1,
  "name": "Dr. Smith",
  "phone": "555-0100",
  "specialization": "Cardiology",
  "patientsCount": 5,
  "activePatientsToday": 3
}
```

### 3.2 Get Doctor's Patients List
- **Endpoint:** `GET /doctor/{id}/patients`
- **Response:**
```json
{
  "doctorId": 1,
  "patientsCount": 5,
  "activePatients": 3,
  "patientsWithAlertsToday": 1,
  "patients": [
    {
      "id": 1,
      "name": "John Patient",
      "age": 45,
      "gender": "Male",
      "phone": "555-0001",
      "address": "123 Main St",
      "deviceSerial": "DEV-001",
      "supervisorCount": 1,
      "latestReading": {
        "timeStamp": "2025-04-19T12:30:00Z",
        "sensorName": "Heart Rate",
        "value": 75.5
      },
      "alertCountToday": 1,
      "totalAlerts": 5,
      "status": "Active"
    }
  ]
}
```

### 3.3 Get Specific Patient's Readings
- **Endpoint:** `GET /doctor/{doctorId}/patients/{patientId}/readings`
- **Query Parameters:**
  - `from` (DateTime, optional)
  - `to` (DateTime, optional)
  - `sensorId` (int, optional)
  - `limit` (int, default=100)
- **Response:** Same as Patient Readings endpoint

---

## 4. Supervisor Controller

**Base Route:** `/api/supervisor`
**Authentication:** Required - Roles: `Supervisor`, `Admin`

### 4.1 Get Supervisor Information
- **Endpoint:** `GET /supervisor/{id}`
- **Response:**
```json
{
  "id": 1,
  "name": "Supervisor A",
  "phone": "555-0200",
  "role": "Caregiver",
  "patient": {
    "id": 1,
    "name": "John Patient",
    "age": 45,
    "gender": "Male",
    "status": "Active"
  }
}
```

### 4.2 Get Supervised Patient
- **Endpoint:** `GET /supervisor/{id}/patient`
- **Response:**
```json
{
  "id": 1,
  "name": "John Patient",
  "age": 45,
  "gender": "Male",
  "phone": "555-0001",
  "address": "123 Main St",
  "doctor": {
    "id": 1,
    "name": "Dr. Smith",
    "phone": "555-0100",
    "specialization": "Cardiology"
  },
  "device": {
    "id": 1,
    "deviceSerial": "DEV-001"
  },
  "latestReading": {
    "sensorName": "Heart Rate",
    "value": 75.5,
    "timeStamp": "2025-04-19T12:30:00Z"
  },
  "alertCountToday": 1,
  "totalAlerts": 5,
  "status": "Active"
}
```

### 4.3 Get Patient's Sensor Readings
- **Endpoint:** `GET /supervisor/{id}/patient-readings`
- **Query Parameters:**
  - `from` (DateTime, optional)
  - `to` (DateTime, optional)
  - `sensorId` (int, optional)
  - `limit` (int, default=100)
- **Response:** Same as Patient Readings endpoint

---

## 5. Admin Controller

**Base Route:** `/api/admin`
**Authentication:** Required - Roles: `Admin`

### 5.1 Get Pending User Approvals
- **Endpoint:** `GET /admin/users/pending`
- **Description:** Get list of users waiting for approval
- **Response:**
```json
{
  "count": 2,
  "users": [
    {
      "id": 5,
      "username": "jane_doe",
      "email": "jane@example.com",
      "role": "Doctor",
      "createdAt": "2025-04-18T10:00:00Z",
      "patientId": null,
      "doctorId": 2,
      "supervisorId": null,
      "patientName": null,
      "doctorName": "Dr. Jane",
      "supervisorName": null
    }
  ]
}
```

### 5.2 Get All Users
- **Endpoint:** `GET /admin/users`
- **Query Parameters:**
  - `role` (string, optional): Filter by role (Patient, Doctor, Supervisor, Admin)
- **Response:**
```json
{
  "count": 10,
  "activeCount": 8,
  "inactiveCount": 2,
  "users": [...]
}
```

### 5.3 Approve Pending User
- **Endpoint:** `POST /admin/users/approve/{id}`
- **Response:**
```json
{
  "message": "User approved successfully",
  "user": {
    "id": 5,
    "username": "jane_doe",
    "email": "jane@example.com",
    "role": "Doctor",
    "isActive": true
  }
}
```

### 5.4 Reject Pending User
- **Endpoint:** `DELETE /admin/users/reject/{id}`
- **Description:** Delete a pending user account
- **Response:**
```json
{
  "message": "User 'jane_doe' (jane@example.com) rejected and deleted successfully"
}
```

### 5.5 Create User (Auto-Approved)
- **Endpoint:** `POST /admin/users`
- **Description:** Create and immediately approve a user account
- **Request Body:**
```json
{
  "username": "jane_doe",
  "email": "jane@example.com",
  "password": "SecurePassword123!",
  "role": "Doctor",
  "patientId": null,
  "doctorId": 2,
  "supervisorId": null
}
```
- **Response:**
```json
{
  "message": "User created successfully",
  "userId": 5,
  "user": {
    "id": 5,
    "username": "jane_doe",
    "email": "jane@example.com",
    "role": "Doctor",
    "isActive": true
  }
}
```

### 5.6 Update User Role
- **Endpoint:** `PUT /admin/users/{id}/role`
- **Request Body:**
```json
"Doctor"
```
- **Response:**
```json
{
  "message": "User role updated successfully",
  "newRole": "Doctor"
}
```

### 5.7 Delete User
- **Endpoint:** `DELETE /admin/users/{id}`
- **Response:**
```json
{
  "message": "User 'username' deleted successfully"
}
```

### 5.8 Deactivate User
- **Endpoint:** `PUT /admin/users/{id}/deactivate`
- **Response:**
```json
{
  "message": "User deactivated successfully"
}
```

### 5.9 Activate User
- **Endpoint:** `PUT /admin/users/{id}/activate`
- **Response:**
```json
{
  "message": "User activated successfully"
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "message": "Error description",
  "details": "Additional details if available"
}
```

### HTTP Status Codes
- `200 OK`: Successful request
- `400 Bad Request`: Invalid parameters or validation error
- `401 Unauthorized`: Missing or invalid authentication token
- `403 Forbidden`: User lacks required permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Token Claims

The JWT access token contains the following claims:
```json
{
  "nameid": "1",           // User ID
  "unique_name": "john_doe",
  "email": "john@example.com",
  "role": "Patient",
  "jti": "unique-identifier",
  "PatientId": "1",        // Present if user is a patient
  "DoctorId": "1",         // Present if user is a doctor
  "SupervisorId": "1",     // Present if user is a supervisor
  "exp": 1713612600,       // Expiration timestamp
  "iss": "WearableDeviceAPI",
  "aud": "WearableDeviceClients"
}
```

---

## Rate Limiting & Pagination

- **Default limit:** 100 records per request
- **Max limit:** 100 records per request
- **Sorting:** Most endpoints sort by descending timestamp (newest first)

---

## CORS Configuration

The API is configured with the following CORS policy:
- **Allowed Origins:** All (`*`)
- **Allowed Methods:** All
- **Allowed Headers:** All

---

## API Documentation

Swagger UI is available at:
```
http://localhost:5000/swagger
```
