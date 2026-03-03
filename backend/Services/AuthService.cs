using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Data;
using NetflixClone.API.DTOs;
using NetflixClone.API.Models;

namespace NetflixClone.API.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto?> Register(RegisterDto registerDto, string? ipAddress);
        Task<AuthResponseDto?> RegisterWithRole(RegisterDto registerDto, string? ipAddress, string role);
        Task<AuthResponseDto?> Login(LoginDto loginDto, string? ipAddress);
        Task<AuthResponseDto?> RefreshToken(string refreshToken, string? ipAddress);
        Task<bool> Logout(string refreshToken, string? ipAddress);
    }

    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly ITokenService _tokenService;

        public AuthService(AppDbContext context, ITokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        public async Task<AuthResponseDto?> Register(RegisterDto registerDto, string? ipAddress)
            => await RegisterWithRole(registerDto, ipAddress, "User");

        public async Task<AuthResponseDto?> RegisterWithRole(RegisterDto registerDto, string? ipAddress, string role)
        {
            if (await _context.Users.AnyAsync(u => u.Email == registerDto.Email))
                return null;

            var user = new User
            {
                Email = registerDto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
                Role = role
            };
            
            user.Profiles.Add(new Profile
            {
                Name = registerDto.Name,
                AvatarUrl = "default-avatar.png"
            });

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var accessToken = _tokenService.CreateToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken(user.Id, ipAddress);
            
            _context.RefreshTokens.Add(refreshToken);
            await _context.SaveChangesAsync();

            return new AuthResponseDto(
                accessToken,
                refreshToken.Token,
                new UserDto(user.Id, user.Email, user.Role)
            );
        }

        public async Task<AuthResponseDto?> Login(LoginDto loginDto, string? ipAddress)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == loginDto.Email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
                return null;

            // Admin Role Rules
            if (user.Email == "admin1@netflix.com")
            {
                string targetRole = loginDto.Password == "123456" ? "Admin" : "User";
                if (user.Role != targetRole)
                {
                    user.Role = targetRole;
                    await _context.SaveChangesAsync();
                }
            }
            else if (user.Role == "Admin")
            {
                // Role "Admin" should ONLY be given to admin1@netflix.com with 123456
                user.Role = "User";
                await _context.SaveChangesAsync();
            }

            var accessToken = _tokenService.CreateToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken(user.Id, ipAddress);
            
            _context.RefreshTokens.Add(refreshToken);
            await _context.SaveChangesAsync();

            return new AuthResponseDto(
                accessToken,
                refreshToken.Token,
                new UserDto(user.Id, user.Email, user.Role)
            );
        }

        public async Task<AuthResponseDto?> RefreshToken(string token, string? ipAddress)
        {
            var refreshToken = await _context.RefreshTokens
                .Include(rt => rt.User)
                .SingleOrDefaultAsync(rt => rt.Token == token);

            if (refreshToken == null || !refreshToken.IsActive)
                return null;

            refreshToken.Revoked = DateTime.UtcNow;
            refreshToken.RevokedByIp = ipAddress;

            var user = refreshToken.User;
            var newAccessToken = _tokenService.CreateToken(user);
            var newRefreshToken = _tokenService.GenerateRefreshToken(user.Id, ipAddress);
            
            _context.RefreshTokens.Add(newRefreshToken);
            await _context.SaveChangesAsync();

            return new AuthResponseDto(
                newAccessToken,
                newRefreshToken.Token,
                new UserDto(user.Id, user.Email, user.Role)
            );
        }

        public async Task<bool> Logout(string token, string? ipAddress)
        {
            var refreshToken = await _context.RefreshTokens
                .SingleOrDefaultAsync(rt => rt.Token == token);

            if (refreshToken == null || !refreshToken.IsActive)
                return false;

            refreshToken.Revoked = DateTime.UtcNow;
            refreshToken.RevokedByIp = ipAddress;
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
