using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using Talabat.Core;
namespace Device.Core.Models
{
    public class SensorReading : BaseEntity
    {
        public double Value { get; set; }
        public DateTime TimeStamp { get; set; }
        public int SensorId { get; set; }
        public Sensor Sensor { get; set; }

        public Alert? Alert { get; set; }
    }
}
