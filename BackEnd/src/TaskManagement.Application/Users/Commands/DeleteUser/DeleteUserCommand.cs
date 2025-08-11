using MediatR;

namespace TaskManagement.Application.Users.Commands.DeleteUser;

public class DeleteUserCommand : IRequest<bool>
{
    public Guid Id { get; set; }
}


