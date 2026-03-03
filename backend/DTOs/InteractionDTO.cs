namespace NetflixClone.API.DTOs
{
    public class WatchProgressDTO
    {
        public Guid ProfileId { get; set; }
        public Guid ContentId { get; set; }
        public int TimeInSeconds { get; set; }
        public bool IsCompleted { get; set; }
    }
    public class RatingDTO
    {
        public Guid ProfileId { get; set; }
        public Guid ContentId { get; set; }
        public int Score { get; set; }
    }
    public class WatchlistItemDTO
    {
        public Guid ProfileId { get; set; }
        public Guid ContentId { get; set; }
    }
}
