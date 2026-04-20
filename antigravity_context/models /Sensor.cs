using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Talabat.Core;

namespace Device.Core.Models
{
    public class Sensor :BaseEntity
    {
        public string Name { get; set; }
        public string Unit { get; set; }
        public int DeviceId { get; set; }
        public WearableDevice Device { get; set; }
        public ICollection<SensorConfig> SensorConfigs { get; set; } = new HashSet<SensorConfig>();
        public ICollection<SensorReading> SensorReadings { get; set; } = new HashSet<SensorReading>();

    }
}
