using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Talabat.Core;

namespace Device.Core.Models
{
    public class Supervisor : BaseEntity
    {
        public string Name { get; set; }
        public string Phone { get; set; }
        public string Role { get; set; }
        public int PatientId { get; set; }
        public Patient Patient { get; set; }

    }
}
