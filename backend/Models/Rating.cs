using System.ComponentModel.DataAnnotations;

namespace NetflixClone.API.Models
{
    public class Rating
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public Guid ProfileId { get; set; }
        public virtual Profile Profile { get; set; } = null!;

        public Guid ContentId { get; set; }
        public virtual Content Content { get; set; } = null!;

        [Range(1, 5)]
        public int Score { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
