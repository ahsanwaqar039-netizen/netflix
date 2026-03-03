using System.ComponentModel.DataAnnotations;

namespace NetflixClone.API.Models
{
    public class WatchProgress
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public Guid ProfileId { get; set; }
        public virtual Profile Profile { get; set; } = null!;

        public Guid ContentId { get; set; }
        public virtual Content Content { get; set; } = null!;

        public int TimeInSeconds { get; set; }

        public bool IsCompleted { get; set; }

        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }
}
