using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Talabat.Core;

namespace Device.Core.Models
{
    public class Patient : BaseEntity
    {
        public string Name { get; set; }
        public int Age { get; set; }
        public string Gender { get; set; }
        public string Address { get; set; }
        public string Phone { get; set; }
        public WearableDevice Device { get; set; }
        public int DoctorId { get; set; }
        public Doctor Doctor { get; set; }

        public ICollection<Alert> alerts { get; set; } = new HashSet<Alert>();
        public ICollection<Supervisor> supervisors { get; set; } = new HashSet<Supervisor>();
        public ICollection<LogAlert> logAlerts { get; set; } = new HashSet<LogAlert>();
    }
}
