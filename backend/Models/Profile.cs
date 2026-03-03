using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetflixClone.API.Models
{
    public class Profile
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        public string Name { get; set; } = string.Empty;

        public string AvatarUrl { get; set; } = "default-avatar.png";

        [ForeignKey("User")]
        public Guid UserId { get; set; }
        public User User { get; set; } = null!;

        public virtual ICollection<WatchProgress> WatchProgresses { get; set; } = new List<WatchProgress>();
        public virtual ICollection<WatchlistItem> WatchlistItems { get; set; } = new List<WatchlistItem>();
        public virtual ICollection<Rating> Ratings { get; set; } = new List<Rating>();
    }
}
