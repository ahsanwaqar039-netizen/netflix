using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NetflixClone.API.DTOs;
using NetflixClone.API.Models;
using NetflixClone.API.Services;

namespace NetflixClone.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ContentController : ControllerBase
    {
        private readonly IContentService _contentService;

        public ContentController(IContentService contentService)
        {
            _contentService = contentService;
        }

        [HttpGet]
        public async Task<ActionResult<PaginatedResponse<ContentDTO>>> GetPaginated(
            [FromQuery] string? genre, 
            [FromQuery] ContentType? type, 
            [FromQuery] int? year, 
            [FromQuery] int page = 1, 
            [FromQuery] int pageSize = 20)
        {
            var result = await _contentService.GetPaginatedContentAsync(genre, type, year, page, pageSize);
            return Ok(result);
        }

        [HttpGet("featured")]
        public async Task<ActionResult<IEnumerable<ContentDTO>>> GetFeatured()
        {
            var result = await _contentService.GetFeaturedContentAsync();
            return Ok(result);
        }

        [HttpGet("trending")]
        public async Task<ActionResult<IEnumerable<ContentDTO>>> GetTrending()
        {
            var result = await _contentService.GetTrendingContentAsync();
            return Ok(result);
        }

        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<ContentDTO>>> Search([FromQuery] string q)
        {
            if (string.IsNullOrWhiteSpace(q)) return BadRequest("Query cannot be empty");
            var result = await _contentService.GetSearchContentAsync(q);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ContentDTO>> GetById(Guid id)
        {
            var content = await _contentService.GetByIdAsync(id);
            if (content == null) return NotFound();
            return Ok(content);
        }
    }
}
