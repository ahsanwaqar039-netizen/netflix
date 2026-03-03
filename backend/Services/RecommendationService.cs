using System.Text;
using System.Text.Json;

namespace NetflixClone.API.Services
{
    public interface IRecommendationService
    {
        Task<List<Guid>> GetForYouAsync(Guid profileId);
        Task<List<Guid>> GetSimilarAsync(Guid contentId);
        Task<List<Guid>> GetTrendingAsync();
        Task TrainModelAsync();
    }

    public class RecommendationService : IRecommendationService
    {
        private readonly HttpClient _httpClient;
        private readonly ILogger<RecommendationService> _logger;
        private readonly IConfiguration _configuration;

        public RecommendationService(HttpClient httpClient, ILogger<RecommendationService> logger, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _logger = logger;
            _configuration = configuration;
            
            var baseUrl = _configuration["AI_SERVICE_URL"] ?? "http://ai-service:8000";
            _httpClient.BaseAddress = new Uri(baseUrl);
        }

        public async Task<List<Guid>> GetForYouAsync(Guid profileId)
        {
            try
            {
                var content = new StringContent(JsonSerializer.Serialize(new { profileId }), Encoding.UTF8, "application/json");
                var response = await _httpClient.PostAsync("/recommend/for-you", content);
                response.EnsureSuccessStatusCode();

                var json = await response.Content.ReadAsStringAsync();
                var result = JsonSerializer.Deserialize<RecommendationResponse>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                return result?.Recommendations.Select(r => Guid.Parse(r.ContentId)).ToList() ?? new List<Guid>();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching personalized recommendations");
                return new List<Guid>();
            }
        }

        public async Task<List<Guid>> GetSimilarAsync(Guid contentId)
        {
            try
            {
                var content = new StringContent(JsonSerializer.Serialize(new { contentId }), Encoding.UTF8, "application/json");
                var response = await _httpClient.PostAsync("/recommend/similar", content);
                response.EnsureSuccessStatusCode();

                var json = await response.Content.ReadAsStringAsync();
                var result = JsonSerializer.Deserialize<SimilarResponse>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                return result?.Similar.Select(r => Guid.Parse(r.ContentId)).ToList() ?? new List<Guid>();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching similar content");
                return new List<Guid>();
            }
        }

        public async Task<List<Guid>> GetTrendingAsync()
        {
            try
            {
                var response = await _httpClient.GetAsync("/recommend/trending");
                response.EnsureSuccessStatusCode();

                var json = await response.Content.ReadAsStringAsync();
                var result = JsonSerializer.Deserialize<TrendingResponse>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                return result?.Trending.Select(r => Guid.Parse(r.ContentId)).ToList() ?? new List<Guid>();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching trending content");
                return new List<Guid>();
            }
        }

        public async Task TrainModelAsync()
        {
            try
            {
                var response = await _httpClient.PostAsync("/model/train", null);
                response.EnsureSuccessStatusCode();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error triggering model training");
            }
        }

        private class RecommendationResponse
        {
            public List<RecommendationItem> Recommendations { get; set; } = new();
        }

        private class SimilarResponse
        {
            public List<RecommendationItem> Similar { get; set; } = new();
        }

        private class TrendingResponse
        {
            public List<TrendingItem> Trending { get; set; } = new();
        }

        private class RecommendationItem
        {
            public string ContentId { get; set; } = string.Empty;
            public double Score { get; set; }
        }

        private class TrendingItem
        {
            public string ContentId { get; set; } = string.Empty;
            public int Watches { get; set; }
        }
    }
}
