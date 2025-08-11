using TaskManagement.Domain.Enums;

namespace TaskManagement.Domain.Entities;

public class Project
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = default!;
    public string? Description { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public ProjectStatus Status { get; set; } = ProjectStatus.Active;

    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}


