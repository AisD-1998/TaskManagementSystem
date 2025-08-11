using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;

namespace TaskManagement.Application.Users.Commands.DeleteUser;

public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand, bool>
{
    private readonly IApplicationDbContext _context;
    public DeleteUserCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<bool> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Users.FirstOrDefaultAsync(u => u.Id == request.Id, cancellationToken);
        if (entity is null) return false;
        _context.Users.Remove(entity);
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}


