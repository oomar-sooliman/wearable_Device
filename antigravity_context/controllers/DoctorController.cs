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
    [Authorize(Roles = "Doctor,Admin")]
    public class DoctorController : ControllerBase
    {
        private readonly IGenericRepository<Doctor> _doctorRepo;
        private readonly DeviceDbcontext _context;
        private readonly IMapper _mapper;

        public DoctorController(
            IGenericRepository<Doctor> doctorRepo,
            DeviceDbcontext context,
            IMapper mapper)
        {
            _doctorRepo = doctorRepo;
            _context = context;
            _mapper = mapper;
        }

 
        /// Get doctor information
 
        [HttpGet("{id}")]
        public async Task<IActionResult> GetDoctor(int id)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, id))
                return Forbid();

            var doctor = await _context.Doctor
                .Include(d => d.Patients)
                .FirstOrDefaultAsync(d => d.Id == id);

            if (doctor == null)
                return NotFound(new { message = "Doctor not found" });

            var doctorDto = new
            {
                doctor.Id,
                doctor.Name,
                doctor.Phone,
                doctor.Specialization,
                PatientsCount = doctor.Patients.Count,
                ActivePatientsToday = await _context.SensorReadings
                    .Where(sr => sr.Sensor.Device.Patient.DoctorId == id && sr.TimeStamp.Date == DateTime.Today)
                    .Select(sr => sr.Sensor.Device.PatientId)
                    .Distinct()
                    .CountAsync()
            };

            return Ok(doctorDto);
        }

 
        /// Get list of doctor's patients
 
        [HttpGet("{id}/patients")]
        public async Task<IActionResult> GetDoctorPatients(int id)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, id))
                return Forbid();

            var patients = await _context.Patients
                .Include(p => p.Device)
                .Include(p => p.supervisors)
                .Where(p => p.DoctorId == id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Age,
                    p.Gender,
                    p.Phone,
                    p.Address,
                    DeviceSerial = p.Device.DeviceSerial,
                    SupervisorCount = p.supervisors.Count,
                    LatestReading = _context.SensorReadings
                        .Where(sr => sr.Sensor.Device.PatientId == p.Id)
                        .OrderByDescending(sr => sr.TimeStamp)
                        .Select(sr => new
                        {
                            sr.TimeStamp,
                            SensorName = sr.Sensor.Name,
                            sr.Value
                        })
                        .FirstOrDefault(),
                    AlertCountToday = _context.Alerts
                        .Count(a => a.PatientId == p.Id && a.CreatedAt.Date == DateTime.Today),
                    TotalAlerts = _context.Alerts
                        .Count(a => a.PatientId == p.Id),
                    Status = _context.SensorReadings
                        .Any(sr => sr.Sensor.Device.PatientId == p.Id && sr.TimeStamp >= DateTime.UtcNow.AddHours(-1)) 
                        ? "Active" : "Inactive"
                })
                .ToListAsync();

            return Ok(new 
            { 
                doctorId = id,
                patientsCount = patients.Count,
                activePatients = patients.Count(p => p.Status == "Active"),
                patientsWithAlertsToday = patients.Count(p => p.AlertCountToday > 0),
                patients = patients 
            });
        }

 
        /// Get specific patient's readings
 
        [HttpGet("{doctorId}/patients/{patientId}/readings")]
        public async Task<IActionResult> GetPatientReadings(
            int doctorId, 
            int patientId, 
            [FromQuery] DateTime? from, 
            [FromQuery] DateTime? to,
            [FromQuery] int? sensorId,
            [FromQuery] int limit = 100)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, doctorId))
                return Forbid();

            var patient = await _context.Patients.FindAsync(patientId);
            if (patient == null || patient.DoctorId != doctorId)
                return NotFound(new { message = "Patient not found or not assigned to this doctor" });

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
                patientName = patient.Name,
                count = readings.Count,
                readings = readings 
            });
        }

 
        /// Get specific patient's alerts
 
        [HttpGet("{doctorId}/patients/{patientId}/alerts")]
        public async Task<IActionResult> GetPatientAlerts(
            int doctorId, 
            int patientId, 
            [FromQuery] int limit = 50)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, doctorId))
                return Forbid();

            var patient = await _context.Patients.FindAsync(patientId);
            if (patient == null || patient.DoctorId != doctorId)
                return NotFound(new { message = "Patient not found or not assigned to this doctor" });

            var alerts = await _context.Alerts
                .Include(a => a.Sensor)
                .Where(a => a.PatientId == patientId)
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
                patientId = patientId,
                patientName = patient.Name,
                count = alerts.Count,
                highAlerts = alerts.Count(a => a.AlertType == "HIGH"),
                lowAlerts = alerts.Count(a => a.AlertType == "LOW"),
                alerts = alerts 
            });
        }

 
        /// Get all alerts for all doctor's patients
 
        [HttpGet("{id}/all-alerts")]
        public async Task<IActionResult> GetAllPatientsAlerts(
            int id, 
            [FromQuery] int limit = 100,
            [FromQuery] int hours = 24)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, id))
                return Forbid();

            var cutoffTime = DateTime.UtcNow.AddHours(-hours);

            var alerts = await _context.Alerts
                .Include(a => a.Sensor)
                .Include(a => a.patient)
                .Where(a => a.patient.DoctorId == id && a.CreatedAt >= cutoffTime)
                .OrderByDescending(a => a.CreatedAt)
                .Take(limit)
                .Select(a => new
                {
                    a.Id,
                    PatientId = a.patient.Id,
                    PatientName = a.patient.Name,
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

            var groupedByPatient = alerts
                .GroupBy(a => new { a.PatientId, a.PatientName })
                .Select(g => new
                {
                    g.Key.PatientId,
                    g.Key.PatientName,
                    AlertCount = g.Count(),
                    HighAlerts = g.Count(a => a.AlertType == "HIGH"),
                    LowAlerts = g.Count(a => a.AlertType == "LOW"),
                    LatestAlert = g.First()
                })
                .OrderByDescending(x => x.AlertCount)
                .ToList();

            return Ok(new 
            { 
                timeRange = $"Last {hours} hours",
                totalAlerts = alerts.Count,
                patientsWithAlerts = groupedByPatient.Count,
                highPriorityPatients = groupedByPatient.Count(p => p.AlertCount >= 3),
                summary = groupedByPatient,
                allAlerts = alerts 
            });
        }

 
        /// Get doctor statistics
 
        [HttpGet("{id}/stats")]
        public async Task<IActionResult> GetDoctorStats(int id)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, id))
                return Forbid();

            var stats = new
            {
                TotalPatients = await _context.Patients.CountAsync(p => p.DoctorId == id),
                ActivePatientsToday = await _context.SensorReadings
                    .Where(sr => sr.Sensor.Device.Patient.DoctorId == id && sr.TimeStamp.Date == DateTime.Today)
                    .Select(sr => sr.Sensor.Device.PatientId)
                    .Distinct()
                    .CountAsync(),
                TotalReadings = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.Patient.DoctorId == id),
                ReadingsToday = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.Patient.DoctorId == id && sr.TimeStamp.Date == DateTime.Today),
                ReadingsThisWeek = await _context.SensorReadings
                    .CountAsync(sr => sr.Sensor.Device.Patient.DoctorId == id && sr.TimeStamp >= DateTime.Today.AddDays(-7)),
                TotalAlerts = await _context.Alerts
                    .CountAsync(a => a.patient.DoctorId == id),
                AlertsToday = await _context.Alerts
                    .CountAsync(a => a.patient.DoctorId == id && a.CreatedAt.Date == DateTime.Today),
                AlertsThisWeek = await _context.Alerts
                    .CountAsync(a => a.patient.DoctorId == id && a.CreatedAt >= DateTime.Today.AddDays(-7)),
                HighPriorityPatients = await _context.Patients
                    .Where(p => p.DoctorId == id)
                    .Where(p => _context.Alerts
                        .Count(a => a.PatientId == p.Id && a.CreatedAt.Date == DateTime.Today) >= 3)
                    .CountAsync(),
                PatientsWithAlertsToday = await _context.Alerts
                    .Where(a => a.patient.DoctorId == id && a.CreatedAt.Date == DateTime.Today)
                    .Select(a => a.PatientId)
                    .Distinct()
                    .CountAsync()
            };

            return Ok(stats);
        }

 
        /// Get patients requiring immediate attention
 
        [HttpGet("{id}/priority-patients")]
        public async Task<IActionResult> GetPriorityPatients(int id, [FromQuery] int alertThreshold = 3)
        {
            if (!await AuthorizationHelper.CanAccessDoctor(User, id))
                return Forbid();

            var priorityPatients = await _context.Patients
                .Where(p => p.DoctorId == id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Age,
                    p.Gender,
                    p.Phone,
                    AlertsToday = _context.Alerts
                        .Count(a => a.PatientId == p.Id && a.CreatedAt.Date == DateTime.Today),
                    HighAlertsToday = _context.Alerts
                        .Count(a => a.PatientId == p.Id && a.AlertType == "HIGH" && a.CreatedAt.Date == DateTime.Today),
                    LowAlertsToday = _context.Alerts
                        .Count(a => a.PatientId == p.Id && a.AlertType == "LOW" && a.CreatedAt.Date == DateTime.Today),
                    LatestAlert = _context.Alerts
                        .Where(a => a.PatientId == p.Id)
                        .OrderByDescending(a => a.CreatedAt)
                        .Select(a => new
                        {
                            SensorName = a.Sensor.Name,
                            a.CurrentValue,
                            a.AlertType,
                            a.CreatedAt
                        })
                        .FirstOrDefault()
                })
                .Where(p => p.AlertsToday >= alertThreshold)
                .OrderByDescending(p => p.AlertsToday)
                .ToListAsync();

            return Ok(new 
            { 
                threshold = alertThreshold,
                count = priorityPatients.Count,
                patients = priorityPatients 
            });
        }
    }
}
