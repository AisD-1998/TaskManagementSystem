using System;
using System.Threading;
using System.Threading.Tasks;
using FluentAssertions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Moq;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Application.Tasks.Commands.UpdateTaskStatus;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Enums;
using Xunit;

namespace TaskManagement.Application.Tests.Tasks;

// Minimal in-memory context implementing IApplicationDbContext for handler tests
internal class TestApplicationDbContext : DbContext, IApplicationDbContext
{
    public TestApplicationDbContext(DbContextOptions<TestApplicationDbContext> options) : base(options) { }

    public DbSet<TaskItem> Tasks => Set<TaskItem>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<User> Users => Set<User>();
}

public class UpdateTaskStatusTests
{
    private static TestApplicationDbContext CreateContext(string dbName)
    {
        var options = new DbContextOptionsBuilder<TestApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: dbName)
            .Options;
        return new TestApplicationDbContext(options);
    }

    private static (UpdateTaskStatusCommandHandler handler, TestApplicationDbContext ctx, TaskItem task) CreateHandler(
        UserRole role, Guid? userId, string dbName)
    {
        var ctx = CreateContext(dbName);

        var project = new Project { Id = Guid.NewGuid(), Name = "Test Project" };
        var assignee = new User { Id = Guid.NewGuid(), Name = "Alice", Email = "a@a.com", Role = role, PasswordHash = "hash" };
        ctx.Projects.Add(project);
        ctx.Users.Add(assignee);

        var task = new TaskItem
        {
            Id = Guid.NewGuid(),
            Title = "T1",
            Description = "D",
            Priority = TaskPriority.Low,
            Status = Task_Status.ToDo,
            ProjectId = project.Id,
            AssignedToUserId = assignee.Id
        };
        ctx.Tasks.Add(task);
        ctx.SaveChanges();

        var mediator = new Mock<IMediator>(MockBehavior.Loose);

        var currentUser = new Mock<ICurrentUserService>();
        currentUser.SetupGet(x => x.Role).Returns(role);
        currentUser.SetupGet(x => x.UserId).Returns(userId);

        var handler = new UpdateTaskStatusCommandHandler(ctx, mediator.Object, currentUser.Object);
        return (handler, ctx, task);
    }

    [Fact]
    public async Task Manager_can_update_status()
    {
        var (handler, ctx, t) = CreateHandler(UserRole.Manager, Guid.NewGuid(), nameof(Manager_can_update_status));

        var cmd = new UpdateTaskStatusCommand { Id = t.Id, Status = Task_Status.InProgress.ToString() };
        var ok = await handler.Handle(cmd, CancellationToken.None);

        ok.Should().BeTrue();
        (await ctx.Tasks.FirstAsync(x => x.Id == t.Id)).Status.Should().Be(Task_Status.InProgress);
    }

    [Fact]
    public async Task Assigned_team_member_can_update_status()
    {
        var assigneeId = Guid.NewGuid();
        var (handler, ctx, t) = CreateHandler(UserRole.TeamMember, assigneeId, nameof(Assigned_team_member_can_update_status));

        // Ensure the created task is assigned to the same user id
        var entity = await ctx.Tasks.FirstAsync(x => x.Id == t.Id);
        entity.AssignedToUserId = assigneeId;
        await ctx.SaveChangesAsync(CancellationToken.None);

        var cmd = new UpdateTaskStatusCommand { Id = t.Id, Status = Task_Status.Completed.ToString() };
        var ok = await handler.Handle(cmd, CancellationToken.None);

        ok.Should().BeTrue();
        (await ctx.Tasks.FirstAsync(x => x.Id == t.Id)).Status.Should().Be(Task_Status.Completed);
    }

    [Fact]
    public async Task Other_team_member_cannot_update_status()
    {
        var (handler, ctx, t) = CreateHandler(UserRole.TeamMember, Guid.NewGuid(), nameof(Other_team_member_cannot_update_status));

        // task remains assigned to a different user created in setup; using a new userId above ensures mismatch
        var cmd = new UpdateTaskStatusCommand { Id = t.Id, Status = Task_Status.InProgress.ToString() };
        var ok = await handler.Handle(cmd, CancellationToken.None);

        ok.Should().BeFalse();
        (await ctx.Tasks.FirstAsync(x => x.Id == t.Id)).Status.Should().Be(Task_Status.ToDo);
    }
}


