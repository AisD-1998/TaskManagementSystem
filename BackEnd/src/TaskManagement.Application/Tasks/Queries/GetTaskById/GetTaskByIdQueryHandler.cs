using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Tasks.Queries.GetTaskById;

public class GetTaskByIdQueryHandler : IRequestHandler<GetTaskByIdQuery, TaskDto>
{
    private readonly IApplicationDbContext _context;
    public GetTaskByIdQueryHandler(IApplicationDbContext context) { _context = context; }

    public async Task<TaskDto> Handle(GetTaskByIdQuery request, CancellationToken cancellationToken)
    {
        var t = await _context.Tasks.AsNoTracking().FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);
        if (t is null) return null!;
        return new TaskDto
        {
            Id = t.Id,
            Title = t.Title,
            Description = t.Description,
            DueDate = t.DueDate,
            CompletedDate = t.CompletedDate,
            Priority = t.Priority.ToString(),
            Status = t.Status.ToString(),
            ProjectId = t.ProjectId,
            AssignedToUserId = t.AssignedToUserId,
            AssignedToName = await _context.Users.Where(u => u.Id == t.AssignedToUserId).Select(u => u.Name).FirstOrDefaultAsync(cancellationToken),
            ProjectName = await _context.Projects.Where(p => p.Id == t.ProjectId).Select(p => p.Name).FirstOrDefaultAsync(cancellationToken)
        };
    }
}


