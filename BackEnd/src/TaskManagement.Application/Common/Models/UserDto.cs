namespace TaskManagement.Application.Common.Models;

public class UserDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int AssignedTaskCount { get; set; }
}


