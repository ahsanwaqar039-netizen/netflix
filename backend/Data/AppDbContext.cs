using Microsoft.EntityFrameworkCore;
using NetflixClone.API.Models;

namespace NetflixClone.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Profile> Profiles { get; set; }
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<Content> Contents { get; set; }
        public DbSet<WatchProgress> WatchProgresses { get; set; }
        public DbSet<WatchlistItem> WatchlistItems { get; set; }
        public DbSet<Rating> Ratings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Profile>()
                .HasOne(p => p.User)
                .WithMany(u => u.Profiles)
                .HasForeignKey(p => p.UserId);

            modelBuilder.Entity<RefreshToken>()
                .HasOne(rt => rt.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(rt => rt.UserId);

            // WatchProgress Configuration
            modelBuilder.Entity<WatchProgress>()
                .HasOne(wp => wp.Profile)
                .WithMany(p => p.WatchProgresses)
                .HasForeignKey(wp => wp.ProfileId);

            modelBuilder.Entity<WatchProgress>()
                .HasOne(wp => wp.Content)
                .WithMany(c => c.WatchProgresses)
                .HasForeignKey(wp => wp.ContentId);

            // WatchlistItem Configuration
            modelBuilder.Entity<WatchlistItem>()
                .HasOne(wi => wi.Profile)
                .WithMany(p => p.WatchlistItems)
                .HasForeignKey(wi => wi.ProfileId);

            modelBuilder.Entity<WatchlistItem>()
                .HasOne(wi => wi.Content)
                .WithMany(c => c.WatchlistItems)
                .HasForeignKey(wi => wi.ContentId);

            // Rating Configuration
            modelBuilder.Entity<Rating>()
                .HasOne(r => r.Profile)
                .WithMany(p => p.Ratings)
                .HasForeignKey(r => r.ProfileId);

            modelBuilder.Entity<Rating>()
                .HasOne(r => r.Content)
                .WithMany(c => c.Ratings)
                .HasForeignKey(r => r.ContentId);
        }
    }
}
