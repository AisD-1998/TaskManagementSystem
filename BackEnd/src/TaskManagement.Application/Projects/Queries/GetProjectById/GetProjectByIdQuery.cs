using MediatR;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Projects.Queries.GetProjectById;

public class GetProjectByIdQuery : IRequest<ProjectDto>
{
    public Guid Id { get; set; }
}


