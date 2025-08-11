using MediatR;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Users.Queries.GetUsers;

public class GetUsersQuery : IRequest<List<UserDto>> { }


