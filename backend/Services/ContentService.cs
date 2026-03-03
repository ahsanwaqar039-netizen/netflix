using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.Models;
using NetflixClone.API.DTOs;
using AutoMapper;

namespace NetflixClone.API.Services
{
    public interface IContentService
    {
        Task<PaginatedResponse<ContentDTO>> GetPaginatedContentAsync(string? genre, ContentType? type, int? year, int pageNumber, int pageSize);
        Task<IEnumerable<ContentDTO>> GetFeaturedContentAsync();
        Task<IEnumerable<ContentDTO>> GetTrendingContentAsync();
        Task<IEnumerable<ContentDTO>> GetSearchContentAsync(string query);
        Task<ContentDTO?> GetByIdAsync(Guid id);
    }

    public class ContentService : IContentService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public ContentService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResponse<ContentDTO>> GetPaginatedContentAsync(string? genre, ContentType? type, int? year, int pageNumber, int pageSize)
        {
            var query = _context.Contents.AsQueryable();

            if (!string.IsNullOrEmpty(genre))
                query = query.Where(c => c.Genre.ToLower() == genre.ToLower());

            if (type.HasValue)
                query = query.Where(c => c.Type == type.Value);

            if (year.HasValue)
                query = query.Where(c => c.ReleaseYear == year.Value);

            var totalItems = await query.CountAsync();
            var items = await query.Skip((pageNumber - 1) * pageSize)
                                   .Take(pageSize)
                                   .ToListAsync();

            return new PaginatedResponse<ContentDTO>
            {
                Items = _mapper.Map<IEnumerable<ContentDTO>>(items),
                TotalItems = totalItems,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }

        public async Task<IEnumerable<ContentDTO>> GetFeaturedContentAsync()
        {
            var items = await _context.Contents
                .OrderByDescending(c => c.CreatedAt)
                .Take(5)
                .ToListAsync();

            return _mapper.Map<IEnumerable<ContentDTO>>(items);
        }

        public async Task<IEnumerable<ContentDTO>> GetTrendingContentAsync()
        {
            var items = await _context.Contents
                .OrderByDescending(c => c.WatchCount)
                .Take(10)
                .ToListAsync();

            return _mapper.Map<IEnumerable<ContentDTO>>(items);
        }

        public async Task<IEnumerable<ContentDTO>> GetSearchContentAsync(string query)
        {
            var items = await _context.Contents
                .Where(c => c.Title.ToLower().Contains(query.ToLower()) || 
                            c.Description.ToLower().Contains(query.ToLower()))
                .Take(20)
                .ToListAsync();

            return _mapper.Map<IEnumerable<ContentDTO>>(items);
        }

        public async Task<ContentDTO?> GetByIdAsync(Guid id)
        {
            var item = await _context.Contents.FindAsync(id);
            return item == null ? null : _mapper.Map<ContentDTO>(item);
        }
    }
}
