using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.DTOs;
using NetflixClone.API.Models;

namespace NetflixClone.API.Services
{
    public interface IProfileService
    {
        Task<IEnumerable<ProfileResponseDto>> GetProfiles(Guid userId);
        Task<ProfileResponseDto?> CreateProfile(Guid userId, ProfileCreateDto profileDto);
        Task<ProfileResponseDto?> UpdateProfile(Guid userId, Guid profileId, ProfileUpdateDto profileDto);
        Task<bool> DeleteProfile(Guid userId, Guid profileId);
    }

    public class ProfileService : IProfileService
    {
        private readonly AppDbContext _context;

        public ProfileService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ProfileResponseDto>> GetProfiles(Guid userId)
        {
            return await _context.Profiles
                .Where(p => p.UserId == userId)
                .Select(p => new ProfileResponseDto(p.Id, p.Name, p.AvatarUrl))
                .ToListAsync();
        }

        public async Task<ProfileResponseDto?> CreateProfile(Guid userId, ProfileCreateDto profileDto)
        {
            var profileCount = await _context.Profiles.CountAsync(p => p.UserId == userId);
            if (profileCount >= 5) return null;

            var profile = new Profile
            {
                Name = profileDto.Name,
                AvatarUrl = profileDto.AvatarUrl ?? "default-avatar.png",
                UserId = userId
            };

            _context.Profiles.Add(profile);
            await _context.SaveChangesAsync();

            return new ProfileResponseDto(profile.Id, profile.Name, profile.AvatarUrl);
        }

        public async Task<ProfileResponseDto?> UpdateProfile(Guid userId, Guid profileId, ProfileUpdateDto profileDto)
        {
            var profile = await _context.Profiles
                .FirstOrDefaultAsync(p => p.Id == profileId && p.UserId == userId);

            if (profile == null) return null;

            profile.Name = profileDto.Name;
            if (!string.IsNullOrEmpty(profileDto.AvatarUrl))
            {
                profile.AvatarUrl = profileDto.AvatarUrl;
            }

            await _context.SaveChangesAsync();

            return new ProfileResponseDto(profile.Id, profile.Name, profile.AvatarUrl);
        }

        public async Task<bool> DeleteProfile(Guid userId, Guid profileId)
        {
            var profileCount = await _context.Profiles.CountAsync(p => p.UserId == userId);
            if (profileCount <= 1) return false;

            var profile = await _context.Profiles
                .FirstOrDefaultAsync(p => p.Id == profileId && p.UserId == userId);

            if (profile == null) return false;

            _context.Profiles.Remove(profile);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}
