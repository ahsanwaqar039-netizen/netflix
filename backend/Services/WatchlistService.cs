using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.Models;
using NetflixClone.API.DTOs;
using AutoMapper;

namespace NetflixClone.API.Services
{
    public interface IWatchlistService
    {
        Task AddToWatchlistAsync(WatchlistItemDTO dto);
        Task RemoveFromWatchlistAsync(Guid profileId, Guid contentId);
        Task<IEnumerable<ContentDTO>> GetWatchlistAsync(Guid profileId);
    }

    public class WatchlistService : IWatchlistService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public WatchlistService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task AddToWatchlistAsync(WatchlistItemDTO dto)
        {
            var exists = await _context.WatchlistItems
                .AnyAsync(wi => wi.ProfileId == dto.ProfileId && wi.ContentId == dto.ContentId);

            if (!exists)
            {
                var item = new WatchlistItem
                {
                    Id = Guid.NewGuid(),
                    ProfileId = dto.ProfileId,
                    ContentId = dto.ContentId,
                    AddedAt = DateTime.UtcNow
                };
                _context.WatchlistItems.Add(item);
                await _context.SaveChangesAsync();
            }
        }

        public async Task RemoveFromWatchlistAsync(Guid profileId, Guid contentId)
        {
            var item = await _context.WatchlistItems
                .FirstOrDefaultAsync(wi => wi.ProfileId == profileId && wi.ContentId == contentId);

            if (item != null)
            {
                _context.WatchlistItems.Remove(item);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<IEnumerable<ContentDTO>> GetWatchlistAsync(Guid profileId)
        {
            var items = await _context.WatchlistItems
                .Where(wi => wi.ProfileId == profileId)
                .OrderByDescending(wi => wi.AddedAt)
                .Select(wi => wi.Content)
                .ToListAsync();

            return _mapper.Map<IEnumerable<ContentDTO>>(items);
        }
    }
}
