using TaskManagement.Domain.Enums;

namespace TaskManagement.Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = default!;
    public string Email { get; set; } = default!;
    public UserStatus Status { get; set; } = UserStatus.Active;
    public UserRole Role { get; set; } = UserRole.TeamMember;
    public string PasswordHash { get; set; } = default!;

    public ICollection<TaskItem> AssignedTasks { get; set; } = new List<TaskItem>();
}


