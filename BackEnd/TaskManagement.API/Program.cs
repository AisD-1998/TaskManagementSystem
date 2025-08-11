using Microsoft.OpenApi.Models;
using TaskManagement.Application;
using TaskManagement.Infrastructure;
using TaskManagement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using TaskManagement.API.Authorization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add Services
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// JWT Authentication
var jwtSection = builder.Configuration.GetSection("Jwt");
var jwtIssuer = jwtSection["Issuer"] ?? "TaskManager";
var jwtAudience = jwtSection["Audience"] ?? "TaskManagerClient";
var jwtKey = jwtSection["Key"] ?? "zLsp5o7+NpcP1s/LWYnGB1VFTuIOfQXj3LquDv4fsp6nzjEFMIoUR7vyDgWXDQbSnwgykr4rZgNHxX/lgu5dCg==";

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("ManagerOnly", policy => policy.RequireRole("Manager"));
    options.AddPolicy("AssignedToUserOrManager", policy => policy.AddRequirements(new AssignedToUserOrManagerRequirement()));
    options.AddPolicy("ProjectVisibleToUser", policy => policy.AddRequirements(new ProjectVisibleToUserRequirement()));
});

// Handlers (scoped)
builder.Services.AddScoped<IAuthorizationHandler, AssignedToUserOrManagerHandler>();
builder.Services.AddScoped<IAuthorizationHandler, ProjectVisibleToUserHandler>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("frontend", policy =>
        policy.WithOrigins("http://localhost:3000", "http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// Swagger config
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Task Management API",
        Version = "v1"
    });
});

var app = builder.Build();

// Middleware
app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "TaskManagement.API v1");
        options.RoutePrefix = string.Empty; // open at root
    });
}

app.UseHttpsRedirection();
app.UseCors("frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Apply migrations and seed on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    DbSeeder.Seed(db, config);
}

app.Run();

public partial class Program { }


