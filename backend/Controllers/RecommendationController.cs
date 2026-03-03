using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.Services;
using NetflixClone.API.Models;
using NetflixClone.API.Data;
using Microsoft.EntityFrameworkCore;

namespace NetflixClone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RecommendationController : ControllerBase
    {
        private readonly IRecommendationService _recommendationService;
        private readonly AppDbContext _context;

        public RecommendationController(IRecommendationService recommendationService, AppDbContext context)
        {
            _recommendationService = recommendationService;
            _context = context;
        }

        [HttpGet("for-you")]
        public async Task<IActionResult> GetForYou([FromQuery] Guid profileId)
        {
            var contentIds = await _recommendationService.GetForYouAsync(profileId);
            var contents = await _context.Contents
                .Where(c => contentIds.Contains(c.Id))
                .ToListAsync();

            var orderedContents = contentIds
                .Select(id => contents.FirstOrDefault(c => c.Id == id))
                .Where(c => c != null)
                .ToList();

            return Ok(orderedContents);
        }

        [HttpGet("similar/{contentId}")]
        public async Task<IActionResult> GetSimilar(Guid contentId)
        {
            var contentIds = await _recommendationService.GetSimilarAsync(contentId);
            var contents = await _context.Contents
                .Where(c => contentIds.Contains(c.Id))
                .ToListAsync();

            var orderedContents = contentIds
                .Select(id => contents.FirstOrDefault(c => c.Id == id))
                .Where(c => c != null)
                .ToList();

            return Ok(orderedContents);
        }

        [HttpGet("trending")]
        public async Task<IActionResult> GetTrending()
        {
            var contentIds = await _recommendationService.GetTrendingAsync();
            var contents = await _context.Contents
                .Where(c => contentIds.Contains(c.Id))
                .ToListAsync();

            var orderedContents = contentIds
                .Select(id => contents.FirstOrDefault(c => c.Id == id))
                .Where(c => c != null)
                .ToList();

            return Ok(orderedContents);
        }

        [HttpPost("train")]
        [Authorize(Policy = "AdminOnly")]
        public async Task<IActionResult> Train()
        {
            await _recommendationService.TrainModelAsync();
            return Accepted(new { message = "Training started" });
        }
    }
}
