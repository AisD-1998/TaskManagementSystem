using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;

namespace TaskManagement.Application.Projects.Commands.DeleteProject;

public class DeleteProjectCommandHandler : IRequestHandler<DeleteProjectCommand, bool>
{
    private readonly IApplicationDbContext _context;
    public DeleteProjectCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<bool> Handle(DeleteProjectCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Projects.FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken);
        if (entity is null) return false;
        _context.Projects.Remove(entity);
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}


