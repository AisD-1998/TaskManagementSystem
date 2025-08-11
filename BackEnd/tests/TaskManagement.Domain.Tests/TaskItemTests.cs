using FluentAssertions;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Enums;
using Xunit;

namespace TaskManagement.Domain.Tests;

public class TaskItemTests
{
    [Fact]
    public void New_task_defaults()
    {
        var t = new TaskItem
        {
            Title = "X",
            Description = "Y",
            Priority = TaskPriority.Low,
            ProjectId = Guid.NewGuid()
        };

        t.Status.Should().Be(Task_Status.ToDo);
        t.DueDate.Should().BeNull();
        t.CompletedDate.Should().BeNull();
    }

    [Fact]
    public void Can_update_status_and_dates()
    {
        var t = new TaskItem
        {
            Title = "X",
            Description = "Y",
            Priority = TaskPriority.Low,
            ProjectId = Guid.NewGuid()
        };

        t.Status = Task_Status.InProgress;
        t.Status.Should().Be(Task_Status.InProgress);

        var now = DateTime.UtcNow.Date;
        t.CompletedDate = now;
        t.Status = Task_Status.Completed;

        t.Status.Should().Be(Task_Status.Completed);
        t.CompletedDate.Should().Be(now);
    }
}
