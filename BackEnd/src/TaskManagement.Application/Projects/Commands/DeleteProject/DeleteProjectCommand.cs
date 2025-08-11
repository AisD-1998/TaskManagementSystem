using MediatR;

namespace TaskManagement.Application.Projects.Commands.DeleteProject;

public class DeleteProjectCommand : IRequest<bool>
{
    public Guid Id { get; set; }
}


