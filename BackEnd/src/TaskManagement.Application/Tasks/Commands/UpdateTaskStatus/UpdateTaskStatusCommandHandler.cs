using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Domain.Enums;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Domain.Events;

namespace TaskManagement.Application.Tasks.Commands.UpdateTaskStatus;

public class UpdateTaskStatusCommandHandler : IRequestHandler<UpdateTaskStatusCommand, bool>
{
    private readonly IApplicationDbContext _context;
    private readonly IMediator _mediator;
    private readonly ICurrentUserService _currentUser;

    public UpdateTaskStatusCommandHandler(IApplicationDbContext context, IMediator mediator, ICurrentUserService currentUser)
    {
        _context = context;
        _mediator = mediator;
        _currentUser = currentUser;
    }

    public async Task<bool> Handle(UpdateTaskStatusCommand request, CancellationToken cancellationToken)
    {
        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);

        if (task == null)
            return false;

        // Authorization: only Manager or assigned user can update status
        var role = _currentUser.Role;
        var userId = _currentUser.UserId;
        if (!(role == UserRole.Manager || (userId.HasValue && task.AssignedToUserId == userId.Value)))
            return false;

        var oldStatus = task.Status;
        var newStatus = Enum.Parse<Task_Status>(request.Status);
        
        task.Status = newStatus;
        await _context.SaveChangesAsync(cancellationToken);

        // Raise domain event
        await _mediator.Publish(new TaskStatusChangedEvent(task, oldStatus, newStatus), cancellationToken);

        return true;
    }
}
