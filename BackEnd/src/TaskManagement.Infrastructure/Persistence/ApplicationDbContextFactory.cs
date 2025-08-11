using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace TaskManagement.Infrastructure.Persistence;

public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        var environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development";
        var basePath = Directory.GetCurrentDirectory();

        var configuration = new ConfigurationBuilder()
            .SetBasePath(basePath)
            .AddJsonFile(Path.Combine("TaskManagement.API", "appsettings.json"), optional: true)
            .AddJsonFile(Path.Combine("TaskManagement.API", $"appsettings.{environment}.json"), optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? "Server=db,1433;Database=TaskManagementDb;User ID=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true";

        // If running the EF CLI on the host (not in container), 'db' won't resolve. Rewrite to localhost.
        var runningInContainer = Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER");
        if (!string.Equals(runningInContainer, "true", StringComparison.OrdinalIgnoreCase))
        {
            if (connectionString.Contains("Server=db"))
            {
                connectionString = connectionString.Replace("Server=db,1433", "Server=localhost,1433");
                connectionString = connectionString.Replace("Server=db;", "Server=localhost,1433;");
            }
        }

        var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
        optionsBuilder.UseSqlServer(connectionString, o => o.EnableRetryOnFailure());

        return new ApplicationDbContext(optionsBuilder.Options);
    }
}


