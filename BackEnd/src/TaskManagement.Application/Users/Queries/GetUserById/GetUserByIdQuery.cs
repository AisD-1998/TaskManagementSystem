using MediatR;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Users.Queries.GetUserById;

public class GetUserByIdQuery : IRequest<UserDto>
{
    public Guid Id { get; set; }
}


