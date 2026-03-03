namespace NetflixClone.API.DTOs
{
    public record ProfileCreateDto(string Name, string? AvatarUrl);
    public record ProfileUpdateDto(string Name, string? AvatarUrl);
    public record ProfileResponseDto(Guid Id, string Name, string AvatarUrl);
}
