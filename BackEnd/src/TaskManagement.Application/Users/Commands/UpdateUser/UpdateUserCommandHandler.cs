using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Users.Commands.UpdateUser;

public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand, bool>
{
    private readonly IApplicationDbContext _context;
    public UpdateUserCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<bool> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Users.FirstOrDefaultAsync(u => u.Id == request.Id, cancellationToken);
        if (entity is null) return false;
        entity.Name = request.Name;
        entity.Email = request.Email;
        if (Enum.TryParse<UserStatus>(request.Status, true, out var st)) entity.Status = st;
        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            using var sha = System.Security.Cryptography.SHA256.Create();
            entity.PasswordHash = Convert.ToHexString(sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes(request.Password)));
        }
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}


