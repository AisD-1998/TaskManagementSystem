using MediatR;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Tasks.Commands.CreateTask;

public class CreateTaskCommandHandler : IRequestHandler<CreateTaskCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateTaskCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<Guid> Handle(CreateTaskCommand request, CancellationToken cancellationToken)
    {
        var entity = new TaskItem
        {
            Title = request.Title,
            Description = request.Description,
            DueDate = request.DueDate,
            CompletedDate = request.CompletedDate,
            Priority = Enum.TryParse<TaskPriority>(request.Priority, true, out var prio) ? prio : TaskPriority.Low,
            Status = Enum.TryParse<Task_Status>(request.Status, true, out var st) ? st : Task_Status.ToDo,
            ProjectId = request.ProjectId,
            AssignedToUserId = request.AssignedToUserId
        };
        _context.Tasks.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }
}


