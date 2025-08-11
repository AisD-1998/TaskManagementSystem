using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;

namespace TaskManagement.Application.Tasks.Commands.DeleteTask;

public class DeleteTaskCommandHandler : IRequestHandler<DeleteTaskCommand, bool>
{
    private readonly IApplicationDbContext _context;
    public DeleteTaskCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<bool> Handle(DeleteTaskCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);
        if (entity is null) return false;
        _context.Tasks.Remove(entity);
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}


