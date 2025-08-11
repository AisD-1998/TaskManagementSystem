using Microsoft.AspNetCore.Authorization;

namespace TaskManagement.API.Authorization;

public class ProjectVisibleToUserHandler : AuthorizationHandler<ProjectVisibleToUserRequirement>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, ProjectVisibleToUserRequirement requirement)
    {
        // Placeholder: actual visibility enforced via data rules; allow if authenticated
        if (context.User?.Identity?.IsAuthenticated == true)
        {
            context.Succeed(requirement);
        }
        return Task.CompletedTask;
    }
}


