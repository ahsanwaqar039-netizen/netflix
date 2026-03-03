# =============================================================================
# Stage 1: Restore — cache NuGet packages as a separate layer
# =============================================================================
FROM mcr.microsoft.com/dotnet/sdk:8.0-alpine AS restore
WORKDIR /src

# Copy project file and restore dependencies (layer cached until .csproj changes)
COPY *.csproj ./
RUN dotnet restore --runtime linux-musl-x64

# =============================================================================
# Stage 2: Build & Publish — compile in Release mode
# =============================================================================
FROM restore AS publish
COPY . ./
RUN dotnet publish -c Release \
    --runtime linux-musl-x64 \
    --self-contained false \
    --no-restore \
    -o /app/publish

# =============================================================================
# Stage 3: Runtime — minimal ASP.NET image (alpine)
# =============================================================================
FROM mcr.microsoft.com/dotnet/aspnet:8.0-alpine AS runtime

# Install curl for health-checks (minimal footprint)
RUN apk add --no-cache curl

# Create a non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy published output from publish stage
COPY --from=publish --chown=appuser:appgroup /app/publish ./

# Drop to non-root user
USER appuser

# Bind on port 5000 (internal only — exposed to the private Docker network)
ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

ENTRYPOINT ["dotnet", "NetflixClone.API.dll"]
