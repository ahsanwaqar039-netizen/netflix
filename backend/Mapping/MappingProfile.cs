using AutoMapper;
using NetflixClone.API.Models;
using NetflixClone.API.DTOs;

namespace NetflixClone.API.Mapping
{
    public class MappingProfile : AutoMapper.Profile
    {
        public MappingProfile()
        {
            CreateMap<Content, ContentDTO>();
            CreateMap<ContentCreateDTO, Content>();
            
            CreateMap<WatchProgress, WatchProgressDTO>().ReverseMap();
            CreateMap<Rating, RatingDTO>().ReverseMap();
            CreateMap<WatchlistItem, WatchlistItemDTO>().ReverseMap();
            CreateMap<User, UserDto>();
        }
    }
}
