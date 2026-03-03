using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class WatchlistController : ControllerBase
    {
        private readonly IWatchlistService _watchlistService;

        public WatchlistController(IWatchlistService watchlistService)
        {
            _watchlistService = watchlistService;
        }

        [HttpPost("add")]
        public async Task<IActionResult> Add([FromBody] WatchlistItemDTO dto)
        {
            await _watchlistService.AddToWatchlistAsync(dto);
            return Ok();
        }

        [HttpDelete("remove")]
        public async Task<IActionResult> Remove([FromQuery] Guid profileId, [FromQuery] Guid contentId)
        {
            await _watchlistService.RemoveFromWatchlistAsync(profileId, contentId);
            return Ok();
        }

        [HttpGet("list/{profileId}")]
        public async Task<ActionResult<IEnumerable<ContentDTO>>> GetList(Guid profileId)
        {
            var result = await _watchlistService.GetWatchlistAsync(profileId);
            return Ok(result);
        }
    }
}
