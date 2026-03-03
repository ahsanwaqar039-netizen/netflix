namespace NetflixClone.API.Models
{
    public class WatchlistItem
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public Guid ProfileId { get; set; }
        public virtual Profile Profile { get; set; } = null!;

        public Guid ContentId { get; set; }
        public virtual Content Content { get; set; } = null!;

        public DateTime AddedAt { get; set; } = DateTime.UtcNow;
    }
}
