using MediatR;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Common.Interfaces;
using TaskManagement.Domain.Enums;

namespace TaskManagement.Application.Projects.Commands.UpdateProject;

public class UpdateProjectCommandHandler : IRequestHandler<UpdateProjectCommand, bool>
{
    private readonly IApplicationDbContext _context;
    public UpdateProjectCommandHandler(IApplicationDbContext context) { _context = context; }

    public async Task<bool> Handle(UpdateProjectCommand request, CancellationToken cancellationToken)
    {
        var entity = await _context.Projects.FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken);
        if (entity is null) return false;

        entity.Name = request.Name;
        entity.Description = request.Description;
        entity.StartDate = request.StartDate;
        entity.EndDate = request.EndDate;
        if (Enum.TryParse<ProjectStatus>(request.Status, true, out var st)) entity.Status = st;
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}


