using MediatR;

namespace TaskManagement.Application.Tasks.Commands.UpdateTask;

public class UpdateTaskCommand : IRequest<bool>
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
    public string Priority { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid ProjectId { get; set; }
    public Guid? AssignedToUserId { get; set; }
}


