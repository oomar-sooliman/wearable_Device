using AutoMapper;
using Device.Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Talabat.Core.Repositories_and_Contracts;
using Device.Repository.Data;
using Wearable_Device.Helpers;

namespace Wearable_Device.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Patient,Doctor,Admin")]
    public class PatientController : ControllerBase
    {
        private readonly IGenericRepository<Patient> _patientRepo;
        private readonly DeviceDbcontext _context;
        private readonly IMapper _mapper;

        public PatientController(
            IGenericRepository<Patient> patientRepo,
            DeviceDbcontext context,
            IMapper mapper)
        {
            _patientRepo = patientRepo;
            _context = context;
            _mapper = mapper;
        }

        /// Get patient information
        [HttpGet("{id}")]
        public async Task<IActionResult> GetPatient(int id)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var patient = await _context.Patients
                .Include(p => p.Doctor)
                .Include(p => p.Device)
                .Include(p => p.supervisors)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (patient == null)
                return NotFound(new { message = "Patient not found" });

            var patientDto = new
            {
                patient.Id,
                patient.Name,
                patient.Age,
                patient.Gender,
                patient.Address,
                patient.Phone,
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
                Supervisors = patient.supervisors.Select(s => new
                {
                    s.Id,
                    s.Name,
                    s.Phone,
                    s.Role
                }).ToList()
            };

            return Ok(patientDto);
        }

        /// 
        /// Get patient's doctor information
 
        [HttpGet("{id}/doctor")]
        public async Task<IActionResult> GetPatientDoctor(int id)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var patient = await _context.Patients
                .Include(p => p.Doctor)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (patient == null)
                return NotFound(new { message = "Patient not found" });

            if (patient.Doctor == null)
                return NotFound(new { message = "No doctor assigned to this patient" });

            var doctorDto = new
            {
                patient.Doctor.Id,
                patient.Doctor.Name,
                patient.Doctor.Phone,
                patient.Doctor.Specialization,
                TotalPatients = await _context.Patients.CountAsync(p => p.DoctorId == patient.Doctor.Id)
            };

            return Ok(doctorDto);
        }

 
        /// Get patient sensor readings with optional date range
 
        [HttpGet("{id}/readings")]
        public async Task<IActionResult> GetPatientReadings(
            int id, 
            [FromQuery] DateTime? from, 
            [FromQuery] DateTime? to,
            [FromQuery] int? sensorId,
            [FromQuery] int limit = 100)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var query = _context.SensorReadings
                .Include(sr => sr.Sensor)
                .Where(sr => sr.Sensor.Device.PatientId == id);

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
                count = readings.Count,
                dateRange = new 
                { 
                    from = from?.ToString("yyyy-MM-dd HH:mm:ss"), 
                    to = to?.ToString("yyyy-MM-dd HH:mm:ss") 
                },
                readings = readings 
            });
        }

        /// Get latest reading for each sensor
 
        [HttpGet("{id}/latest-readings")]
        public async Task<IActionResult> GetLatestReadings(int id)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var device = await _context.WearableDevice
                .FirstOrDefaultAsync(d => d.PatientId == id);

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
                deviceId = device.Id,
                deviceSerial = device.DeviceSerial,
                sensorsCount = latestReadings.Count,
                readings = latestReadings 
            });
        }

 
        /// Get patient alerts
 
        [HttpGet("{id}/alerts")]
        public async Task<IActionResult> GetPatientAlerts(
            int id, 
            [FromQuery] int limit = 50,
            [FromQuery] string type = null)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var query = _context.Alerts
                .Include(a => a.Sensor)
                .Where(a => a.PatientId == id);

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
                    NormalRange = a.Sensor.SensorConfigs.Select(sc => new
                    {
                        Min = sc.MinValue,
                        Max = sc.MaxValue
                    }).FirstOrDefault()
                })
                .ToListAsync();

            return Ok(new 
            { 
                count = alerts.Count,
                highAlerts = alerts.Count(a => a.AlertType == "HIGH"),
                lowAlerts = alerts.Count(a => a.AlertType == "LOW"),
                alerts = alerts 
            });
        }

 
        /// Get patient device information
 
        [HttpGet("{id}/device")]
        public async Task<IActionResult> GetPatientDevice(int id)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var device = await _context.WearableDevice
                .Include(d => d.Sensors)
                    .ThenInclude(s => s.SensorConfigs)
                .FirstOrDefaultAsync(d => d.PatientId == id);

            if (device == null)
                return NotFound(new { message = "No device found for this patient" });

            var deviceDto = new
            {
                device.Id,
                device.DeviceSerial,
                SensorsCount = device.Sensors.Count,
                Sensors = device.Sensors.Select(s => new
                {
                    s.Id,
                    s.Name,
                    s.Unit,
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
                }).ToList()
            };

            return Ok(deviceDto);
        }

 
        /// Get patient statistics
 
        [HttpGet("{id}/stats")]
        public async Task<IActionResult> GetPatientStats(int id)
        {
            if (!await AuthorizationHelper.CanAccessPatient(User, id, _context))
                return Forbid();

            var stats = new
            {
                TotalReadings = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.PatientId == id),
                ReadingsToday = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.PatientId == id && sr.TimeStamp.Date == DateTime.Today),
                ReadingsThisWeek = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.PatientId == id && sr.TimeStamp >= DateTime.Today.AddDays(-7)),
                TotalAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == id),
                AlertsToday = await _context.Alerts
                    .CountAsync(a => a.PatientId == id && a.CreatedAt.Date == DateTime.Today),
                AlertsThisWeek = await _context.Alerts
                    .CountAsync(a => a.PatientId == id && a.CreatedAt >= DateTime.Today.AddDays(-7)),
                HighAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == id && a.AlertType == "HIGH"),
                LowAlerts = await _context.Alerts
                    .CountAsync(a => a.PatientId == id && a.AlertType == "LOW"),
                LastReadingTime = await _context.SensorReadings
                    .Where(sr => sr.Sensor.Device.PatientId == id)
                    .OrderByDescending(sr => sr.TimeStamp)
                    .Select(sr => sr.TimeStamp)
                    .FirstOrDefaultAsync()
            };

            return Ok(stats);
        }

    }
}
