using TaskManagement.Domain.Enums;

namespace TaskManagement.Domain.Entities;

public class TaskItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = default!;
    public string Description { get; set; } = default!;
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
    public TaskPriority Priority { get; set; }
    public Task_Status Status { get; set; } = Task_Status.ToDo;

    public Guid ProjectId { get; set; }
    public Guid? AssignedToUserId { get; set; }

    public User? AssignedTo { get; set; }
    public Project? Project { get; set; }
}


