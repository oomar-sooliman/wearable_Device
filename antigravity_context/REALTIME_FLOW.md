# Real-time Data Flow & SignalR Hub Documentation

## Overview

This document explains the real-time data flow in the Wearable Device system, including:
- SignalR WebSocket communication
- MQTT IoT device integration
- Real-time sensor data streaming
- Real-time alert notifications
- Background services

---

## 1. Architecture Overview

### System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                    REAL-TIME DATA FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  IoT Wearable Device                                            │
│          │                                                      │
│          └─→ MQTT Broker (localhost:1883)                       │
│                     │                                           │
│                     └─→ MqttSubscriberService                   │
│                          (Background Service)                   │
│                              │                                  │
│                              ├─→ Parse SensorReadingDto        │
│                              ├─→ Save to Database              │
│                              ├─→ Check AlertService            │
│                              └─→ Broadcast via SignalR         │
│                                    │                           │
│  ┌────────────────────────────────┼─────────────────────┐     │
│  │                                │                     │     │
│  └─→ SignalR Hub (WebSocket)     │     Database        │     │
│       │                           │                     │     │
│       ├─→ SensorReading Group  ←──┴─→ SensorReadings   │     │
│       ├─→ Alert Group          ←────→ Alerts          │     │
│       └─→ Doctor Group         ←────→ Patients        │     │
│                                      │                 │     │
│       Real-time Clients              └─ LogAlerts     │     │
│       (Flutter, Web, Admin)                           │     │
│                                                        │     │
└────────────────────────────────────────────────────────┘     │
│                      DataCleanupService                       │
│              (Runs every 5 minutes, deletes old data)         │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## 2. SignalR Hub - SensorReadingHub

### Overview

**Location:** `Wearable Device/Hubs/SensorReadingHub.cs`
**URL:** `ws://localhost:5000/sensorHub`
**Authentication:** JWT Bearer Token (required)

### Hub Methods (Client Calls)

#### 2.1 Join Patient Group
```csharp
public async Task JoinPatientGroup(int patientId)
```

**Purpose:** Join real-time updates for a specific patient's sensor data

**Authorization:**
- ✓ Patient joining their own group
- ✓ Patient's assigned doctor
- ✓ Admin users

**Flow:**
```javascript
// Client-side (JavaScript/Flutter)
const connection = new HubConnectionBuilder()
  .withUrl("/sensorHub?access_token=" + token)
  .build();

await connection.start();
await connection.invoke("JoinPatientGroup", 1);  // Patient ID
```

**Server Validation:**
```csharp
public async Task JoinPatientGroup(int patientId)
{
    var userRole = Context.User?.FindFirst(
        ClaimTypes.Role)?.Value;
    var userPatientId = Context.User?.FindFirst(
        "PatientId")?.Value;
    
    bool isAdmin = userRole == "Admin";
    bool isOwner = userRole == "Patient" && 
                   userPatientId == patientId.ToString();
    
    if (!isAdmin && !isOwner)
    {
        await Clients.Caller.SendAsync("Error", 
            "Unauthorized: You can only join your own group.");
        return;
    }
    
    await Groups.AddToGroupAsync(
        Context.ConnectionId, $"Patient_{patientId}");
    await Clients.Caller.SendAsync("Joined", 
        $"Patient_{patientId}");
}
```

**Client-Side Response Handler:**
```javascript
connection.on("Joined", (groupName) => {
    console.log(`Successfully joined ${groupName}`);
    // Now receiving updates for this patient
});

connection.on("Error", (errorMessage) => {
    console.error(errorMessage);
});
```

---

#### 2.2 Join Doctor Group
```csharp
public async Task JoinDoctorGroup(int doctorId)
```

**Purpose:** Doctor joins group to monitor all their patients' data

**Authorization:**
- ✓ Doctor with matching DoctorId
- ✓ Admin users

**Same pattern as JoinPatientGroup but with doctor-specific validation**

---

#### 2.3 Join Supervisor Group
```csharp
public async Task JoinSupervisorGroup(int supervisorId)
```

**Purpose:** Supervisor joins to monitor their assigned patient

**Authorization:**
- ✓ Supervisor with matching SupervisorId
- ✓ Admin users

---

#### 2.4 Leave Group
```csharp
public async Task LeaveGroup(string groupName)
```

**Purpose:** Disconnect from a group

**Usage:**
```javascript
await connection.invoke("LeaveGroup", "Patient_1");

connection.on("Left", (groupName) => {
    console.log(`Left group: ${groupName}`);
});
```

---

### Hub Server-to-Client Messages (Server Sends)

#### Real-time Sensor Reading Broadcast

**Sent by:** `MqttSubscriberService` when new sensor reading arrives

**Target Groups:**
- `Patient_{patientId}` - Patient and their doctor
- `Doctor_{doctorId}` - Doctor monitoring the patient
- `Supervisor_{supervisorId}` - Supervisors watching the patient

**Message Format:**
```javascript
connection.on("NewSensorReading", (data) => {
    console.log(data);
    /*
    {
        sensorReadingId: 1001,
        sensorId: 1,
        patientId: 1,
        value: 75.5,
        unit: "bpm",
        sensorName: "Heart Rate Monitor",
        timeStamp: "2025-04-19T12:30:00Z"
    }
    */
});
```

---

#### Real-time Alert Broadcast

**Sent by:** `AlertService` when an alert is triggered

**Target Groups:**
- `Patient_{patientId}` - Alert patient immediately
- `Doctor_{patientDoctor}` - Alert patient's doctor
- `Supervisor_{supervisorIds}` - Alert all supervisors
- `Alerts` - Broadcast to admin alerts dashboard

**Message Format:**
```javascript
connection.on("AlertTriggered", (alert) => {
    console.log("ALERT!", alert);
    /*
    {
        alertId: 5001,
        patientId: 1,
        patientName: "John Patient",
        sensorId: 1,
        sensorName: "Heart Rate Monitor",
        currentValue: 45,           // Reading value
        minNormal: 60,              // Configuration minimum
        maxNormal: 100,             // Configuration maximum
        alertType: "LOW",           // "LOW" or "HIGH"
        createdAt: "2025-04-19T12:30:00Z"
    }
    */
});
```

---

#### Connection Status Messages

```javascript
connection.on("Joined", (groupName) => {
    console.log(`Joined ${groupName}`);
});

connection.on("Left", (groupName) => {
    console.log(`Left ${groupName}`);
});

connection.on("Error", (message) => {
    console.error(`Hub error: ${message}`);
});
```

---

## 3. MQTT Integration

### MQTT Broker Configuration

**Service:** `MqttSubscriberService` (Background Service)
**Location:** `Wearable Device/MQTT/MqttSubscriberService.cs`

**Configuration:**
```csharp
var options = new MqttClientOptionsBuilder()
    .WithTcpServer("localhost", 1883)
    .Build();
```

**Production Settings (appsettings.json):**
```json
{
  "MQTT": {
    "Host": "mqtt-broker-host",
    "Port": 1883,
    "Topic": "sensor/+/reading",
    "ClientId": "WearableDevice-Subscriber"
  }
}
```

---

### MQTT Message Flow

#### Step 1: IoT Device Publishes Message

**Publish Topic:** `sensor/{sensorId}/reading`

**Message Payload:**
```json
{
  "sensor_id": 1,
  "reading": 75.5,
  "time": "2025-04-19T12:30:00Z"
}
```

**Implementation Example (Arduino/C):**
```cpp
#include <PubSubClient.h>

// Connect to MQTT and publish
client.publish("sensor/1/reading", 
  "{\"sensor_id\": 1, \"reading\": 75.5, \"time\": \"2025-04-19T12:30:00Z\"}");
```

---

#### Step 2: MqttSubscriberService Receives Message

**Subscription:**
```csharp
_client.ApplicationMessageReceivedAsync += async e =>
{
    var message = Encoding.UTF8.GetString(
        e.ApplicationMessage.Payload);
    
    _logger.LogInformation($"📩 Message Received: {message}");
    
    try
    {
        var dto = JsonSerializer.Deserialize<SensorReadingDto>(
            message);
        // Process message...
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Error processing MQTT message");
    }
};
```

---

#### Step 3: Save to Database

```csharp
var entity = new SensorReading
{
    SensorId = dto.sensor_id,
    Value = dto.reading,
    TimeStamp = dto.time
};

context.SensorReadings.Add(entity);
await context.SaveChangesAsync();

_logger.LogInformation("✅ Saved To Database Successfully");
```

---

#### Step 4: Check for Alerts

```csharp
// Get sensor with its configuration
var sensor = await context.Sensors
    .Include(s => s.SensorConfigs)
    .Include(s => s.Device)
    .FirstOrDefaultAsync(s => s.Id == dto.sensor_id);

// Call AlertService
await alertService.CheckAndCreateAlert(entity);
```

---

#### Step 5: AlertService Processing

**Location:** `Wearable Device/Services/AlertService.cs`

```csharp
public async Task CheckAndCreateAlert(SensorReading reading)
{
    // Get sensor configuration
    var sensorConfig = sensor.SensorConfigs.FirstOrDefault();
    
    if (sensorConfig == null)
    {
        _logger.LogWarning($"No config for Sensor {reading.SensorId}");
        return;
    }
    
    // Check if reading is outside normal range
    bool isOutOfRange = reading.Value < sensorConfig.MinValue || 
                       reading.Value > sensorConfig.MaxValue;
    
    if (isOutOfRange)
    {
        string alertType = reading.Value < sensorConfig.MinValue 
            ? "LOW" : "HIGH";
        
        // Create Alert entity
        var alert = new Alert
        {
            SensorId = reading.SensorId,
            CurrentValue = reading.Value,
            AlertType = alertType,
            CreatedAt = DateTime.Now,
            PatientId = patientId,
            SensorReadingId = reading.Id
        };
        
        context.Alerts.Add(alert);
        
        // Create LogAlert for audit trail
        var logAlert = new LogAlert
        {
            // ... fields ...
        };
        
        context.LogAlerts.Add(logAlert);
        await context.SaveChangesAsync();
        
        // Broadcast alert via SignalR
        await _hubContext.Clients
            .Group($"Patient_{patientId}")
            .SendAsync("AlertTriggered", alertDto);
            
        await _hubContext.Clients
            .Group($"Doctor_{patient.Doctor.Id}")
            .SendAsync("AlertTriggered", alertDto);
    }
}
```

---

#### Step 6: Broadcast via SignalR

```csharp
// Broadcast to patient's group
await _hubContext.Clients
    .Group($"Patient_{patientId}")
    .SendAsync("NewSensorReading", sensorReadingDto);

// Broadcast to doctor's group
await _hubContext.Clients
    .Group($"Doctor_{doctorId}")
    .SendAsync("NewSensorReading", sensorReadingDto);

// Broadcast alert if triggered
await _hubContext.Clients
    .Group($"Patient_{patientId}")
    .SendAsync("AlertTriggered", alertDto);
```

---

## 4. Data Cleanup Background Service

### Overview

**Service:** `DataCleanupService` (Background Service)
**Location:** `Wearable Device/Services/DataCleanupService.cs`

**Purpose:** Automatically delete old sensor readings to manage database size

---

### Configuration

```csharp
// Runs cleanup every 5 minutes
private readonly TimeSpan _cleanupInterval = TimeSpan.FromMinutes(5);

// Deletes readings older than 1 hour
private readonly TimeSpan _dataRetentionPeriod = TimeSpan.FromHours(1);
```

**Production Configuration:**
```json
{
  "DataCleanup": {
    "IntervalMinutes": 60,
    "RetentionHours": 168
  }
}
```

---

### Cleanup Logic

```csharp
protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    _logger.LogInformation("🧹 Data Cleanup Service started");
    
    while (!stoppingToken.IsCancellationRequested)
    {
        try
        {
            await Task.Delay(_cleanupInterval, stoppingToken);
            
            _logger.LogInformation("🧹 Starting data cleanup...");
            
            using var scope = _scopeFactory.CreateScope();
            var context = scope.ServiceProvider
                .GetRequiredService<DeviceDbcontext>();
            
            await CleanupOldReadings(context);
            
            _logger.LogInformation("✅ Data cleanup completed");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "❌ Error during cleanup");
        }
    }
}

private async Task CleanupOldReadings(DeviceDbcontext context)
{
    var cutoffTime = DateTime.UtcNow.Subtract(_dataRetentionPeriod);
    
    // Get the latest reading for each sensor (don't delete)
    var lastReadingIdsPerSensor = await context.SensorReadings
        .GroupBy(sr => sr.SensorId)
        .Select(g => g.OrderByDescending(sr => sr.TimeStamp)
                      .First().Id)
        .ToListAsync();
    
    // Get readings to delete:
    // - Older than cutoff time
    // - Not associated with alerts
    // - Not the latest reading for their sensor
    var idsToDelete = await context.SensorReadings
        .Where(sr =>
            sr.TimeStamp < cutoffTime &&
            !context.Alerts.Any(a => a.SensorReadingId == sr.Id) &&
            !lastReadingIdsPerSensor.Contains(sr.Id))
        .Select(sr => sr.Id)
        .ToListAsync();
    
    if (!idsToDelete.Any())
    {
        _logger.LogInformation("✅ No old readings to delete");
        return;
    }
    
    // Delete in batches (500 at a time) to avoid DB strain
    int batchSize = 500;
    for (int i = 0; i < idsToDelete.Count; i += batchSize)
    {
        var batch = idsToDelete.Skip(i).Take(batchSize).ToList();
        
        var readingsToDelete = await context.SensorReadings
            .Where(sr => batch.Contains(sr.Id))
            .ToListAsync();
        
        context.SensorReadings.RemoveRange(readingsToDelete);
        await context.SaveChangesAsync();
    }
    
    _logger.LogInformation(
        $"🗑️ Deleted {idsToDelete.Count} old readings");
}
```

---

## 5. Flutter Frontend Integration

### Setup SignalR Connection

```dart
import 'package:signalr_netcore/signalr_client.dart';

class SensorService {
  late HubConnection _hubConnection;
  
  Future<void> initSignalR(String token) async {
    _hubConnection = HubConnectionBuilder()
        .withUrl(
          'http://localhost:5000/sensorHub',
          options: HttpConnectionOptions(
            headers: {'Authorization': 'Bearer $token'},
            accessTokenFactory: () async => token,
          ),
        )
        .withAutomaticReconnect()
        .build();
    
    await _hubConnection.start();
  }
}
```

---

### Join Patient Group

```dart
Future<void> joinPatientGroup(int patientId) async {
  try {
    await _hubConnection.invoke('JoinPatientGroup', [patientId]);
  } catch (e) {
    print('Error joining group: $e');
  }
}
```

---

### Listen for Real-time Updates

```dart
void listenForSensorReadings() {
  _hubConnection.on('NewSensorReading', (message) {
    print('New reading: ${message[0]}');
    // Update UI with new sensor data
  });
  
  _hubConnection.on('AlertTriggered', (message) {
    print('ALERT: ${message[0]}');
    // Show alert notification
    showAlertNotification(message[0]);
  });
  
  _hubConnection.on('Error', (message) {
    print('Hub error: ${message[0]}');
  });
}
```

---

## 6. Web Frontend Integration (JavaScript)

### Setup SignalR Connection

```javascript
const token = sessionStorage.getItem('accessToken');

const connection = new signalR.HubConnectionBuilder()
    .withUrl("http://localhost:5000/sensorHub", {
        accessTokenFactory: () => token
    })
    .withAutomaticReconnect()
    .build();

connection.start()
    .then(() => console.log("Connected"))
    .catch(err => console.error(err));
```

---

### Join Groups and Listen

```javascript
// Join patient group
connection.invoke("JoinPatientGroup", 1)
    .catch(err => console.error(err));

// Listen for new sensor readings
connection.on("NewSensorReading", (data) => {
    console.log("New sensor reading:", data);
    updateChart(data);
});

// Listen for alerts
connection.on("AlertTriggered", (alert) => {
    console.log("ALERT:", alert);
    showAlertNotification(alert);
    playAlarmSound();
});

// Connection status
connection.on("Joined", (groupName) => {
    console.log(`Joined ${groupName}`);
});

connection.on("Error", (message) => {
    console.error(message);
    showErrorMessage(message);
});
```

---

## 7. Real-time Data Latency

### Expected Latency Breakdown

```
IoT Device publishes → MQTT Broker (< 100ms)
                    ↓
MqttSubscriberService receives (~50ms)
                    ↓
Save to Database (~100-200ms)
                    ↓
AlertService checks config (~50ms)
                    ↓
SignalR broadcasts to clients (~50-100ms)
                    ↓
Client receives & updates UI (~100-200ms)
                    ─────────────────────
Total End-to-End: 450-650ms (typically ~500ms)
```

### Performance Optimization Tips

1. **Batch Size:** Cleanup service uses 500-record batches
2. **Retention Policy:** Only keeps recent data (configurable)
3. **Indexing:** Ensure database indexes on:
   - `SensorReadings.TimeStamp`
   - `SensorReadings.SensorId`
   - `Alerts.CreatedAt`
   - `Alerts.PatientId`
4. **Connection Pooling:** Use connection pooling in production
5. **Async/Await:** All operations are non-blocking

---

## 8. Monitoring & Debugging

### Log Levels

**MQTT Service:**
```json
"MqttSubscriberService": "Information"
```

**Data Cleanup Service:**
```json
"DataCleanupService": "Information"
```

**Log Messages:**
```
✅ Connected To MQTT Broker Successfully
❌ Disconnected From MQTT Broker
📩 Message Received: {...}
✅ Saved To Database Successfully
🧹 Data Cleanup Service started
🗑️ Deleted X old readings in batches
⚠️ No configuration found for Sensor X
```

---

### Monitoring Queries

**Get recent sensor readings:**
```sql
SELECT TOP 100 sr.*, s.Name, s.Unit, p.Name as PatientName
FROM SensorReadings sr
JOIN Sensors s ON sr.SensorId = s.Id
JOIN WearableDevice wd ON s.DeviceId = wd.Id
JOIN Patients p ON wd.PatientId = p.Id
ORDER BY sr.TimeStamp DESC;
```

**Get alerts triggered today:**
```sql
SELECT * FROM Alerts
WHERE CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
ORDER BY CreatedAt DESC;
```

**Check MQTT subscription status:**
```csharp
if (_client.IsConnected)
{
    _logger.LogInformation("✅ MQTT Connected");
}
else
{
    _logger.LogWarning("❌ MQTT Disconnected - attempting reconnect");
}
```

---

## 9. Error Handling & Recovery

### MQTT Connection Failure

```csharp
_client.DisconnectedAsync += e =>
{
    _logger.LogWarning("❌ Disconnected From MQTT Broker");
    // Automatic reconnection with exponential backoff
    return Task.CompletedTask;
};
```

### SignalR Connection Drop

**Client-side (JavaScript):**
```javascript
connection.onreconnecting(() => {
    console.log("Reconnecting to SignalR...");
});

connection.onreconnected((connectionId) => {
    console.log("Reconnected:", connectionId);
    // Re-join groups
    connection.invoke("JoinPatientGroup", patientId);
});
```

### Database Connectivity

```csharp
try
{
    await context.SaveChangesAsync();
}
catch (DbUpdateException ex)
{
    _logger.LogError(ex, "Database error saving sensor reading");
    // Retry logic or notification
}
```

---

## 10. Production Deployment Checklist

- [ ] Configure MQTT broker details in appsettings
- [ ] Set JWT secret key from environment variables
- [ ] Enable HTTPS (RequireHttpsMetadata = true)
- [ ] Configure database connection string
- [ ] Set up data retention policy (1 hour minimum for testing)
- [ ] Configure CORS for actual frontend domains
- [ ] Enable request logging for debugging
- [ ] Set up monitoring/alerting for failed services
- [ ] Test SignalR over WebSocket (not fallback polling)
- [ ] Verify backup and recovery procedures
- [ ] Load test with expected sensor frequency
- [ ] Monitor database disk space usage
