using MediatR;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Users.Commands.CreateUser;

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateUserCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<Guid> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        using var sha = System.Security.Cryptography.SHA256.Create();
        var hash = Convert.ToHexString(sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes(request.Password)));
        var entity = new User
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = hash,
            Status = Enum.TryParse<UserStatus>(request.Status, true, out var st) ? st : UserStatus.Active
        };
        _context.Users.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }
}


