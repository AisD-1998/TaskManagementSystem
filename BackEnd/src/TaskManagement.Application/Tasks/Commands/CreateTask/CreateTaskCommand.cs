using MediatR;

namespace TaskManagement.Application.Tasks.Commands.CreateTask;

public class CreateTaskCommand : IRequest<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
    public string Priority { get; set; } = "Low";
    public string Status { get; set; } = "ToDo";
    public Guid ProjectId { get; set; }
    public Guid? AssignedToUserId { get; set; }
}


