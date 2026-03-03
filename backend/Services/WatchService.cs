using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.Models;
using NetflixClone.API.DTOs;
using AutoMapper;

namespace NetflixClone.API.Services
{
    public interface IWatchService
    {
        Task UpsertProgressAsync(WatchProgressDTO dto);
        Task<IEnumerable<ContentDTO>> GetContinueWatchingAsync(Guid profileId);
        Task<IEnumerable<ContentDTO>> GetHistoryAsync(Guid profileId);
    }

    public class WatchService : IWatchService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public WatchService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task UpsertProgressAsync(WatchProgressDTO dto)
        {
            var progress = await _context.WatchProgresses
                .FirstOrDefaultAsync(wp => wp.ProfileId == dto.ProfileId && wp.ContentId == dto.ContentId);

            if (progress == null)
            {
                progress = new WatchProgress
                {
                    Id = Guid.NewGuid(),
                    ProfileId = dto.ProfileId,
                    ContentId = dto.ContentId,
                    TimeInSeconds = dto.TimeInSeconds,
                    IsCompleted = dto.IsCompleted,
                    LastUpdated = DateTime.UtcNow
                };
                _context.WatchProgresses.Add(progress);

                var content = await _context.Contents.FindAsync(dto.ContentId);
                if (content != null)
                {
                    content.WatchCount++;
                }
            }
            else
            {
                progress.TimeInSeconds = dto.TimeInSeconds;
                progress.IsCompleted = dto.IsCompleted;
                progress.LastUpdated = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<ContentDTO>> GetContinueWatchingAsync(Guid profileId)
        {
            var items = await _context.WatchProgresses
                .Where(wp => wp.ProfileId == profileId && !wp.IsCompleted)
                .OrderByDescending(wp => wp.LastUpdated)
                .Select(wp => wp.Content)
                .Take(10)
                .ToListAsync();

            return _mapper.Map<IEnumerable<ContentDTO>>(items);
        }

        public async Task<IEnumerable<ContentDTO>> GetHistoryAsync(Guid profileId)
        {
            var items = await _context.WatchProgresses
                .Where(wp => wp.ProfileId == profileId)
                .OrderByDescending(wp => wp.LastUpdated)
                .Select(wp => wp.Content)
                .ToListAsync();

            return _mapper.Map<IEnumerable<ContentDTO>>(items);
        }
    }
}
