using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpGet("stats")]
        public async Task<ActionResult<AdminStatsDTO>> GetStats()
        {
            var stats = await _adminService.GetStatsAsync();
            return Ok(stats);
        }

        [HttpPost("content")]
        public async Task<ActionResult<ContentDTO>> CreateContent([FromBody] ContentCreateDTO dto)
        {
            try
            {
                var content = await _adminService.CreateContentAsync(dto);
                return CreatedAtAction("GetById", "Content", new { id = content.Id }, content);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("content/{id}")]
        public async Task<ActionResult<ContentDTO>> UpdateContent(Guid id, [FromBody] ContentCreateDTO dto)
        {
            var content = await _adminService.UpdateContentAsync(id, dto);
            if (content == null) return NotFound();
            return Ok(content);
        }

        [HttpDelete("content/{id}")]
        public async Task<IActionResult> DeleteContent(Guid id)
        {
            var success = await _adminService.DeleteContentAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }

        [HttpGet("s3-upload-url")]
        public async Task<ActionResult<S3UploadUrlResponse>> GetS3UploadUrl([FromQuery] string fileName, [FromQuery] string contentType)
        {
            var response = await _adminService.GetS3UploadUrlAsync(fileName, contentType);
            return Ok(response);
        }

        [HttpGet("users")]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers()
        {
            var users = await _adminService.GetUsersAsync();
            return Ok(users);
        }
    }
}
