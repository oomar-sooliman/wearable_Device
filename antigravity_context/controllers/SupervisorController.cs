using AutoMapper;
using Device.Core.Models;
using Device.Repository.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Talabat.Core.Repositories_and_Contracts;
using Wearable_Device.Helpers;

namespace Wearable_Device.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Supervisor,Admin")]
    public class SupervisorController : ControllerBase
    {
        private readonly IGenericRepository<Supervisor> _supervisorRepo;
        private readonly DeviceDbcontext _context;
        private readonly IMapper _mapper;

        public SupervisorController(
            IGenericRepository<Supervisor> supervisorRepo,
            DeviceDbcontext context,
            IMapper mapper)
        {
            _supervisorRepo = supervisorRepo;
            _context = context;
            _mapper = mapper;
        }

 
        /// Get supervisor information
 
        [HttpGet("{id}")]
        public async Task<IActionResult> GetSupervisor(int id)
        {
            if (!await AuthorizationHelper.CanAccessSupervisor(User, id))
                return Forbid();

            var supervisor = await _context.Supervisor
                .Include(s => s.Patient)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (supervisor == null)
                return NotFound(new { message = "Supervisor not found" });

            var supervisorDto = new
            {
                supervisor.Id,
                supervisor.Name,
                supervisor.Phone,
                supervisor.Role,
                Patient = supervisor.Patient != null ? new
                {
                    supervisor.Patient.Id,
                    supervisor.Patient.Name,
                    supervisor.Patient.Age,
                    supervisor.Patient.Gender,
                    Status = _context.SensorReadings
                        .Any(sr => sr.Sensor.Device.PatientId == supervisor.Patient.Id && sr.TimeStamp >= DateTime.UtcNow.AddHours(-1))
                        ? "Active" : "Inactive"
                } : null
            };

            return Ok(supervisorDto);
        }

 
        /// Get supervised patient information
 
        [HttpGet("{id}/patient")]
        public async Task<IActionResult> GetSupervisedPatient(int id)
        {
            if (!await AuthorizationHelper.CanAccessSupervisor(User, id))
                return Forbid();

            var supervisor = await _context.Supervisor
                .Include(s => s.Patient)
                    .ThenInclude(p => p.Doctor)
                .Include(s => s.Patient)
                    .ThenInclude(p => p.Device)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (supervisor == null)
                return NotFound(new { message = "Supervisor not found" });

            if (supervisor.Patient == null)
                return NotFound(new { message = "No patient assigned to this supervisor" });

            var patient = supervisor.Patient;

            var patientDto = new
            {
                patient.Id,
                patient.Name,
                patient.Age,
                patient.Gender,
                patient.Phone,
                patient.Address,
                Doctor = new
                {
                    patient.Doctor.Id,
                    patient.Doctor.Name,
                    patient.Doctor.Phone,
                    patient.Doctor.Specialization
                },
                Device = patient.Device != null ? new
                {
                    patient.Device.Id,
                    patient.Device.DeviceSerial
                } : null,
                LatestReading = await _context.SensorReadings
                    .Where(sr => sr.Sensor.Device.PatientId == patient.Id)
                    .OrderByDescending(sr => sr.TimeStamp)
                    .Select(sr => new
                    {
                        SensorName = sr.Sensor.Name,
                        sr.Value,
                        sr.TimeStamp
                    })
                    .FirstOrDefaultAsync(),
                AlertCountToday = await _context.Alerts
                    .CountAsync(a => a.PatientId == patient.Id && a.CreatedAt.Date == DateTime.Today),
                TotalAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == patient.Id),
                Status = await _context.SensorReadings
                    .AnyAsync(sr => sr.Sensor.Device.PatientId == patient.Id && sr.TimeStamp >= DateTime.UtcNow.AddHours(-1))
                    ? "Active" : "Inactive"
            };

            return Ok(patientDto);
        }

 
        /// Get supervised patient's sensor readings
 
        [HttpGet("{id}/patient-readings")]
        public async Task<IActionResult> GetPatientReadings(
            int id, 
            [FromQuery] DateTime? from, 
            [FromQuery] DateTime? to,
            [FromQuery] int? sensorId,
            [FromQuery] int limit = 100)
        {
            if (!await AuthorizationHelper.CanAccessSupervisor(User, id))
                return Forbid();

            var supervisor = await _context.Supervisor.FindAsync(id);
            if (supervisor == null || supervisor.PatientId == null)
                return NotFound(new { message = "Supervisor or patient not found" });

            var patientId = supervisor.PatientId;

            var query = _context.SensorReadings
                .Include(sr => sr.Sensor)
                .Where(sr => sr.Sensor.Device.PatientId == patientId);

            if (from.HasValue)
                query = query.Where(sr => sr.TimeStamp >= from.Value);

            if (to.HasValue)
                query = query.Where(sr => sr.TimeStamp <= to.Value);

            if (sensorId.HasValue)
                query = query.Where(sr => sr.SensorId == sensorId.Value);

            var readings = await query
                .OrderByDescending(sr => sr.TimeStamp)
                .Take(limit)
                .Select(sr => new
                {
                    sr.Id,
                    SensorId = sr.Sensor.Id,
                    SensorName = sr.Sensor.Name,
                    Unit = sr.Sensor.Unit,
                    sr.Value,
                    sr.TimeStamp,
                    HasAlert = _context.Alerts.Any(a => a.SensorReadingId == sr.Id),
                    AlertType = _context.Alerts
                        .Where(a => a.SensorReadingId == sr.Id)
                        .Select(a => a.AlertType)
                        .FirstOrDefault(),
                    NormalRange = sr.Sensor.SensorConfigs.Select(sc => new
                    {
                        Min = sc.MinValue,
                        Max = sc.MaxValue
                    }).FirstOrDefault()
                })
                .ToListAsync();

            return Ok(new 
            { 
                patientId = patientId,
                count = readings.Count,
                readings = readings 
            });
        }

 
        /// Get supervised patient's alerts
 
        [HttpGet("{id}/patient-alerts")]
        public async Task<IActionResult> GetPatientAlerts(
            int id, 
            [FromQuery] int limit = 50,
            [FromQuery] string type = null)
        {
            if (!await AuthorizationHelper.CanAccessSupervisor(User, id))
                return Forbid();

            var supervisor = await _context.Supervisor
                .Include(s => s.Patient)
                .FirstOrDefaultAsync(s => s.Id == id);
                
            if (supervisor == null || supervisor.PatientId == null)
                return NotFound(new { message = "Supervisor or patient not found" });

            var patientId = supervisor.PatientId;

            var query = _context.Alerts
                .Include(a => a.Sensor)
                .Where(a => a.PatientId == patientId);

            if (!string.IsNullOrEmpty(type))
                query = query.Where(a => a.AlertType == type.ToUpper());

            var alerts = await query
                .OrderByDescending(a => a.CreatedAt)
                .Take(limit)
                .Select(a => new
                {
                    a.Id,
                    SensorId = a.Sensor.Id,
                    SensorName = a.Sensor.Name,
                    a.CurrentValue,
                    a.AlertType,
                    a.CreatedAt,
                    PatientName = supervisor.Patient.Name,
                    NormalRange = a.Sensor.SensorConfigs.Select(sc => new
                    {
                        Min = sc.MinValue,
                        Max = sc.MaxValue
                    }).FirstOrDefault()
                })
                .ToListAsync();

            return Ok(new 
            { 
                patientId = patientId,
                patientName = supervisor.Patient.Name,
                count = alerts.Count,
                highAlerts = alerts.Count(a => a.AlertType == "HIGH"),
                lowAlerts = alerts.Count(a => a.AlertType == "LOW"),
                alerts = alerts 
            });
        }

 
        /// Get latest reading for each sensor of supervised patient
 
        [HttpGet("{id}/patient-latest-readings")]
        public async Task<IActionResult> GetPatientLatestReadings(int id)
        {
            if (!await AuthorizationHelper.CanAccessSupervisor(User, id))
                return Forbid();

            var supervisor = await _context.Supervisor.FindAsync(id);
            if (supervisor == null || supervisor.PatientId == null)
                return NotFound(new { message = "Supervisor or patient not found" });

            var patientId = supervisor.PatientId;

            var device = await _context.WearableDevice
                .FirstOrDefaultAsync(d => d.PatientId == patientId);

            if (device == null)
                return NotFound(new { message = "No device found for this patient" });

            var sensors = await _context.Sensors
                .Include(s => s.SensorConfigs)
                .Where(s => s.DeviceId == device.Id)
                .ToListAsync();

            var latestReadings = new List<object>();

            foreach (var sensor in sensors)
            {
                var reading = await _context.SensorReadings
                    .Where(sr => sr.SensorId == sensor.Id)
                    .OrderByDescending(sr => sr.TimeStamp)
                    .FirstOrDefaultAsync();

                if (reading != null)
                {
                    var hasAlert = await _context.Alerts
                        .AnyAsync(a => a.SensorReadingId == reading.Id);

                    var alertType = hasAlert ? await _context.Alerts
                        .Where(a => a.SensorReadingId == reading.Id)
                        .Select(a => a.AlertType)
                        .FirstOrDefaultAsync() : null;

                    var config = sensor.SensorConfigs.FirstOrDefault();

                    latestReadings.Add(new
                    {
                        reading.Id,
                        SensorId = sensor.Id,
                        SensorName = sensor.Name,
                        Unit = sensor.Unit,
                        reading.Value,
                        reading.TimeStamp,
                        HasAlert = hasAlert,
                        AlertType = alertType,
                        NormalRange = config != null ? new
                        {
                            Min = config.MinValue,
                            Max = config.MaxValue
                        } : null,
                        Status = hasAlert ? (alertType == "HIGH" ? "High" : "Low") :
                                 (config != null && reading.Value >= config.MinValue && reading.Value <= config.MaxValue ? "Normal" : "Unknown")
                    });
                }
            }

            return Ok(new 
            { 
                patientId = patientId,
                deviceId = device.Id,
                deviceSerial = device.DeviceSerial,
                sensorsCount = latestReadings.Count,
                readings = latestReadings 
            });
        }

 
        /// Get supervised patient statistics
 
        [HttpGet("{id}/patient-stats")]
        public async Task<IActionResult> GetPatientStats(int id)
        {
            if (!await AuthorizationHelper.CanAccessSupervisor(User, id))
                return Forbid();

            var supervisor = await _context.Supervisor.FindAsync(id);
            if (supervisor == null || supervisor.PatientId == null)
                return NotFound(new { message = "Supervisor or patient not found" });

            var patientId = supervisor.PatientId;

            var stats = new
            {
                TotalReadings = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.PatientId == patientId),
                ReadingsToday = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.PatientId == patientId && sr.TimeStamp.Date == DateTime.Today),
                ReadingsThisWeek = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.PatientId == patientId && sr.TimeStamp >= DateTime.Today.AddDays(-7)),
                TotalAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == patientId),
                AlertsToday = await _context.Alerts
                    .CountAsync(a => a.PatientId == patientId && a.CreatedAt.Date == DateTime.Today),
                AlertsThisWeek = await _context.Alerts
                    .CountAsync(a => a.PatientId == patientId && a.CreatedAt >= DateTime.Today.AddDays(-7)),
                HighAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == patientId && a.AlertType == "HIGH"),
                LowAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == patientId && a.AlertType == "LOW"),
                LastReadingTime = await _context.SensorReadings
                    .Where(sr => sr.Sensor.Device.PatientId == patientId)
                    .OrderByDescending(sr => sr.TimeStamp)
                    .Select(sr => sr.TimeStamp)
                    .FirstOrDefaultAsync(),
                Status = await _context.SensorReadings
                    .AnyAsync(sr => sr.Sensor.Device.PatientId == patientId && sr.TimeStamp >= DateTime.UtcNow.AddHours(-1))
                    ? "Active" : "Inactive"
            };

            return Ok(stats);
        }
    }
}
