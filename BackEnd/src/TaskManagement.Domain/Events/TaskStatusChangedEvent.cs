using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Domain.Events;

public class TaskStatusChangedEvent : DomainEvent
{
    public TaskItem Task { get; }
    public Task_Status OldStatus { get; }
    public Task_Status NewStatus { get; }

    public TaskStatusChangedEvent(TaskItem task, Task_Status oldStatus, Task_Status newStatus)
    {
        Task = task;
        OldStatus = oldStatus;
        NewStatus = newStatus;
    }
}


