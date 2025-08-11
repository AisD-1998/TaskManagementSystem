using TaskManagement.Domain.Entities;

namespace TaskManagement.Domain.Events;

public class TaskCreatedEvent : DomainEvent
{
    public TaskItem Task { get; }
    public TaskCreatedEvent(TaskItem task)
    {
        Task = task;
    }
}


