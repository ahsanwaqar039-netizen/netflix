using Amazon.S3;
using Amazon.S3.Model;
using AutoMapper;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.DTOs;
using NetflixClone.API.Hubs;
using NetflixClone.API.Models;

namespace NetflixClone.API.Services
{
    public interface IAdminService
    {
        Task<ContentDTO> CreateContentAsync(ContentCreateDTO dto);
        Task<ContentDTO?> UpdateContentAsync(Guid id, ContentCreateDTO dto);
        Task<bool> DeleteContentAsync(Guid id);
        Task<S3UploadUrlResponse> GetS3UploadUrlAsync(string fileName, string contentType);
        Task<AdminStatsDTO> GetStatsAsync();
        Task<IEnumerable<UserDto>> GetUsersAsync();
    }

    public class AdminStatsDTO
    {
        public int TotalUsers { get; set; }
        public int TotalContent { get; set; }
        public int TotalProfiles { get; set; }
        public int TotalWatchHistory { get; set; }
    }

    public class AdminService : IAdminService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        private readonly IAmazonS3 _s3Client;
        private readonly IConfiguration _configuration;
        private readonly IHubContext<NotificationHub> _hubContext;

        public AdminService(AppDbContext context, IMapper mapper, IAmazonS3 s3Client, IConfiguration configuration, IHubContext<NotificationHub> hubContext)
        {
            _context = context;
            _mapper = mapper;
            _s3Client = s3Client;
            _configuration = configuration;
            _hubContext = hubContext;
        }

        public async Task<ContentDTO> CreateContentAsync(ContentCreateDTO dto)
        {
            var content = _mapper.Map<Content>(dto);
            content.Id = Guid.NewGuid();
            content.CreatedAt = DateTime.UtcNow;

            _context.Contents.Add(content);
            await _context.SaveChangesAsync();

            await _hubContext.Clients.All.SendAsync("ReceiveNotification", $"New content published: {content.Title}");

            return _mapper.Map<ContentDTO>(content);
        }

        public async Task<ContentDTO?> UpdateContentAsync(Guid id, ContentCreateDTO dto)
        {
            var content = await _context.Contents.FindAsync(id);
            if (content == null) return null;

            _mapper.Map(dto, content);
            await _context.SaveChangesAsync();

            return _mapper.Map<ContentDTO>(content);
        }

        public async Task<bool> DeleteContentAsync(Guid id)
        {
            var content = await _context.Contents.FindAsync(id);
            if (content == null) return false;

            _context.Contents.Remove(content);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<AdminStatsDTO> GetStatsAsync()
        {
            return new AdminStatsDTO
            {
                TotalUsers = await _context.Users.CountAsync(),
                TotalContent = await _context.Contents.CountAsync(),
                TotalProfiles = await _context.Profiles.CountAsync(),
                TotalWatchHistory = await _context.WatchProgresses.CountAsync()
            };
        }

        public async Task<IEnumerable<UserDto>> GetUsersAsync()
        {
            var users = await _context.Users.ToListAsync();
            return _mapper.Map<IEnumerable<UserDto>>(users);
        }

        public async Task<S3UploadUrlResponse> GetS3UploadUrlAsync(string fileName, string contentType)
        {
            var bucketName = _configuration["AWS:S3BucketName"];
            var key = $"uploads/{Guid.NewGuid()}-{fileName}";

            var request = new GetPreSignedUrlRequest
            {
                BucketName = bucketName,
                Key = key,
                Verb = HttpVerb.PUT,
                Expires = DateTime.UtcNow.AddMinutes(15),
                ContentType = contentType
            };

            var url = await _s3Client.GetPreSignedURLAsync(request);

            return new S3UploadUrlResponse
            {
                UploadUrl = url,
                FileKey = key
            };
        }
    }
}
