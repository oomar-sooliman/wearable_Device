using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Talabat.Core;

namespace Device.Core.Models
{
    public class Doctor : BaseEntity
    {
        public string Name { get; set; }
        public string Phone { get; set; }
        public string Specialization { get; set; }
        public ICollection<Patient> Patients { get; set; } = new HashSet<Patient>();
    }
}
