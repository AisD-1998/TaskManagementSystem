using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Infrastructure.Persistence;

public static class DbSeeder
{
    public static void Seed(ApplicationDbContext db, IConfiguration config)
    {
        db.Database.Migrate();
        if (!db.Users.Any())
        {
            using var sha = System.Security.Cryptography.SHA256.Create();
            string Hash(string s) => Convert.ToHexString(sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes(s)));

            var manager = new User { Name = "Manager", Email = "manager@example.com", Role = UserRole.Manager, Status = UserStatus.Active, PasswordHash = Hash("Password123!") };
            var member = new User { Name = "Member", Email = "member@example.com", Role = UserRole.TeamMember, Status = UserStatus.Active, PasswordHash = Hash("Password123!") };
            db.Users.AddRange(manager, member);

            var project = new Project { Name = "Website Redesign", Status = ProjectStatus.Active };
            db.Projects.Add(project);

            db.Tasks.Add(new TaskItem
            {
                Title = "Create wireframes",
                Description = "Design UI wireframes for homepage and dashboard",
                Priority = TaskPriority.Low,
                Status = Task_Status.InProgress,
                Project = project,
                AssignedTo = member,
                DueDate = DateTime.UtcNow.AddDays(7)
            });

            db.Tasks.Add(new TaskItem
            {
                Title = "Set up hosting",
                Description = "Deploy staging environment",
                Priority = TaskPriority.Low,
                Status = Task_Status.ToDo,
                Project = project,
                AssignedTo = member,
                DueDate = DateTime.UtcNow.AddDays(14)
            });

            db.SaveChanges();
        }
    }
}


