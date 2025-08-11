using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Application.Common.Models;

namespace TaskManagement.Application.Users.Queries.GetUserById;

public class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, UserDto>
{
    private readonly IApplicationDbContext _context;
    public GetUserByIdQueryHandler(IApplicationDbContext context) { _context = context; }

    public async Task<UserDto> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        var u = await _context.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);
        if (u is null) return null!;
        return new UserDto
        {
            Id = u.Id,
            Name = u.Name,
            Email = u.Email,
            Status = u.Status.ToString(),
            AssignedTaskCount = await _context.Tasks.CountAsync(t => t.AssignedToUserId == u.Id, cancellationToken)
        };
    }
}


