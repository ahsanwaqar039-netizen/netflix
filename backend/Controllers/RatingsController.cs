using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class RatingsController : ControllerBase
    {
        private readonly IRatingService _ratingService;

        public RatingsController(IRatingService ratingService)
        {
            _ratingService = ratingService;
        }

        [HttpPost("rate")]
        public async Task<IActionResult> Rate([FromBody] RatingDTO dto)
        {
            if (dto.Score < 1 || dto.Score > 5) return BadRequest("Score must be between 1 and 5");
            await _ratingService.RateContentAsync(dto);
            return Ok();
        }
    }
}
