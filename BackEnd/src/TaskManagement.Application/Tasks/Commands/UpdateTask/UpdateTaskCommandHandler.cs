using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Tasks.Commands.UpdateTask;

public class UpdateTaskCommandHandler : IRequestHandler<UpdateTaskCommand, bool>
{
    private readonly IApplicationDbContext _context;
    public UpdateTaskCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<bool> Handle(UpdateTaskCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);
        if (entity is null) return false;
        entity.Title = request.Title;
        entity.Description = request.Description;
        entity.DueDate = request.DueDate;
        entity.CompletedDate = request.CompletedDate;
        if (Enum.TryParse<TaskPriority>(request.Priority, true, out var prio)) entity.Priority = prio;
        if (Enum.TryParse<Task_Status>(request.Status, true, out var st)) entity.Status = st;
        entity.ProjectId = request.ProjectId;
        entity.AssignedToUserId = request.AssignedToUserId;
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}


