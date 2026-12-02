using System;

namespace HlumisaProperties.Domain.Entities
{
    public class Agent : BaseEntity
    {
        public string FullName { get; set; } = string.Empty;

        public string PhoneNumber { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Area { get; set; } = string.Empty;

        /// <summary>
        /// Whether the agent has been greyed out/discarded.
        /// </summary>
        public bool IsDiscarded { get; set; }
    }
}
