using MediatR;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Tasks.Queries.GetTaskById;

public class GetTaskByIdQuery : IRequest<TaskDto>
{
    public Guid Id { get; set; }
}


