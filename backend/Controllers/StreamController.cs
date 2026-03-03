using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class StreamController : ControllerBase
    {
        private readonly IStreamService _streamService;

        public StreamController(IStreamService streamService)
        {
            _streamService = streamService;
        }

        [HttpGet("sign-url")]
        public ActionResult<StreamUrlResponse> GetSignedUrl([FromQuery] string path)
        {
            if (string.IsNullOrEmpty(path)) return BadRequest("Path is required");
            
            var signedUrl = _streamService.GetSignedCloudFrontUrl(path);
            
            return Ok(new StreamUrlResponse
            {
                StreamUrl = signedUrl,
                ExpiresAt = DateTime.UtcNow.AddHours(4)
            });
        }
    }
}
