using NetflixClone.API.Models;

namespace NetflixClone.API.DTOs
{
    public class ContentDTO
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        public string VideoUrl { get; set; } = string.Empty;
        public string Genre { get; set; } = string.Empty;
        public int ReleaseYear { get; set; }
        public ContentType Type { get; set; }
        public string? Duration { get; set; }
        public string? TrailerUrl { get; set; }
        public bool IsFeatured { get; set; }
        public string? BackgroundImageUrl { get; set; }
        public string? Cast { get; set; }
        public long WatchCount { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class ContentCreateDTO
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        public string VideoUrl { get; set; } = string.Empty;
        public string Genre { get; set; } = string.Empty;
        public int ReleaseYear { get; set; }
        public ContentType Type { get; set; }
        public string? Duration { get; set; }
        public string? TrailerUrl { get; set; }
        public bool IsFeatured { get; set; }
        public string? BackgroundImageUrl { get; set; }
        public string? Cast { get; set; }
    }

    public class S3UploadUrlResponse
    {
        public string UploadUrl { get; set; } = string.Empty;
        public string FileKey { get; set; } = string.Empty;
    }

    public class StreamUrlResponse
    {
        public string StreamUrl { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
    }
}
