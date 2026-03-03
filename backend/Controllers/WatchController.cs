using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class WatchController : ControllerBase
    {
        private readonly IWatchService _watchService;

        public WatchController(IWatchService watchService)
        {
            _watchService = watchService;
        }

        [HttpPost("progress")]
        public async Task<IActionResult> UpsertProgress([FromBody] WatchProgressDTO dto)
        {
            await _watchService.UpsertProgressAsync(dto);
            return Ok();
        }

        [HttpGet("continue-watching/{profileId}")]
        public async Task<ActionResult<IEnumerable<ContentDTO>>> GetContinueWatching(Guid profileId)
        {
            var result = await _watchService.GetContinueWatchingAsync(profileId);
            return Ok(result);
        }

        [HttpGet("history/{profileId}")]
        public async Task<ActionResult<IEnumerable<ContentDTO>>> GetHistory(Guid profileId)
        {
            var result = await _watchService.GetHistoryAsync(profileId);
            return Ok(result);
        }
    }
}
