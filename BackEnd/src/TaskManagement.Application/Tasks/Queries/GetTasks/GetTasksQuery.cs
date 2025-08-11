using MediatR;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Tasks.Queries.GetTasks;

public class GetTasksQuery : IRequest<List<TaskDto>>
{
    public string? Q { get; set; }
    public string? Status { get; set; }
    public Guid? AssigneeId { get; set; }
    public string? Priority { get; set; }
}


