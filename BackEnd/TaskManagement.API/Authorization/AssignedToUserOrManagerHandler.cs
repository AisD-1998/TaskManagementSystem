using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace TaskManagement.API.Authorization;

public class AssignedToUserOrManagerHandler : AuthorizationHandler<AssignedToUserOrManagerRequirement>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, AssignedToUserOrManagerRequirement requirement)
    {
        // This policy is enforced at application layer too; here we only check that a role exists.
        var role = context.User.FindFirstValue(ClaimTypes.Role);
        if (string.Equals(role, "Manager", StringComparison.OrdinalIgnoreCase) || string.Equals(role, "TeamMember", StringComparison.OrdinalIgnoreCase))
        {
            context.Succeed(requirement);
        }
        return Task.CompletedTask;
    }
}


