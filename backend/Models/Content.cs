using System.ComponentModel.DataAnnotations;

namespace NetflixClone.API.Models
{
    public enum ContentType
    {
        Movie,
        TVShow
    }

    public class Content
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();

        [Required]
        [MaxLength(255)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public string ThumbnailUrl { get; set; } = string.Empty;

        [Required]
        public string VideoUrl { get; set; } = string.Empty;

        [Required]
        public string Genre { get; set; } = string.Empty;

        public int ReleaseYear { get; set; }

        public ContentType Type { get; set; }

        public string? Duration { get; set; }

        public string? TrailerUrl { get; set; }

        public bool IsFeatured { get; set; }
        public string? BackgroundImageUrl { get; set; }
        public string? Cast { get; set; }

        public long WatchCount { get; set; } = 0;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public virtual ICollection<WatchProgress> WatchProgresses { get; set; } = new List<WatchProgress>();
        public virtual ICollection<WatchlistItem> WatchlistItems { get; set; } = new List<WatchlistItem>();
        public virtual ICollection<Rating> Ratings { get; set; } = new List<Rating>();
    }
}
