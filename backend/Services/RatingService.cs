using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.Models;
using NetflixClone.API.DTOs;

namespace NetflixClone.API.Services
{
    public interface IRatingService
    {
        Task RateContentAsync(RatingDTO dto);
    }

    public class RatingService : IRatingService
    {
        private readonly AppDbContext _context;

        public RatingService(AppDbContext context)
        {
            _context = context;
        }

        public async Task RateContentAsync(RatingDTO dto)
        {
            var rating = await _context.Ratings
                .FirstOrDefaultAsync(r => r.ProfileId == dto.ProfileId && r.ContentId == dto.ContentId);

            if (rating == null)
            {
                rating = new Rating
                {
                    Id = Guid.NewGuid(),
                    ProfileId = dto.ProfileId,
                    ContentId = dto.ContentId,
                    Score = dto.Score,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Ratings.Add(rating);
            }
            else
            {
                rating.Score = dto.Score;
                rating.CreatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
        }
    }
}
