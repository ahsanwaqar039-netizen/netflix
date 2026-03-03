using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ProfilesController : ControllerBase
    {
        private readonly IProfileService _profileService;

        public ProfilesController(IProfileService profileService)
        {
            _profileService = profileService;
        }

        [HttpGet]
        public async Task<IActionResult> GetProfiles()
        {
            var userId = GetUserId();
            var profiles = await _profileService.GetProfiles(userId);
            return Ok(profiles);
        }

        [HttpPost]
        public async Task<IActionResult> CreateProfile(ProfileCreateDto profileDto)
        {
            var userId = GetUserId();
            var result = await _profileService.CreateProfile(userId, profileDto);
            if (result == null) return BadRequest("Maximum profiles (5) reached.");
            return Ok(result);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProfile(Guid id, ProfileUpdateDto profileDto)
        {
            var userId = GetUserId();
            var result = await _profileService.UpdateProfile(userId, id, profileDto);
            if (result == null) return NotFound("Profile not found.");
            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProfile(Guid id)
        {
            var userId = GetUserId();
            var result = await _profileService.DeleteProfile(userId, id);
            if (!result) return BadRequest("Cannot delete profile. It may not exist or it's the last profile.");
            return Ok(new { message = "Profile deleted successfully" });
        }

        private Guid GetUserId()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) throw new UnauthorizedAccessException();
            return Guid.Parse(userIdClaim);
        }
    }
}
