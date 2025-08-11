using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using TaskManagement.Domain.Enums;
using TaskManagement.Infrastructure.Persistence;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly IConfiguration _config;
    public AuthController(ApplicationDbContext db, IConfiguration config)
    {
        _db = db; _config = config;
    }

    public record LoginRequest(string Email, string Password);
    public record LoginResponse(string Token, Guid UserId, string Role, string Name, string Email);

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest("Email and password are required");

        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == request.Email, ct);
        if (user is null) return Unauthorized();

        using var sha = System.Security.Cryptography.SHA256.Create();
        var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(request.Password));
        var hash = Convert.ToHexString(bytes);
        if (!string.Equals(hash, user.PasswordHash, StringComparison.OrdinalIgnoreCase)) return Unauthorized();
        if (user.Status != UserStatus.Active) return Forbid();

        var jwtSection = _config.GetSection("Jwt");
        var issuer = jwtSection["Issuer"] ?? "TaskManager";
        var audience = jwtSection["Audience"] ?? "TaskManagerClient";
        var key = jwtSection["Key"] ?? "dev_secret_change_me";

        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        };

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var creds = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(issuer: issuer, audience: audience, claims: claims, expires: DateTime.UtcNow.AddHours(8), signingCredentials: creds);
        var jwt = new JwtSecurityTokenHandler().WriteToken(token);

        return Ok(new LoginResponse(jwt, user.Id, user.Role.ToString(), user.Name, user.Email));
    }

    public record ChangePasswordRequest(string? CurrentPassword, string NewPassword);

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request, CancellationToken ct)
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(sub, out var userId)) return Unauthorized();
        if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 6) return BadRequest("New password must be at least 6 characters");

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return Unauthorized();

        if (!string.IsNullOrEmpty(request.CurrentPassword))
        {
            using var sha = System.Security.Cryptography.SHA256.Create();
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(request.CurrentPassword));
            var hash = Convert.ToHexString(bytes);
            if (!string.Equals(hash, user.PasswordHash, StringComparison.OrdinalIgnoreCase)) return Forbid();
        }

        using (var sha = System.Security.Cryptography.SHA256.Create())
        {
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(request.NewPassword));
            user.PasswordHash = Convert.ToHexString(bytes);
        }
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }
}


