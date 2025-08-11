using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Application.Common.Models;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Tasks.Queries.GetTasks;

public class GetTasksQueryHandler : IRequestHandler<GetTasksQuery, List<TaskDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;

    public GetTasksQueryHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<List<TaskDto>> Handle(GetTasksQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Tasks
            .AsNoTracking()
            .AsQueryable();

        // Server-side restriction for TeamMember: only tasks assigned to them
        var userId = _currentUser.UserId;
        var role = _currentUser.Role;
        if (userId.HasValue && role == UserRole.TeamMember)
        {
            query = query.Where(t => t.AssignedToUserId == userId.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Q))
        {
            var q = request.Q.ToLower();
            query = query.Where(t => t.Title.ToLower().Contains(q) || t.Description.ToLower().Contains(q));
        }

        if (!string.IsNullOrWhiteSpace(request.Status) && Enum.TryParse<Task_Status>(request.Status, true, out var status))
        {
            query = query.Where(t => t.Status == status);
        }

        if (!string.IsNullOrWhiteSpace(request.Priority) && Enum.TryParse<TaskPriority>(request.Priority, true, out var priority))
        {
            query = query.Where(t => t.Priority == priority);
        }

        if (request.AssigneeId.HasValue)
        {
            query = query.Where(t => t.AssignedToUserId == request.AssigneeId);
        }

        return await query
            .Select(task => new TaskDto
            {
                Id = task.Id,
                Title = task.Title,
                Description = task.Description,
                DueDate = task.DueDate,
                CompletedDate = task.CompletedDate,
                Priority = task.Priority.ToString(),
                Status = task.Status.ToString(),
                AssignedToUserId = task.AssignedToUserId,
                ProjectId = task.ProjectId,
                AssignedToName = _context.Users.Where(u => u.Id == task.AssignedToUserId).Select(u => u.Name).FirstOrDefault(),
                ProjectName = _context.Projects.Where(p => p.Id == task.ProjectId).Select(p => p.Name).FirstOrDefault()
            })
            .ToListAsync(cancellationToken);
    }
}
