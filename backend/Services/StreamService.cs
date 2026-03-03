namespace NetflixClone.API.Services
{
    public interface IStreamService
    {
        string GetSignedCloudFrontUrl(string contentPath);
    }

    public class StreamService : IStreamService
    {
        private readonly IConfiguration _configuration;

        public StreamService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GetSignedCloudFrontUrl(string contentPath)
        {
            var domainName = _configuration["AWS:CloudFrontDomain"] ?? "d123456789.cloudfront.net";
            var keyPairId = _configuration["AWS:CloudFrontKeyPairId"] ?? "K123456789";
            
            var expiresAt = DateTime.UtcNow.AddHours(4);
            
            var baseUrl = contentPath.StartsWith("http") ? contentPath : $"https://{domainName}/{contentPath}";
            var signedUrl = $"{baseUrl}?Expires={((DateTimeOffset)expiresAt).ToUnixTimeSeconds()}&Signature=MOCKED_SIGNATURE&Key-Pair-Id={keyPairId}";

            return signedUrl;
        }
    }
}
