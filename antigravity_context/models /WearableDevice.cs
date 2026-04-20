using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Talabat.Core;

namespace Device.Core.Models
{
    public class WearableDevice : BaseEntity
    {
        public string DeviceSerial { get; set; }
        public int PatientId { get; set; }
        public Patient Patient { get; set; }
        public ICollection<Sensor> Sensors { get; set; } = new HashSet<Sensor>();
    }
}
