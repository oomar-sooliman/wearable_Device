using Device.Core.Models;
using Device.Repository.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;
using Wearable_Device.DTOs;
using Wearable_Device.Helpers;

namespace Wearable_Device.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly DeviceDbcontext _context;

        public AdminController(DeviceDbcontext context)
        {
            _context = context;
        }

        #region User Management

 
        /// Get all users pending approval
 
        [HttpGet("users/pending")]
        public async Task<IActionResult> GetPendingUsers()
        {
            var pendingUsers = await _context.Users
                .Where(u => !u.IsActive)
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.Role,
                    u.CreatedAt,
                    u.PatientId,
                    u.DoctorId,
                    u.SupervisorId,
                    PatientName = u.PatientId.HasValue ? u.Patient.Name : null,
                    DoctorName = u.DoctorId.HasValue ? u.Doctor.Name : null,
                    SupervisorName = u.SupervisorId.HasValue ? u.Supervisor.Name : null
                })
                .ToListAsync();

            return Ok(new
            {
                count = pendingUsers.Count,
                users = pendingUsers
            });
        }

 
        /// Get all users with optional role filter
 
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers([FromQuery] string role = null)
        {
            var query = _context.Users.AsQueryable();

            if (!string.IsNullOrEmpty(role))
                query = query.Where(u => u.Role == role);

            var users = await query
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.Role,
                    u.IsActive,
                    u.CreatedAt,
                    u.LastLogin,
                    u.ApprovedAt,
                    u.PatientId,
                    u.DoctorId,
                    u.SupervisorId,
                    PatientName = u.PatientId.HasValue ? u.Patient.Name : null,
                    DoctorName = u.DoctorId.HasValue ? u.Doctor.Name : null,
                    SupervisorName = u.SupervisorId.HasValue ? u.Supervisor.Name : null
                })
                .ToListAsync();

            return Ok(new
            {
                count = users.Count,
                activeCount = users.Count(u => u.IsActive),
                inactiveCount = users.Count(u => !u.IsActive),
                users = users
            });
        }

 
        /// Approve a pending user account
 
        [HttpPost("users/approve/{id}")]
        public async Task<IActionResult> ApproveUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            if (user.IsActive)
                return BadRequest(new { message = "User is already active" });

            user.IsActive = true;
            user.ApprovedAt = DateTime.UtcNow;
            user.ApprovedBy = AuthorizationHelper.GetCurrentUserId(User);
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = User.Identity.Name;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "User approved successfully",
                user = new
                {
                    user.Id,
                    user.Username,
                    user.Email,
                    user.Role,
                    user.IsActive
                }
            });
        }

 
        /// Reject and delete a pending user
 
        [HttpDelete("users/reject/{id}")]
        public async Task<IActionResult> RejectUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            if (user.IsActive)
                return BadRequest(new { message = "Cannot reject an active user. Use deactivate instead." });

            var username = user.Username;
            var email = user.Email;

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = $"User '{username}' ({email}) rejected and deleted successfully" });
        }

 
        /// Create a new user (auto-approved)
 
        [HttpPost("users")]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserDto request)
        {
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
                return BadRequest(new { message = "Email already exists" });

            if (!AuthorizationHelper.ValidateRoleRequirements(request.Role, request.PatientId, request.DoctorId, request.SupervisorId))
                return BadRequest(new { message = $"Invalid role configuration. {request.Role} role requires the corresponding ID." });

            var user = new User
            {
                Username = request.Username,
                Email = request.Email,
                PasswordHash = PasswordHelper.Hash(request.Password),
                Role = request.Role,
                IsActive = true,
                ApprovedAt = DateTime.UtcNow,
                ApprovedBy = AuthorizationHelper.GetCurrentUserId(User),
                PatientId = request.PatientId,
                DoctorId = request.DoctorId,
                SupervisorId = request.SupervisorId,
                CreatedBy = User.Identity.Name,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "User created successfully",
                userId = user.Id,
                user = new
                {
                    user.Id,
                    user.Username,
                    user.Email,
                    user.Role,
                    user.IsActive
                }
            });
        }

 
        /// Update user role
 
        [HttpPut("users/{id}/role")]
        public async Task<IActionResult> UpdateUserRole(int id, [FromBody] string Role)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            if (user.Role == "Admin" && Role != "Admin")
            {
                var adminCount = await _context.Users.CountAsync(u => u.Role == "Admin" && u.IsActive);
                if (adminCount <= 1)
                    return BadRequest(new { message = "Cannot change role of the last admin user" });
            }

            user.Role = Role;
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = User.Identity.Name;

            await _context.SaveChangesAsync();

            return Ok(new { message = "User role updated successfully", newRole = user.Role });
        }

 
        /// Delete a user
 
        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            if (user.Role == "Admin")
            {
                var adminCount = await _context.Users.CountAsync(u => u.Role == "Admin" && u.IsActive);
                if (adminCount <= 1)
                    return BadRequest(new { message = "Cannot delete the last admin user" });
            }

            var username = user.Username;

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = $"User '{username}' deleted successfully" });
        }

 
        /// Deactivate a user account
 
        [HttpPut("users/{id}/deactivate")]
        public async Task<IActionResult> DeactivateUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            if (!user.IsActive)
                return BadRequest(new { message = "User is already inactive" });

            if (user.Role == "Admin")
            {
                var adminCount = await _context.Users.CountAsync(u => u.Role == "Admin" && u.IsActive);
                if (adminCount <= 1)
                    return BadRequest(new { message = "Cannot deactivate the last admin user" });
            }

            user.IsActive = false;
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = User.Identity.Name;

            await _context.SaveChangesAsync();

            return Ok(new { message = "User deactivated successfully" });
        }

 
        /// Activate a user account
 
        [HttpPut("users/{id}/activate")]
        public async Task<IActionResult> ActivateUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            if (user.IsActive)
                return BadRequest(new { message = "User is already active" });

            user.IsActive = true;
            user.ApprovedAt = DateTime.UtcNow;
            user.ApprovedBy = AuthorizationHelper.GetCurrentUserId(User);
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = User.Identity.Name;

            await _context.SaveChangesAsync();

            return Ok(new { message = "User activated successfully" });
        }

        #endregion

        #region Sensor Management

 
        /// Get all sensors in the system
 
        [HttpGet("sensors")]
        public async Task<IActionResult> GetAllSensors()
        {
            var sensors = await _context.Sensors
                .Include(s => s.Device)
                    .ThenInclude(d => d.Patient)
                .Include(s => s.SensorConfigs)
                .OrderBy(s => s.DeviceId)
                    .ThenBy(s => s.Name)
                .Select(s => new
                {
                    s.Id,
                    s.Name,
                    s.Unit,
                    s.DeviceId,
                    DeviceSerial = s.Device.DeviceSerial,
                    PatientId = s.Device.PatientId,
                    PatientName = s.Device.Patient.Name,
                    Configuration = s.SensorConfigs.Select(sc => new
                    {
                        sc.MinValue,
                        sc.MaxValue
                    }).FirstOrDefault(),
                    LastReading = _context.SensorReadings
                        .Where(sr => sr.SensorId == s.Id)
                        .OrderByDescending(sr => sr.TimeStamp)
                        .Select(sr => new
                        {
                            sr.Value,
                            sr.TimeStamp
                        })
                        .FirstOrDefault()
                })
                .ToListAsync();

            return Ok(new
            {
                count = sensors.Count,
                sensors = sensors
            });
        }

 
        /// Create a new sensor.
        /// ConfigurationProfile يتحدد تلقائياً على أساس عمر المريض:
        /// عمر أقل من 60 → Standard Adult Profile (Id=1)
        /// عمر 60 فأكثر → Elderly Profile (Id=2)
 
        [HttpPost("sensors")]
        public async Task<IActionResult> CreateSensor([FromBody] SensorDto request)
        {
            // تحقق إن الـ Device موجود
            var device = await _context.WearableDevice
                .Include(d => d.Patient)
                .FirstOrDefaultAsync(d => d.Id == request.DeviceId);

            if (device == null)
                return NotFound(new { message = "Device not found" });

            if (device.Patient == null)
                return NotFound(new { message = "No patient linked to this device" });

            var sensor = new Sensor
            {
                Name = request.Name,
                Unit = request.Unit,
                DeviceId = request.DeviceId
            };

            _context.Sensors.Add(sensor);
            await _context.SaveChangesAsync();

            // إضافة الـ SensorConfig لو في Min/Max Values
            if (request.MinValue.HasValue && request.MaxValue.HasValue)
            {
                // اختيار الـ Profile بناءً على عمر المريض
                // عمر < 60  → Standard Adult Profile  (Id = 1)
                // عمر >= 60 → Elderly Profile          (Id = 2)
                int profileId = device.Patient.Age >= 60 ? 2 : 1;

                // تحقق إن الـ Profile موجود في الـ DB فعلاً
                var profileExists = await _context.Set<ConfigurationProfile>()
                    .AnyAsync(cp => cp.Id == profileId);

                if (!profileExists)
                    return BadRequest(new { message = $"ConfigurationProfile with Id={profileId} not found. Please seed the database first." });

                var config = new SensorConfig
                {
                    SensorId = sensor.Id,
                    MinValue = request.MinValue.Value,
                    MaxValue = request.MaxValue.Value,
                    ConfigurationProfileId = profileId
                };

                _context.SensorConfigs.Add(config);
                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                message = "Sensor created successfully",
                sensorId = sensor.Id,
                patientAge = device.Patient.Age,
                profileAssigned = request.MinValue.HasValue
                    ? (device.Patient.Age >= 60 ? "Elderly Profile" : "Standard Adult Profile")
                    : "No config provided",
                sensor = new
                {
                    sensor.Id,
                    sensor.Name,
                    sensor.Unit,
                    sensor.DeviceId
                }
            });
        }

 
        /// Update sensor details
 
        [HttpPut("sensors/{id}")]
        public async Task<IActionResult> UpdateSensor(int id, [FromBody] SensorDto request)
        {
            var sensor = await _context.Sensors
                .Include(s => s.SensorConfigs)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (sensor == null)
                return NotFound(new { message = "Sensor not found" });

            sensor.Name = request.Name;
            sensor.Unit = request.Unit;

            if (request.MinValue.HasValue && request.MaxValue.HasValue)
            {
                var config = sensor.SensorConfigs.FirstOrDefault();
                if (config != null)
                {
                    config.MinValue = request.MinValue.Value;
                    config.MaxValue = request.MaxValue.Value;
                }
                else
                {
                    // لو مفيش Config خالص نجيب عمر المريض عشان نحدد الـ Profile
                    var device = await _context.WearableDevice
                        .Include(d => d.Patient)
                        .FirstOrDefaultAsync(d => d.Id == sensor.DeviceId);

                    int profileId = (device?.Patient?.Age ?? 0) >= 60 ? 2 : 1;

                    var newConfig = new SensorConfig
                    {
                        SensorId = sensor.Id,
                        MinValue = request.MinValue.Value,
                        MaxValue = request.MaxValue.Value,
                        ConfigurationProfileId = profileId
                    };
                    _context.SensorConfigs.Add(newConfig);
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Sensor updated successfully" });
        }

 
        /// Delete a sensor
 
        [HttpDelete("sensors/{id}")]
        public async Task<IActionResult> DeleteSensor(int id)
        {
            var sensor = await _context.Sensors.FindAsync(id);

            if (sensor == null)
                return NotFound(new { message = "Sensor not found" });

            var sensorName = sensor.Name;

            _context.Sensors.Remove(sensor);
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Sensor '{sensorName}' deleted successfully" });
        }

        #endregion

        #region System Statistics

 
        /// Get comprehensive system statistics
 
        [HttpGet("stats")]
        public async Task<IActionResult> GetSystemStats()
        {
            var stats = new
            {
                Users = new
                {
                    Total = await _context.Users.CountAsync(),
                    Active = await _context.Users.CountAsync(u => u.IsActive),
                    Pending = await _context.Users.CountAsync(u => !u.IsActive),
                    ByRole = new
                    {
                        Admins = await _context.Users.CountAsync(u => u.Role == "Admin"),
                        Doctors = await _context.Users.CountAsync(u => u.Role == "Doctor"),
                        Patients = await _context.Users.CountAsync(u => u.Role == "Patient"),
                        Supervisors = await _context.Users.CountAsync(u => u.Role == "Supervisor")
                    }
                },
                Medical = new
                {
                    TotalPatients = await _context.Patients.CountAsync(),
                    TotalDoctors = await _context.Doctor.CountAsync(),
                    TotalSupervisors = await _context.Supervisor.CountAsync()
                },
                Devices = new
                {
                    TotalDevices = await _context.WearableDevice.CountAsync(),
                    TotalSensors = await _context.Sensors.CountAsync(),
                    ActiveDevices = await _context.WearableDevice
                        .CountAsync(d => _context.SensorReadings
                            .Any(sr => sr.Sensor.DeviceId == d.Id && sr.TimeStamp >= DateTime.UtcNow.AddHours(-24)))
                },
                Readings = new
                {
                    TotalReadings = await _context.SensorReadings.CountAsync(),
                    Today = await _context.SensorReadings
                        .CountAsync(sr => sr.TimeStamp.Date == DateTime.Today),
                    ThisWeek = await _context.SensorReadings
                        .CountAsync(sr => sr.TimeStamp >= DateTime.Today.AddDays(-7)),
                    LastHour = await _context.SensorReadings
                        .CountAsync(sr => sr.TimeStamp >= DateTime.UtcNow.AddHours(-1))
                },
                Alerts = new
                {
                    TotalAlerts = await _context.Alerts.CountAsync(),
                    Today = await _context.Alerts
                        .CountAsync(a => a.CreatedAt.Date == DateTime.Today),
                    ThisWeek = await _context.Alerts
                        .CountAsync(a => a.CreatedAt >= DateTime.Today.AddDays(-7)),
                    HighAlerts = await _context.Alerts
                        .CountAsync(a => a.AlertType == "HIGH" && a.CreatedAt.Date == DateTime.Today),
                    LowAlerts = await _context.Alerts
                        .CountAsync(a => a.AlertType == "LOW" && a.CreatedAt.Date == DateTime.Today)
                }
            };

            return Ok(stats);
        }

 
        /// Get recent system activity
 
        [HttpGet("activity")]
        public async Task<IActionResult> GetRecentActivity([FromQuery] int limit = 50)
        {
            var recentLogins = await _context.Users
                .Where(u => u.LastLogin != null)
                .OrderByDescending(u => u.LastLogin)
                .Take(limit)
                .Select(u => new
                {
                    Type = "Login",
                    u.Username,
                    u.Role,
                    Timestamp = u.LastLogin,
                    Details = $"{u.Username} ({u.Role}) logged in"
                })
                .ToListAsync();

            var recentAlerts = await _context.Alerts
                .Include(a => a.patient)
                .Include(a => a.Sensor)   // ✅ تم التصحيح: كان .Include(a => a.SensorId) وده خطأ compile
                .OrderByDescending(a => a.CreatedAt)
                .Take(limit)
                .Select(a => new
                {
                    Type = "Alert",
                    Username = a.patient.Name,
                    Role = "Patient",
                    Timestamp = (DateTime?)a.CreatedAt,
                    Details = $"{a.Sensor.Name}: {a.CurrentValue} ({a.AlertType})"
                })
                .ToListAsync();

            var recentUsers = await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .Take(limit)
                .Select(u => new
                {
                    Type = "UserCreated",
                    u.Username,
                    u.Role,
                    Timestamp = (DateTime?)u.CreatedAt,
                    Details = $"New {u.Role} user registered: {u.Username}"
                })
                .ToListAsync();

            var allActivity = recentLogins
                .Concat(recentAlerts)
                .Concat(recentUsers)
                .OrderByDescending(a => a.Timestamp)
                .Take(limit)
                .ToList();

            return Ok(new
            {
                count = allActivity.Count,
                activity = allActivity
            });
        }

 
        /// Get critical alerts requiring attention
 
        [HttpGet("critical-alerts")]
        public async Task<IActionResult> GetCriticalAlerts([FromQuery] int hours = 24)
        {
            var cutoffTime = DateTime.UtcNow.AddHours(-hours);

            // ✅ تم التصحيح: إزالة .Include(a => a.SensorId) اللي كانت بتعمل compile error
            // لأن SensorId هو int مش navigation property
            // الصح هو .Include(a => a.Sensor)
            var criticalAlerts = await _context.Alerts
                .Include(a => a.patient)
                .Include(a => a.Sensor)
                .Where(a => a.CreatedAt >= cutoffTime)
                .GroupBy(a => a.PatientId)
                .Select(g => new
                {
                    PatientId = g.Key,
                    PatientName = g.First().patient.Name,
                    AlertCount = g.Count(),
                    LatestAlertTime = g.Max(a => a.CreatedAt),
                    HighAlertsCount = g.Count(a => a.AlertType == "HIGH"),
                    LowAlertsCount = g.Count(a => a.AlertType == "LOW"),
                    AlertTypes = g.GroupBy(a => a.AlertType)
                        .Select(t => new { Type = t.Key, Count = t.Count() })
                        .ToList()
                })
                .OrderByDescending(x => x.AlertCount)
                .ToListAsync();

            return Ok(new
            {
                timeRange = $"Last {hours} hours",
                patientsWithAlerts = criticalAlerts.Count,
                totalAlerts = criticalAlerts.Sum(x => x.AlertCount),
                patients = criticalAlerts
            });
        }

        #endregion

        
    }
}