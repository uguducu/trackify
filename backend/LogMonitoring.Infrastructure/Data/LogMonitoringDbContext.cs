using LogMonitoring.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LogMonitoring.Infrastructure.Data;

public class LogMonitoringDbContext : DbContext
{
    public LogMonitoringDbContext(DbContextOptions<LogMonitoringDbContext> options) 
        : base(options)
    {
    }

    public DbSet<LogSource> LogSources { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<LogSource>(entity =>
        {
            entity.ToTable("LogSources");
            
            entity.HasKey(e => e.Id);
            
            entity.Property(e => e.ProjectName)
                .IsRequired()
                .HasMaxLength(255);
            
            entity.HasIndex(e => e.ProjectName)
                .IsUnique();
            
            entity.Property(e => e.EncryptedConnectionString)
                .IsRequired();
            
            entity.Property(e => e.Description)
                .HasMaxLength(1000);
            
            entity.Property(e => e.CreatedBy)
                .IsRequired()
                .HasMaxLength(255);
            
            entity.Property(e => e.CreatedAt)
                .IsRequired();
            
            entity.HasIndex(e => e.CreatedBy);
            entity.HasIndex(e => e.CreatedAt);
        });
    }
}
