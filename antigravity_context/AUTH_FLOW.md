# JWT Authentication Flow Documentation

## Overview

This document explains the complete JWT (JSON Web Token) authentication flow used in the Wearable Device API. The system implements:
- User registration with admin approval
- JWT-based access tokens
- Refresh tokens for token rotation
- Role-based authorization
- SignalR real-time communication with token validation

---

## 1. Authentication Configuration

### JWT Settings (appsettings.json)
```json
{
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!@#$%^&*()",
    "Issuer": "WearableDeviceAPI",
    "Audience": "WearableDeviceClients",
    "ExpirationInMinutes": 60,
    "RefreshTokenExpirationInDays": 7
  }
}
```

### Key Configuration:
- **SecretKey:** 256-bit minimum symmetric key for HMAC-SHA256 signing
- **Issuer:** `WearableDeviceAPI` - identifies token issuer
- **Audience:** `WearableDeviceClients` - identifies token recipients
- **Access Token Lifetime:** 60 minutes (default)
- **Refresh Token Lifetime:** 7 days (default)

---

## 2. Authentication Schemes

### JWT Bearer Authentication
```csharp
options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
```

### Token Validation Parameters
- **ValidateIssuerSigningKey:** ✓ Enabled - Verifies signature with secret key
- **ValidateIssuer:** ✓ Enabled - Token must be from "WearableDeviceAPI"
- **ValidateAudience:** ✓ Enabled - Token must be for "WearableDeviceClients"
- **ValidateLifetime:** ✓ Enabled - Token must not be expired
- **ClockSkew:** 0 seconds - No tolerance for time differences

---

## 3. Authorization Policies

The API defines the following role-based authorization policies:

| Policy | Roles | Usage |
|--------|-------|-------|
| `PatientOnly` | Patient | Patient-specific endpoints |
| `DoctorOnly` | Doctor | Doctor-specific endpoints |
| `SupervisorOnly` | Supervisor | Supervisor-specific endpoints |
| `AdminOnly` | Admin | Administrative functions |
| `PatientOrDoctor` | Patient, Doctor, Admin | Shared endpoints |

---

## 4. Complete Registration & Approval Flow

### Step 1: User Registration
```
POST /api/auth/register
```

**Request:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword@123",
  "role": "Patient",
  "patientId": 1
}
```

**Processing:**
1. Validate email uniqueness
2. Validate role-specific requirements (role ID must be provided)
3. Hash password using PBKDF2
4. Create user with `IsActive = false` (pending approval)
5. Store in database

**Response:**
```json
{
  "success": true,
  "message": "Registration successful! Your account is pending approval.",
  "accessToken": null,
  "refreshToken": null,
  "user": { ... }
}
```

### Step 2: Admin Approves User
```
POST /api/admin/users/approve/{userId}
```

**Processing:**
1. Admin authenticates with valid JWT token
2. Find user with `IsActive = false`
3. Set `IsActive = true`
4. Record `ApprovedAt` timestamp
5. Record `ApprovedBy` (admin user ID)

**Response:**
```json
{
  "message": "User approved successfully",
  "user": {
    "id": 1,
    "isActive": true,
    ...
  }
}
```

---

## 5. Login & Token Generation Flow

### Step 1: User Login
```
POST /api/auth/login
```

**Request:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword@123"
}
```

**Processing:**
1. Find user by email
2. Verify password hash matches
3. Check `IsActive == true` (must be approved)
4. If all valid:
   - Generate access token
   - Generate refresh token
   - Store refresh token in database
   - Set refresh token expiry (current + 7 days)
   - Update last login timestamp

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "rB3pX9vM2nK7...",
  "expiresAt": "2025-04-19T13:15:00Z",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "Patient",
    "isActive": true,
    "patientId": 1
  }
}
```

### Step 2: Token Structure - Access Token

**Header:**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**
```json
{
  "nameid": "1",                          // User ID
  "unique_name": "john_doe",              // Username
  "email": "john@example.com",
  "role": "Patient",                      // User role
  "jti": "550e8400-e29b-41d4-a716...",   // Unique token ID
  "PatientId": "1",                       // Role-specific claim
  "DoctorId": null,
  "SupervisorId": null,
  "exp": 1713612600,                      // Expiration (Unix timestamp)
  "iss": "WearableDeviceAPI",             // Issuer
  "aud": "WearableDeviceClients"          // Audience
}
```

**Signature:**
```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secretKey
)
```

### Step 3: Refresh Token

**Characteristics:**
- 64 random bytes base64-encoded
- No expiration validation on token itself
- Expiration tracked in database
- One refresh token per user (replaces previous)
- Can be revoked by user

**Storage in Database:**
```sql
User.RefreshToken = "rB3pX9vM2nK7L8pQrS4tU5vW6..."
User.RefreshTokenExpiryTime = 2025-04-26T12:15:00Z
```

---

## 6. Refresh Token Flow

### Step 1: Request New Access Token
```
POST /api/auth/refresh
```

**Request:**
```json
{
  "refreshToken": "rB3pX9vM2nK7L8pQrS4tU5vW6..."
}
```

**Processing:**
1. Find user with matching refresh token
2. Verify refresh token hasn't expired
3. Verify user account is still active
4. Generate new access token
5. Generate new refresh token
6. Update database with new refresh token & expiry
7. Return both tokens

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "accessToken": "newAccessToken...",
  "refreshToken": "newRefreshToken...",
  "expiresAt": "2025-04-19T13:15:00Z"
}
```

**Error Cases:**
- Refresh token not found → 401 Unauthorized
- Refresh token expired → 401 Unauthorized
- User not active → 401 Unauthorized

---

## 7. Token Logout & Revocation

### Revoke Refresh Token (Logout)
```
POST /api/auth/revoke
Authorization: Bearer {accessToken}
```

**Request:**
```json
{
  "refreshToken": "rB3pX9vM2nK7L8pQrS4tU5vW6..."
}
```

**Processing:**
1. Find user with matching refresh token
2. Set `User.RefreshToken = null`
3. Set `User.RefreshTokenExpiryTime = null`
4. Save changes to database

**Response:**
```json
{
  "message": "Token revoked successfully. You have been logged out."
}
```

### Security Notes:
- Refresh token becomes invalid immediately
- Previous access token continues working until natural expiration
- Client should discard both tokens locally
- New login required to obtain fresh tokens

---

## 8. SignalR Authentication with JWT

### WebSocket Connection with JWT

**Client-Side JavaScript:**
```javascript
const accessToken = localStorage.getItem('accessToken');

const connection = new signalR.HubConnectionBuilder()
  .withUrl("http://localhost:5000/sensorHub", {
    accessTokenFactory: () => accessToken
  })
  .withAutomaticReconnect()
  .build();

connection.start();
```

**Query String Token Fallback:**
```javascript
.withUrl("http://localhost:5000/sensorHub?access_token=" + accessToken)
```

### Server-Side Configuration

**Token Extraction (Program.cs):**
```csharp
options.Events = new JwtBearerEvents
{
  OnMessageReceived = context =>
  {
    var accessToken = context.Request.Query["access_token"];
    var path = context.HttpContext.Request.Path;
    
    if (!string.IsNullOrEmpty(accessToken) && 
        path.StartsWithSegments("/sensorHub"))
    {
      context.Token = accessToken;
    }
    
    return Task.CompletedTask;
  }
};
```

### Hub Connection Authorization

**SensorReadingHub:**
```csharp
[Authorize]  // Requires valid JWT token
public class SensorReadingHub : Hub
{
  public async Task JoinPatientGroup(int patientId)
  {
    var userRole = Context.User?.FindFirst(
      System.Security.Claims.ClaimTypes.Role)?.Value;
    var userPatientId = Context.User?.FindFirst(
      "PatientId")?.Value;
    
    // Authorization logic...
  }
}
```

### Extracting Claims in Hub Methods

```csharp
var userId = Context.User?.FindFirst(
  System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

var userRole = Context.User?.FindFirst(
  System.Security.Claims.ClaimTypes.Role)?.Value;

var patientId = Context.User?.FindFirst(
  "PatientId")?.Value;
```

---

## 9. Password Security

### Password Hashing Algorithm
- **Algorithm:** PBKDF2
- **Hash Function:** SHA-256
- **Iterations:** Standard .NET implementation
- **Salt:** Randomly generated per user

### Password Verification
```csharp
private bool VerifyPassword(string enteredPassword, string hash)
{
  var hashOfInput = new PasswordHasher<User>()
    .VerifyHashedPassword(null, hash, enteredPassword);
  
  return hashOfInput == PasswordVerificationResult.Success;
}
```

### Password Requirements
- Minimum length: 6 characters (can be enforced with validation)
- Should include: uppercase, lowercase, numbers, special characters
- Never transmitted in plain text over HTTPS

---

## 10. Authorization Flow - Claim-Based Access Control

### Authorization Helper Methods

**Check Patient Access:**
```csharp
await AuthorizationHelper.CanAccessPatient(User, patientId, context)
```

**Allows:**
- Patient accessing own data
- Patient's assigned doctor
- Admin users

**Check Doctor Access:**
```csharp
await AuthorizationHelper.CanAccessDoctor(User, doctorId)
```

**Allows:**
- Doctor accessing own data
- Admin users

---

## 11. Security Best Practices

### Client-Side Token Management

**Store Tokens:**
```javascript
// Access Token: Use memory or sessionStorage
sessionStorage.setItem('accessToken', response.accessToken);

// Refresh Token: Use HttpOnly cookies (most secure)
// OR localStorage (less secure but necessary for JavaScript)
localStorage.setItem('refreshToken', response.refreshToken);
```

**Token Expiration Handling:**
```javascript
// Check token expiration before each request
function isTokenExpired(token) {
  const decoded = jwtDecode(token);
  return decoded.exp * 1000 < Date.now();
}

// Auto-refresh before expiration
if (isTokenExpired(accessToken)) {
  const newTokens = await refreshToken();
  sessionStorage.setItem('accessToken', newTokens.accessToken);
}
```

**Logout:**
```javascript
// 1. Call revoke endpoint
await fetch('/api/auth/revoke', {
  method: 'POST',
  body: JSON.stringify({ refreshToken }),
  headers: { 'Authorization': `Bearer ${accessToken}` }
});

// 2. Clear local storage
sessionStorage.removeItem('accessToken');
localStorage.removeItem('refreshToken');

// 3. Redirect to login
window.location.href = '/login';
```

### Server-Side Security

✓ **HTTPS-only:** Set `RequireHttpsMetadata = true` in production
✓ **Secure Secrets:** Use Azure Key Vault or environment variables
✓ **Token Validation:** All parameters validated before token generation
✓ **Rate Limiting:** Consider implementing request throttling
✓ **Audit Logging:** Track authentication events for compliance
✓ **CORS:** Properly configured to allow only trusted origins

---

## 12. Token Expiration Timeline

**Example Timeline:**

```
Time    Action                          Token Status
-----   ------                          ------------------
12:00   User logs in                    Access + Refresh issued
12:00   User makes API call             ✓ Both tokens valid
12:30   User makes API call             ✓ Both tokens valid
12:55   User makes API call             ⚠️ Access token expires at 13:00
        Client detects expiration       
        Client calls refresh endpoint
13:00   New tokens returned             ✓ New Access + Refresh valid
19:00   User tries to use old refresh   ✗ Refresh token invalid
        (7 days later)                    Must login again
```

---

## 13. Error Scenarios & Responses

### Invalid Credentials
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```
**HTTP:** 401 Unauthorized

### Expired Token
```json
{
  "message": "Invalid or expired refresh token"
}
```
**HTTP:** 401 Unauthorized

### Account Not Approved
```json
{
  "success": false,
  "message": "Your account is pending approval by an administrator"
}
```
**HTTP:** 401 Unauthorized

### Invalid JWT in Header
```json
{
  "message": "Invalid token"
}
```
**HTTP:** 401 Unauthorized

### Missing Authorization Header
```json
{
  "message": "Authorization header missing"
}
```
**HTTP:** 401 Unauthorized

### Insufficient Permissions
```json
{
  "message": "Access Denied"
}
```
**HTTP:** 403 Forbidden

---

## 14. Integration with Flutter/External Tools

### For Antigravity or Similar Tools

**Headers Required:**
```
GET /api/patient/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Token Refresh Flow:**
```
1. Attempt request with Access Token
2. If 401 response: Use Refresh Token to get new Access Token
3. Retry original request
4. If refresh fails: Redirect to login
```

**WebSocket/SignalR Connection:**
```
URL: ws://localhost:5000/sensorHub?access_token={accessToken}
Protocol: SignalR 3.1
Transport: WebSocket
```

---

## 15. Configuration for Production

**Change in appsettings.json:**
```json
{
  "JwtSettings": {
    "SecretKey": "USE_ENVIRONMENT_VARIABLE_OR_KEY_VAULT",
    "Issuer": "WearableDeviceAPI",
    "Audience": "YourProductionDomain",
    "ExpirationInMinutes": 30,
    "RefreshTokenExpirationInDays": 7
  }
}
```

**Change in Program.cs:**
```csharp
// Production settings
options.RequireHttpsMetadata = true;  // Enforce HTTPS
options.SaveToken = true;
```

**Environment Variables:**
```bash
export JWT_SECRET_KEY="your-256-bit-key-here"
export DB_CONNECTION_STRING="Server=prod-db;..."
```

---

## Summary Diagram

```
REGISTRATION FLOW:
User Register → IsActive=false → Admin Approval → IsActive=true

LOGIN FLOW:
Credentials → Validate → Generate AccessToken + RefreshToken → Return

REQUEST FLOW:
Client Request + AccessToken → Server Validates → Grant Access

TOKEN REFRESH FLOW:
AccessToken Expired → Send RefreshToken → Generate New AccessToken → Continue

LOGOUT FLOW:
Revoke RefreshToken → Clear Local Storage → Redirect to Login

SIGNALR FLOW:
WebSocket + JWT → Authorization → Join Group → Receive Real-time Data
```
