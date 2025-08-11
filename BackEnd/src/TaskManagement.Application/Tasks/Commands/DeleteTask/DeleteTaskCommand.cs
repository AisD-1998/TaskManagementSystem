using MediatR;

namespace TaskManagement.Application.Tasks.Commands.DeleteTask;

public class DeleteTaskCommand : IRequest<bool>
{
    public Guid Id { get; set; }
}


