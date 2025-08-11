using MediatR;

namespace TaskManagement.Application.Tasks.Commands.UpdateTaskStatus;

public class UpdateTaskStatusCommand : IRequest<bool>
{
    public Guid Id { get; set; }
    public string Status { get; set; } = default!;
}


