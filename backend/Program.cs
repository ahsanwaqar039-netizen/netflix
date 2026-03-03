using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NetflixClone.API.Data;
using NetflixClone.API.Services;
using NetflixClone.API.Middleware;
using NetflixClone.API.Hubs;
using NetflixClone.API.Mapping;
using Microsoft.OpenApi.Models;
using Amazon.S3;
using NetflixClone.API.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Netflix Clone API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            var allowedOrigins = new[]
            {
                "http://localhost:3000",   // dev
                "http://localhost",         // nginx (Docker)
                "http://frontend:3000"     // internal Docker network
            };
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials();
        });
});

builder.Services.AddHealthChecks()
    .AddNpgSql(builder.Configuration.GetConnectionString("DefaultConnection") ?? string.Empty,
               name: "postgres",
               tags: ["db", "sql"])
    .AddRedis(builder.Configuration["Redis:Configuration"] ?? "redis:6379",
              name: "redis",
              tags: ["cache"]);

builder.Services.AddSignalR();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddAutoMapper(typeof(MappingProfile));

builder.Services.AddDefaultAWSOptions(builder.Configuration.GetAWSOptions());
builder.Services.AddAWSService<IAmazonS3>();

var jwtKey = builder.Configuration["JWT:Key"] ?? "Your_Super_Secret_Key_That_Is_Now_At_Least_64_Characters_Long_For_SHA512_Support_1234567890";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["JWT:Issuer"] ?? "NetflixClone",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["JWT:Audience"] ?? "NetflixClone",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero,
        RoleClaimType = ClaimTypes.Role
    };
});

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IContentService, ContentService>();
builder.Services.AddScoped<IProfileService, ProfileService>();
builder.Services.AddScoped<IAdminService, AdminService>();
builder.Services.AddScoped<IStreamService, StreamService>();
builder.Services.AddScoped<IWatchService, WatchService>();
builder.Services.AddScoped<IWatchlistService, WatchlistService>();
builder.Services.AddScoped<IRatingService, RatingService>();

builder.Services.AddHttpClient<IRecommendationService, RecommendationService>();

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
});

var app = builder.Build();

app.UseMiddleware<ErrorHandlingMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseRouting();
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");

// Minimal health endpoint (does not require auth)
app.MapHealthChecks("/health");

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try {
        var context = services.GetRequiredService<AppDbContext>();
        
        // Manual schema ensures for local DB (bypass EF InitialCreate conflict)
        try {
            context.Database.ExecuteSqlRaw("ALTER TABLE \"Contents\" ADD COLUMN IF NOT EXISTS \"BackgroundImageUrl\" text; ALTER TABLE \"Contents\" ADD COLUMN IF NOT EXISTS \"Cast\" text; ALTER TABLE \"Contents\" ADD COLUMN IF NOT EXISTS \"WatchCount\" bigint DEFAULT 0;");
            context.Database.ExecuteSqlRaw("CREATE TABLE IF NOT EXISTS \"__EFMigrationsHistory\" ( \"MigrationId\" character varying(150) NOT NULL, \"ProductVersion\" character varying(32) NOT NULL, CONSTRAINT \"PK___EFMigrationsHistory\" PRIMARY KEY (\"MigrationId\") );");
            context.Database.ExecuteSqlRaw("INSERT INTO \"__EFMigrationsHistory\" (\"MigrationId\", \"ProductVersion\") VALUES ('20260302002106_InitialCreate', '8.0.0') ON CONFLICT DO NOTHING;");
        } catch {}

        context.Database.Migrate();
    } catch (Exception ex) {
        Console.WriteLine($"An error occurred migrating the DB: {ex.Message}");
    }

    using (var scope2 = app.Services.CreateScope())
    {
        var services2 = scope2.ServiceProvider;
        try {
            var context = services2.GetRequiredService<AppDbContext>();
            var admin1User = context.Users.FirstOrDefault(u => u.Email == "admin1@netflix.com");
            if (admin1User == null) {
                admin1User = new User {
                    Id = Guid.NewGuid(),
                    Email = "admin1@netflix.com",
                    Role = "Admin",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("123456")
                };
                admin1User.Profiles.Add(new Profile { Name = "Admin", AvatarUrl = "default-avatar.png" });
                context.Users.Add(admin1User);
                context.SaveChanges();
                Console.WriteLine("Created admin1@netflix.com with Admin role.");
            } else if (admin1User.Role != "Admin") {
                admin1User.Role = "Admin";
                context.SaveChanges();
                Console.WriteLine("Promoted admin1@netflix.com to Admin role.");
            }
        } catch (Exception ex) {
            Console.WriteLine($"An error occurred seeding the DB: {ex.Message}");
        }
    }
}

app.Run();
