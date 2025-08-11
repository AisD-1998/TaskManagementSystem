using MediatR;

namespace TaskManagement.Domain.Events;

public abstract class DomainEvent : INotification
{
    public DateTime OccurredOn { get; } = DateTime.UtcNow;
}


