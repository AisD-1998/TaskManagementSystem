using System.Security.Claims;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Common.Interfaces;

public interface ICurrentUserService
{
    Guid? UserId { get; }
    UserRole? Role { get; }
    ClaimsPrincipal? Principal { get; }
}


